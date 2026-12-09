import React, { useCallback } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Scene3D } from "../../components/Camera";
import { MeshWarp, PlateImg, PlatePlane, PlateSvg, layerOf, pt, pts, Warp } from "../../components/ImageScene";
import { Defs, HEART_PATH, Particles, Rays, Steam } from "../../components/FX";
import { C } from "../../theme";
import { lerpK } from "../../lib/ease";
import { kickPulse } from "../../lib/sync";
import { fbm } from "../../lib/noise";
import m from "../../../public/images/scenes/s03_nueva_ilusion/manifest.json";
import { SceneProps, breath, useClock } from "./common";
import type { Manifest } from "../../components/ImageScene";

const M = m as Manifest;

/** ESCENA 03 — UNA NUEVA ILUSIÓN: lateral truck, steam, leaves; grade travels from cold to warm */
export const I03: React.FC<SceneProps> = (props) => {
  const { f, g, len } = useClock(props);
  const kp = kickPulse(g);
  const warm = lerpK(f, [0, len * 0.8], [0, 1]);
  const [hx, hy] = pt(M, "heart");
  const [sx, sy] = pt(M, "sun");
  const glow = lerpK(f, [0, len * 0.7], [0.35, 1]);
  const warp: Warp = useCallback((u, v, fr) => [fbm(fr / 38 + u * 2, 4) * 16 * (1 - v * 0.3) + Math.sin(fr / 20 + u * 6) * 6, Math.sin(fr / 26 + u * 5) * 6 * (1 - v)], []);
  return (
    <AbsoluteFill style={{ filter: `saturate(${0.55 + warm * 0.5}) hue-rotate(${(1 - warm) * -18}deg) brightness(${0.85 + warm * 0.15})` }}>
      <Scene3D keys={[{ f: -12, x: -70, zoom: 1.06, focus: 0.9 }, { f: len + 12, x: 70, zoom: 1.12, y: -30, focus: 0.9 }]}>
        <PlatePlane depth={M.bgDepth} blurScale={5}>
          <Img src={staticFile(M.bg)} style={{ position: "absolute", width: 1296, height: 2304 }} />
          <PlateSvg>
            <Defs />
            <circle cx={sx} cy={sy} r={200 + kp * 30} fill={C.orange} opacity={0.25 + warm * 0.35} filter="url(#softGlow)" style={{ mixBlendMode: "screen" }} />
            <Rays x={sx} y={sy} t={g} color={C.orangeSoft} n={8} angle={150} spread={60} len={1800} opacity={0.06 + warm * 0.12} />
          </PlateSvg>
        </PlatePlane>
        <PlatePlane depth={0.9}>
          <PlateImg l={layerOf(M, "couple")} transform={breath(g, 0.24, 0.005)} />
          <PlateSvg>
            <Defs />
            {/* the heart on his chest lights up, beating on the kick */}
            <g style={{ mixBlendMode: "screen" }}>
              <circle cx={hx} cy={hy} r={120 * glow + kp * 50} fill={C.red} opacity={0.55 * glow} filter="url(#softGlow)" />
              <path d={HEART_PATH} transform={`translate(${hx} ${hy - 4}) scale(${0.55 + kp * 0.08})`} fill="none" stroke={C.cream} strokeWidth={5} opacity={0.5 * glow + kp * 0.3} filter="url(#glow3)" />
            </g>
            <Particles kind="spark" n={10} t={g} seed={31} speed={0.4} size={0.7} color={C.orangeSoft} area={[hx - 120, hy - 260, 240, 300]} />
          </PlateSvg>
        </PlatePlane>
        <PlatePlane depth={1.15} blurScale={4}>
          <PlateImg l={layerOf(M, "table")} />
          <PlateSvg>
            <Defs />
            {pts(M, "steam").map(([x, y], i) => <Steam key={i} x={x} y={y} t={g + i * 17} seed={i + 2} />)}
            {/* sun glints sliding on the marble */}
            <ellipse cx={700 + Math.sin(g / 30) * 80} cy={1900} rx={160} ry={18} fill={C.cream} opacity={0.18 * warm} filter="url(#glow8)" style={{ mixBlendMode: "screen" }} />
          </PlateSvg>
        </PlatePlane>
        <PlatePlane depth={1.4} blurScale={3}>
          <MeshWarp l={layerOf(M, "foliage")} warp={warp} />
        </PlatePlane>
        <PlatePlane depth={1.7} blurScale={3}>
          <PlateSvg><Particles kind="leaf" n={9} t={g} seed={33} speed={1.1} size={1.6} wind={1.4} area={[0, -100, 1296, 2400]} /></PlateSvg>
        </PlatePlane>
      </Scene3D>
      {/* cold veil leaving, warm light arriving */}
      <AbsoluteFill style={{ background: C.navy, mixBlendMode: "multiply", opacity: 0.55 * (1 - warm) }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 92% 24%, ${C.orange}, transparent 60%)`, mixBlendMode: "screen", opacity: 0.35 * warm }} />
    </AbsoluteFill>
  );
};
