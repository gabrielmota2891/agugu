import React from "react";
import { Easing, Img, interpolate, staticFile } from "remotion";
import { Scene3D } from "../../components/Camera";
import { PlateImg, PlatePlane, PlateSvg, layerOf, pt } from "../../components/ImageScene";
import { Defs, Particles } from "../../components/FX";
import { C } from "../../theme";
import { A, kickPulse } from "../../lib/sync";
import { fbm } from "../../lib/noise";
import m from "../../../public/images/scenes/s05_la_maleta/manifest.json";
import { SceneProps, breath, useClock } from "./common";
import type { Manifest } from "../../components/ImageScene";

const M = m as Manifest;
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * ESCENA 05 — LA MALETA. The source image shows the lid open, so the "closing" is staged
 * cinematically: glass light sweeps, then on the downbeat a lock flash + impact punch-in.
 */
export const I05: React.FC<SceneProps> = (props) => {
  const { f, g, len } = useClock(props);
  const kp = kickPulse(g);
  const lockG = Math.round((A.downbeats.find((d) => d * 30 > props.start + 20) ?? props.start / 30 + 2.4) * 30);
  const lockF = lockG - props.start;
  const lock = f >= lockF ? interpolate(f, [lockF, lockF + 16], [1, 0], cl) : 0;
  const [hx, hy] = pt(M, "heart");
  const s = pt(M, "suitcase");
  const sweep = ((g % 75) / 75) * 1.6 - 0.3;
  const settle = interpolate(f, [0, lockF], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  return (
    <Scene3D
      keys={[{ f: -12, zoom: 1.16, y: 120, x: 40, focus: 0.9 }, { f: lockF - 1, zoom: 1.02, y: 30, x: 0 }, { f: lockF + 3, zoom: 1.1, y: 60 }, { f: len + 12, zoom: 1.06, y: 0, x: -30 }]}
      shake={lock}
    >
      <PlatePlane depth={M.bgDepth} blurScale={6}>
        <Img src={staticFile(M.bg)} style={{ position: "absolute", width: 1296, height: 2304 }} />
      </PlatePlane>
      <PlatePlane depth={0.45} blurScale={8}>
        <PlateImg l={layerOf(M, "woman")} transform={`translateX(${fbm(g / 25, 2) * 4}px)`} />
      </PlatePlane>
      <PlatePlane depth={0.85}>
        <PlateImg l={layerOf(M, "man")} transform={breath(g, 0.22, 0.005)} />
      </PlatePlane>
      <PlatePlane depth={1.15} blurScale={4}>
        <PlateImg l={layerOf(M, "suitcase")} />
        <PlateSvg>
          <Defs />
          <defs>
            <clipPath id="i5glass"><rect x={s[0]} y={s[1]} width={s[2] - s[0]} height={s[3] - s[1]} rx={40} /></clipPath>
            <linearGradient id="i5band" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.55" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* heart pulse inside the glass */}
          <g style={{ mixBlendMode: "screen" }}>
            <circle cx={hx} cy={hy} r={230 + kp * 70} fill={C.red} opacity={0.3 + kp * 0.35 + settle * 0.1} filter="url(#softGlow)" />
            <circle cx={hx + 20} cy={hy - 20} r={70} fill={C.orange} opacity={0.18 + kp * 0.25} filter="url(#softGlow)" />
          </g>
          {/* moving reflections on the acrylic */}
          <g clipPath="url(#i5glass)" style={{ mixBlendMode: "screen" }}>
            <rect x={s[0] + sweep * (s[2] - s[0])} y={s[1] - 200} width={150} height={s[3] - s[1] + 400} fill="url(#i5band)" transform={`rotate(22 ${s[0] + sweep * (s[2] - s[0])} ${(s[1] + s[3]) / 2})`} />
            <rect x={s[0] + (sweep - 0.18) * (s[2] - s[0])} y={s[1] - 200} width={40} height={s[3] - s[1] + 400} fill="url(#i5band)" transform={`rotate(22 ${s[0] + sweep * (s[2] - s[0])} ${(s[1] + s[3]) / 2})`} />
          </g>
          {/* lock flash on the downbeat */}
          {lock > 0 && <circle cx={hx + 80} cy={s[1] + 520} r={60 + (1 - lock) * 260} fill="none" stroke={C.cream} strokeWidth={10 * lock} opacity={lock} />}
        </PlateSvg>
      </PlatePlane>
      <PlatePlane depth={1.6} blurScale={4}>
        <PlateSvg>
          <Particles kind="dust" n={55} t={g} seed={55} speed={0.3} size={1.8} color={C.orangeSoft} area={[0, 0, 1296, 2304]} />
          <Particles kind="spark" n={14} t={g} seed={56} speed={0.6} size={0.9} color={C.red} area={[hx - 300, hy - 500, 600, 600]} />
        </PlateSvg>
      </PlatePlane>
      <PlatePlane depth={1.0}>
        <div style={{ position: "absolute", inset: 0, background: C.cream, opacity: lock * 0.45, mixBlendMode: "screen" }} />
      </PlatePlane>
    </Scene3D>
  );
};
