"""Word-level lyric timing -> src/data/lyrics-timestamps.json (+ copy at project root).

Mode A (real vocal master in assets/audio + faster-whisper installed):
    transcribes public/audio/track.wav locally with word timestamps and aligns
    the official lyric words to the recognised words (difflib), interpolating gaps.
Mode B (no vocal available): places each line on the detected bar grid
    (lyrics.json -> placementBars) and distributes words by syllable weight,
    quantised to 16th notes. Output is flagged  "timingSource": "estimated-beat-grid".
"""
import json, re, unicodedata, difflib, glob, shutil

an = json.load(open("src/data/audio-analysis.json"))
ly = json.load(open("src/data/lyrics.json"))
BAR = an["beatLength"] * 4; SIX = an["beatLength"] / 4; DB0 = an["downbeats"][0]

def norm(w):
    w = unicodedata.normalize("NFD", w.upper())
    return re.sub(r"[^A-Z0-9Ñ ]", "", "".join(c for c in w if unicodedata.category(c) != "Mn"))
def syl(w): return max(1, len(re.findall(r"[aeiouáéíóúü]+", w.lower())))
def display(w): return w.upper().strip(",.;")

hl = [norm(h).split() for h in ly["highlight"]]
def highlight_flags(words):
    n = [norm(w) for w in words]; flags = [False] * len(words)
    for h in hl:
        for i in range(len(n) - len(h) + 1):
            if n[i:i + len(h)] == h:
                for k in range(i, i + len(h)): flags[k] = True
    return flags

lines = []
for li, text in enumerate(ly["lines"]):
    words = text.split(); flags = highlight_flags(words)
    bar, nbars = ly["placementBars"][li]
    t0 = DB0 + bar * BAR + SIX          # one 16th pickup after the downbeat
    span = nbars * BAR * 0.86
    w8 = [syl(w) + 0.6 for w in words]; tot = sum(w8); t = t0; ws = []
    for w, f, k in zip(words, flags, w8):
        d = span * k / tot
        start = round(DB0 + round((t - DB0) / SIX) * SIX, 3)
        ws.append({"text": display(w), "start": start, "end": round(t + d, 3), "highlight": f})
        t += d
    lines.append({"index": li, "text": text, "start": ws[0]["start"],
                  "end": round(DB0 + (bar + nbars) * BAR - 0.05, 3), "words": ws})
source = "estimated-beat-grid"
# refine: snap each word start to the nearest detected vocal onset (±150 ms), keeping order
ons = an.get("vocalOnsets", [])
if ons and an["source"] != "placeholder-synth":
    prev = -1.0
    for l in lines:
        for w in l["words"]:
            near = min(ons, key=lambda o: abs(o - w["start"]))
            if abs(near - w["start"]) <= 0.15 and near > prev + 0.08:
                w["start"] = round(near, 3)
            prev = w["start"]
        for a, b in zip(l["words"], l["words"][1:]):
            a["end"] = round(max(a["start"] + 0.08, min(a["end"], b["start"])), 3)
        l["start"] = l["words"][0]["start"]
    source = "estimated-beat-grid+vocal-onsets"

# ---- Mode A: whisper refinement (only when a real master exists) ----
if glob.glob("assets/audio/*.*") and an["source"] != "placeholder-synth":
    try:
        from faster_whisper import WhisperModel
        model = WhisperModel("small", device="cpu", compute_type="int8")
        segs, _ = model.transcribe("public/audio/track.wav", language="es", word_timestamps=True)
        rec = [(norm(w.word), w.start, w.end) for s in segs for w in s.words]
        flat = [w for l in lines for w in l["words"]]
        sm = difflib.SequenceMatcher(a=[norm(w["text"]) for w in flat], b=[r[0] for r in rec], autojunk=False)
        for blk in sm.get_matching_blocks():
            for k in range(blk.size):
                flat[blk.a + k]["start"], flat[blk.a + k]["end"] = round(rec[blk.b + k][1], 3), round(rec[blk.b + k][2], 3)
        for l in lines: l["start"] = l["words"][0]["start"]
        source = "whisper-aligned"
    except Exception as e:  # not installed, or model weights unreachable offline
        print(f"whisper unavailable ({type(e).__name__}): keeping beat-grid + vocal-onset estimate")

out = {"song": ly["song"], "artist": ly["artist"], "timingSource": source,
       "bpm": an["bpm"], "windowStart": an["windowStart"], "lines": lines,
       "title": {"text": "QUE TARDE", "start": round(DB0 + 11 * BAR, 3), "highlight": True}}
json.dump(out, open("src/data/lyrics-timestamps.json", "w"), indent=1, ensure_ascii=False)
shutil.copy("src/data/lyrics-timestamps.json", "lyrics-timestamps.json")
print(source, [(l["start"], l["text"]) for l in lines][:3], "...")
