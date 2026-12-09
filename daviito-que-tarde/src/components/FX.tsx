import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, H, W } from "../theme";
import { fbm, rand, snoise } from "../lib/noise";

/** shared SVG filters — mount once inside every <svg> that needs glow */
export const Defs: React.FC = () => (
  <defs>
    <filter id="softGlow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
    <filter id="glow8" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="8" />
    </filter>
    <filter id="glow3" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3" />
    </filter>
  </defs>
);

export const HEART_PATH = "M0,60 C-70,10 -90,-40 -55,-62 C-30,-78 -6,-60 0,-40 C6,-60 30,-78 55,-62 C90,-40 70,10 0,60 Z";

/** Red heart with expanding cracks + luminous particles leaking from the fissures. */
export const Heart: React.FC<{
  x: number; y: number; s?: number; crack: number; glow: number; pulse: number; t: number; leak?: number; seed?: number;
}> = ({ x, y, s = 1, crack, glow, pulse, t, leak = 1, seed = 1 }) => {
  const sc = s * (1 + pulse * 0.08);
  // crack polylines grow with `crack` (0..1)
  const cracks: [number, number][][] = [
    [[0, -40], [-6, -20], [6, -4], [-8, 14], [4, 30], [0, 52]],
    [[6, -4], [26, 2], [38, -12], [52, -8]],
    [[-8, 14], [-30, 8], [-44, 22]],
    [[-6, -20], [-24, -34], [-40, -30]],
    [[4, 30], [22, 28], [30, 40]],
  ];
  const partial = (pts: [number, number][], k: number) => {
    const n = pts.length - 1;
    const upto = k * n;
    const out = [pts[0]];
    for (let i = 1; i <= n; i++) {
      if (i <= upto) out.push(pts[i]);
      else {
        const f = upto - (i - 1);
        if (f > 0) out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]);
        break;
      }
    }
    return out.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  };
  const parts = [];
  if (leak > 0 && crack > 0.1) {
    for (let i = 0; i < 26; i++) {
      const life = 70;
      const age = (t + rand(i, seed) * life) % life;
      const k = age / life;
      const cr = cracks[i % cracks.length];
      const p = cr[Math.floor(rand(i, seed + 1) * cr.length * Math.min(1, crack))] ?? cr[0];
      const px = p[0] + fbm(t / 30 + i, seed) * 30 * k + (rand(i, seed + 2) - 0.5) * 80 * k;
      const py = p[1] - k * 160 - rand(i, seed + 3) * 40 * k;
      parts.push(
        <circle key={i} cx={px} cy={py} r={(1 - k) * (2 + rand(i, seed + 4) * 4)} fill={i % 3 ? C.orangeSoft : C.cream} opacity={(1 - k) * crack * leak} />
      );
    }
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r={120} fill={C.red} opacity={0.35 * glow} filter="url(#softGlow)" />
      <path d={HEART_PATH} transform="scale(1.06)" fill={C.ink} />
      <path d={HEART_PATH} fill={C.red} />
      <path d="M-50,-50 C-62,-30 -52,-6 -36,6" stroke={C.cream} strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round" />
      <path d="M0,60 C30,36 58,10 66,-24 C50,6 30,30 0,48 Z" fill={C.redDeep} opacity={0.6} />
      {cracks.map((cr, i) => (
        <g key={i}>
          <path d={partial(cr, Math.min(1, crack * (i === 0 ? 1.3 : 1) - i * 0.08))} stroke={C.orangeSoft} strokeWidth={7} fill="none" filter="url(#glow3)" opacity={crack} />
          <path d={partial(cr, Math.min(1, crack * (i === 0 ? 1.3 : 1) - i * 0.08))} stroke={C.ink} strokeWidth={3.2} fill="none" strokeLinejoin="round" />
        </g>
      ))}
      {parts}
    </g>
  );
};

/** candle with a noise-driven flame */
export const Candle: React.FC<{ x: number; y: number; h?: number; t: number; seed?: number; s?: number }> = ({ x, y, h = 120, t, seed = 1, s = 1 }) => {
  const fl = fbm(t / 6, seed);
  const fl2 = fbm(t / 4, seed + 4);
  const fh = 44 + fl2 * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-h - 26} r={90 + fl * 8} fill={C.orange} opacity={0.22} filter="url(#softGlow)" />
      <rect x={-14} y={-h} width={28} height={h} rx={4} fill={C.cream} stroke={C.ink} strokeWidth={3.5} />
      <rect x={4} y={-h} width={8} height={h} fill={C.orangeSoft} opacity={0.35} />
      <path d={`M-14,${-h + 6} C-10,${-h + 18} -4,${-h + 10} 0,${-h + 22} L0,${-h} Z`} fill={C.cream} />
      <line x1={0} y1={-h} x2={fl * 2} y2={-h - 8} stroke={C.ink} strokeWidth={2.5} />
      <g transform={`translate(0 ${-h - 6}) skewX(${fl * 10})`}>
        <path d={`M0,0 C-12,-10 -10,${-fh * 0.6} ${fl * 4},${-fh} C10,${-fh * 0.6} 12,-10 0,0 Z`} fill={C.orange} />
        <path d={`M0,-2 C-6,-8 -5,${-fh * 0.45} ${fl * 3},${-fh * 0.72} C5,${-fh * 0.45} 6,-8 0,-2 Z`} fill={C.cream} />
      </g>
    </g>
  );
};

