import React from "react";
import { Img, staticFile } from "remotion";
import { Scene3D } from "../../components/Camera";
import { PlateImg, PlatePlane, PlateSvg, layerOf, pt, pts } from "../../components/ImageScene";
import { Defs, Particles } from "../../components/FX";
import { C } from "../../theme";
import { kickPulse } from "../../lib/sync";
import { fbm, snoise } from "../../lib/noise";
import m from "../../../public/images/scenes/s04_arrepentimiento/manifest.json";
import { SceneProps, breath, useClock } from "./common";
import type { Manifest } from "../../components/ImageScene";

const M = m as Manifest;

/** ESCENA 04 — EL ARREPENTIMIENTO: phone light, tears, rack focus her -> him -> her */
export const I04: React.FC<SceneProps> = (props) => {
  const { f, g, len } = useClock(props);
  const kp = kickPulse(g);
  const flick = 0.8 + snoise(g / 2.2, 3) * 0.12 + kp * 0.15;
  const [px, py] = pt(M, "phone");
  const [lx, ly] = pt(M, "lamp");
  return (
    <Scene3D
      keys={[
        { f: -12, focus: 1.0, zoom: 1.04, x: 30, y: 20 },
        { f: Math.round(len * 0.42), focus: 1.0 },
        { f: Math.round(len * 0.55), focus: 0.5, zoom: 1.1, x: -60 },
        { f: Math.round(len * 0.78), focus: 0.5 },
        { f: Math.round(len * 0.92), focus: 1.0, zoom: 1.16, x: 40, y: -40 },
        { f: len + 12, focus: 1.0, zoom: 1.18 },
      ]}
      handheld={1.5}
    >
      <PlatePlane depth={M.bgDepth} blurScale={12}>
        <Img src={staticFile(M.bg)} style={{ position: "absolute", width: 1296, height: 2304 }} />
        <PlateSvg>
          <Defs />
          <circle cx={lx} cy={ly} r={200} fill={C.red} opacity={0.25 + kp * 0.25} filter="url(#softGlow)" style={{ mixBlendMode: "screen" }} />
        </PlateSvg>
      </PlatePlane>
      <PlatePlane depth={0.5} blurScale={12}>
        <PlateImg l={layerOf(M, "man")} transform={breath(g, 0.2, 0.004)} />
      </PlatePlane>
      <PlatePlane depth={1.0} blurScale={12}>
        <PlateImg l={layerOf(M, "woman")} transform={`${breath(g, 0.32, 0.006)} translateX(${snoise(g / 3, 9) * 1.2}px)`} />
        <PlateSvg>
          <Defs />
          {/* screen light: on the phone, her chest and face */}
          <g style={{ mixBlendMode: "screen" }}>
            <circle cx={px} cy={py} r={230} fill="#8fc4ff" opacity={0.4 * flick} filter="url(#softGlow)" />
            <ellipse cx={px - 120} cy={py - 380} rx={260} ry={300} fill="#8fc4ff" opacity={0.12 * flick} filter="url(#softGlow)" />
          </g>
          {/* tear glints running down */}
          {pts(M, "tears").map(([x, y], i) => {
            const k = ((g + i * 19) % 46) / 46;
            return (
              <g key={i} opacity={Math.sin(k * Math.PI)}>
                <ellipse cx={x + fbm(g / 10, i) * 2} cy={y + k * 70} rx={4} ry={8} fill="#ffffff" filter="url(#glow3)" />
                <circle cx={x - 2} cy={y + k * 70 - 3} r={1.6} fill="#fff" />
              </g>
            );
          })}
        </PlateSvg>
      </PlatePlane>
      <PlatePlane depth={1.5} blurScale={4}>
        <PlateSvg><Particles kind="dust" n={30} t={g} seed={44} speed={0.25} size={1.6} color="#cfe3ff" area={[0, 0, 1296, 2304]} /></PlateSvg>
      </PlatePlane>
    </Scene3D>
  );
};
