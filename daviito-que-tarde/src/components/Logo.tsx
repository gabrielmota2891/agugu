import React from "react";
import { C, FONT_DISPLAY } from "../theme";
import { HEART_PATH } from "./FX";

/**
 * DAVIITO emblem (production stand-in): a "D" whose counter is a cracked heart,
 * crowned by a rose. Replace with the official symbol by setting `logo` in storyboard.json.
 */
export const Emblem: React.FC<{ size?: number; glow?: number; crackHeal?: number }> = ({ size = 360, glow = 1, crackHeal = 0 }) => (
  <svg width={size} height={size} viewBox="-200 -200 400 400" style={{ overflow: "visible" }}>
    <defs>
      <filter id="emGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
    </defs>
    <circle r={170} fill={C.red} opacity={0.35 * glow} filter="url(#emGlow)" />
    <path d="M-110,-150 L20,-150 C120,-150 170,-80 170,0 C170,80 120,150 20,150 L-110,150 Z" fill={C.ink} stroke={C.cream} strokeWidth={12} />
    <path d="M-60,-100 L-60,100" stroke={C.cream} strokeWidth={10} />
    <path d={HEART_PATH} transform="translate(40 8) scale(1.15)" fill={C.red} stroke={C.cream} strokeWidth={6} />
    <path d="M40,-38 L32,-16 L46,0 L30,18 L42,36 L40,60" stroke={C.ink} strokeWidth={7} fill="none" strokeLinejoin="round" opacity={1 - crackHeal} />
    <path d="M40,-38 L32,-16 L46,0 L30,18 L42,36 L40,60" stroke={C.orangeSoft} strokeWidth={7} fill="none" strokeLinejoin="round" opacity={crackHeal} />
    <g transform="translate(-60 -150)">
      <path d="M0,-6 C-4,-30 14,-44 26,-34 C40,-46 56,-28 44,-10 C36,4 6,6 0,-6 Z" fill={C.red} stroke={C.cream} strokeWidth={5} />
      <path d="M8,-14 C10,-26 26,-28 28,-18" stroke={C.cream} strokeWidth={4} fill="none" />
    </g>
  </svg>
);

export const Wordmark: React.FC<{ size?: number; spacing?: number }> = ({ size = 80, spacing = 18 }) => (
  <div style={{ fontFamily: FONT_DISPLAY, fontSize: size, color: C.cream, letterSpacing: spacing, lineHeight: 1, textShadow: `5px 5px 0 ${C.ink}` }}>DAVIITO</div>
);
