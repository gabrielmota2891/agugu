// Project checks: node scripts/validate.mjs   (run by `npm test` after the TypeScript check)
import fs from "fs";
import { execFileSync } from "child_process";

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? "✔" : "✘"} ${msg}`); if (!cond) fail++; };
const J = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const probe = (f) => JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=codec_name,codec_type,width,height,r_frame_rate,sample_rate", "-of", "json", f]).toString());

const sb = J("src/data/storyboard.json");
ok(sb.format.width === 1080 && sb.format.height === 1920 && sb.format.fps === 30 && sb.format.durationInFrames === 900, "format 1080x1920 @30fps, 900 frames (30 s)");
ok(JSON.stringify(sb) === JSON.stringify(J("storyboard.json")), "storyboard.json (root) is in sync with src/data/storyboard.json");
const sc = sb.scenes;
ok(sc.length === 6 && sc[0].start === 0 && sc.at(-1).end === 900 && sc.every((s, i) => i === 0 || s.start === sc[i - 1].end), "6 contiguous scenes cover 0–900");
for (const s of sc) {
  ok(fs.existsSync(s.image), `${s.id} source image ${s.image}`);
  const m = J(s.layersManifest);
  ok(fs.existsSync("public/" + m.bg) && m.layers.every((l) => fs.existsSync("public/" + l.file)), `${s.id} layer files present (${m.layers.map((l) => l.name).join(", ")})`);
}
ok(!sb.brand.logo || fs.existsSync("public/" + sb.brand.logo), "brand logo present");

const an = J("src/data/audio-analysis.json");
ok(an.bpm > 60 && an.bpm < 180 && an.beats.length > 20 && an.downbeats.length > 5, `audio analysis: ${an.bpm} BPM, ${an.beats.length} beats, ${an.downbeats.length} downbeats`);
ok(an.rms.length === 900, "RMS envelope has one value per frame");
const a = probe("public/audio/track.wav");
ok(Math.abs(Number(a.format.duration) - 30) < 0.05, `audio window is 30 s (${a.format.duration})`);

const ly = J("lyrics-timestamps.json");
ok(JSON.stringify(ly) === JSON.stringify(J("src/data/lyrics-timestamps.json")), "lyrics-timestamps.json (root) in sync");
const words = ly.lines.flatMap((l) => l.words);
ok(words.every((w, i) => w.start >= 0 && w.end <= 30 && w.end > w.start && (i === 0 || w.start >= words[i - 1].start)), `${words.length} words, ordered, inside 0–30 s`);
const red = words.filter((w) => w.highlight).map((w) => w.text).join(" ");
for (const h of ["MUCHO TE ESPERÉ", "MUCHO TE NECESITÉ", "AHORA SÍ", "PERDERME", "QUERERME"]) ok(red.includes(h), `highlight in red: ${h}`);
ok(ly.title.text === "QUE TARDE" && ly.title.start < 30, "title card QUE TARDE scheduled");

for (const f of ["OFFICIAL", "LYRICS", "CLEAN"].flatMap((v) => [`out/DAVIITO_QUE_TARDE_${v}.mp4`, `renders/DAVIITO_QUE_TARDE_${v}.mp4`])) {
  const p = f;
  if (!fs.existsSync(p)) { console.log(`· ${p} not rendered yet (npm run render:all)`); continue; }
  if (p.startsWith("renders/")) ok(fs.statSync(p).size < 95e6, `${p}: ${(fs.statSync(p).size / 1e6).toFixed(1)} MB (< 95 MB)`);
  const r = probe(p); const v = r.streams.find((s) => s.codec_type === "video"); const au = r.streams.find((s) => s.codec_type === "audio");
  ok(v.codec_name === "h264" && v.width === 1080 && v.height === 1920 && v.r_frame_rate === "30/1", `${f}: H.264 1080x1920 30fps`);
  ok(au && au.codec_name === "aac", `${f}: AAC audio`);
  ok(Math.abs(Number(r.format.duration) - 30) < 0.1, `${f}: duration ${Number(r.format.duration).toFixed(2)} s`);
}
console.log(fail ? `\n${fail} check(s) failed` : "\nall checks passed");
process.exit(fail ? 1 : 0);
