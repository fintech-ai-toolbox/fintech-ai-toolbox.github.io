#!/usr/bin/env bash
# Contact sheet for the self-review loop.
# Usage: ./contact-sheet.sh out/film.mp4 [fps=2] [cols=6]  -> review/contact.png
set -euo pipefail
IN="${1:?usage: contact-sheet.sh <video> [fps] [cols]}"
FPS="${2:-2}"
COLS="${3:-6}"
mkdir -p review
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
N=$(python3 -c "import math;print(max(1,math.ceil(float('$DUR')*$FPS)))")
ROWS=$(( (N + COLS - 1) / COLS ))
# Timecode overlay needs ffmpeg built with libfreetype (drawtext); fall back gracefully.
LABEL=""
if ffmpeg -hide_banner -filters 2>/dev/null | grep -q ' drawtext '; then
  LABEL="drawtext=text='%{pts\:hms}':x=8:y=8:fontsize=18:fontcolor=0xE8E7DF:box=1:boxcolor=0x0A1624@0.7,"
fi
ffmpeg -y -loglevel error -i "$IN" \
  -vf "fps=${FPS},scale=480:-1,${LABEL}tile=${COLS}x${ROWS}:padding=6:color=0x0A1624" \
  -frames:v 1 review/contact.png
echo "review/contact.png  (${N} frames, ${COLS}x${ROWS}, ${DUR}s)"
