import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionIn, TransitionKind } from "../components/Transition";
import { Caption, Finish } from "../components/FX";
import { KineticLyrics, Line } from "../components/KineticLyrics";
import { C, FONT_DISPLAY } from "../theme";
import { clamp } from "../lib/ease";
import { downbeatPulse } from "../lib/sync";

export type SceneDef = {
  id: string; title: string; start: number; end: number; transitionIn: TransitionKind;
  Component: React.FC<{ offset: number; start: number; end: number }>;
};

export type MusicVideoProps = {
  scenes: SceneDef[];
  lines: Line[];
  audio: string;
  transitionFrames: number;
  mode: "official" | "lyrics" | "clean";
};

/**
 * Reusable music-video template: scenes on a timeline (each rendered only around its window),
 * masked transitions on the cuts, kinetic lyrics, comic captions and a global finishing pass.
 */
export const MusicVideo: React.FC<MusicVideoProps> = ({ scenes, lines, audio, transitionFrames, mode }) => {
  const frame = useCurrentFrame();
  const pad = transitionFrames;
  const db = downbeatPulse(frame, 0.25);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Audio src={staticFile(audio)} />
      {scenes.map((s, i) => {
        const from = Math.max(0, s.start - pad);
        const dur = s.end + (i === scenes.length - 1 ? 0 : pad) - from;
        return (
          <Sequence key={s.id} from={from} durationInFrames={dur} layout="none">
            <TransitionIn kind={s.transitionIn} cut={s.start - from} len={transitionFrames}>
              <s.Component offset={s.start - from} start={s.start} end={s.end} />
            </TransitionIn>
          </Sequence>
        );
      })}
      <Finish halftone={0.07} grain={0.1} vignette={0.7} />
      {mode === "lyrics" && (
        <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(16,16,21,0.55), rgba(24,43,73,0.72) 50%, rgba(16,16,21,0.8))`, backdropFilter: "blur(6px)" }}>
          <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, color: C.cream, fontSize: 46, letterSpacing: 14, opacity: 0.9 }}>
            DAVIITO <span style={{ color: C.red }}>— QUE TARDE</span>
          </div>
          <div style={{ position: "absolute", top: 220, left: "50%", width: 120, height: 6, marginLeft: -60, background: C.red, transform: `scaleX(${1 + db * 0.8})` }} />
        </AbsoluteFill>
      )}
      {mode !== "clean" && <KineticLyrics lines={lines} variant={mode === "lyrics" ? "feature" : "overlay"} />}
      {mode === "official" && scenes.map((s, i) => {
        const o = interpolate(frame, [s.start + 6, s.start + 14, s.start + 60, s.start + 72], [0, 1, 1, 0], clamp);
        return o > 0 && i < scenes.length - 1 ? <Caption key={s.id} n={String(i + 1).padStart(2, "0")} title={s.title} opacity={o} y={i === 4 || i === 5 ? 1560 : 150} /> : null;
      })}
    </AbsoluteFill>
  );
};

