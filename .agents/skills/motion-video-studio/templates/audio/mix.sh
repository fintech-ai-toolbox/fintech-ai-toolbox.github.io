#!/usr/bin/env bash
# Final audio mix + mux for Fintech AI Toolbox videos.
#   * loops/trims the music bed to the video length, fades in/out
#   * ducks the music under the voice (sidechain compression), so narration stays clear
#   * normalizes to -14 LUFS integrated, -1 dBTP (YouTube / social target)
#   * muxes AAC 192k into the MP4 (video stream copied, no re-encode)
#
# Usage:
#   ./mix.sh <video.mp4> <music.wav|mp3> [narration.wav] [out.mp4]
#   MUSIC_DB=-20 VOICE_DELAY=0.8 ./mix.sh out/film.mp4 audio/music.wav audio/narration.wav out/final.mp4
#
# Env knobs:
#   MUSIC_DB     music level before ducking (default -18 dB; -22 for dense narration)
#   VOICE_DELAY  seconds before the narration starts (default 0.5)
#   FADE         fade in/out seconds (default 1.5)
set -euo pipefail
VIDEO="${1:?usage: mix.sh <video.mp4> <music> [narration.wav] [out.mp4]}"
MUSIC="${2:?music file required}"
VOICE="${3:-}"
OUT="${4:-${VIDEO%.*}-final.mp4}"
MUSIC_DB="${MUSIC_DB:--18}"
VOICE_DELAY="${VOICE_DELAY:-0.5}"
FADE="${FADE:-1.5}"

DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VIDEO")
FADE_OUT_START=$(python3 -c "print(max(0, float('$DUR') - float('$FADE')))")
DELAY_MS=$(python3 -c "print(int(float('$VOICE_DELAY') * 1000))")

MUSIC_CHAIN="[1:a]aloop=loop=-1:size=2e9,atrim=0:${DUR},asetpts=N/SR/TB,aformat=sample_rates=48000:channel_layouts=stereo,volume=${MUSIC_DB}dB,afade=t=in:d=${FADE},afade=t=out:st=${FADE_OUT_START}:d=${FADE}"

if [[ -n "$VOICE" ]]; then
  FILTER="${MUSIC_CHAIN}[m];\
[2:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=120,adelay=${DELAY_MS}|${DELAY_MS},apad,atrim=0:${DUR},asplit=2[v][sc];\
[m][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400:makeup=1[md];\
[md][v]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1:LRA=11[a]"
  INPUTS=(-i "$VIDEO" -i "$MUSIC" -i "$VOICE")
else
  FILTER="${MUSIC_CHAIN},loudnorm=I=-14:TP=-1:LRA=11[a]"
  INPUTS=(-i "$VIDEO" -i "$MUSIC")
fi

mkdir -p "$(dirname "$OUT")"
ffmpeg -y -loglevel error "${INPUTS[@]}" -filter_complex "$FILTER" \
  -map 0:v:0 -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"

echo "→ $OUT"
ffmpeg -hide_banner -i "$OUT" -af loudnorm=I=-14:TP=-1:print_format=summary -f null - 2>&1 \
  | grep -E 'Input Integrated|Input True Peak' | sed 's/^/  /'
