import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT_DISPLAY } from "../theme";
import { clamp } from "../lib/ease";
import { kickPulse } from "../lib/sync";

export type Word = { text: string; start: number; end: number; highlight: boolean };
export type Line = { index: number; text: string; start: number; end: number; words: Word[] };
type Preset = "stamp" | "rise" | "pop" | "slide";
const PRESETS: Preset[] = ["stamp", "stamp", "rise", "pop", "slide", "rise", "pop", "slide", "stamp", "rise", "pop", "rise"];

/** y-centre per line (overlay mode) chosen to keep faces clear and stay inside the TikTok/Reels safe zone */
const LINE_Y = [1440, 1440, 1470, 1470, 1490, 1490, 330, 330, 1480, 1480, 1400, 1400];

const WordEl: React.FC<{ w: Word; preset: Preset; frame: number; fps: number; size: number; i: number; exit: number }> = ({ w, preset, frame, fps, size, i, exit }) => {
  const sf = Math.round(w.start * fps);
  const local = frame - sf;
  const emphasis = w.highlight ? "stamp" : preset;
  const sp = spring({ frame: local, fps, config: emphasis === "stamp" ? { damping: 10, stiffness: 220, mass: 0.6 } : { damping: 13, stiffness: 180, mass: 0.6 } });
  const vis = local >= 0 ? 1 : 0;
  const kp = kickPulse(frame, 0.12);
  const fontSize = size * (w.highlight ? 1.22 : 1);
  let transform = "";
  let clipWrap = false;
  switch (emphasis) {
    case "stamp": transform = `scale(${interpolate(sp, [0, 1], [2.4, 1])}) rotate(${interpolate(sp, [0, 1], [i % 2 ? 8 : -8, 0])}deg)`; break;
    case "rise": transform = `translateY(${interpolate(sp, [0, 1], [fontSize * 1.1, 0])}px)`; clipWrap = true; break;
    case "pop": transform = `scale(${interpolate(sp, [0, 1], [0, 1])}) translateY(${interpolate(sp, [0, 1], [30, 0])}px)`; break;
    case "slide": transform = `translateX(${interpolate(sp, [0, 1], [-160, 0])}px) skewX(${interpolate(sp, [0, 1], [-30, 0])}deg)`; break;
  }
  const active = frame >= sf && frame <= Math.round(w.end * fps) + 4;
  const beat = active ? 1 + kp * 0.06 : 1;
  const color = w.highlight ? C.red : C.cream;
  const inner = (
    <span style={{
      display: "inline-block", transform: `${transform} scale(${beat})`, opacity: vis * (emphasis === "stamp" ? Math.min(1, sp * 3) : 1),
      color, fontSize, lineHeight: 1.0, letterSpacing: 1,
      WebkitTextStroke: `${Math.round(fontSize * 0.07)}px ${C.ink}`, paintOrder: "stroke fill",
      textShadow: w.highlight ? `6px 7px 0 ${C.ink}, 0 0 34px rgba(255,23,43,${0.55 + kp * 0.3})` : `6px 7px 0 ${C.ink}`,
    } as React.CSSProperties}>{w.text}</span>
  );
  return (
    <span style={{ display: "inline-block", margin: `0 ${fontSize * 0.12}px`, overflow: clipWrap ? "hidden" : "visible", padding: clipWrap ? "0.08em 0.06em 0.12em" : 0, verticalAlign: "bottom", filter: exit > 0 ? `blur(${exit * 10}px)` : undefined }}>
      {inner}
    </span>
  );
};

/**
 * Kinetic typography driven by lyrics-timestamps.json.
 * variant "overlay": music-video lower/upper third. "feature": lyric-video, big centred type + karaoke bar.
 */
export const KineticLyrics: React.FC<{ lines: Line[]; variant?: "overlay" | "feature" }> = ({ lines, variant = "overlay" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const size = variant === "feature" ? 138 : 104;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {lines.map((l, li) => {
        const inF = Math.round(l.start * fps) - 3;
        const outF = Math.round(l.end * fps);
        if (frame < inF || frame > outF + 8) return null;
        const exit = interpolate(frame, [outF, outF + 8], [0, 1], clamp);
        const y = variant === "feature" ? 960 : LINE_Y[li] ?? 1400;
        const progress = interpolate(t, [l.words[0].start, l.words[l.words.length - 1].end], [0, 1], clamp);
        return (
          <div key={li} style={{
            position: "absolute", left: 60, right: 140, top: y, transform: `translateY(-50%) translateY(${-exit * 60}px) skewX(-9deg) rotate(${variant === "feature" ? (li % 2 ? 2 : -2) : -2}deg)`,
            opacity: 1 - exit, textAlign: "center", fontFamily: FONT_DISPLAY, textTransform: "uppercase",
          }}>
            {l.words.map((w, wi) => <WordEl key={wi} w={w} preset={PRESETS[li % PRESETS.length]} frame={frame} fps={fps} size={size} i={wi} exit={exit} />)}
            {variant === "feature" && (
              <div style={{ margin: "34px auto 0", width: 520, height: 12, background: "rgba(255,244,228,0.18)", border: `3px solid ${C.ink}` }}>
                <div style={{ width: `${progress * 100}%`, height: "100%", background: C.red }} />
              </div>
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
