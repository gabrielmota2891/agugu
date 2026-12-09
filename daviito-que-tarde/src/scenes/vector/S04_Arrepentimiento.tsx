import React from "react";
import { useCurrentFrame } from "remotion";
import { Layer, Scene3D } from "../../components/Camera";
import { WomanCloseUp } from "../../components/Characters";
import { Defs, Particles, HEART_PATH } from "../../components/FX";
import { C } from "../../theme";
import { lerpK } from "../../lib/ease";
import { kickPulse } from "../../lib/sync";
import { fbm, snoise } from "../../lib/noise";

/** ESCENA 04 — EL ARREPENTIMIENTO (00:15–00:20). Rack focus: phone -> her -> him. */
export const S04: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame() - offset;
  const g = f + 450;
  const kp = kickPulse(g);
  const flick = 0.85 + snoise(g / 2, 3) * 0.08;
  const tear = lerpK(f, [55, 125], [0, 1]);
  const scroll = lerpK(f, [0, 40], [0, -140]);
  return (
    <Scene3D
      keys={[
        { f: -10, focus: 1.9, zoom: 1.0, y: 0 },
        { f: 38, focus: 1.9 },
        { f: 58, focus: 1.0, zoom: 1.08, y: -40 },
        { f: 112, focus: 1.0 },
        { f: 132, focus: 0.35, zoom: 1.14, y: -60 },
        { f: 160, focus: 0.35, zoom: 1.16 },
      ]}
      handheld={1.4}
    >
      {/* far: him in the hallway doorway, backlit */}
      <Layer depth={0.35} blurScale={9}>
        <Defs />
        <rect x={-200} y={-200} width={1480} height={2320} fill="#0a0f1c" />
        <rect x={660} y={360} width={300} height={900} fill={C.orange} opacity={0.75} />
        <rect x={660} y={360} width={300} height={900} fill={C.orangeSoft} opacity={0.5} filter="url(#softGlow)" />
        <g transform="translate(700 520) scale(0.42)">
          {/* silhouette of DAVIITO (curly hair, shoulders) */}
          <path d="M150,300 C170,262 230,246 300,246 C370,246 430,262 450,300 C470,400 468,520 452,620 L470,1300 L130,1300 L148,620 C132,520 130,400 150,300 Z" fill={C.ink} />
          <path d="M262,170 L338,170 L344,252 L256,252 Z" fill={C.ink} />
          <path d="M228,104 C222,60 260,30 300,30 C340,30 378,60 372,104 L366,166 C350,186 250,186 234,166 Z" fill={C.ink} />
          {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={232 + (i % 7) * 23} cy={40 + Math.floor(i / 7) * 26 + (i % 2) * 8} r={22} fill={C.ink} />)}
          <path d="M452,300 C470,400 468,520 452,620" stroke={C.orangeSoft} strokeWidth={6} fill="none" />
        </g>
        <path d="M660,1260 L360,1920 L1200,1920 L960,1260 Z" fill={C.orange} opacity={0.12} />
      </Layer>
      {/* mid: her close-up, phone-lit */}
      <Layer depth={1.0}>
        <Defs />
        <g transform="translate(-30 380) scale(1.6)">
          <WomanCloseUp t={g} tear={tear} glow={flick} light={{ rim: C.orange, shadow: 0.55 }} />
        </g>
        <ellipse cx={420} cy={1300} rx={380} ry={300} fill="#a9d4ff" opacity={0.14 * flick + kp * 0.04} filter="url(#softGlow)" style={{ mixBlendMode: "screen" }} />
      </Layer>
      {/* near: the phone with the photo that reveals everything */}
      <Layer depth={1.9} blurScale={6}>
        <Defs />
        <g transform={`translate(${560 + fbm(g / 30, 4) * 8} ${1330 + fbm(g / 35, 5) * 6}) rotate(-8)`}>
          <circle cx={0} cy={200} r={360} fill="#a9d4ff" opacity={0.22 * flick} filter="url(#softGlow)" />
          <rect x={-200} y={-20} width={400} height={760} rx={50} fill={C.ink} stroke="#2a2a35" strokeWidth={6} />
          <clipPath id="s4scr"><rect x={-180} y={0} width={360} height={720} rx={36} /></clipPath>
          <g clipPath="url(#s4scr)">
            <rect x={-180} y={0} width={360} height={720} fill="#e8f1ff" opacity={flick} />
            <g transform={`translate(0 ${scroll})`}>
              {/* photo: him + the other woman under the café awning, a heart between them */}
              <rect x={-160} y={60} width={320} height={320} rx={14} fill={C.orange} />
              <rect x={-160} y={60} width={320} height={110} fill={C.red} />
              <circle cx={-50} cy={250} r={46} fill={C.ink} />
              {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-82 + (i % 4) * 22} cy={206 + Math.floor(i / 4) * 16} r={16} fill={C.ink} />)}
              <path d="M-120,380 C-110,300 10,300 20,380 Z" fill={C.ink} />
              <circle cx={60} cy={255} r={42} fill="#5a2416" />
              <path d="M10,380 C20,300 120,300 130,380 Z" fill={C.cream} />
              <path d={HEART_PATH} transform="translate(8 160) scale(0.35)" fill={C.red} stroke={C.cream} strokeWidth={6} />
              {/* chat bubbles */}
              <rect x={-150} y={410} width={240} height={70} rx={30} fill="#ffffff" stroke="#c9d6ea" strokeWidth={3} />
              <rect x={-130} y={432} width={160} height={10} rx={5} fill="#8aa0c0" />
              <rect x={-130} y={452} width={110} height={10} rx={5} fill="#8aa0c0" />
              <rect x={-20} y={510} width={170} height={64} rx={30} fill={C.red} />
              <path d={HEART_PATH} transform="translate(64 542) scale(0.16)" fill={C.cream} />
              <rect x={-150} y={600} width={200} height={64} rx={30} fill="#ffffff" stroke="#c9d6ea" strokeWidth={3} />
              <rect x={-130} y={624} width={150} height={10} rx={5} fill="#8aa0c0" />
            </g>
          </g>
          {/* thumb holding the phone (simple, kept small) */}
          <path d="M200,420 C250,430 262,500 236,540 C220,560 196,556 190,530 Z" fill={C.skinLight} stroke={C.ink} strokeWidth={5} />
        </g>
      </Layer>
      <Layer depth={1.4}>
        <Particles kind="dust" n={26} t={g} seed={44} speed={0.25} color="#cfe3ff" size={1.5} />
      </Layer>
    </Scene3D>
  );
};