/** rising steam wisps */
export const Steam: React.FC<{ x: number; y: number; t: number; seed?: number; color?: string }> = ({ x, y, t, seed = 1, color = C.cream }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2].map((i) => {
      const age = ((t + i * 22) % 66) / 66;
      const pts = Array.from({ length: 8 }, (_, k) => {
        const yy = -k * 22 - age * 40;
        const xx = fbm((t + k * 8) / 25 + i * 3, seed + i) * (10 + k * 4);
        return `${k ? "L" : "M"}${xx},${yy}`;
      }).join(" ");
      return <path key={i} d={pts} stroke={color} strokeWidth={9 - i * 2} fill="none" strokeLinecap="round" opacity={0.45 * Math.sin(age * Math.PI)} filter="url(#glow3)" />;
    })}
  </g>
);

/**
 * Curtain built as a deformable mesh: a grid of control points displaced by a travelling
 * wind wave, then rebuilt as vertical fold strips (vector mesh deformation).
 */
export const Curtain: React.FC<{ x: number; y: number; w: number; h: number; t: number; wind?: number; color: string; shade: string; light?: string; seed?: number }> = ({
  x, y, w, h, t, wind = 1, color, shade, light = C.cream, seed = 1,
}) => {
  const cols = 9; const rows = 12;
  const pt = (i: number, j: number) => {
    const u = i / cols; const v = j / rows;
    const wave = Math.sin(u * 9 + t / 14 + v * 2) * 10 + fbm(t / 40 + u * 2 + v, seed) * 26 * wind;
    return [x + u * w + wave * v * v, y + v * h + Math.sin(t / 20 + u * 6) * 4 * v] as const;
  };
  const strips = [];
  for (let i = 0; i < cols; i++) {
    const left = Array.from({ length: rows + 1 }, (_, j) => pt(i, j));
    const right = Array.from({ length: rows + 1 }, (_, j) => pt(i + 1, j)).reverse();
    const d = [...left, ...right].map((p, k) => `${k ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + " Z";
    strips.push(<path key={i} d={d} fill={i % 2 ? shade : color} />);
    if (i % 2 === 0) {
      const mid = Array.from({ length: rows + 1 }, (_, j) => { const a = pt(i, j); const b = pt(i + 1, j); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; });
      strips.push(<path key={`h${i}`} d={mid.map((p, k) => `${k ? "L" : "M"}${p[0]},${p[1]}`).join(" ")} stroke={light} strokeWidth={4} opacity={0.25} fill="none" />);
    }
  }
  return <g>{strips}</g>;
};

type ParticleKind = "petal" | "dust" | "leaf" | "ember" | "spark";
const PETAL_SOFT = "M0,-20 C9,-16 13,-2 7,12 C4,18 -4,18 -7,12 C-12,0 -9,-15 0,-20 Z";
/** deterministic ambient particle field */
export const Particles: React.FC<{ kind: ParticleKind; n: number; t: number; seed?: number; area?: [number, number, number, number]; speed?: number; color?: string; size?: number; wind?: number; soft?: boolean }> = ({
  kind, n, t, seed = 1, area = [0, 0, W, H], speed = 1, color, size = 1, wind = 0, soft = false,
}) => {
  const [ax, ay, aw, ah] = area;
  const items = [];
  for (let i = 0; i < n; i++) {
    const r = (k: number) => rand(i, seed + k);
    const vy = (kind === "ember" || kind === "spark" ? -1 : 1) * (0.6 + r(1) * 1.4) * speed;
    const vx = (r(2) - 0.5) * 0.8 * speed + wind;
    const life = ah / Math.abs(vy);
    const tt = (t + r(3) * life) % life;
    const px = ax + ((r(4) * aw + vx * tt + fbm(t / 50 + i, seed) * 40) % aw + aw) % aw;
    const py = vy > 0 ? ay + tt * vy : ay + ah + tt * vy;
    const rot = t * (r(5) - 0.5) * 6 + r(6) * 360;
    const sc = (0.6 + r(7) * 0.9) * size;
    const fade = Math.min(1, Math.sin((tt / life) * Math.PI) * 2);
    if (kind === "petal" && soft) items.push(
      <g key={i} transform={`translate(${px} ${py}) rotate(${rot}) scale(${sc} ${sc * (0.35 + 0.65 * Math.abs(Math.sin(t / 12 + i)))})`} opacity={fade * 0.9}>
        <path d={PETAL_SOFT} fill={color ?? "#c8101f"} />
        <path d="M-2,-14 C2,-6 3,4 1,12" stroke="#ff5a5f" strokeWidth={2} fill="none" opacity={0.7} />
      </g>);
    else if (kind === "petal") items.push(
      <g key={i} transform={`translate(${px} ${py}) rotate(${rot}) scale(${sc} ${sc * (0.5 + 0.5 * Math.abs(Math.sin(t / 12 + i)))})`} opacity={fade}>
        <path d="M0,-14 C12,-10 14,8 0,14 C-14,8 -12,-10 0,-14 Z" fill={color ?? C.red} stroke={C.ink} strokeWidth={2} />
        <path d="M0,-10 C5,-4 5,4 0,10" stroke={C.redDeep} strokeWidth={2} fill="none" />
      </g>);
    else if (kind === "leaf") items.push(
      <g key={i} transform={`translate(${px} ${py}) rotate(${rot}) scale(${sc} ${sc * Math.abs(Math.sin(t / 15 + i))})`} opacity={fade}>
        <path d="M0,-18 C14,-8 12,10 0,18 C-12,10 -14,-8 0,-18 Z" fill={color ?? C.orange} stroke={C.ink} strokeWidth={2} />
        <path d="M0,-18 L0,18" stroke={C.ink} strokeWidth={1.5} />
      </g>);
    else if (kind === "dust") items.push(<circle key={i} cx={px} cy={py} r={1.6 * sc} fill={color ?? C.cream} opacity={0.55 * fade * (0.5 + 0.5 * Math.sin(t / 9 + i))} />);
    else items.push(<circle key={i} cx={px} cy={py} r={2.6 * sc} fill={color ?? C.orange} opacity={fade * (0.6 + 0.4 * snoise(t / 5, i))} />);
  }
  return <g>{items}</g>;
};

/** light beams (god-rays) */
export const Rays: React.FC<{ x: number; y: number; t: number; color: string; n?: number; len?: number; spread?: number; angle?: number; opacity?: number }> = ({
  x, y, t, color, n = 6, len = 1600, spread = 50, angle = 90, opacity = 0.18,
}) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, i) => {
      const a = ((angle - spread / 2 + (spread * i) / (n - 1)) * Math.PI) / 180;
      const wv = 18 + rand(i, 9) * 40;
      const o = opacity * (0.5 + 0.5 * Math.sin(t / 25 + i * 1.7));
      const ex = x + Math.cos(a) * len; const ey = y + Math.sin(a) * len;
      const nx = -Math.sin(a) * wv; const ny = Math.cos(a) * wv;
      return <path key={i} d={`M${x},${y} L${ex + nx},${ey + ny} L${ex - nx},${ey - ny} Z`} fill={color} opacity={o} filter="url(#glow8)" />;
    })}
  </g>
);

/** global finishing: halftone comic texture, film grain, vignette, scan of light leaks */
export const Finish: React.FC<{ tint?: string; leak?: number; halftone?: number; grain?: number; vignette?: number }> = ({
  tint, leak = 0, halftone = 0.08, grain = 0.12, vignette = 0.75,
}) => {
  const frame = useCurrentFrame();
  const grainUrl = useMemo(() => {
    if (typeof document === "undefined") return "";
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const img = g.createImageData(256, 256);
    let s = 1234567;
    for (let i = 0; i < img.data.length; i += 4) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const v = (s >> 16) & 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c.toDataURL();
  }, []);
  const ox = Math.floor(rand(frame, 3) * 256);
  const oy = Math.floor(rand(frame, 4) * 256);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {tint && <AbsoluteFill style={{ background: tint, mixBlendMode: "soft-light" }} />}
      {leak > 0 && (
        <AbsoluteFill style={{
          background: `radial-gradient(ellipse 60% 40% at ${50 + snoise(frame / 60, 2) * 40}% ${20 + snoise(frame / 70, 3) * 15}%, ${C.orange}, transparent 70%)`,
          mixBlendMode: "screen", opacity: leak,
        }} />
      )}
      <AbsoluteFill style={{
        backgroundImage: `radial-gradient(${C.ink} 28%, transparent 30%)`, backgroundSize: "9px 9px",
        mixBlendMode: "multiply", opacity: halftone,
      }} />
      {grainUrl && <AbsoluteFill style={{ backgroundImage: `url(${grainUrl})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: "overlay", opacity: grain }} />}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 75% at 50% 48%, transparent 55%, ${C.ink} 100%)`, opacity: vignette }} />
    </AbsoluteFill>
  );
};

/** cinematic caption box, comic-panel style */
export const Caption: React.FC<{ n: string; title: string; opacity: number; y?: number }> = ({ n, title, opacity, y = 150 }) => (
  <div style={{ position: "absolute", left: 70, top: y, opacity, transform: `translateX(${(1 - opacity) * -30}px) skewX(-8deg)`, fontFamily: "Anton, sans-serif" }}>
    <div style={{ background: C.cream, color: C.ink, padding: "6px 18px", fontSize: 30, letterSpacing: 4, border: `4px solid ${C.ink}`, boxShadow: `6px 6px 0 ${C.red}` }}>
      ESCENA {n} — {title}
    </div>
  </div>
);
