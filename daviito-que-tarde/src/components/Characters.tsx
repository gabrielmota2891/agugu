import React from "react";
import { C } from "../theme";
import { fbm, rand, snoise } from "../lib/noise";

/**
 * DAVIITO character system — vector cel-shaded "graphic novel" layers.
 * Model sheet constants (keep consistent across every pose):
 *  - black curly hair (curl clusters on top, tight fade on the sides)
 *  - lined-up beard, small hoop earring on his left ear
 *  - red rose tattoo on the left side of the neck
 *  - black urban streetwear: hoodie + bomber, thin silver chain
 */
const INK = C.ink;
const OUT = 4.5;

type Light = { rim?: string; key?: string; shadow?: number };

// ---------- helpers ----------
const blinkAmt = (t: number, seed = 0) => {
  const period = 96 + Math.floor(rand(seed, 3) * 40);
  const p = (t + seed * 17) % period;
  return p < 2 ? 0.15 : p < 4 ? 0.5 : 1;
};

const Curls: React.FC<{
  t: number; cx: number; cy: number; rx: number; ry: number; n: number; seed?: number;
  clipBelow?: number; r0?: number; r1?: number; sway?: number; color?: string; hi?: string;
}> = ({ t, cx, cy, rx, ry, n, seed = 1, clipBelow = 9999, r0 = 16, r1 = 27, sway = 1, color = INK, hi = C.navyMid }) => {
  const curls = [];
  for (let i = 0; i < n; i++) {
    const a = rand(i, seed) * Math.PI * 2;
    const d = Math.sqrt(rand(i, seed + 1));
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    if (y > clipBelow) continue;
    const r = r0 + rand(i, seed + 2) * (r1 - r0);
    const dx = fbm(t / 45 + i * 0.37, seed) * 2.2 * sway;
    const dy = fbm(t / 52 + i * 0.29, seed + 5) * 1.4 * sway;
    curls.push({ x: x + dx, y: y + dy, r, i });
  }
  curls.sort((p, q) => p.y - q.y);
  return (
    <g>
      {curls.map((c) => (
        <circle key={`o${c.i}`} cx={c.x} cy={c.y} r={c.r + OUT * 0.8} fill={INK} />
      ))}
      {curls.map((c) => (
        <g key={c.i}>
          <circle cx={c.x} cy={c.y} r={c.r} fill={color} />
          <path
            d={`M${c.x - c.r * 0.6},${c.y - c.r * 0.1} A${c.r * 0.62},${c.r * 0.62} 0 0 1 ${c.x + c.r * 0.35},${c.y - c.r * 0.55}`}
            stroke={hi} strokeWidth={3.2} fill="none" strokeLinecap="round" opacity={0.75}
          />
          <path
            d={`M${c.x - c.r * 0.15},${c.y + c.r * 0.25} A${c.r * 0.3},${c.r * 0.3} 0 0 0 ${c.x + c.r * 0.35},${c.y - c.r * 0.05}`}
            stroke={hi} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.45}
          />
        </g>
      ))}
    </g>
  );
};

export const RoseTattoo: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={0.92}>
    <path d="M-3,10 C-6,22 -2,30 2,38" stroke="#2a3a2a" strokeWidth={2.4} fill="none" />
    <path d="M0,24 C8,18 14,20 16,26 C9,29 4,28 0,24 Z" fill="#2f4a33" stroke={INK} strokeWidth={1.2} />
    <path d="M-1,30 C-9,25 -15,27 -16,32 C-9,35 -4,34 -1,30 Z" fill="#2f4a33" stroke={INK} strokeWidth={1.2} />
    <path d="M-12,2 C-14,-10 -4,-16 2,-14 C10,-16 15,-6 12,2 C9,10 -8,12 -12,2 Z" fill={C.red} stroke={INK} strokeWidth={1.8} />
    <path d="M-6,0 C-6,-7 2,-9 5,-4 C7,0 3,4 -1,3 C-4,2 -3,-2 0,-2" stroke={C.redDeep} strokeWidth={1.8} fill="none" />
    <path d="M-12,2 C-6,6 6,6 12,2" stroke={C.redDeep} strokeWidth={1.4} fill="none" />
  </g>
);

const Earring: React.FC<{ x: number; y: number; t: number; r?: number }> = ({ x, y, t, r = 7 }) => {
  const sw = snoise(t / 18, 4) * 3;
  return (
    <g transform={`rotate(${sw} ${x} ${y - r})`}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={5} />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#E9E4DA" strokeWidth={2.4} />
      <circle cx={x - r * 0.55} cy={y - r * 0.55} r={1.6} fill="#fff" />
    </g>
  );
};

