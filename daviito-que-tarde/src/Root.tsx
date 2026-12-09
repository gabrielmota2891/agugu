import React from "react";
import { Composition } from "remotion";
import "@fontsource/anton";
import { DURATION, FPS, H, W } from "./theme";
import { MusicVideo, MusicVideoProps, SceneDef } from "./template/MusicVideo";
import { S01 } from "./scenes/vector/S01_LaEspera";
import { S02 } from "./scenes/vector/S02_AmorRoto";
import { S03 } from "./scenes/vector/S03_NuevaIlusion";
import { S04 } from "./scenes/vector/S04_Arrepentimiento";
import { S05 } from "./scenes/vector/S05_LaMaleta";
import { S06 } from "./scenes/vector/S06_NuevoCamino";
import { I01 } from "./scenes/image/I01_LaEspera";
import { I02 } from "./scenes/image/I02_AmorRoto";
import { I03 } from "./scenes/image/I03_NuevaIlusion";
import { I04 } from "./scenes/image/I04_Arrepentimiento";
import { I05 } from "./scenes/image/I05_LaMaleta";
import { I06 } from "./scenes/image/I06_NuevoCamino";
import storyboard from "./data/storyboard.json";
import lyrics from "./data/lyrics-timestamps.json";
import { snapToDownbeat } from "./lib/sync";
import { TransitionKind } from "./components/Transition";
import { Line } from "./components/KineticLyrics";

type SceneC = React.FC<{ offset: number; start: number; end: number }>;
/** "image": scenes built from the official illustrations (layerize.py). "vector": hand-drawn SVG fallback. */
const RENDERERS: Record<string, Record<string, SceneC>> = {
  image: { S01: I01, S02: I02, S03: I03, S04: I04, S05: I05, S06: I06 },
  vector: { S01, S02, S03, S04, S05, S06 },
};
const COMPONENTS = RENDERERS[(storyboard as { renderer?: string }).renderer ?? "image"];

// scene cuts come from storyboard.json and are snapped to the detected downbeats
export const SCENES: SceneDef[] = storyboard.scenes.map((s, i) => ({
  id: s.id, title: s.title,
  start: i === 0 ? 0 : snapToDownbeat(s.start / FPS),
  end: i === storyboard.scenes.length - 1 ? DURATION : snapToDownbeat(s.end / FPS),
  transitionIn: s.transitionIn as TransitionKind,
  Component: COMPONENTS[s.id],
}));

const base: Omit<MusicVideoProps, "mode"> = {
  scenes: SCENES, lines: lyrics.lines as Line[], audio: storyboard.audio.file, transitionFrames: storyboard.transitionFrames,
};

// Scene components cannot travel through (JSON-serialised) defaultProps, so each
// deliverable is a thin wrapper around the template.
const Official: React.FC = () => <MusicVideo {...base} mode="official" />;
const Lyrics: React.FC = () => <MusicVideo {...base} mode="lyrics" />;
const Clean: React.FC = () => <MusicVideo {...base} mode="clean" />;

export const Root: React.FC = () => (
  <>
    <Composition id="Official" component={Official} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Lyrics" component={Lyrics} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Clean" component={Clean} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
  </>
);
