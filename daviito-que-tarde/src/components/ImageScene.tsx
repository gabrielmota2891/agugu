import React, { useLayoutEffect, useRef, useState } from "react";
import { Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Layer } from "./Camera";

/** Layer manifest produced by scripts/layerize.py */
export type PlateLayer = { name: string; file: string; x: number; y: number; w: number; h: number; depth: number; mesh: boolean };
export type Manifest = {
  scene: string; width: number; height: number; bg: string; full: string; bgDepth: number;
  layers: PlateLayer[]; fx: Record<string, number[] | number[][]>;
};

/** plate (1296x2304) is centred on the 1080x1920 frame */
export const PLATE = { w: 1296, h: 2304, ox: -108, oy: -192 };
const plateBox: React.CSSProperties = { position: "absolute", left: PLATE.ox, top: PLATE.oy, width: PLATE.w, height: PLATE.h };

/** Raster parallax plane holding plate-space children */
export const PlatePlane: React.FC<{ depth: number; blurScale?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ depth, blurScale, children, style }) => (
  <Layer depth={depth} svg={false} blurScale={blurScale} style={style}>
    <div style={plateBox}>{children}</div>
  </Layer>
);

/** One cut-out layer, with an optional rigid transform (breathing, bob…) — never a non-uniform warp. */
export const PlateImg: React.FC<{ l: { file: string; x: number; y: number; w: number; h: number }; transform?: string; origin?: string; style?: React.CSSProperties }> = ({ l, transform, origin, style }) => (
  <Img src={staticFile(l.file)} style={{ position: "absolute", left: l.x, top: l.y, width: l.w, height: l.h, transform, transformOrigin: origin ?? "50% 100%", ...style }} />
);

/** SVG overlay in plate coordinates (light, particles, cracks…). */
export const PlateSvg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={PLATE.w} height={PLATE.h} viewBox={`0 0 ${PLATE.w} ${PLATE.h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

export type Warp = (u: number, v: number, frame: number) => [number, number];
type V = { sx: number; sy: number; dx: number; dy: number };

/**
 * Mesh deformation of a raster layer: the image is cut into a grid of triangles whose
 * vertices are displaced by warp(u, v, frame); each triangle is drawn with its own affine
 * transform on a canvas. Used only on cloth/foliage so faces and hands never distort.
 */
export const MeshWarp: React.FC<{ l: PlateLayer; warp: Warp; cols?: number; rows?: number; pad?: number }> = ({ l, warp, cols = 10, rows = 14, pad = 60 }) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [handle] = useState(() => delayRender(`mesh ${l.file}`));
  useLayoutEffect(() => {
    const im = new Image();
    im.onload = () => { setImg(im); continueRender(handle); };
    im.onerror = () => continueRender(handle);
    im.src = staticFile(l.file);
  }, [l.file, handle]);
  useLayoutEffect(() => {
    const c = ref.current; if (!c || !img) return;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    const P = (i: number, j: number): V => {
      const u = i / cols, v = j / rows;
      const [dx, dy] = warp(u, v, frame);
      return { sx: u * l.w, sy: v * l.h, dx: pad + u * l.w + dx, dy: pad + v * l.h + dy };
    };
    const grid = Array.from({ length: cols + 1 }, (_, i) => Array.from({ length: rows + 1 }, (_, j) => P(i, j)));
    const tri = (a: V, b: V, d: V) => {
      const s00 = b.sx - a.sx, s01 = d.sx - a.sx, s10 = b.sy - a.sy, s11 = d.sy - a.sy;
      const det = s00 * s11 - s01 * s10; if (!det) return;
      const i00 = s11 / det, i01 = -s01 / det, i10 = -s10 / det, i11 = s00 / det;
      const d00 = b.dx - a.dx, d01 = d.dx - a.dx, d10 = b.dy - a.dy, d11 = d.dy - a.dy;
      const A = d00 * i00 + d01 * i10, Cc = d00 * i01 + d01 * i11, B = d10 * i00 + d11 * i10, D = d10 * i01 + d11 * i11;
      const E = a.dx - (A * a.sx + Cc * a.sy), F = a.dy - (B * a.sx + D * a.sy);
      const cx = (a.dx + b.dx + d.dx) / 3, cy = (a.dy + b.dy + d.dy) / 3;
      const grow = (p: V) => { const vx = p.dx - cx, vy = p.dy - cy, n = Math.hypot(vx, vy) || 1; return [p.dx + (vx / n) * 0.9, p.dy + (vy / n) * 0.9]; };
      const [x1, y1] = grow(a), [x2, y2] = grow(b), [x3, y3] = grow(d);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.clip();
      ctx.setTransform(A, B, Cc, D, E, F);
      ctx.drawImage(img, 0, 0);
      ctx.restore();
    };
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const p00 = grid[i][j], p10 = grid[i + 1][j], p01 = grid[i][j + 1], p11 = grid[i + 1][j + 1];
      tri(p00, p10, p01); tri(p10, p11, p01);
    }
  }, [frame, img, l, warp, cols, rows, pad]);
  return <canvas ref={ref} width={l.w + pad * 2} height={l.h + pad * 2} style={{ position: "absolute", left: l.x - pad, top: l.y - pad, width: l.w + pad * 2, height: l.h + pad * 2 }} />;
};

export const layerOf = (m: Manifest, name: string) => {
  const l = m.layers.find((x) => x.name === name);
  if (!l) throw new Error(`layer ${name} missing in ${m.scene}`);
  return l;
};
export const pt = (m: Manifest, k: string) => m.fx[k] as number[];
export const pts = (m: Manifest, k: string) => m.fx[k] as number[][];
