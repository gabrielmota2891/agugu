#!/usr/bin/env bash
# Delivery master for TikTok / Reels / Shorts: H.264 High, yuv420p, 14 Mb/s capped, faststart, AAC copied.
# out/*.mp4 (CRF 18 renders) -> renders/*.mp4
set -euo pipefail
mkdir -p renders
for v in OFFICIAL LYRICS CLEAN; do
  src="out/DAVIITO_QUE_TARDE_${v}.mp4"; dst="renders/DAVIITO_QUE_TARDE_${v}.mp4"
  [ -f "$src" ] || { echo "missing $src"; continue; }
  br=$(ffprobe -v error -select_streams v:0 -show_entries format=bit_rate -of csv=p=0 "$src")
  if [ "${br:-0}" -le 16000000 ]; then  # already light: lossless remux only
    ffmpeg -v error -y -i "$src" -c copy -movflags +faststart "$dst"; echo "$dst $(du -h "$dst" | cut -f1) (remux)"; continue
  fi
  ffmpeg -v error -y -i "$src" -c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p \
    -b:v 14M -maxrate 16M -bufsize 32M -r 30 -c:a copy -movflags +faststart "$dst"
  echo "$dst $(du -h "$dst" | cut -f1)"
done
