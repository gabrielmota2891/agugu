import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Layer, Scene3D } from "../../components/Camera";
import { DaviitoWalkBack } from "../../components/Characters";
import { Defs, Heart, Particles, Rays } from "../../components/FX";
import { Skyline } from "../../components/Barcelona";
import { Suitcase } from "../../components/Suitcase";
import { Emblem, Wordmark } from "../../components/Logo";
import { C, FONT_DISPLAY } from "../../theme";
import { clamp, lerpK } from "../../lib/ease";
import { kickPulse } from "../../lib/sync";
import { fbm } from "../../lib/noise";
import storyboard from "../../data/storyboard.json";

const VP = { x: 540, y: 1010 }; // vanishing point (horizon)

/** Panot (Barcelona flower pavement tile) on a one-point-perspective ground plane */
const Pavement: React.FC<{ scrollZ: number }> = ({ scrollZ }) => {
  const rows = [];
  for (let k = 0; k < 26; k++) {
    const z0 = 1 + ((k - (scrollZ % 1)) * 0.55);
    const z1 = z0 + 0.55;
    const yA = VP.y + 900 / z0; const yB = VP.y + 900 / z1;
    if (yA < VP.y + 2) continue;
    for (let c = -4; c < 4; c++) {
      const x = (cc: number, z: number) => VP.x + (cc * 240) / z;
      const d = `M${x(c, z0)},${yA} L${x(c + 1, z0)},${yA} L${x(c + 1, z1)},${yB} L${x(c, z1)},${yB} Z`;
      const cx = (x(c + 0.5, z0) + x(c + 0.5, z1)) / 2; const cy = (yA + yB) / 2;
      const rw = 120 / ((z0 + z1) / 2); const rh = Math.abs(yA - yB) * 0.5;
      const even = (c + k + Math.floor(scrollZ)) % 2 === 0;
      rows.push(
        <g key={`${k}-${c}`}>
          <path d={d} fill={even ? "#b9846a" : "#a7735c"} stroke="#6b4436" strokeWidth={Math.max(1, 4 / z0)} />
          {/* four-petal flower motif */}
          <ellipse cx={cx} cy={cy} rx={rw * 0.42} ry={rh * 0.42} fill="none" stroke="#7d5243" strokeWidth={Math.max(1, 5 / z0)} />
          <ellipse cx={cx} cy={cy} rx={rw * 0.12} ry={rh * 0.12} fill="#7d5243" />
        </g>
      );
    }
  }
  return <g>{rows}</g>;
};

const Building: React.FC<{ side: -1 | 1; z: number; h: number; color: string; shade: string; lit?: boolean }> = ({ side, z, h, color, shade }) => {
  // a facade slab between depth z and z+0.9 on one side of the street
  const x = (zz: number) => VP.x + (side * 520) / zz;
  const top = (zz: number) => VP.y - (h * 1) / zz;
  const bot = (zz: number) => VP.y + 900 / zz;
  const z1 = z + 0.9;
  const d = `M${x(z)},${top(z)} L${x(z1)},${top(z1)} L${x(z1)},${bot(z1)} L${x(z)},${bot(z)} Z`;
  const wins = [];
  for (let fl = 0; fl < 5; fl++) {
    for (let k = 0; k < 2; k++) {
      const za = z + 0.15 + k * 0.4; const zb = za + 0.22;
      const yy = (zz: number) => VP.y - ((h * (0.85 - fl * 0.17)) / zz);
      const yy2 = (zz: number) => VP.y - ((h * (0.72 - fl * 0.17)) / zz);
      wins.push(<path key={`${fl}-${k}`} d={`M${x(za)},${yy(za)} L${x(zb)},${yy(zb)} L${x(zb)},${yy2(zb)} L${x(za)},${yy2(za)} Z`} fill={C.ink} opacity={0.7} />);
      wins.push(<path key={`b${fl}-${k}`} d={`M${x(za) + side * 0},${yy2(za)} L${x(zb)},${yy2(zb)}`} stroke={C.ink} strokeWidth={6 / za} />);
    }
  }
  return (
    <g>
      <path d={d} fill={color} stroke={C.ink} strokeWidth={4} />
      <path d={`M${x(z)},${top(z)} L${x(z1)},${top(z1)} L${x(z1)},${top(z1) + 30 / z1} L${x(z)},${top(z) + 30 / z} Z`} fill={shade} />
      {wins}
    </g>
  );
};

