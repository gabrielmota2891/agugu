"""Split each scene illustration into parallax layers with OpenCV.

  python3 scripts/layerize.py            # all scenes in assets/images/scenes/layers.json
  python3 scripts/layerize.py s02_amor_roto

For every layer: GrabCut (rect components) and/or hard polygons -> alpha mask
(feathered). The background plate is inpainted (Telea) under the union of all
layers so parallax never reveals holes. Everything is upscaled (Lanczos) to
1296x2304 (1.2x the 1080x1920 frame) to leave headroom for camera moves.
Output: public/images/scenes/<scene>/{bg.jpg, <layer>.png, manifest.json}
"""
import cv2, json, os, sys
import numpy as np

SRC = "assets/images/scenes"; DST = "public/images/scenes"
OW, OH = 1296, 2304
cfg = json.load(open(f"{SRC}/layers.json"))
only = sys.argv[1:]

def grabcut(img, rect, bg_hints, fg_hints=()):
    h, w = img.shape[:2]
    s = 0.5  # work at half resolution for speed
    small = cv2.resize(img, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
    mask = np.zeros(small.shape[:2], np.uint8)
    x0, y0, x1, y1 = [int(v * s) for v in rect]
    mask[:] = cv2.GC_BGD
    mask[y0:y1, x0:x1] = cv2.GC_PR_FGD
    for bx0, by0, bx1, by1 in bg_hints:
        mask[int(by0 * s):int(by1 * s), int(bx0 * s):int(bx1 * s)] = cv2.GC_BGD
    for poly in fg_hints:  # sure-foreground cores (faces, hands): never lost, contour still refined
        core = np.zeros_like(mask); cv2.fillPoly(core, [(np.array(poly) * s).astype(np.int32)], 1)
        core = cv2.erode(core, np.ones((15, 15), np.uint8))
        mask[core == 1] = cv2.GC_FGD
    bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(small, mask, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
    m = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    # keep the largest connected blobs, close small gaps
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
    if n > 1:
        keep = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > 0.04 * stats[1:, cv2.CC_STAT_AREA].max()]
        m = np.isin(lab, keep).astype(np.uint8) * 255
    # fill interior holes
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    m = np.zeros_like(m); cv2.drawContours(m, cnts, -1, 255, -1)
    return cv2.resize(m, (w, h), interpolation=cv2.INTER_LINEAR)

for scene, sc in cfg.items():
    if scene.startswith("_") or (only and scene not in only): continue
    img = cv2.imread(f"{SRC}/{scene}.png")
    h, w = img.shape[:2]
    out = f"{DST}/{scene}"; os.makedirs(out, exist_ok=True)
    kx, ky = OW / w, OH / h
    big = cv2.resize(img, (OW, OH), interpolation=cv2.INTER_LANCZOS4)
    big = cv2.addWeighted(big, 1.25, cv2.GaussianBlur(big, (0, 0), 1.2), -0.25, 0)  # gentle unsharp after upscale
    union = np.zeros((h, w), np.uint8)
    layers = []
    for L in sc["layers"]:
        m = np.zeros((h, w), np.uint8)
        for c in L["components"]:
            if "rect" in c: m = cv2.bitwise_or(m, grabcut(img, c["rect"], L.get("bgHint", []), L.get("fgHint", [])))
            if "poly" in c: cv2.fillPoly(m, [np.array(c["poly"], np.int32)], 255)
        union = cv2.bitwise_or(union, m)
        mb = cv2.resize(m, (OW, OH), interpolation=cv2.INTER_LINEAR)
        mb = cv2.GaussianBlur(mb, (0, 0), 1.6)  # feathered edge
        ys, xs = np.where(mb > 4)
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        rgba = np.dstack([big, mb])[y0:y1, x0:x1]
        cv2.imwrite(f"{out}/{L['name']}.png", rgba, [cv2.IMWRITE_PNG_COMPRESSION, 6])
        layers.append({"name": L["name"], "file": f"images/scenes/{scene}/{L['name']}.png", "x": int(x0), "y": int(y0), "w": int(x1 - x0), "h": int(y1 - y0),
                       "depth": L["depth"], "mesh": bool(L.get("mesh", False)), "coverage": round(float((m > 0).mean()), 3)})
    # clean plate: inpaint under every cut-out (dilated) at half res, composite back
    hole = cv2.dilate(union, np.ones((31, 31), np.uint8))
    s = 0.5
    sm = cv2.resize(img, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
    hs = cv2.resize(hole, (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST)
    filled = cv2.inpaint(sm, hs, 12, cv2.INPAINT_TELEA)
    filled = cv2.GaussianBlur(filled, (0, 0), 2)
    fb = cv2.resize(filled, (OW, OH), interpolation=cv2.INTER_CUBIC)
    hb = cv2.GaussianBlur(cv2.resize(hole, (OW, OH)), (0, 0), 6)[..., None] / 255.0
    plate = (big * (1 - hb) + fb * hb).astype(np.uint8)
    cv2.imwrite(f"{out}/bg.jpg", plate, [cv2.IMWRITE_JPEG_QUALITY, 93])
    cv2.imwrite(f"{out}/full.jpg", big, [cv2.IMWRITE_JPEG_QUALITY, 93])
    def sp(p): return [round(p[0] * kx, 1), round(p[1] * ky, 1)]
    fx = {}
    for k, v in sc.get("fx", {}).items():
        if isinstance(v[0], list): fx[k] = [sp(p) for p in v]
        elif len(v) == 4: fx[k] = [round(v[0] * kx, 1), round(v[1] * ky, 1), round(v[2] * kx, 1), round(v[3] * ky, 1)]
        else: fx[k] = sp(v)
    manifest = {"scene": scene, "width": OW, "height": OH, "bg": f"images/scenes/{scene}/bg.jpg", "full": f"images/scenes/{scene}/full.jpg",
                "bgDepth": sc.get("bgDepth", 0.3), "layers": layers, "fx": fx}
    json.dump(manifest, open(f"{out}/manifest.json", "w"), indent=1)
    print(scene, [(l["name"], l["coverage"]) for l in layers])
