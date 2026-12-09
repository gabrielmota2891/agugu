import React, { useCallback } from "react";
import { Img, staticFile } from "remotion";
import { Scene3D } from "../../components/Camera";
import { MeshWarp, PlateImg, PlatePlane, PlateSvg, layerOf, pt, Warp } from "../../components/ImageScene";
import { Defs, Particles, Rays } from "../../components/FX";
import { C } from "../../theme";
import { lerpK } from "../../lib/ease";
import { kickPulse } from "../../lib/sync";
import { fbm, rand } from "../../lib/noise";
import m from "../../../public/images/scenes/s02_amor_roto/manifest.json";
import { SceneProps, breath, useClock } from "./common";
import type { Manifest } from "../../components/ImageScene";

const M = m as Manifest;
// crack network relative to the heart centre (plate px)
const CRACKS: [number, number][][] = [
  [[0, -95], [-14, -50], [14, -10], [-18, 30], [8, 70], [0, 120]],
  [[14, -10], [60, 4], [92, -26], [130, -18]],
  [[-18, 30], [-70, 20], [-104, 50]],
  [[-14, -50], [-58, -80], [-98, -70]],
  [[8, 70], [52, 66], [74, 92]],
  [[60, 4], [80, 50], [110, 60]],
];
const partial = (p: [number, number][], k: number) => {
  const n = p.length - 1, upto = Math.max(0, Math.min(1, k)) * n, out: number[][] = [p[0]];
  for (let i = 1; i <= n; i++) {
    if (i <= upto) out.push(p[i]);
    else { const t = upto - (i - 1); if (t > 0) out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]); break; }
  }
  return out.map((q, i) => `${i ? "L" : "M"}${q[0]},${q[1]}`).join(" ");
};

/** ESCENA 02 — EL AMOR ROTO: breathing couple, curtain in the night wind, the heart cracks open */
export const I02: React.FC<SceneProps> = (props) => {
  const { f, g, len } = useClock(props);
  const kp = kickPulse(g);
  const [hx, hy] = pt(M, "heart");
  const [mx, my] = pt(M, "moon");
  const crack = lerpK(f, [8, len - 15], [0.05, 1]);
  const float = Math.sin(g / 22) * 10;
  const warp: Warp = useCallback((u, v, fr) => [Math.sin(v * 3.2 + fr / 16 + u) * 22 * v + fbm(fr / 40 + u, 3) * 16 * v, Math.sin(fr / 21 + u * 4) * 5 * v], []);
  return (
    <Scene3D keys={[{ f: -12, zoom: 1.04, y: 30, rot: -0.6 }, { f: len + 12, zoom: 1.2, y: -150, x: 20, rot: 0.6 }]} handheld={0.5}>
      <PlatePlane depth={M.bgDepth}>
        <Img src={staticFile(M.bg)} style={{ position: "absolute", width: 1296, height: 2304 }} />
        <PlateSvg>
          <Defs />
          <circle cx={mx} cy={my} r={120 + Math.sin(g / 30) * 8} fill="#cfe0ff" opacity={0.35} filter="url(#softGlow)" style={{ mixBlendMode: "screen" }} />
          <Rays x={mx} y={my} t={g} color="#9fb8ff" n={6} angle={120} spread={34} len={1900} opacity={0.12} />
        </PlateSvg>
      </PlatePlane>
      <PlatePlane depth={0.45}>
        <MeshWarp l={layerOf(M, "curtain")} warp={warp} />
      </PlatePlane>
      <PlatePlane depth={0.85}>
        <PlateImg l={layerOf(M, "couple")} transform={breath(g, 0.2, 0.005)} />
        <PlateSvg>
          {/* heart light spilling on both of them, pulsing on the kick */}
          <ellipse cx={hx} cy={hy + 420} rx={520} ry={300} fill={C.red} opacity={0.1 + kp * 0.12} filter="url(#softGlow)" style={{ mixBlendMode: "screen" }} />
        </PlateSvg>
      </PlatePlane>
      <PlatePlane depth={1.35}>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${float}px)` }}>
          <PlateSvg>
            <Defs />
            <circle cx={hx} cy={hy} r={260 + kp * 50} fill={C.red} opacity={0.38 + kp * 0.25} filter="url(#softGlow)" style={{ mixBlendMode: "screen" }} />
          </PlateSvg>
          <PlateImg l={layerOf(M, "heart")} origin={`${hx - layerOf(M, "heart").x}px ${hy - layerOf(M, "heart").y}px`} transform={`scale(${1 + kp * 0.07})`} />
          <PlateSvg>
            <g transform={`translate(${hx} ${hy}) scale(${1 + kp * 0.07})`} style={{ mixBlendMode: "screen" }}>
              {CRACKS.map((c, i) => (
                <g key={i}>
                  <path d={partial(c, crack * 1.25 - i * 0.12)} stroke={C.orange} strokeWidth={14} fill="none" filter="url(#glow8)" opacity={0.9} />
                  <path d={partial(c, crack * 1.25 - i * 0.12)} stroke={C.cream} strokeWidth={4} fill="none" strokeLinejoin="round" />
                </g>
              ))}
            </g>
            {/* luminous shards leaking from the cracks */}
            {Array.from({ length: 34 }, (_, i) => {
              const life = 60, age = (g + rand(i, 2) * life) % life, k = age / life;
              const c = CRACKS[i % CRACKS.length], p = c[Math.floor(rand(i, 3) * c.length)];
              const x = hx + p[0] + (rand(i, 4) - 0.5) * 260 * k + fbm(g / 25 + i, 5) * 30 * k;
              const y = hy + float + p[1] - k * (180 + rand(i, 6) * 200);
              const s = (1 - k) * (5 + rand(i, 7) * 8) * crack;
              return <rect key={i} x={x - s / 2} y={y - s / 2} width={s} height={s} transform={`rotate(${g * 3 + i * 40} ${x} ${y})`} fill={i % 3 ? C.red : C.orangeSoft} opacity={(1 - k) * Math.min(1, crack * 2)} />;
            })}
          </PlateSvg>
        </div>
      </PlatePlane>
      <PlatePlane depth={1.6} blurScale={4}>
        <PlateSvg><Particles kind="dust" n={45} t={g} seed={22} speed={0.3} size={1.8} color="#cfe0ff" area={[0, 0, 1296, 2304]} /></PlateSvg>
      </PlatePlane>
    </Scene3D>
  );
};
