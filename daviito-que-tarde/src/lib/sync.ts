import analysis from "../data/audio-analysis.json";
import { FPS } from "../theme";

export const A = analysis as {
  bpm: number; beatLength: number; beats: number[]; downbeats: number[];
  kicks: number[]; snares: number[]; vocalOnsets: number[]; rms: number[];
  intensityChanges: number[]; source: string; windowStart: number;
};

/** exponential decay envelope (0..1) after the most recent event in `times` */
export const envelope = (frame: number, times: number[], decaySec = 0.18, offsetSec = 0) => {
  const t = frame / FPS - offsetSec;
  let last = -999;
  for (const e of times) {
    if (e <= t) last = e;
    else break;
  }
  const dt = t - last;
  return dt < 0 || dt > 2 ? 0 : Math.exp(-dt / decaySec);
};
export const kickPulse = (frame: number, decay = 0.16) => envelope(frame, A.kicks, decay);
export const snarePulse = (frame: number, decay = 0.1) => envelope(frame, A.snares, decay);
export const beatPulse = (frame: number, decay = 0.2) => envelope(frame, A.beats, decay);
export const downbeatPulse = (frame: number, decay = 0.35) => envelope(frame, A.downbeats, decay);
export const energy = (frame: number) => A.rms[Math.max(0, Math.min(A.rms.length - 1, frame))] ?? 0;
/** frame of the downbeat closest to a time in seconds (used to snap cuts) */
export const snapToDownbeat = (sec: number) => {
  let best = A.downbeats[0];
  for (const d of A.downbeats) if (Math.abs(d - sec) < Math.abs(best - sec)) best = d;
  return Math.round(best * FPS);
};
