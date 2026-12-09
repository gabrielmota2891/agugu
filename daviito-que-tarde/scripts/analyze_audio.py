"""Local audio analysis -> src/data/audio-analysis.json

Usage:
  python3 scripts/analyze_audio.py                 # uses assets/audio/<master> if present, else public/audio/track.wav
  python3 scripts/analyze_audio.py --start 61.2    # choose the 30 s window of a full-length master

Detects BPM, beat grid, downbeats, percussive hits (kick/snare bands),
RMS intensity per video frame, intensity change points (sections) and
vocal-band onsets (candidate vocal entries).
"""
import argparse, glob, json, os, subprocess
import numpy as np, librosa

FPS = 30; DUR = 30.0
ap = argparse.ArgumentParser()
ap.add_argument("--start", type=float, default=None, help="window start (s) inside the master")
ap.add_argument("--out", default="src/data/audio-analysis.json")
a = ap.parse_args()

masters = sorted(sum([glob.glob(f"assets/audio/*.{e}") for e in ("wav", "mp3", "m4a", "flac", "aac")], []))
source = "placeholder-synth"
if masters:
    src = masters[0]; source = os.path.basename(src)
    y_full, sr = librosa.load(src, sr=22050, mono=True)
    start = a.start
    if start is None:  # pick the most energetic 30 s window (chorus heuristic)
        rms = librosa.feature.rms(y=y_full, hop_length=2205)[0]  # 10 Hz
        win = int(DUR * 10)
        cs = np.convolve(rms, np.ones(win), "valid") if len(rms) > win else np.array([rms.sum()])
        start = float(np.argmax(cs) / 10)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(start), "-t", str(DUR), "-i", src,
                    "-af", "afade=t=out:st=29.4:d=0.6", "-ar", "44100", "public/audio/track.wav"], check=True)
else:
    start = 0.0
y, sr = librosa.load("public/audio/track.wav", sr=22050, mono=True)
hop = 512

tempo, beats = librosa.beat.beat_track(y=y, sr=sr, hop_length=hop, units="time")
bpm = float(np.atleast_1d(tempo)[0])
# keep bpm in a musical 70-140 range
while bpm < 70: bpm *= 2
while bpm > 140: bpm /= 2
# refine tempo + phase jointly: maximise onset strength sampled on the grid
Sx = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop)); fx = librosa.fft_frequencies(sr=sr, n_fft=2048)
lowband = Sx[(fx > 30) & (fx < 150)].sum(0)
oenv = np.diff(lowband, prepend=lowband[0]).clip(0)  # kick-weighted flux anchors the beat phase
oenv = 0.7 * oenv / (oenv.max() + 1e-9) + 0.3 * librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)[: len(oenv)] / 10
def grid_score(b, ph):
    idx = ((np.arange(ph, DUR, 60 / b)) * sr / hop).astype(int)
    return oenv[idx[idx < len(oenv)]].sum()
best = max(((grid_score(b, ph), b, ph) for b in np.arange(bpm - 2, bpm + 2, 0.05)
            for ph in np.arange(0, 60 / bpm, 0.005)))
_, bpm, phase = best
beat_len = 60 / bpm
grid = np.arange(phase, DUR, beat_len)

# downbeat: choose the grid offset (0..3) whose beats carry most low-end energy
S = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop))
freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)
low = S[(freqs > 30) & (freqs < 150)].sum(0)
mid = S[(freqs > 1500) & (freqs < 6000)].sum(0)
voc = S[(freqs > 250) & (freqs < 3000)].sum(0)
def at(arr, t): return arr[min(len(arr) - 1, int(t * sr / hop))]
scores = [sum(at(low, t) for t in grid[k::4]) for k in range(4)]
db_off = int(np.argmax(scores)); downbeats = grid[db_off::4]

def peaks(band, thresh):
    env = np.diff(band, prepend=band[0]).clip(0)
    env = env / (env.max() + 1e-9)
    idx = librosa.util.peak_pick(env, pre_max=3, post_max=3, pre_avg=5, post_avg=5, delta=thresh, wait=6)
    return [round(float(i * hop / sr), 3) for i in idx]
kicks = peaks(low, 0.12); snares = peaks(mid, 0.10)
vocal_onsets = peaks(voc, 0.15)

rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=hop)[0]
times = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=hop)
per_frame = np.interp(np.arange(int(DUR * FPS)) / FPS, times, rms)
per_frame = per_frame / (per_frame.max() + 1e-9)
# intensity per bar & change points
bars = []
for i, t in enumerate(downbeats):
    e = float(per_frame[int(t * FPS): int(min(DUR, t + 4 * beat_len) * FPS)].mean())
    bars.append({"bar": i, "t": round(float(t), 3), "energy": round(e, 3)})
changes = [b["t"] for p, b in zip(bars, bars[1:]) if abs(b["energy"] - p["energy"]) > 0.12]

out = {
    "source": source, "windowStart": round(start, 3), "duration": DUR, "fps": FPS,
    "bpm": round(bpm, 2), "beatLength": round(beat_len, 4),
    "beats": [round(float(t), 3) for t in grid], "downbeats": [round(float(t), 3) for t in downbeats],
    "kicks": kicks, "snares": snares, "vocalOnsets": vocal_onsets,
    "bars": bars, "intensityChanges": changes,
    "rms": [round(float(v), 3) for v in per_frame],
}
os.makedirs(os.path.dirname(a.out), exist_ok=True)
json.dump(out, open(a.out, "w"), indent=1)
print(f"source={source} bpm={bpm:.2f} beats={len(grid)} downbeats={len(downbeats)} kicks={len(kicks)} snares={len(snares)} changes={changes}")
