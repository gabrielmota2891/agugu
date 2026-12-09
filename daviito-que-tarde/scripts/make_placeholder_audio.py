"""Synthesize an ORIGINAL placeholder instrumental (30 s, 96 BPM, A minor).

Used only while the official master of "QUE TARDE" is not in assets/source/.
Structure (1 bar = 2.5 s):
  bars 0-1  intro: pad + pluck, hats enter bar 1, riser into bar 2
  bars 2-5  full dembow groove
  bars 6-7  breakdown (half-time kick, filtered)            -> tension (scene 04)
  bars 8-10 re-entry with crash, full groove + extra perc
  bar 11    stop-time hits, final stab at 27.5 s + tail     -> title card
"""
import numpy as np, soundfile as sf, sys, os

SR = 44100; BPM = 96; BEAT = 60 / BPM; BAR = BEAT * 4; DUR = 30.0
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def add(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))

def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.18) * 1.1

def snare():
    n = int(0.25 * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n); noise = noise - np.concatenate([[0], noise[:-1]]) * 0.6
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 40)
    return (noise * 0.45 * env(n, 0.001, 0.07) + tone * 0.5)

def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    x = rng.standard_normal(n); x = x - np.concatenate([[0], x[:-1]])
    return x * env(n, 0.001, 0.06 if open_ else 0.015) * 0.18

def note(freq, dur, kind="pluck"):
    n = int(dur * SR); t = np.arange(n) / SR
    if kind == "pluck":
        s = sum(np.sin(2 * np.pi * freq * k * t) / k ** 1.3 for k in range(1, 6))
        return s * env(n, 0.003, 0.22) * 0.22
    if kind == "pad":
        s = sum(np.sin(2 * np.pi * freq * (1 + det) * t) for det in (-0.004, 0, 0.0045))
        a = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.5).clip(0)
        return s * a * 0.06
    if kind == "bass":
        s = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t)
        return s * env(n, 0.005, 0.5) * 0.55
    if kind == "stab":
        s = sum(np.sign(np.sin(2 * np.pi * freq * k * t)) / (k * 3) for k in (1, 2))
        return s * env(n, 0.002, 0.35) * 0.18

def hz(m): return 440 * 2 ** ((m - 69) / 12)
# Am  F  C  G  (midi chord tones)
prog = [(57, [69, 72, 76]), (53, [65, 69, 72]), (48, [64, 67, 72]), (55, [67, 71, 74])]

for bar in range(12):
    t0 = bar * BAR; root, chord = prog[bar % 4]
    section = "intro" if bar < 2 else "break" if bar in (6, 7) else "outro" if bar == 11 else "full"
    # pad
    for m in chord: add(note(hz(m), BAR + 0.4, "pad"), t0, pan=rng.uniform(-.5, .5))
    # pluck arpeggio 16ths
    arp = chord + [chord[1] + 12, chord[2], chord[0] + 12, chord[1], chord[2] + 12]
    if section != "outro":
        for i in range(16):
            if section == "break" and i % 2: continue
            add(note(hz(arp[i % len(arp)]), 0.4, "pluck"), t0 + i * BEAT / 4, pan=(-0.4 if i % 2 else 0.4), gain=0.8 if section == "intro" else 1)
    if section in ("full", "break"):
        for b in range(4):
            add(note(hz(root - 12), BEAT * 0.9, "bass"), t0 + b * BEAT, gain=0.6 if section == "break" else 1)
    # drums
    if section == "full":
        for b in range(4):
            add(kick(), t0 + b * BEAT)
            add(snare(), t0 + b * BEAT + 0.75 * BEAT, pan=0.1)   # dembow
            if b % 2: add(snare(), t0 + b * BEAT + 0.5 * BEAT, pan=-0.1, gain=0.8)
            for k in range(4): add(hat(k == 2), t0 + b * BEAT + k * BEAT / 4, pan=0.3, gain=1 if k % 2 == 0 else 0.6)
    elif section == "break":
        add(kick(), t0); add(kick(), t0 + 2 * BEAT, gain=0.8)
        add(snare(), t0 + 3 * BEAT + 0.5 * BEAT, gain=0.6)
    elif section == "intro" and bar == 1:
        for k in range(16): add(hat(), t0 + k * BEAT / 4, pan=0.3, gain=0.5 + k / 32)
        # riser into the drop
        n = int(BAR * SR); t = np.arange(n) / SR
        add(rng.standard_normal(n) * (t / BAR) ** 3 * 0.12, t0)
    elif section == "outro":
        for k, tt in enumerate([0, 0.75 * BEAT, 1.5 * BEAT]):
            add(kick(), t0 + tt); add(note(hz(chord[0]), 0.6, "stab"), t0 + tt)
        add(kick(), 27.5, gain=1.2); add(snare(), 27.5)
        for m in [57, 64, 69, 72]: add(note(hz(m), 2.6, "pad"), 27.5, gain=2.2)
    if bar == 8:  # crash on re-entry
        n = int(1.8 * SR); x = rng.standard_normal(n); add(x * env(n, 0.001, 0.6) * 0.12, t0)

mix = np.stack([L, R], 1)
# simple glue: soft clip + normalize, short fade
mix = np.tanh(mix * 1.6) ; mix /= np.abs(mix).max() / 0.89
fade = int(0.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
out = sys.argv[1] if len(sys.argv) > 1 else "public/audio/track.wav"
os.makedirs(os.path.dirname(out), exist_ok=True)
sf.write(out, mix, SR, subtype="PCM_16")
print("wrote", out)
