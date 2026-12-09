import React from "react";
import { C } from "../theme";

/**
 * Transparent (acrylic) suitcase, front view. `close` 0..1 swings the front panel shut
 * around its left hinge (2.5D: scaleX + skewY = perspective of a rotating plane).
 */
export const Suitcase: React.FC<{ w: number; h: number; close: number; t: number; sweep: number; children?: React.ReactNode; handle?: boolean; lock?: number }> = ({
  w, h, close, t, sweep, children, handle = true, lock = 0,
}) => {
  const ang = (1 - close) * 100; // degrees open
  const sx = Math.cos((ang * Math.PI) / 180);
  const sk = Math.sin((ang * Math.PI) / 180) * 12;
  const sw = ((sweep % 1) + 1) % 1;
  return (
    <g>
      {handle && (
        <g>
          <path d={`M${w * 0.35},0 L${w * 0.35},${-h * 0.12} L${w * 0.65},${-h * 0.12} L${w * 0.65},0`} fill="none" stroke={C.ink} strokeWidth={16} strokeLinejoin="round" />
          <path d={`M${w * 0.35},0 L${w * 0.35},${-h * 0.12} L${w * 0.65},${-h * 0.12} L${w * 0.65},0`} fill="none" stroke="#3a3a48" strokeWidth={8} strokeLinejoin="round" />
        </g>
      )}
      {/* back shell */}
      <rect x={0} y={0} width={w} height={h} rx={w * 0.08} fill={C.cream} opacity={0.12} stroke={C.cream} strokeWidth={6} />
      <rect x={w * 0.04} y={h * 0.04} width={w * 0.92} height={h * 0.92} rx={w * 0.06} fill="none" stroke={C.cream} strokeWidth={2} opacity={0.4} />
      {/* contents */}
      {children}
      {/* front panel (hinged on the left edge) */}
      <g transform={`skewY(${-sk}) scale(${sx} 1)`}>
        <rect x={0} y={0} width={w} height={h} rx={w * 0.08} fill="#cfe6ff" opacity={0.16 + close * 0.06} stroke={C.cream} strokeWidth={7} />
        {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={w * k} y1={h * 0.05} x2={w * k} y2={h * 0.95} stroke={C.cream} strokeWidth={3} opacity={0.35} />)}
        <clipPath id={`sc-${Math.round(w)}`}><rect x={0} y={0} width={w} height={h} rx={w * 0.08} /></clipPath>
        <g clipPath={`url(#sc-${Math.round(w)})`}>
          <path d={`M${-w * 0.6 + sw * w * 2.2},0 l${w * 0.25},0 l${-h * 0.5},${h} l${-w * 0.25},0 Z`} fill="#fff" opacity={0.35} />
          <path d={`M${-w * 0.25 + sw * w * 2.2},0 l${w * 0.06},0 l${-h * 0.5},${h} l${-w * 0.06},0 Z`} fill="#fff" opacity={0.45} />
        </g>
      </g>
      {/* lock + corners */}
      <rect x={w * 0.44} y={h * 0.02} width={w * 0.12} height={h * 0.06} rx={6} fill="#d9d2c4" stroke={C.ink} strokeWidth={4} />
      {lock > 0 && <circle cx={w * 0.5} cy={h * 0.05} r={40 * lock} fill="#fff" opacity={lock * 0.8} filter="url(#glow8)" />}
      {[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} fill={C.ink} />)}
    </g>
  );
};
