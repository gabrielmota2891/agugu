import React from "react";
import { Img, staticFile } from "remotion";
import { Scene3D } from "../../components/Camera";
import { PlateImg, PlatePlane, PlateSvg, layerOf, pt, pts } from "../../components/ImageScene";
import { Defs, Particles } from "../../components/FX";
import { C } from "../../theme";
import { lerpK } from "../../lib/ease";
import { kickPulse } from "../../lib/sync";
import { fbm, rand } from "../../lib/noise";
import m from "../../../public/images/scenes/s01_la_espera/manifest.json";
import { SceneProps, breath, useClock } from "./common";
import type { Manifest } from "../../components/ImageScene";

const M = m as Manifest;

/** ESCENA 01 — LA ESPERA: slow push-in to his face while the ex walks away behind the glass */
export const I01: React.FC<SceneProps> = (props) => {
  const { f, g, len } = useClock(props);
  const kp = kickPulse(g);
  const flames = pts(M, "flames");
  const [lx, ly] = pt(M, "lamp");
  const city = pt(M, "city");
  // the ex: starts in front of the window, walks away (smaller, to the right, fades)
  const exK = lerpK(f, [0, len * 0.8], [0, 1]);
  const exS = 0.95 - exK * 0.45;
  const exX = 900 + exK * 150;
  const exY = 560 + exK * 120;
  const exO = lerpK(f, [0, 8, len * 0.6, len * 0.82], [0, 0.95, 0.9, 0]);
  const step = Math.sin(f / 5) * 4 * (1 - exK);
  return (
    <Scene3D keys={[{ f: -12, x: 40, y: 40, zoom: 1.0, focus: 0.85 }, { f: len + 12, x: -150, y: -250, zoom: 1.3, focus: 0.85 }]} handheld={0.6}>
      <PlatePlane depth={M.bgDepth} blurScale={5}>
        <Img src={staticFile(M.bg)} style={{ position: "absolute", width: 1296, height: 2304 }} />
        <PlateSvg>
          <Defs />
          {/* city lights twinkle behind the window */}
          {Array.from({ length: 46 }, (_, i) => {
            const x = city[0] + rand(i, 1) * (city[2] - city[0]);
            const y = city[1] + 120 + rand(i, 2) * (city[3] - city[1] - 120);
            return <circle key={i} cx={x} cy={y} r={2 + rand(i, 3) * 3} fill={C.orangeSoft} opacity={0.25 + 0.6 * Math.max(0, Math.sin(g / (8 + rand(i, 4) * 10) + i))} />;
          })}
          <circle cx={lx} cy={ly + 20} r={170 + fbm(g / 9, 2) * 14} fill={C.orange} opacity={0.28} filter="url(#softGlow)" style={{ mixBlendMode: "screen" }} />
        </PlateSvg>
      </PlatePlane>
      {/* the ex walking away (cut out from the official storyboard) */}
      <PlatePlane depth={0.45} blurScale={5}>
        <Img src={staticFile("images/characters/ex_walking.png")} style={{
          position: "absolute", left: exX, top: exY + step, width: 435 * exS * 1.05, height: 837 * exS * 1.05,
          opacity: exO, filter: "brightness(0.8) saturate(0.9) blur(1.5px)", transform: `rotate(${Math.sin(f / 5) * 1.2}deg)`,
        }} />
      </PlatePlane>
      <PlatePlane depth={0.85}>
        <PlateImg l={layerOf(M, "man")} transform={breath(g)} />
      </PlatePlane>
      <PlatePlane depth={1.25} blurScale={4}>
        <PlateImg l={layerOf(M, "table")} />
        <PlateSvg>
          <Defs />
          {flames.map(([x, y], i) => {
            const fl = fbm(g / 5, i + 1);
            return (
              <g key={i} style={{ mixBlendMode: "screen" }}>
                <circle cx={x} cy={y + 30} r={150 + fl * 25 + kp * 40} fill={C.orange} opacity={0.3 + kp * 0.15} filter="url(#softGlow)" />
                <ellipse cx={x + fl * 3} cy={y - 6} rx={9 + fl * 2} ry={24 + fl * 6} fill={C.cream} opacity={0.75} filter="url(#glow3)" />
              </g>
            );
          })}
          {pts(M, "glasses").map(([x, y], i) => {
            const k = ((g + i * 40) % 110) / 110;
            return <rect key={i} x={x - 40 + k * 70} y={y - 120} width={7} height={90} fill="#fff" opacity={0.55 * Math.sin(k * Math.PI)} transform={`rotate(14 ${x} ${y})`} filter="url(#glow3)" />;
          })}
        </PlateSvg>
      </PlatePlane>
      <PlatePlane depth={1.6} blurScale={4}>
        <PlateSvg>
          <Particles kind="petal" soft n={8} t={g} seed={7} speed={0.7} size={2} area={[0, -100, 1296, 2400]} />
          <Particles kind="dust" n={40} t={g} seed={8} speed={0.25} size={1.6} color={C.orangeSoft} area={[0, 0, 900, 1400]} />
        </PlateSvg>
      </PlatePlane>
    </Scene3D>
  );
};
