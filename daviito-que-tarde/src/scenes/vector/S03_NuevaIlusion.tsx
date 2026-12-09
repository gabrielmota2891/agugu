import React from "react";
import { useCurrentFrame } from "remotion";
import { Layer, Scene3D } from "../../components/Camera";
import { DaviitoProfile, WomanProfile } from "../../components/Characters";
import { Defs, Particles, Rays, Steam } from "../../components/FX";
import { Facade, Skyline } from "../../components/Barcelona";
import { C } from "../../theme";
import { lerpK } from "../../lib/ease";
import { kickPulse } from "../../lib/sync";
import { fbm } from "../../lib/noise";

const mixHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
};

/** ESCENA 03 — UNA NUEVA ILUSIÓN (00:10–00:15). Café in Barcelona, cold -> warm. */
export const S03: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame() - offset;
  const g = f + 300;
  const kp = kickPulse(g);
  const warm = lerpK(f, [0, 120], [0, 1]);
  const skyTop = mixHex("#182B49", "#FF9345", warm * 0.55);
  const skyBot = mixHex("#25406B", "#FFC48F", warm);
  const wall = mixHex("#4a5a78", "#e9b98d", warm);
  const wallShade = mixHex("#25324a", "#a8634a", warm);
  const glow = lerpK(f, [10, 120], [0.1, 1]) * (0.85 + kp * 0.3);
  return (
    <Scene3D keys={[{ f: -10, x: -70, zoom: 1.06 }, { f: 160, x: 70, zoom: 1.12, y: 20 }]}>
      <Layer depth={0.05}>
        <Defs />
        <defs>
          <linearGradient id="s3sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyTop} /><stop offset="1" stopColor={skyBot} /></linearGradient>
        </defs>
        <rect x={-200} y={-200} width={1480} height={2320} fill="url(#s3sky)" />
        <circle cx={820} cy={520} r={90} fill={C.cream} opacity={0.6 + warm * 0.4} />
        <circle cx={820} cy={520} r={260} fill={C.orange} opacity={0.35 * warm} filter="url(#softGlow)" />
      </Layer>
      <Layer depth={0.12}>
        <Skyline y={900} color={mixHex("#22324f", "#b85b45", warm)} t={g} />
      </Layer>
      <Layer depth={0.35}>
        <Facade x={-160} y={520} w={560} h={1000} wall={wall} shade={wallShade} floors={4} />
        <Facade x={700} y={440} w={560} h={1100} wall={mixHex("#3e4d68", "#f0c79a", warm)} shade={wallShade} floors={4} />
        <rect x={-200} y={1500} width={1480} height={600} fill={mixHex("#1d2638", "#6b3a2c", warm)} />
        {/* café awning */}
        <path d="M380,560 L720,560 L760,660 L340,660 Z" fill={C.red} stroke={C.ink} strokeWidth={5} />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${340 + i * 70},660 a35,26 0 0 0 70,0`} fill={i % 2 ? C.cream : C.red} stroke={C.ink} strokeWidth={4} />)}
      </Layer>
      <Layer depth={0.6}>
        <Rays x={900} y={300} t={g} color={C.orangeSoft} n={7} angle={125} spread={40} opacity={0.12 + warm * 0.18} />
      </Layer>
      {/* L: the couple */}
      <Layer depth={1.0}>
        <Defs />
        <g transform="translate(-50 860)"><DaviitoProfile t={g} heartGlow={glow} smile={warm} light={{ rim: C.orange, shadow: 0.45 - warm * 0.15 }} /></g>
        <g transform="translate(570 860)"><WomanProfile t={g} smile={0.4 + warm * 0.6} light={{ rim: C.orange, shadow: 0.35 - warm * 0.1 }} /></g>
        {/* bistro table + cups */}
        <path d="M120,1650 L960,1650 L960,1680 L120,1680 Z" fill="#d9d3c7" stroke={C.ink} strokeWidth={5} />
        <path d="M520,1680 L560,1680 L580,1920 L500,1920 Z" fill="#2a2a32" stroke={C.ink} strokeWidth={4} />
        {[{ x: 470, s: 1 }, { x: 640, s: 2 }].map((c) => (
          <g key={c.s}>
            <ellipse cx={c.x} cy={1652} rx={62} ry={14} fill={C.cream} stroke={C.ink} strokeWidth={4} />
            <path d={`M${c.x - 38},1560 L${c.x + 38},1560 L${c.x + 30},1642 C${c.x + 20},1652 ${c.x - 20},1652 ${c.x - 30},1642 Z`} fill={C.cream} stroke={C.ink} strokeWidth={4} />
            <path d={`M${c.x + 36},1578 C${c.x + 66},1580 ${c.x + 64},1620 ${c.x + 32},1622`} stroke={C.ink} strokeWidth={6} fill="none" />
            <ellipse cx={c.x} cy={1562} rx={36} ry={8} fill="#4a2a1a" />
            <rect x={c.x + 18} y={1572} width={6} height={52} fill="#fff" opacity={0.5 + 0.5 * Math.sin(g / 8 + c.s)} />
            <Steam x={c.x} y={1550} t={g} seed={c.s} />
          </g>
        ))}
      </Layer>
      {/* foreground: plane-tree leaves (hanging branch, out of focus) */}
      <Layer depth={1.6}>
        <g transform={`rotate(${fbm(g / 50, 2) * 3} 1080 0)`}>
          {Array.from({ length: 16 }, (_, i) => (
            <g key={i} transform={`translate(${700 + (i % 8) * 50 + fbm(g / 40, i) * 10} ${-40 + Math.floor(i / 8) * 130 + (i % 3) * 30}) rotate(${i * 37 + fbm(g / 30, i) * 10})`}>
              <path d="M0,-60 C40,-40 50,30 0,60 C-50,30 -40,-40 0,-60 Z" fill={i % 2 ? "#3c6b3f" : "#2d5531"} stroke={C.ink} strokeWidth={4} />
            </g>
          ))}
        </g>
        <Particles kind="leaf" n={8} t={g} seed={31} speed={1.2} size={1.4} wind={1.2} />
      </Layer>
      <Layer depth={1.2}>
        {/* sun glints / lens flare */}
        <g style={{ mixBlendMode: "screen" }} opacity={warm}>
          {[0.2, 0.45, 0.7].map((k, i) => (
            <circle key={i} cx={820 - k * 600} cy={520 + k * 900} r={30 + i * 22} fill={i === 1 ? C.red : C.orangeSoft} opacity={0.18} />
          ))}
        </g>
      </Layer>
    </Scene3D>
  );
};
