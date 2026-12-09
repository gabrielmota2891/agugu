// Deterministic smooth value-noise (no Math.random: renders must be reproducible).
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};
const smooth = (t: number) => t * t * (3 - 2 * t);
export const noise1 = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  return hash(i + seed * 57.3) * (1 - smooth(f)) + hash(i + 1 + seed * 57.3) * smooth(f);
};
/** -1..1 smooth noise */
export const snoise = (x: number, seed = 0) => noise1(x, seed) * 2 - 1;
/** layered noise for organic motion */
export const fbm = (x: number, seed = 0) =>
  snoise(x, seed) * 0.6 + snoise(x * 2.03, seed + 3) * 0.3 + snoise(x * 4.1, seed + 7) * 0.1;
export const rand = (i: number, seed = 0) => hash(i * 13.17 + seed * 91.7);
