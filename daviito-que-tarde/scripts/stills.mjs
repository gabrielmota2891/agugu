// Render review stills + a contact sheet.  node scripts/stills.mjs [Composition] [frames...] [--scale=0.5] [--out=dir]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";

const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")));
const pos = args.filter((a) => !a.startsWith("--"));
const comp = pos[0] ?? "Official";
const frames = pos.length > 1 ? pos.slice(1).map(Number) : [20, 75, 140, 170, 230, 290, 330, 400, 440, 470, 530, 590, 620, 680, 740, 790, 840, 890];
const scale = Number(opt.scale ?? 0.5);
const out = opt.out ?? "out/stills";
fs.mkdirSync(out, { recursive: true });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable });
const files = [];
for (const f of frames) {
  const file = path.join(out, `${comp}_${String(f).padStart(3, "0")}.png`);
  await renderStill({ serveUrl, composition, frame: f, output: file, scale, browserExecutable, overwrite: true });
  files.push(file);
  process.stdout.write(`${f} `);
}
const sheet = path.join(out, `${comp}_contact.jpg`);
const cols = Math.min(6, files.length); const rows = Math.ceil(files.length / cols);
execFileSync("ffmpeg", ["-y", "-v", "error", "-pattern_type", "glob", "-i", path.join(out, `${comp}_[0-9]*.png`), "-vf", `scale=270:-1,tile=${cols}x${rows}`, "-frames:v", "1", sheet]);
console.log("\n" + sheet);
