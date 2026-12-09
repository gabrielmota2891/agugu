import React from "react";
import { C } from "../theme";

/** Barcelona skyline silhouette: Sagrada Família spires, Torre Glòries, rooftops, Montjuïc. */
export const Skyline: React.FC<{ y: number; color: string; lights?: string; t?: number; scale?: number; x?: number }> = ({ y, color, lights, t = 0, scale = 1, x = 0 }) => {
  const spire = (sx: number, h: number, w: number) =>
    `M${sx - w},${y} L${sx - w * 0.8},${y - h * 0.7} L${sx - w * 0.35},${y - h * 0.92} L${sx},${y - h} L${sx + w * 0.35},${y - h * 0.92} L${sx + w * 0.8},${y - h * 0.7} L${sx + w},${y} Z`;
  return (
    <g transform={`translate(${x} 0) scale(${scale} 1)`}>
      <path d={`M-200,${y} C0,${y - 140} 200,${y - 170} 360,${y - 40} L360,${y} Z`} fill={color} opacity={0.75} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={spire(560 + i * 46 - (i > 1 ? 0 : 0), 300 + (i % 3 === 1 ? 60 : 0) + (i === 2 ? 40 : 0), 18)} fill={color} />)}
      <path d={spire(652, 430, 30)} fill={color} />
      {[0, 1, 2, 3].map((i) => <circle key={`b${i}`} cx={560 + i * 46} cy={y - (300 + (i % 3 === 1 ? 60 : 0) + (i === 2 ? 40 : 0)) - 6} r={6} fill={color} />)}
      <path d={`M520,${y} L520,${y - 160} L800,${y - 160} L800,${y} Z`} fill={color} />
      {/* Torre Glòries */}
      <path d={`M880,${y} L880,${y - 220} C880,${y - 300} 960,${y - 300} 960,${y - 220} L960,${y} Z`} fill={color} />
      {/* rooftops band */}
      <path d={`M-200,${y} ${Array.from({ length: 40 }, (_, i) => `L${-200 + i * 40},${y - 40 - ((i * 37) % 70)} L${-160 + i * 40},${y - 40 - ((i * 37) % 70)}`).join(" ")} L1400,${y} L1400,${y + 400} L-200,${y + 400} Z`} fill={color} />
      {lights && Array.from({ length: 70 }, (_, i) => (
        <rect key={i} x={-180 + ((i * 97) % 1560)} y={y - 30 + ((i * 53) % 90)} width={6} height={8} fill={lights} opacity={0.4 + 0.6 * Math.abs(Math.sin(t / 40 + i))} />
      ))}
    </g>
  );
};

/** Mediterranean façade with arched doors and wrought-iron balconies (Gothic quarter / Eixample) */
export const Facade: React.FC<{ x: number; y: number; w: number; h: number; wall: string; shade: string; trim?: string; floors?: number; lit?: number; t?: number }> = ({
  x, y, w, h, wall, shade, trim = C.ink, floors = 4, lit = 0, t = 0,
}) => {
  const fh = h / floors;
  const cols = Math.max(2, Math.round(w / 170));
  const cw = w / cols;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={wall} stroke={trim} strokeWidth={4} />
      <rect x={x + w * 0.72} y={y} width={w * 0.28} height={h} fill={shade} opacity={0.5} />
      {Array.from({ length: floors }, (_, f) => Array.from({ length: cols }, (_, c) => {
        const wx = x + c * cw + cw * 0.25; const wy = y + f * fh + fh * 0.18; const ww = cw * 0.5; const wh = fh * 0.62;
        const on = lit > 0 && Math.sin(f * 3.1 + c * 1.7) > 0.2;
        return (
          <g key={`${f}-${c}`}>
            <path d={`M${wx},${wy + wh} L${wx},${wy + ww / 2} A${ww / 2},${ww / 2} 0 0 1 ${wx + ww},${wy + ww / 2} L${wx + ww},${wy + wh} Z`} fill={on ? C.orangeSoft : C.navyDeep} opacity={on ? lit : 1} stroke={trim} strokeWidth={3} />
            <line x1={wx + ww / 2} y1={wy + 6} x2={wx + ww / 2} y2={wy + wh} stroke={trim} strokeWidth={2} />
            {f > 0 && (
              <g>
                <rect x={wx - 14} y={wy + wh - 4} width={ww + 28} height={8} fill={trim} />
                <path d={`M${wx - 12},${wy + wh - 4} L${wx - 12},${wy + wh - 40} L${wx + ww + 12},${wy + wh - 40} L${wx + ww + 12},${wy + wh - 4}`} fill="none" stroke={trim} strokeWidth={3} />
                {Array.from({ length: 7 }, (_, k) => (
                  <path key={k} d={`M${wx - 12 + k * (ww + 24) / 6},${wy + wh - 4} L${wx - 12 + k * (ww + 24) / 6},${wy + wh - 40} M${wx - 12 + k * (ww + 24) / 6 - 6},${wy + wh - 22} a6,6 0 1 0 12,0`} stroke={trim} strokeWidth={2} fill="none" />
                ))}
                {(f + c) % 3 === 0 && <g>{[0, 1, 2].map((k) => <circle key={k} cx={wx + k * ww / 2} cy={wy + wh - 46} r={9} fill={(k + c) % 2 ? C.red : "#3c6b3f"} stroke={trim} strokeWidth={1.5} />)}</g>}
              </g>
            )}
          </g>
        );
      }))}
    </g>
  );
};
