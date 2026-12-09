import React, { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";
import { H, W } from "../theme";
import { lerpK } from "../lib/ease";
import { fbm } from "../lib/noise";

/** Camera keyframe: x/y in px (scene space), zoom, rotation (deg), focus = depth in focus */
export type CamKey = { f: number; x?: number; y?: number; zoom?: number; rot?: number; focus?: number };
type Cam = { x: number; y: number; zoom: number; rot: number; focus: number; shake: number };

const CamCtx = createContext<Cam>({ x: 0, y: 0, zoom: 1, rot: 0, focus: 1, shake: 0 });

const track = (frame: number, keys: CamKey[], prop: keyof CamKey, def: number) => {
  const k = keys.filter((c) => c[prop] !== undefined);
  if (!k.length) return def;
  if (k.length === 1) return k[0][prop] as number;
  return lerpK(frame, k.map((c) => c.f), k.map((c) => c[prop] as number));
};

/** 2.5D multiplane camera. Children are <Layer depth=..>. depth 1 = subject plane. */
export const Scene3D: React.FC<{ keys: CamKey[]; handheld?: number; shake?: number; children: React.ReactNode; bg?: string }> = ({
  keys, handheld = 1, shake = 0, children, bg,
}) => {
  const frame = useCurrentFrame();
  const cam: Cam = {
    x: track(frame, keys, "x", 0) + fbm(frame / 70, 1) * 6 * handheld,
    y: track(frame, keys, "y", 0) + fbm(frame / 80, 2) * 5 * handheld,
    zoom: track(frame, keys, "zoom", 1),
    rot: track(frame, keys, "rot", 0) + fbm(frame / 90, 3) * 0.25 * handheld,
    focus: track(frame, keys, "focus", 1),
    shake,
  };
  if (shake > 0) {
    cam.x += fbm(frame / 1.7, 8) * 18 * shake;
    cam.y += fbm(frame / 1.9, 9) * 14 * shake;
  }
  return (
    <CamCtx.Provider value={cam}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: bg }}>{children}</div>
    </CamCtx.Provider>
  );
};

/**
 * A parallax plane. depth: 0 = sky (static), 1 = subject, >1 = foreground.
 * blurScale converts distance from camera focus to depth-of-field blur.
 */
export const Layer: React.FC<{
  depth: number; children: React.ReactNode; blurScale?: number; style?: React.CSSProperties; svg?: boolean;
  origin?: [number, number];
}> = ({ depth, children, blurScale = 7, style, svg = true, origin }) => {
  const c = useContext(CamCtx);
  const z = 1 + (c.zoom - 1) * depth;
  const blur = Math.min(18, Math.abs(depth - c.focus) * blurScale);
  const ox = origin ? origin[0] : W / 2;
  const oy = origin ? origin[1] : H / 2;
  return (
    <div
      style={{
        position: "absolute", inset: 0,
        transformOrigin: `${ox}px ${oy}px`,
        transform: `translate(${-c.x * depth}px, ${-c.y * depth}px) scale(${z}) rotate(${c.rot * depth}deg)`,
        filter: blur > 0.35 ? `blur(${blur.toFixed(2)}px)` : undefined,
        willChange: "transform",
        ...style,
      }}
    >
      {svg ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {children}
        </svg>
      ) : (
        children
      )}
    </div>
  );
};

export const useCam = () => useContext(CamCtx);
