import React, { useCallback } from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import { Scene3D } from "../../components/Camera";
import { MeshWarp, PlateImg, PlatePlane, PlateSvg, layerOf, pt, Warp } from "../../components/ImageScene";
import { Defs, Particles, Rays } from "../../components/FX";
import { C, FONT_DISPLAY } from "../../theme";
import { lerpK } from "../../lib/ease";
import { A, kickPulse } from "../../lib/sync";
import { fbm } from "../../lib/noise";
import m from "../../../public/images/scenes/s06_nuevo_camino/manifest.json";
import lyrics from "../../data/lyrics-timestamps.json";
import storyboard from "../../data/storyboard.json";
import { SceneProps, useClock } from "./common";
import type { Manifest } from "../../components/ImageScene";

const M = m as Manifest;
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** ESCENA 06 — UN NUEVO CAMINO + end card (official logo + QUE TARDE on the final stab) */
export const I06: React.FC<SceneProps & { endCard?: boolean }> = ({ endCard = true, ...props }) => {
  const { f, g, len } = useClock(props);
  const { fps } = useVideoConfig();
  const kp = kickPulse(g);
  const [sx, sy] = pt(M, "sun");
  const [hx, hy] = pt(M, "heart");
  const [lx, ly] = pt(M, "lampLight");
  const heal = lerpK(f, [0, len * 0.85], [0.2, 1]);
  // one step per beat: bob + sway locked to the beat phase
  const t = g / fps;
  const beatPhase = ((t - A.beats[0]) / A.beatLength) % 1;
  const bob = -Math.abs(Math.sin(beatPhase * Math.PI)) * 9;
  const sway = Math.sin((t - A.beats[0]) / A.beatLength * Math.PI) * 0.5;
  const approach = 1 + lerpK(f, [0, len], [0, 0.06]);
  const warp: Warp = useCallback((u, v, fr) => [fbm(fr / 30 + v * 2, 6) * 22 * (1 - u * 0.6) * (1 - v * 0.5) + 10, Math.sin(fr / 18 + u * 5) * 9 * (1 - u)], []);
  // end card
  const titleF = Math.round(lyrics.title.start * fps) - props.start;
  const card = interpolate(f, [titleF - 6, titleF + 2], [0, 1], cl);
  const sp = spring({ frame: f - titleF, fps, config: { damping: 9, stiffness: 170, mass: 0.7 } });
  const sp2 = spring({ frame: f - titleF - 5, fps, config: { damping: 11, stiffness: 140 } });
  const flash = f >= titleF ? interpolate(f, [titleF, titleF + 10], [0.85, 0], cl) : 0;
  const logo = (storyboard as { brand: { logo: string | null } }).brand.logo;
  const man = layerOf(M, "man");
  return (
    <AbsoluteFill>
      <Scene3D keys={[{ f: -12, zoom: 1.0, y: -185, x: -25, focus: 1 }, { f: len + 12, zoom: 1.04, y: -150, x: 20, focus: 1 }]}>
        <PlatePlane depth={M.bgDepth} blurScale={4}>
          <Img src={staticFile(M.bg)} style={{ position: "absolute", width: 1296, height: 2304 }} />
          <PlateSvg>
            <Defs />
            <circle cx={sx} cy={sy} r={230 + kp * 50} fill={C.orange} opacity={0.45 + kp * 0.2} filter="url(#softGlow)" style={{ mixBlendMode: "screen" }} />
            <Rays x={sx} y={sy} t={g} color={C.orangeSoft} n={9} angle={160} spread={110} len={1700} opacity={0.1} />
          </PlateSvg>
        </PlatePlane>
        <PlatePlane depth={0.6} blurScale={4}>
          <PlateImg l={layerOf(M, "lamp")} />
          <PlateSvg>
            <Defs />
            <circle cx={lx} cy={ly + 40} r={110 + fbm(g / 6, 3) * 14} fill={C.orangeSoft} opacity={0.5} filter="url(#softGlow)" style={{ mixBlendMode: "screen" }} />
          </PlateSvg>
        </PlatePlane>
        <PlatePlane depth={1.0}>
          <PlateImg l={man} origin="40% 100%" transform={`translateY(${bob}px) rotate(${sway}deg) scale(${approach})`} />
          <PlateSvg>
            <Defs />
            <g style={{ mixBlendMode: "screen" }} transform={`translate(0 ${bob}) `}>
              <circle cx={hx} cy={hy} r={150 * heal + kp * 50} fill={C.red} opacity={0.35 + heal * 0.35} filter="url(#softGlow)" />
              <circle cx={hx} cy={hy} r={60 * heal} fill={C.orangeSoft} opacity={0.35 * heal + kp * 0.2} filter="url(#softGlow)" />
            </g>
          </PlateSvg>
        </PlatePlane>
        <PlatePlane depth={1.35} blurScale={3}>
          <MeshWarp l={layerOf(M, "palm")} warp={warp} />
        </PlatePlane>
        <PlatePlane depth={1.7} blurScale={3}>
          <PlateSvg>
            <Particles kind="petal" soft n={12} t={g} seed={66} speed={0.9} wind={3.2} size={1.9} area={[0, -100, 1296, 2400]} />
            <Particles kind="ember" n={26} t={g} seed={67} speed={0.45} size={1.1} color={C.orangeSoft} area={[0, 0, 1296, 2304]} />
          </PlateSvg>
        </PlatePlane>
      </Scene3D>
      {endCard && card > 0 && (
        <AbsoluteFill style={{ opacity: card }}>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 46%, rgba(16,16,21,0.35), rgba(16,16,21,0.9))" }} />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", paddingBottom: 200 }}>
            <div style={{ transform: `scale(${0.3 + sp * 0.7}) rotate(${(1 - sp) * -14}deg)`, filter: `drop-shadow(0 0 ${30 + kp * 30}px rgba(255,23,43,0.55))` }}>
              {logo && <Img src={staticFile(logo)} style={{ width: 560 }} />}
            </div>
            <div style={{
              fontFamily: FONT_DISPLAY, fontSize: 210, lineHeight: 0.95, color: C.red, marginTop: 30, opacity: sp2,
              transform: `skewX(-10deg) translateY(${(1 - sp2) * 60}px) scale(${1 + kp * 0.04})`,
              textShadow: `9px 9px 0 ${C.ink}, 0 0 50px rgba(255,23,43,0.6)`, WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", letterSpacing: 3,
            } as React.CSSProperties}>QUE TARDE</div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: C.cream, opacity: flash, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};
