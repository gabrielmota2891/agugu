import React from "react";
import { useCurrentFrame } from "remotion";
import { Layer, Scene3D } from "../../components/Camera";
import { DaviitoLying, WomanLying } from "../../components/Characters";
import { Defs, Heart, Particles } from "../../components/FX";
import { C } from "../../theme";
import { lerpK } from "../../lib/ease";
import { kickPulse } from "../../lib/sync";
import { fbm } from "../../lib/noise";

/** ESCENA 02 — EL AMOR ROTO (00:05–00:10). Top-down shot, back to back. */
export const S02: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame() - offset;
  const g = f + 150;
  const kp = kickPulse(g);
  const brA = Math.sin((g / 30) * Math.PI * 2 * 0.22);
  const brB = Math.sin((g / 30) * Math.PI * 2 * 0.26 + 2);
  const crack = lerpK(f, [10, 135], [0, 1]);
  // moonlight patch through the window, curtain shadows wave across it
  const curtainShadow = (i: number) => fbm(g / 35 + i * 0.7, 20 + i) * 40;
  return (
    <Scene3D keys={[{ f: -10, zoom: 1.18, rot: -4, y: 40 }, { f: 160, zoom: 1.0, rot: 3, y: -20 }]} handheld={0.5}>
      {/* L0: floor */}
      <Layer depth={0.3}>
        <Defs />
        <rect x={-300} y={-300} width={1680} height={2520} fill="#0d1626" />
        {Array.from({ length: 26 }, (_, i) => (
          <line key={i} x1={-300} y1={-300 + i * 100} x2={1380} y2={-300 + i * 100} stroke="#09101c" strokeWidth={6} />
        ))}
      </Layer>
      {/* L1: bed */}
      <Layer depth={0.6}>
        <rect x={60} y={170} width={960} height={1620} rx={30} fill="#1a2438" stroke={C.ink} strokeWidth={8} />
        <rect x={40} y={120} width={1000} height={110} rx={20} fill="#2a1a20" stroke={C.ink} strokeWidth={8} />
        <rect x={100} y={260} width={420} height={260} rx={60} fill="#cfd6e4" stroke={C.ink} strokeWidth={5} />
        <rect x={560} y={260} width={420} height={260} rx={60} fill="#cfd6e4" stroke={C.ink} strokeWidth={5} />
        <path d="M140,300 C200,340 380,330 470,300 M600,300 C700,340 860,330 940,300" stroke="#9aa7c0" strokeWidth={4} fill="none" />
      </Layer>
      {/* L2: the couple + blanket (breathing) */}
      <Layer depth={0.75}>
        <Defs />
        {/* him (left, facing outward/left) */}
        <g transform="translate(530 250) scale(-1.05 1.05)">
          <DaviitoLying t={g} light={{ shadow: 0.55 }} />
        </g>
        {/* her (right, facing outward/right) */}
        <g transform="translate(1150 250) scale(-1.05 1.05)">
          <WomanLying t={g} light={{ shadow: 0.5 }} />
        </g>
        {/* blanket with two body lumps */}
        <g>
          <path d={`M70,560 C200,${520 - brA * 8} 420,${520 - brA * 8} 520,580 C640,${520 - brB * 8} 860,${520 - brB * 8} 1010,560 L1010,1790 L70,1790 Z`} fill="#8e1b28" stroke={C.ink} strokeWidth={7} />
          <path d={`M300,560 C${280 + brA * 4},900 ${300 + brA * 6},1300 280,1700`} stroke="#5d0f19" strokeWidth={24} fill="none" opacity={0.7} />
          <path d={`M780,560 C${800 + brB * 4},900 ${780 + brB * 6},1300 800,1700`} stroke="#5d0f19" strokeWidth={24} fill="none" opacity={0.7} />
          <path d="M520,600 C530,900 510,1300 530,1780" stroke={C.ink} strokeWidth={10} fill="none" opacity={0.6} />
          <path d={`M90,600 C200,${560 - brA * 6} 400,${560 - brA * 6} 500,610`} stroke={C.red} strokeWidth={8} fill="none" opacity={0.8} />
          <path d={`M580,610 C700,${560 - brB * 6} 880,${560 - brB * 6} 990,600`} stroke={C.red} strokeWidth={8} fill="none" opacity={0.8} />
        </g>
      </Layer>
      {/* L3: moonlight through the window + animated curtain shadows */}
      <Layer depth={0.75} style={{ mixBlendMode: "screen" }}>
        <defs>
          <mask id="s2moon">
            <rect x={-300} y={-300} width={1680} height={2520} fill="black" />
            <path d="M-100,700 L760,380 L1100,1500 L240,1820 Z" fill="white" filter="url(#glow8)" />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M${60 + i * 200 + curtainShadow(i)},${640 - i * 70} L${120 + i * 200 + curtainShadow(i) * 1.6},${620 - i * 70} L${470 + i * 200 + curtainShadow(i) * 2.2},${1760 - i * 75} L${400 + i * 200 + curtainShadow(i) * 1.8},${1780 - i * 75} Z`} fill="black" filter="url(#glow8)" />
            ))}
          </mask>
        </defs>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#6f8fd0" opacity={0.42} mask="url(#s2moon)" />
      </Layer>
      {/* L4: floating heart, cracking */}
      <Layer depth={1.35}>
        <Defs />
        <Heart x={540} y={1060 + fbm(g / 40, 3) * 18} s={1.55} crack={crack} glow={0.6 + kp * 0.4} pulse={kp} t={g} />
      </Layer>
      <Layer depth={1.6}>
        <Particles kind="dust" n={40} t={g} seed={12} speed={0.4} color="#bcd0ff" size={1.6} />
      </Layer>
    </Scene3D>
  );
};
