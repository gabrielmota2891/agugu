import React from "react";
import { useCurrentFrame } from "remotion";
import { Layer, Scene3D } from "../../components/Camera";
import { DaviitoFront } from "../../components/Characters";
import { Defs, Heart, Particles, Rays } from "../../components/FX";
import { Suitcase } from "../../components/Suitcase";
import { C } from "../../theme";
import { easeOut, lerpK } from "../../lib/ease";
import { kickPulse, A } from "../../lib/sync";
import { fbm } from "../../lib/noise";
import { Easing, interpolate } from "remotion";

/** ESCENA 05 — LA MALETA (00:20–00:25). The cracked heart goes into a glass suitcase. */
export const S05: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame() - offset;
  const g = f + 600;
  const kp = kickPulse(g);
  // the lid snaps shut exactly on the downbeat after the scene start (22.5 s in the master grid)
  const shutF = Math.round((A.downbeats.find((d) => d > 21) ?? 22.5) * 30) - 600;
  const close = interpolate(f, [shutF - 16, shutF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const lock = interpolate(f, [shutF, shutF + 14], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (f >= shutF ? 1 : 0);
  // heart travels from his chest (far) into the suitcase (near)
  const hk = lerpK(f, [0, shutF - 20], [0, 1], easeOut);
  const hx = interpolate(hk, [0, 1], [610, 540]);
  const hy = interpolate(hk, [0, 0.5, 1], [760, 900, 1180]);
  const hs = interpolate(hk, [0, 1], [0.5, 1.25]);
  return (
    <Scene3D keys={[{ f: -10, zoom: 1.12, y: -60, focus: 1 }, { f: shutF, zoom: 1.0, y: 0 }, { f: 160, zoom: 1.08, y: 30, x: -20 }]} shake={lock}>
      <Layer depth={0.25} blurScale={10}>
        <Defs />
        <rect x={-200} y={-200} width={1480} height={2320} fill={C.navyDeep} />
        <rect x={680} y={120} width={300} height={560} fill={C.navyMid} opacity={0.7} />
        <path d="M680,120 L980,120 L980,680 L680,680 Z M830,120 L830,680 M680,400 L980,400" stroke={C.ink} strokeWidth={14} fill="none" />
        <g transform="translate(310 360) scale(1.1)" opacity={0.85}>
          <DaviitoFront t={g} sad={1.3} light={{ rim: "#6f8fd0", shadow: 0.6 }} />
        </g>
      </Layer>
      <Layer depth={0.6}>
        <Rays x={830} y={200} t={g} color="#9fb8ff" n={5} angle={115} spread={30} opacity={0.16} />
      </Layer>
      {/* suitcase + heart */}
      <Layer depth={1.0}>
        <Defs />
        <ellipse cx={540} cy={1640} rx={420} ry={60} fill={C.ink} opacity={0.6} />
        <g transform={`translate(240 ${930 + Math.sin(g / 20) * 3})`}>
          <Suitcase w={600} h={700} close={close} t={g} sweep={g / 90} lock={lock}>
            {hk >= 0.999 && <Heart x={300} y={330} s={1.25} crack={1} glow={0.7 + kp * 0.5} pulse={kp} t={g} leak={0.6} seed={5} />}
          </Suitcase>
        </g>
        {hk < 0.999 && <Heart x={hx} y={hy} s={hs} crack={1} glow={0.8} pulse={kp} t={g} leak={0.8} seed={5} />}
        <circle cx={540} cy={1260} r={260} fill={C.red} opacity={0.12 + kp * 0.12} filter="url(#softGlow)" style={{ mixBlendMode: "screen" }} />
      </Layer>
      <Layer depth={1.5}>
        <Particles kind="dust" n={50} t={g} seed={55} speed={0.35} size={1.8} color={C.cream} />
        <Particles kind="spark" n={10} t={g} seed={56} speed={0.6} size={0.9} color={C.red} area={[300, 900, 500, 700]} />
      </Layer>
      <Layer depth={1.0}>
        <rect x={-200} y={-200} width={1480} height={2320} fill={C.cream} opacity={lock * 0.35} />
        <rect x={-200} y={-200} width={1480} height={2320} fill={C.red} opacity={fbm(g / 4, 3) * 0} />
      </Layer>
    </Scene3D>
  );
};
