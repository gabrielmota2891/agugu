import { Easing, interpolate } from "remotion";
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const lerpK = (frame: number, input: number[], output: number[], e = ease) =>
  interpolate(frame, input, output, { ...clamp, easing: e });
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
