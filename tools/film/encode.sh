#!/bin/bash
# Fast-start H.264 renditions with one-second keyframes for seeking.
set -eu
for variant in lite web; do
 if [ "$variant" = lite ]; then res=480;cap=740;quality=24;else res=720;cap=1650;quality=22;fi
 for clip in turn story; do
  input=public/lab/open.mp4
  out=public/lab/turn-$variant.mp4
  if [ "$clip" = story ];then input=public/studio/at-the-bench.mp4;out=public/studio/story-$variant.mp4;fi
  ffmpeg -v error -y -i "$input" -vf "scale=$res:$res:flags=lanczos,format=yuv420p" -c:v libx264 -threads 3 -preset slow -crf "$quality" -maxrate "${cap}k" -bufsize "$((cap*2))k" -g 24 -keyint_min 24 -sc_threshold 0 -profile:v main -level 3.1 -movflags +faststart -c:a copy "$out"
 done
done
