import { useCurrentFrame } from "remotion";

export type SceneProps = { offset: number; start: number; end: number };

/** local frame f (0 = scene start), global frame g (for music sync), normalised progress p */
export const useClock = ({ offset, start, end }: SceneProps) => {
  const frame = useCurrentFrame();
  const f = frame - offset;
  const g = start + f;
  const len = end - start;
  return { f, g, len, p: Math.max(0, Math.min(1, f / len)) };
};

/** breathing as a uniform vertical scale anchored at the bottom (no facial deformation) */
export const breath = (g: number, rate = 0.23, amp = 0.0055, phase = 0) =>
  `scale(${1 + Math.sin((g / 30) * Math.PI * 2 * rate + phase) * amp * 0.4}, ${1 + Math.sin((g / 30) * Math.PI * 2 * rate + phase) * amp})`;
