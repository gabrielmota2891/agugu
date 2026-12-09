import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C } from "../theme";
import { clamp, ease } from "../lib/ease";

export type TransitionKind = "none" | "slash" | "heart-iris" | "glitch-flash" | "panel-slide" | "light-burst";

/** Reveals `children` (the incoming scene) with a masked transition centred on `cut` (global frame). */
export const TransitionIn: React.FC<{ kind: TransitionKind; cut: number; len: number; children: React.ReactNode }> = ({ kind, cut, len, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [cut - len / 2, cut + len / 2], [0, 1], { ...clamp, easing: ease });
  if (kind === "none" || p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  let clip: string | undefined;
  let overlay: React.ReactNode = null;
  switch (kind) {
    case "slash": {
      const x = -700 + p * 2500;
      clip = `polygon(0 0, ${x}px 0, ${x - 700}px 100%, 0 100%)`;
      overlay = <div style={{ position: "absolute", top: -200, left: x - 30, width: 40, height: 2400, background: C.red, transform: "rotate(20deg)", transformOrigin: "top left", boxShadow: `0 0 40px ${C.red}` }} />;
      break;
    }
    case "heart-iris": {
      const s = p * 14;
      clip = `path('M ${540} ${960 + 60 * s} C ${540 - 70 * s} ${960 + 10 * s} ${540 - 90 * s} ${960 - 40 * s} ${540 - 55 * s} ${960 - 62 * s} C ${540 - 30 * s} ${960 - 78 * s} ${540 - 6 * s} ${960 - 60 * s} 540 ${960 - 40 * s} C ${540 + 6 * s} ${960 - 60 * s} ${540 + 30 * s} ${960 - 78 * s} ${540 + 55 * s} ${960 - 62 * s} C ${540 + 90 * s} ${960 - 40 * s} ${540 + 70 * s} ${960 + 10 * s} 540 ${960 + 60 * s} Z')`;
      break;
    }
    case "glitch-flash": {
      const bands = 8;
      const show = Array.from({ length: bands }, (_, i) => (Math.sin(i * 12.9 + frame * 3.3) * 0.5 + 0.5) < p);
      clip = `polygon(${show.map((v, i) => (v ? `0 ${(i / bands) * 100}%, 100% ${(i / bands) * 100}%, 100% ${((i + 1) / bands) * 100}%, 0 ${((i + 1) / bands) * 100}%` : `0 ${(i / bands) * 100}%, 0 ${(i / bands) * 100}%, 0 ${((i + 1) / bands) * 100}%, 0 ${((i + 1) / bands) * 100}%`)).join(", ")})`;
      overlay = <AbsoluteFill style={{ background: C.cream, opacity: Math.sin(p * Math.PI) * 0.7, mixBlendMode: "screen" }} />;
      break;
    }
    case "panel-slide": {
      const y = (1 - p) * 1920;
      return (
        <AbsoluteFill>
          <AbsoluteFill style={{ transform: `translateY(${y}px)`, borderTop: `14px solid ${C.ink}`, boxShadow: `0 -10px 0 ${C.red}` }}>{children}</AbsoluteFill>
        </AbsoluteFill>
      );
    }
    case "light-burst": {
      const r = p * 1400;
      clip = `circle(${r}px at 50% 50%)`;
      overlay = <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${C.cream}, ${C.orange} 40%, transparent 70%)`, opacity: Math.sin(p * Math.PI), mixBlendMode: "screen" }} />;
      break;
    }
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip }}>{children}</AbsoluteFill>
      {overlay}
    </AbsoluteFill>
  );
};