// ---------- DAVIITO: front 3/4 bust (scene 01) ----------
export const DaviitoFront: React.FC<{
  t: number; breathe?: number; look?: number; light?: Light; heartGlow?: number; sad?: number;
}> = ({ t, breathe = 1, look = 0, light = {}, heartGlow = 0, sad = 1 }) => {
  const br = Math.sin((t / 30) * Math.PI * 2 * 0.22) * breathe; // ~13 breaths / min
  const headY = br * 2.2;
  const bl = blinkAmt(t, 1);
  const rim = light.rim ?? C.orange;
  const shadowA = light.shadow ?? 0.45;
  const ex = look * 6;
  return (
    <g>
      {/* torso */}
      <g transform={`translate(300 470) scale(${1 + br * 0.006} ${1 + br * 0.012}) translate(-300 -470)`}>
        <path d="M18,780 C24,610 60,520 150,488 L240,450 L360,450 L450,488 C540,520 576,610 582,780 Z"
          fill="#17171d" stroke={INK} strokeWidth={OUT} />
        <path d="M150,488 C170,560 175,660 160,780" stroke="#26262f" strokeWidth={10} fill="none" />
        <path d="M450,488 C430,560 425,660 440,780" stroke="#26262f" strokeWidth={10} fill="none" />
        <path d="M232,452 C250,520 262,560 300,600 C338,560 350,520 368,452 Z" fill="#0c0c10" stroke={INK} strokeWidth={3} />
        <path d="M212,452 C230,505 270,520 300,522 C330,520 370,505 388,452 C360,470 240,470 212,452 Z" fill="#202029" stroke={INK} strokeWidth={3} />
        <path d="M252,470 C262,530 285,560 300,566 C315,560 338,530 348,470" stroke="#cfcac0" strokeWidth={3} strokeDasharray="5 3" fill="none" />
        <path d="M455,492 C530,520 566,600 576,700" stroke={rim} strokeWidth={6} fill="none" opacity={0.85} strokeLinecap="round" />
        <path d="M145,492 C90,512 50,560 36,640" stroke={C.navyMid} strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
        {heartGlow > 0 && (
          <g opacity={heartGlow}>
            <circle cx={360} cy={600} r={70} fill={C.red} opacity={0.25} filter="url(#softGlow)" />
            <path d="M360,622 C330,598 330,578 346,574 C354,572 360,580 360,584 C360,580 366,572 374,574 C390,578 390,598 360,622 Z" fill={C.red} />
          </g>
        )}
      </g>
      {/* neck */}
      <g transform={`translate(0 ${headY * 0.4})`}>
        <path d="M252,330 L348,330 L356,455 C330,470 270,470 244,455 Z" fill={C.skin} stroke={INK} strokeWidth={OUT} />
        <path d="M252,330 L348,330 L350,372 C330,388 270,388 250,372 Z" fill={C.skinShade} />
        <RoseTattoo x={274} y={408} s={1.05} rot={-12} />
      </g>
      {/* head */}
      <g transform={`translate(0 ${headY})`}>
        <path d="M212,188 C190,180 186,214 194,236 C200,252 214,252 218,240 Z" fill={C.skin} stroke={INK} strokeWidth={OUT} />
        <path d="M388,188 C410,180 414,214 406,236 C400,252 386,252 382,240 Z" fill={C.skin} stroke={INK} strokeWidth={OUT} />
        <Earring x={402} y={252} t={t} />
        <path d="M212,150 C212,80 388,80 388,150 L388,232 C384,296 346,338 300,342 C254,338 216,296 212,232 Z"
          fill={C.skin} stroke={INK} strokeWidth={OUT} />
        <path d="M300,96 C340,96 388,110 388,160 L388,232 C384,296 346,338 300,342 C330,300 330,250 318,220 C312,190 320,140 300,96 Z"
          fill={C.navy} opacity={shadowA} />
        <path d="M228,196 C250,186 280,188 292,198 L290,206 C270,200 246,200 230,206 Z" fill={C.skinShade} opacity={0.7} />
        <path d="M308,198 C322,188 352,186 372,196 L370,206 C354,200 330,200 310,206 Z" fill={C.skinShade} opacity={0.7} />
        <path d="M212,150 C212,128 216,112 226,100 L226,168 C220,170 214,166 212,150 Z" fill="#2a2730" />
        <path d="M388,150 C388,128 384,112 374,100 L374,168 C380,170 386,166 388,150 Z" fill="#2a2730" />
        <path d={`M232,188 C250,${178 - 2 * sad} 272,${176 - 6 * sad} 290,${182 - 9 * sad}`} stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
        <path d={`M368,188 C350,${178 - 2 * sad} 328,${176 - 6 * sad} 310,${182 - 9 * sad}`} stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
        {[258, 342].map((x, i) => (
          <g key={i} transform={`translate(${x} 214) scale(1 ${bl}) translate(${-x} -214)`}>
            <path d={`M${x - 22},214 C${x - 12},202 ${x + 12},202 ${x + 22},214 C${x + 12},222 ${x - 12},222 ${x - 22},214 Z`} fill={C.cream} />
            <circle cx={x + ex} cy={216 + 2 * sad} r={8.5} fill="#2b1a14" />
            <circle cx={x + ex} cy={216 + 2 * sad} r={4} fill={INK} />
            <circle cx={x + ex + 3} cy={212 + 2 * sad} r={2.2} fill="#fff" />
            <path d={`M${x - 24},214 C${x - 12},200 ${x + 12},200 ${x + 24},213`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        ))}
        <path d="M302,214 C304,240 312,256 314,262 C306,270 294,270 288,264" stroke={C.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M292,264 C296,268 300,268 304,266" stroke={INK} strokeWidth={3} fill="none" />
        <path d="M214,232 C222,300 258,344 300,348 C342,344 378,300 386,232 L380,236 C374,276 352,302 336,300 C324,290 312,288 300,290 C288,288 276,290 264,300 C248,302 226,276 220,236 Z"
          fill="#141218" stroke={INK} strokeWidth={3} />
        <path d="M266,282 C282,272 318,272 334,282 C320,284 280,284 266,282 Z" fill="#141218" stroke={INK} strokeWidth={2} />
        <path d={`M280,300 C292,${305 + 2 * sad} 308,${305 + 2 * sad} 320,300`} stroke="#5c2a24" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M386,170 C390,220 384,270 360,310" stroke={rim} strokeWidth={4} fill="none" opacity={0.9} strokeLinecap="round" />
        <g transform={`rotate(${snoise(t / 60, 2) * 0.6} 300 120)`}>
          <Curls t={t} cx={300} cy={92} rx={118} ry={66} n={58} seed={11} clipBelow={150} />
        </g>
      </g>
    </g>
  );
};

// ---------- DAVIITO: side profile, facing right (scene 03) ----------
export const DaviitoProfile: React.FC<{ t: number; breathe?: number; light?: Light; heartGlow?: number; smile?: number }> = ({
  t, breathe = 1, light = {}, heartGlow = 0, smile = 0,
}) => {
  const br = Math.sin((t / 30) * Math.PI * 2 * 0.22) * breathe;
  const bl = blinkAmt(t, 2);
  const rim = light.rim ?? C.orange;
  return (
    <g>
      <g transform={`translate(260 520) scale(${1 + br * 0.008} ${1 + br * 0.012}) translate(-260 -520)`}>
        <path d="M120,900 C100,760 110,600 170,520 C200,480 250,450 300,452 C360,456 400,500 410,560 C420,640 420,760 430,900 Z"
          fill="#17171d" stroke={INK} strokeWidth={OUT} />
        <path d="M300,470 C330,520 340,600 330,700" stroke="#26262f" strokeWidth={9} fill="none" />
        <path d="M210,480 C160,560 150,680 160,900" stroke={C.navyMid} strokeWidth={5} fill="none" opacity={0.6} />
        <path d="M398,520 C414,600 418,700 424,860" stroke={rim} strokeWidth={6} fill="none" opacity={0.85} strokeLinecap="round" />
        <path d="M300,560 C320,640 360,700 430,730 L520,742 L524,790 L420,786 C340,770 280,720 262,620 Z"
          fill="#1c1c24" stroke={INK} strokeWidth={OUT} />
        <path d="M512,742 C536,738 556,750 556,766 C556,784 538,792 520,790 Z" fill={C.skin} stroke={INK} strokeWidth={3.5} />
        {heartGlow > 0 && (
          <g opacity={Math.min(1, heartGlow)}>
            <circle cx={355} cy={600} r={90 * (0.8 + heartGlow * 0.3)} fill={C.red} opacity={0.22} filter="url(#softGlow)" />
            <circle cx={355} cy={600} r={40} fill={C.orange} opacity={0.25 * heartGlow} filter="url(#softGlow)" />
            <path d="M355,628 C318,598 318,572 338,568 C348,566 355,575 355,581 C355,575 362,566 372,568 C392,572 392,598 355,628 Z" fill={C.red} stroke={C.cream} strokeWidth={2} />
          </g>
        )}
      </g>
      <path d="M250,330 L330,320 L346,470 L262,476 Z" fill={C.skin} stroke={INK} strokeWidth={OUT} />
      <path d="M250,330 L300,326 L306,470 L262,476 Z" fill={C.skinShade} opacity={0.55} />
      <RoseTattoo x={288} y={410} s={1.1} rot={-8} />
      <g transform={`translate(0 ${br * 2})`}>
        <path d="M236,120 C250,72 330,60 366,104 C378,120 380,144 382,162 C384,174 380,178 382,186 L402,222 C406,230 398,234 390,234 L388,246 C392,250 390,256 386,258 L390,268 C384,278 382,286 384,300 C380,320 360,336 330,340 L262,336 C236,300 226,180 236,120 Z"
          fill={C.skin} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        <path d="M236,120 C250,100 290,96 300,110 C290,170 296,260 310,336 L262,336 C236,300 226,180 236,120 Z" fill={C.navy} opacity={light.shadow ?? 0.4} />
        <path d="M296,250 C300,290 312,318 330,330 C350,330 372,318 380,300 C380,288 382,280 386,270 L378,266 C364,272 352,268 344,262 C334,270 320,262 312,246 Z"
          fill="#141218" stroke={INK} strokeWidth={3} />
        <path d="M352,242 C362,236 380,238 390,246 C378,248 364,248 352,242 Z" fill="#141218" />
        <g transform={`translate(358 178) scale(1 ${bl}) translate(-358 -178)`}>
          <path d="M344,178 C352,168 364,168 372,176 C364,186 352,186 344,178 Z" fill={C.cream} />
          <circle cx={364} cy={177} r={5.5} fill="#2b1a14" />
          <path d="M342,176 C352,164 366,166 374,174" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
        </g>
        <path d="M338,158 C352,150 370,150 382,158" stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" />
        <path d={`M370,${262 - smile * 3} C378,${264 - smile * 4} 384,${262 - smile * 6} 388,${258 - smile * 6}`} stroke="#5c2a24" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        <path d="M282,186 C262,180 258,214 266,232 C272,246 290,246 294,232 C298,214 296,192 282,186 Z" fill={C.skin} stroke={INK} strokeWidth={OUT} />
        <path d="M280,200 C272,206 274,222 282,228" stroke={C.skinShade} strokeWidth={3} fill="none" />
        <Earring x={278} y={250} t={t} />
        <path d="M236,120 C240,150 244,170 258,178 L292,170 C290,150 300,120 320,100 Z" fill="#2a2730" />
        <g transform={`rotate(${snoise(t / 60, 3) * 0.7} 300 100)`}>
          <Curls t={t} cx={300} cy={86} rx={88} ry={50} n={44} seed={21} clipBelow={128} />
        </g>
        <path d="M382,186 L402,222 M384,300 C380,320 360,336 330,340" stroke={rim} strokeWidth={3.5} fill="none" opacity={0.9} />
      </g>
    </g>
  );
};

// ---------- DAVIITO: lying on his side, seen from above (scene 02) ----------
export const DaviitoLying: React.FC<{ t: number; light?: Light }> = ({ t, light = {} }) => {
  const bl = Math.sin(t / 50) > 0.6 ? 1 : 0.15; // restless: eyes open now and then
  return (
    <g>
      <path d="M238,214 C212,198 206,232 214,248 C222,262 240,258 242,246 Z" fill={C.skin} stroke={INK} strokeWidth={OUT} />
      <path d="M248,120 C292,96 360,108 380,150 C392,176 392,204 384,232 C376,262 352,286 318,296 L292,300 C262,290 238,262 232,230 C226,190 226,140 248,120 Z" fill={C.skin} stroke={INK} strokeWidth={OUT} />
      <path d="M248,120 C268,112 290,112 300,120 C290,170 288,250 296,300 L292,300 C262,290 238,262 232,230 C226,190 226,140 248,120 Z" fill={C.navy} opacity={light.shadow ?? 0.5} />
      <path d="M296,236 C300,272 316,290 330,292 C352,286 374,264 384,234 L372,238 C360,256 344,262 330,258 C318,256 306,248 300,234 Z" fill="#141218" stroke={INK} strokeWidth={3} />
      <g transform={`translate(340 196) scale(1 ${bl}) translate(-340 -196)`}>
        <path d="M322,196 C332,186 348,186 358,194" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      </g>
      <path d="M318,178 C334,168 352,168 366,174" stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none" />
      <Earring x={230} y={256} t={t} r={6} />
      <RoseTattoo x={262} y={318} s={0.9} rot={70} />
      <g transform={`rotate(${snoise(t / 70, 5) * 0.5} 220 160)`}>
        <Curls t={t} cx={210} cy={176} rx={56} ry={100} n={40} seed={31} r0={14} r1={23} sway={0.6} />
      </g>
    </g>
  );
};

// ---------- DAVIITO: walking away, back view (scene 06) ----------
export const DaviitoWalkBack: React.FC<{
  t: number; phase: number; light?: Light; heartGlow?: number; windX?: number;
  /** drawn in the right hand space; origin = right fist */ right?: React.ReactNode;
  /** drawn in the left hand space; origin = left fist */ left?: React.ReactNode;
}> = ({ t, phase, light = {}, heartGlow = 0, windX = 0, right, left }) => {
  const s = Math.sin(phase);
  const bob = Math.abs(Math.cos(phase)) * -10;
  const rim = light.rim ?? C.orange;
  return (
    <g transform={`translate(0 ${bob})`}>
      {[{ x: 255, a: s * 14, k: 0 }, { x: 345, a: -s * 14, k: 1 }].map((l) => {
        const lift = Math.max(0, Math.sin(phase + l.k * Math.PI)) * 26;
        return (
          <g key={l.k} transform={`rotate(${l.a * 0.35} ${l.x} 600)`}>
            <path d={`M${l.x - 40},600 L${l.x + 40},600 L${l.x + 32},${880 - lift} L${l.x - 30},${880 - lift} Z`} fill="#121218" stroke={INK} strokeWidth={OUT} />
            <path d={`M${l.x - 36},${878 - lift} L${l.x + 34},${878 - lift} L${l.x + 40},${918 - lift * 0.8} L${l.x - 40},${918 - lift * 0.8} Z`} fill="#e9e2d6" stroke={INK} strokeWidth={OUT} />
            <path d={`M${l.x + 26},610 L${l.x + 22},${870 - lift}`} stroke={rim} strokeWidth={3} opacity={0.5} />
          </g>
        );
      })}
      <path d="M150,300 C170,262 230,246 300,246 C370,246 430,262 450,300 C470,400 468,520 452,620 L148,620 C132,520 130,400 150,300 Z" fill="#17171d" stroke={INK} strokeWidth={OUT} />
      <path d="M300,262 L300,600" stroke="#24242d" strokeWidth={6} />
      <path d={`M160,560 C200,${590 + windX * 4} 400,${590 + windX * 4} 440,560`} stroke="#26262f" strokeWidth={10} fill="none" />
      <path d="M446,300 C462,400 462,520 448,616" stroke={rim} strokeWidth={7} opacity={0.9} fill="none" strokeLinecap="round" />
      <path d="M154,300 C140,400 140,520 152,616" stroke={rim} strokeWidth={5} opacity={0.6} fill="none" strokeLinecap="round" />
      <path d="M220,250 C230,300 370,300 380,250 C350,236 250,236 220,250 Z" fill="#202029" stroke={INK} strokeWidth={3} />
      {/* arms: left (viewer-left) carries the rose, right carries the suitcase (less swing: weight) */}
      <g transform={`rotate(${s * 7} 160 300)`}>
        <path d="M168,290 C130,330 116,440 118,560 L162,566 C166,460 178,380 196,330 Z" fill="#1c1c24" stroke={INK} strokeWidth={OUT} />
        <path d="M118,560 C112,590 128,606 146,604 C164,602 170,584 162,566 Z" fill={C.skin} stroke={INK} strokeWidth={3.5} />
        <g transform="translate(140 590)">{left}</g>
      </g>
      <g transform={`rotate(${-s * 2} 440 300)`}>
        <path d="M432,290 C470,330 484,440 482,560 L438,566 C434,460 422,380 404,330 Z" fill="#1c1c24" stroke={INK} strokeWidth={OUT} />
        <path d="M482,560 C488,590 472,606 454,604 C436,602 430,584 438,566 Z" fill={C.skin} stroke={INK} strokeWidth={3.5} />
        <g transform="translate(460 590)">{right}</g>
      </g>
      <path d="M446,300 C462,400 462,520 448,560" stroke={rim} strokeWidth={4} opacity={0.6} fill="none" />
      {heartGlow > 0 && <circle cx={300} cy={420} r={150} fill={C.red} opacity={0.18 * heartGlow} filter="url(#softGlow)" />}
      <path d="M262,170 L338,170 L344,252 L256,252 Z" fill={C.skin} stroke={INK} strokeWidth={OUT} />
      <path d="M300,170 L338,170 L344,252 L300,252 Z" fill={C.skinShade} opacity={0.6} />
      <RoseTattoo x={270} y={210} s={0.8} rot={-10} />
      <path d="M228,104 C222,60 260,30 300,30 C340,30 378,60 372,104 L366,166 C350,186 250,186 234,166 Z" fill="#2a2730" stroke={INK} strokeWidth={OUT} />
      <path d="M232,120 C220,112 214,140 224,156 C230,164 236,160 236,150 Z" fill={C.skin} stroke={INK} strokeWidth={3} />
      <path d="M368,120 C380,112 386,140 376,156 C370,164 364,160 364,150 Z" fill={C.skin} stroke={INK} strokeWidth={3} />
      <Earring x={381} y={166} t={t} r={6} />
      <g transform={`translate(${windX * 1.5} 0)`}>
        <Curls t={t} cx={300} cy={58} rx={84} ry={52} n={40} seed={41} sway={1.6} clipBelow={110} />
      </g>
      <path d="M372,104 L366,166" stroke={rim} strokeWidth={4} opacity={0.9} />
    </g>
  );
};

// ---------- women ----------
const hairColors = { partner: { base: "#1b1420", hi: "#4a3550" }, new: { base: "#5a2416", hi: C.orange } };

/** partner seen from behind, walking away (scene 01) */
export const WomanBackWalk: React.FC<{ t: number; phase: number; light?: Light }> = ({ t, phase, light = {} }) => {
  const s = Math.sin(phase);
  const sway = fbm(t / 30, 9) * 4;
  const rim = light.rim ?? C.orange;
  return (
    <g transform={`translate(0 ${Math.abs(Math.cos(phase)) * -6})`}>
      {[{ x: 270, a: s }, { x: 330, a: -s }].map((l, i) => (
        <g key={i} transform={`rotate(${l.a * 6} ${l.x} 560)`}>
          <path d={`M${l.x - 22},560 L${l.x + 22},560 L${l.x + 12},860 L${l.x - 10},860 Z`} fill={C.skinLight} stroke={INK} strokeWidth={OUT} />
          <path d={`M${l.x - 12},850 L${l.x + 14},850 L${l.x + 10},890 L${l.x - 8},890 Z`} fill={C.red} stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <path d={`M220,250 C250,230 350,230 380,250 L392,420 C420,500 440,560 ${450 + sway},640 L${150 + sway},640 C160,560 180,500 208,420 Z`} fill={C.red} stroke={INK} strokeWidth={OUT} />
      <path d={`M300,260 C290,380 270,520 ${250 + sway},640`} stroke={C.redDeep} strokeWidth={8} fill="none" opacity={0.7} />
      <path d="M380,250 L392,420" stroke={rim} strokeWidth={5} opacity={0.8} />
      <path d="M262,150 L338,150 L342,240 L258,240 Z" fill={C.skinLight} stroke={INK} strokeWidth={OUT} />
      <path d={`M230,90 C230,30 370,30 370,90 C380,160 384,240 ${376 + sway},330 C340,${350 + sway} 260,350 ${222 + sway},330 C216,240 220,160 230,90 Z`} fill={hairColors.partner.base} stroke={INK} strokeWidth={OUT} />
      <path d={`M270,80 C262,160 262,260 ${270 + sway},330 M330,80 C340,160 342,260 ${336 + sway},330`} stroke={hairColors.partner.hi} strokeWidth={4} fill="none" opacity={0.7} />
    </g>
  );
};

/** new woman, profile facing left (scene 03) */
export const WomanProfile: React.FC<{ t: number; breathe?: number; light?: Light; smile?: number }> = ({ t, breathe = 1, light = {}, smile = 1 }) => {
  const br = Math.sin((t / 30) * Math.PI * 2 * 0.25) * breathe;
  const bl = blinkAmt(t, 5);
  const hc = hairColors.new;
  const rim = light.rim ?? C.orange;
  const wind = fbm(t / 40, 12);
  return (
    <g>
      <path d={`M240,90 C330,40 400,90 410,170 C420,260 430,380 ${440 + wind * 10},470 C380,${490 + wind * 6} 300,480 ${268 + wind * 8},440 C300,360 280,260 240,90 Z`} fill={hc.base} stroke={INK} strokeWidth={OUT} />
      <g transform={`translate(300 520) scale(${1 + br * 0.008} ${1 + br * 0.012}) translate(-300 -520)`}>
        <path d="M180,900 C170,740 180,580 230,500 C260,460 300,448 340,452 C390,460 420,520 430,600 C440,700 450,800 470,900 Z" fill={C.cream} stroke={INK} strokeWidth={OUT} />
        <path d="M230,500 C200,600 196,760 200,900" stroke={C.orangeSoft} strokeWidth={10} fill="none" opacity={0.6} />
        <path d="M250,560 C230,640 190,700 120,730 L40,742 L36,788 L140,786 C220,770 270,720 290,620 Z" fill="#efe1cc" stroke={INK} strokeWidth={OUT} />
        <path d="M48,742 C24,738 4,750 4,766 C4,784 22,792 40,790 Z" fill={C.skinLight} stroke={INK} strokeWidth={3.5} />
      </g>
      <path d="M300,330 L370,326 L360,470 L290,474 Z" fill={C.skinLight} stroke={INK} strokeWidth={OUT} />
      <g transform={`translate(0 ${br * 2})`}>
        <path d="M364,120 C350,74 280,66 244,108 C234,122 232,146 230,160 C228,172 232,178 230,184 L214,214 C210,222 216,226 224,226 L226,240 C220,246 222,252 228,254 L226,262 C232,274 238,284 238,296 C246,320 270,334 300,336 L350,330 C380,290 384,180 364,120 Z"
          fill={C.skinLight} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        <path d="M364,120 C350,110 330,108 320,116 C326,180 324,260 312,334 L350,330 C380,290 384,180 364,120 Z" fill={C.navy} opacity={light.shadow ?? 0.3} />
        <path d="M226,240 C232,244 240,246 248,244 M228,254 C236,258 244,258 250,254" stroke="#a3343a" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={`M232,250 C236,${252 + smile * 2} 244,${254 + smile * 2} 252,${250 - smile * 3}`} stroke="#6a2026" strokeWidth={2.5} fill="none" />
        <g transform={`translate(254 176) scale(1 ${bl}) translate(-254 -176)`}>
          <path d="M268,176 C260,166 248,166 240,174 C248,184 260,184 268,176 Z" fill={C.cream} />
          <circle cx={249} cy={175} r={5} fill="#3a1d12" />
          <path d="M272,174 C262,162 246,162 236,172 L230,168" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
        </g>
        <path d="M272,154 C260,148 244,148 234,154" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
        <circle cx={268} cy={226} r={14} fill={C.red} opacity={0.18} />
        <path d={`M240,100 C280,50 370,52 390,110 C396,150 380,200 ${368 + wind * 4},260 C350,200 330,140 300,112 C280,120 262,124 240,100 Z`} fill={hc.base} stroke={INK} strokeWidth={OUT} />
        <path d={`M270,82 C320,70 360,90 372,140 M300,112 C330,150 350,200 ${362 + wind * 4},250`} stroke={hc.hi} strokeWidth={4} fill="none" opacity={0.85} />
        <path d="M214,214 L230,160 M238,296 C246,320 270,334 300,336" stroke={rim} strokeWidth={3} fill="none" opacity={0.8} />
      </g>
    </g>
  );
};

/** partner lying, seen from above, facing right (scene 02) */
export const WomanLying: React.FC<{ t: number; light?: Light }> = ({ t, light = {} }) => {
  const hc = hairColors.partner;
  const open = Math.sin(t / 40) > 0.2 ? 1 : 0.2;
  return (
    <g>
      <path d="M300,90 C380,70 470,110 490,200 C510,290 480,380 420,420 C380,440 330,430 300,400 Z" fill={hc.base} stroke={INK} strokeWidth={OUT} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${330 + i * 30},100 C${380 + i * 30 + fbm(t / 60, i) * 6},180 ${400 + i * 20},300 ${360 + i * 25},420`} stroke={hc.hi} strokeWidth={3.5} fill="none" opacity={0.7} />
      ))}
      <path d="M352,120 C308,96 240,108 220,150 C208,176 208,204 216,232 C224,262 248,286 282,296 L308,300 C338,290 362,262 368,230 C374,190 374,140 352,120 Z" fill={C.skinLight} stroke={INK} strokeWidth={OUT} />
      <path d="M352,120 C332,112 312,112 302,120 C312,170 312,250 304,300 L308,300 C338,290 362,262 368,230 C374,190 374,140 352,120 Z" fill={C.navy} opacity={light.shadow ?? 0.5} />
      <g transform={`translate(260 196) scale(1 ${open}) translate(-260 -196)`}>
        <path d="M244,196 C252,188 268,188 278,196 C268,204 252,204 244,196 Z" fill={C.cream} />
        <circle cx={258} cy={197} r={4.5} fill="#3a1d12" />
        <path d="M242,194 C252,184 268,184 280,192" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
      <path d="M234,176 C248,168 266,168 280,174" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
      <path d="M232,250 C240,256 252,256 262,252" stroke="#a3343a" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M300,90 C250,96 226,120 226,150 C260,120 300,118 330,124 Z" fill={hc.base} stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** partner close-up, 3/4 front, lit by the phone (scene 04) */
export const WomanCloseUp: React.FC<{ t: number; tear: number; glow: number; light?: Light }> = ({ t, tear, glow, light = {} }) => {
  const hc = hairColors.partner;
  const bl = blinkAmt(t, 7);
  const tremble = snoise(t / 3, 14) * 0.8 * tear;
  const br = Math.sin((t / 30) * Math.PI * 2 * 0.3);
  return (
    <g transform={`translate(${tremble} 0)`}>
      <path d={`M180,140 C170,20 430,20 420,140 C440,300 450,520 ${470 + fbm(t / 50, 3) * 6},700 L130,700 C150,520 160,300 180,140 Z`} fill={hc.base} stroke={INK} strokeWidth={OUT} />
      <g transform={`translate(300 560) scale(1 ${1 + br * 0.012}) translate(-300 -560)`}>
        <path d="M40,900 C60,700 140,600 230,580 L370,580 C460,600 540,700 560,900 Z" fill={C.red} stroke={INK} strokeWidth={OUT} />
        <path d="M230,580 C260,620 340,620 370,580" fill={C.skinLight} stroke={INK} strokeWidth={3} />
      </g>
      <path d="M258,400 L342,400 L350,590 C320,610 280,610 250,590 Z" fill={C.skinLight} stroke={INK} strokeWidth={OUT} />
      <path d="M210,150 C210,86 390,86 390,150 L388,250 C380,330 340,380 300,384 C260,380 220,330 212,250 Z" fill={C.skinLight} stroke={INK} strokeWidth={OUT} />
      <path d="M212,250 C220,330 260,380 300,384 C340,380 380,330 388,250 C360,300 340,320 300,322 C260,320 240,300 212,250 Z" fill="#bfe1ff" opacity={0.35 * glow} />
      <path d="M300,96 C340,96 390,110 390,160 L388,250 C380,330 340,380 300,384 C326,330 330,250 318,210 C312,180 318,130 300,96 Z" fill={C.navy} opacity={light.shadow ?? 0.5} />
      <path d="M236,190 C252,180 272,180 286,188 M314,188 C328,180 348,180 364,190" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />
      {[252, 348].map((x, i) => (
        <g key={i} transform={`translate(${x} 222) scale(1 ${bl * 0.85}) translate(${-x} -222)`}>
          <path d={`M${x - 24},222 C${x - 12},208 ${x + 12},208 ${x + 24},222 C${x + 12},232 ${x - 12},232 ${x - 24},222 Z`} fill={C.cream} />
          <circle cx={x} cy={226} r={9.5} fill="#3a1d12" />
          <circle cx={x} cy={226} r={4.5} fill={INK} />
          <circle cx={x + 2} cy={230} r={2.6} fill="#e6f4ff" opacity={glow} />
          <path d={`M${x - 28},220 C${x - 14},204 ${x + 14},204 ${x + 28},220 M${x + 24},212 l8,-6`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d={`M${x - 22},232 C${x - 10},238 ${x + 10},238 ${x + 22},232`} stroke="#d9a0a0" strokeWidth={3} fill="none" opacity={0.6 + tear * 0.4} />
        </g>
      ))}
      <path d="M302,224 C304,256 312,272 312,278 C306,284 296,284 290,280" stroke={C.skinShade} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <path d={`M272,322 C290,${314 + tear * 3} 310,${314 + tear * 3} 328,322 C312,334 288,334 272,322 Z`} fill="#b23a44" stroke={INK} strokeWidth={2.5} />
      {[{ x: 238, s: 0 }, { x: 356, s: 0.25 }].map((d, i) => {
        const k = Math.max(0, Math.min(1, tear * 1.4 - d.s));
        const y = 236 + k * 120;
        return k > 0 ? (
          <g key={i} opacity={Math.min(1, k * 3)}>
            <path d={`M${d.x},236 C${d.x - 2},${236 + (y - 236) * 0.5} ${d.x + 2},${y - 10} ${d.x},${y}`} stroke="#dff1ff" strokeWidth={3} fill="none" opacity={0.7} />
            <path d={`M${d.x},${y - 9} C${d.x + 6},${y} ${d.x + 6},${y + 8} ${d.x},${y + 9} C${d.x - 6},${y + 8} ${d.x - 6},${y} ${d.x},${y - 9} Z`} fill="#e9f6ff" stroke="#8fc4ef" strokeWidth={1.5} />
          </g>
        ) : null;
      })}
      <path d={`M190,130 C200,60 300,40 380,80 C330,90 280,120 250,170 C230,200 214,260 ${210 + fbm(t / 40, 4) * 4},330 C196,260 186,190 190,130 Z`} fill={hc.base} stroke={INK} strokeWidth={OUT} />
      <path d="M220,120 C250,80 320,64 370,84" stroke={hc.hi} strokeWidth={4} fill="none" />
      <path d="M408,150 C420,300 430,480 452,640" stroke={light.rim ?? C.orange} strokeWidth={4} opacity={0.6} fill="none" />
    </g>
  );
};