const Palm: React.FC<{ x: number; y: number; s: number; t: number; seed: number }> = ({ x, y, s, t, seed }) => {
  const sway = fbm(t / 40, seed) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-10,0 C-6,-200 ${10 + sway},-420 ${20 + sway * 2},-600 L${34 + sway * 2},-600 C${24 + sway},-420 6,-200 10,0 Z`} fill="#3a2a22" stroke={C.ink} strokeWidth={4} />
      <g transform={`translate(${27 + sway * 2} -600) rotate(${sway})`}>
        {Array.from({ length: 9 }, (_, i) => {
          const a = -170 + i * 40 + fbm(t / 30 + i, seed) * 8;
          return <path key={i} transform={`rotate(${a})`} d="M0,0 C60,-30 140,-20 210,30 C140,0 60,10 0,8 Z" fill={i % 2 ? "#1f3a2a" : "#2b4a33"} stroke={C.ink} strokeWidth={3} />;
        })}
      </g>
    </g>
  );
};

/** ESCENA 06 — UN NUEVO CAMINO (00:25–00:30) + end card */
export const S06: React.FC<{ offset: number; endCard?: boolean }> = ({ offset, endCard = true }) => {
  const f = useCurrentFrame() - offset;
  const { fps } = useVideoConfig();
  const g = f + 750;
  const kp = kickPulse(g);
  const walk = f / 15; // stride phase: one step per beat (~0.625 s)
  const heal = lerpK(f, [0, 110], [0.1, 1]);
  const wind = fbm(g / 25, 70) * 1.5 + 0.8;
  const manScale = lerpK(f, [0, 150], [1.0, 0.82]);
  const manY = lerpK(f, [0, 150], [1060, 1000]);
  // end card at the final stab (27.5 s)
  const titleF = 825 - 750;
  const card = interpolate(f, [titleF - 8, titleF + 2], [0, 1], clamp);
  const sp = spring({ frame: f - titleF, fps, config: { damping: 9, stiffness: 160, mass: 0.7 } });
  const sp2 = spring({ frame: f - titleF - 6, fps, config: { damping: 12, stiffness: 120 } });
  const flash = interpolate(f, [titleF, titleF + 10], [0.9, 0], clamp) * (f >= titleF ? 1 : 0);
  const logo = (storyboard as { brand?: { logo?: string | null } }).brand?.logo;
  return (
    <AbsoluteFill>
      <Scene3D keys={[{ f: -10, zoom: 1.15, y: 60, x: -30 }, { f: 150, zoom: 1.0, y: -10, x: 30 }]}>
        <Layer depth={0.02}>
          <Defs />
          <defs>
            <linearGradient id="s6sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C.navy} /><stop offset="0.38" stopColor="#7a2a3e" /><stop offset="0.62" stopColor={C.orange} /><stop offset="0.75" stopColor={C.orangeSoft} />
            </linearGradient>
          </defs>
          <rect x={-200} y={-200} width={1480} height={1300} fill="url(#s6sky)" />
          <circle cx={540} cy={960} r={150} fill={C.cream} />
          <circle cx={540} cy={960} r={420} fill={C.orange} opacity={0.55} filter="url(#softGlow)" />
          <rect x={-200} y={985} width={1480} height={60} fill="#e8834a" />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={420 + ((i * 53) % 240) + fbm(g / 20, i) * 20} y={992 + i * 5} width={60 - i * 3} height={3} fill={C.cream} opacity={0.7} />)}
        </Layer>
        <Layer depth={0.06}>
          <g transform="translate(0 0)"><Skyline y={990} color="#4a1f2e" scale={0.9} x={60} /></g>
        </Layer>
        <Layer depth={0.3}>
          <Rays x={540} y={960} t={g} color={C.orangeSoft} n={9} angle={270} spread={140} len={1400} opacity={0.12} />
        </Layer>
        {/* street */}
        <Layer depth={0.55}>
          <Pavement scrollZ={f / 60} />
          {[5.2, 4.1, 3.1, 2.2, 1.4].map((z, i) => <Building key={`l${i}`} side={-1} z={z} h={1300} color={i % 2 ? "#5b2b34" : "#6e3438"} shade={C.orange} />)}
          {[5.0, 3.9, 2.9, 2.0, 1.2].map((z, i) => <Building key={`r${i}`} side={1} z={z} h={1250} color={i % 2 ? "#3a2638" : "#4a2a3a"} shade={C.orange} />)}
        </Layer>
        <Layer depth={0.75}>
          <Palm x={150} y={1300} s={0.9} t={g} seed={1} />
          <Palm x={930} y={1280} s={0.85} t={g} seed={2} />
        </Layer>
        {/* DAVIITO walking toward the sunset */}
        <Layer depth={1.0}>
          <Defs />
          {/* long animated shadow toward camera */}
          <path d={`M${510 + Math.sin(walk * Math.PI) * 6},${manY + 840 * manScale} L${380},1920 L${700},1920 L${570},${manY + 840 * manScale} Z`} fill={C.ink} opacity={0.45} />
          <g transform={`translate(${540 - 300 * manScale} ${manY}) scale(${manScale})`}>
            <DaviitoWalkBack
              t={g} phase={walk * Math.PI} heartGlow={heal} windX={wind} light={{ rim: C.orange }}
              left={
                <g transform={`rotate(${10 + fbm(g / 20, 4) * 6})`}>
                  <path d="M0,0 L-10,150" stroke="#2f4a33" strokeWidth={6} />
                  <path d="M-4,60 C-30,50 -40,70 -30,80 C-20,84 -10,74 -4,60 Z" fill="#2f4a33" stroke={C.ink} strokeWidth={2} />
                  <g transform="translate(-10 160) rotate(180)">
                    <path d="M-18,-6 C-22,-34 0,-46 12,-38 C28,-48 42,-28 30,-8 C22,8 -10,10 -18,-6 Z" fill={C.red} stroke={C.ink} strokeWidth={4} />
                    <path d="M-8,-14 C-6,-28 12,-30 14,-18" stroke={C.redDeep} strokeWidth={4} fill="none" />
                  </g>
                </g>
              }
              right={
                <g transform={`translate(-90 30) rotate(${-fbm(g / 25, 3) * 2})`}>
                  <Suitcase w={180} h={230} close={1} t={g} sweep={g / 70} handle>
                    <Heart x={90} y={120} s={0.6} crack={1 - heal * 0.85} glow={0.5 + heal * 0.8 + kp * 0.4} pulse={kp} t={g} leak={0.4} seed={8} />
                  </Suitcase>
                </g>
              }
            />
          </g>
        </Layer>
        <Layer depth={1.5}>
          <Particles kind="petal" n={9} t={g} seed={66} speed={0.8} wind={3.5} size={1.6} />
          <Particles kind="ember" n={30} t={g} seed={67} speed={0.5} size={1.1} color={C.orangeSoft} />
        </Layer>
      </Scene3D>
      {endCard && (
        <AbsoluteFill style={{ opacity: card }}>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 45%, rgba(16,16,21,0.25), rgba(16,16,21,0.85))` }} />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 10, paddingBottom: 180 }}>
            <div style={{ transform: `scale(${0.4 + sp * 0.6}) rotate(${(1 - sp) * -20}deg)` }}>
              {logo ? <Img src={staticFile(logo)} style={{ width: 340 }} /> : <Emblem size={340} glow={0.8 + kp * 0.5} crackHeal={heal} />}
            </div>
            <div style={{ transform: `translateY(${(1 - sp2) * 40}px)`, opacity: sp2 }}><Wordmark size={70} spacing={22} /></div>
            <div style={{
              fontFamily: FONT_DISPLAY, fontSize: 200, lineHeight: 0.95, color: C.red, marginTop: 20,
              transform: `skewX(-10deg) scale(${(0.6 + sp * 0.4) * (1 + kp * 0.04)})`,
              textShadow: `8px 8px 0 ${C.ink}, -3px -3px 0 ${C.cream}`, WebkitTextStroke: `4px ${C.ink}`, letterSpacing: 4,
            }}>QUE TARDE</div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: C.cream, opacity: flash, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};
