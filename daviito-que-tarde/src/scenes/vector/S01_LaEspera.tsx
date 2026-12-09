import React from "react";
import { useCurrentFrame } from "remotion";
import { Layer, Scene3D } from "../../components/Camera";
import { DaviitoFront, WomanBackWalk } from "../../components/Characters";
import { Candle, Curtain, Defs, Particles } from "../../components/FX";
import { Skyline } from "../../components/Barcelona";
import { C } from "../../theme";
import { lerpK } from "../../lib/ease";
import { kickPulse } from "../../lib/sync";
import { fbm } from "../../lib/noise";

/** ESCENA 01 — LA ESPERA (00:00–00:05) */
export const S01: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame() - offset; // local frame, 0 = scene start
  const g = f; // global frame (scene starts at 0)
  const kp = kickPulse(g + 0);
  // woman walks away toward the door light
  const wk = lerpK(f, [0, 120], [0, 1]);
  const wx = lerpK(f, [0, 120], [790, 930]);
  const ws = lerpK(f, [0, 120], [0.62, 0.36]);
  const wo = lerpK(f, [95, 128], [1, 0]);
  const doorLight = lerpK(f, [100, 135], [1, 0.25]);
  return (
    <Scene3D keys={[{ f: -10, x: 0, y: -20, zoom: 1.0, focus: 0.8 }, { f: 160, x: 10, y: 150, zoom: 1.42, focus: 0.8 }]}>
      {/* L0: night window, Barcelona skyline */}
      <Layer depth={0.12}>
        <Defs />
        <rect width={1080} height={1920} fill={C.navyDeep} />
        <defs><radialGradient id="s1wall" cx="0.5" cy="0.75" r="0.7"><stop offset="0" stopColor="#3a1f22" /><stop offset="1" stopColor="#0B1424" stopOpacity="0" /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#s1wall)" />
        <rect x={140} y={180} width={600} height={1000} fill={C.navy} />
        <clipPath id="s1win"><path d="M160,1180 L160,480 A280,280 0 0 1 720,480 L720,1180 Z" /></clipPath>
        <g clipPath="url(#s1win)">
          <rect x={140} y={180} width={620} height={1000} fill="url(#s1sky)" />
          <defs>
            <linearGradient id="s1sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B1424" /><stop offset="1" stopColor={C.navyMid} /></linearGradient>
          </defs>
          <circle cx={560} cy={420} r={58} fill={C.cream} />
          <circle cx={560} cy={420} r={130} fill={C.cream} opacity={0.12} filter="url(#softGlow)" />
          <g transform="translate(40 0) scale(0.7) translate(80 420)"><Skyline y={1080} color="#0a1220" lights={C.orangeSoft} t={g} /></g>
          <Particles kind="dust" n={30} t={g} seed={3} area={[160, 200, 560, 980]} speed={0.3} />
        </g>
        <path d="M160,1180 L160,480 A280,280 0 0 1 720,480 L720,1180" fill="none" stroke={C.ink} strokeWidth={22} />
        <path d="M440,200 L440,1180 M160,800 L720,800" stroke={C.ink} strokeWidth={10} />
      </Layer>
      {/* L1: door with warm hallway light + wall */}
      <Layer depth={0.3}>
        <defs><linearGradient id="s1door" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={C.orangeSoft} /><stop offset="0.6" stopColor={C.orange} /><stop offset="1" stopColor={C.redDeep} /></linearGradient></defs>
        <rect x={800} y={420} width={280} height={900} fill="url(#s1door)" opacity={0.9 * doorLight} />
        <rect x={800} y={420} width={280} height={900} fill={C.cream} opacity={0.25 * doorLight} filter="url(#softGlow)" />
        <path d={`M800,1320 L600,1920 L1080,1920 L1080,1320 Z`} fill={C.orange} opacity={0.18 * doorLight} />
        <rect x={792} y={412} width={296} height={916} fill="none" stroke={C.ink} strokeWidth={14} />
        <Curtain x={90} y={150} w={160} h={1100} t={g} color="#2a1018" shade="#160810" light={C.red} wind={0.5} seed={2} />
        <Curtain x={630} y={150} w={160} h={1100} t={g + 40} color="#2a1018" shade="#160810" light={C.red} wind={0.5} seed={5} />
      </Layer>
      {/* L2: the woman walking away */}
      <Layer depth={0.45}>
        <g opacity={wo} transform={`translate(${wx} ${760 + (1 - ws) * 330}) scale(${ws}) translate(-300 0)`}>
          <WomanBackWalk t={g} phase={wk * Math.PI * 7} light={{ rim: C.orange }} />
        </g>
      </Layer>
      {/* L3: DAVIITO */}
      <Layer depth={0.8}>
        <Defs />
        <g transform="translate(222 850) scale(1.06)">
          <DaviitoFront t={g} look={lerpK(f, [0, 60, 100], [0, 1.2, 0])} light={{ rim: C.orange, shadow: 0.5 }} sad={1} />
        </g>
        {/* candle key light on his face */}
        <ellipse cx={540} cy={1250} rx={420} ry={260} fill={C.orange} opacity={0.12 + kp * 0.05 + fbm(g / 5, 2) * 0.03} filter="url(#softGlow)" style={{ mixBlendMode: "screen" }} />
      </Layer>
      {/* L4: dinner table for two (foreground) */}
      <Layer depth={1.15}>
        <Defs />
        <path d="M-60,1440 L1140,1440 L1180,1960 L-100,1960 Z" fill={C.cream} stroke={C.ink} strokeWidth={6} />
        <path d="M-60,1440 L1140,1440 L1142,1470 L-62,1470 Z" fill="#e8d6bd" />
        <path d="M-80,1700 C200,1680 900,1680 1160,1700 L1180,1960 L-100,1960 Z" fill={C.navy} opacity={0.25} />
        {/* plates */}
        {[300, 780].map((x, i) => (
          <g key={i}>
            <ellipse cx={x} cy={1560 + i * 40} rx={150} ry={44} fill="#fff9ef" stroke={C.ink} strokeWidth={5} />
            <ellipse cx={x} cy={1560 + i * 40} rx={98} ry={26} fill="none" stroke="#d9c7ad" strokeWidth={4} />
          </g>
        ))}
        {/* wine glasses with travelling highlight */}
        {[{ x: 150, y: 1500 }, { x: 930, y: 1540 }].map((p, i) => {
          const hl = (g * 1.2 + i * 40) % 120;
          return (
            <g key={i} transform={`translate(${p.x} ${p.y})`}>
              <path d="M-44,-170 C-48,-100 -30,-60 0,-56 C30,-60 48,-100 44,-170 Z" fill={C.cream} opacity={0.18} stroke={C.ink} strokeWidth={4} />
              <path d="M-40,-120 C-36,-80 -24,-62 0,-60 C24,-62 36,-80 40,-120 Z" fill={C.redDeep} opacity={0.85} />
              <path d={`M-30,${-160 + hl * 0.8} L-26,${-130 + hl * 0.8}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
              <path d="M0,-56 L0,0 M-30,4 L30,4" stroke={C.ink} strokeWidth={5} />
              <circle cx={22} cy={-140} r={5 + kp * 3} fill="#fff" opacity={0.7} />
            </g>
          );
        })}
        <Candle x={480} y={1520} h={150} t={g} seed={1} />
        <Candle x={600} y={1530} h={110} t={g} seed={2} />
        <Candle x={720} y={1515} h={180} t={g} seed={3} s={0.9} />
        {/* rose in a small vase + scattered petals */}
        <g transform="translate(300 1440)">
          {[{ x: -120, y: 150, r: 20 }, { x: 60, y: 190, r: -30 }, { x: 260, y: 230, r: 50 }, { x: 420, y: 170, r: 10 }, { x: -40, y: 260, r: 80 }].map((p, i) => (
            <path key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.r + fbm(g / 80, i) * 4})`} d="M0,-14 C12,-10 14,8 0,14 C-14,8 -12,-10 0,-14 Z" fill={C.red} stroke={C.ink} strokeWidth={2} />
          ))}
        </g>
      </Layer>
      {/* L5: foreground petals drifting (out of focus) */}
      <Layer depth={1.7}>
        <Particles kind="petal" n={7} t={g} seed={7} speed={0.8} size={2.2} />
      </Layer>
    </Scene3D>
  );
};
