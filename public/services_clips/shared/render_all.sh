#!/bin/bash
# Render each clip to a PNG sequence with HyperFrames, make the last frame a copy of the first (exact loop), encode.
cd /home/mustaphafs/Desktop/Desktop/test/services_clips
python3 shared/gen.py >/dev/null
for n in ${@:-colocation security technical acquisition connectivity}; do
  rm -rf out/frames_$n
  (cd $n && npx --yes hyperframes@0.8.192 render --format png-sequence -f 30 -o ../out/frames_$n . 2>&1 | grep -iE "error|rendered" )
  last=$(ls out/frames_$n | sort | tail -1)
  cp out/frames_$n/frame_000001.png out/frames_$n/$last
  echo "$n: $(ls out/frames_$n | wc -l) frames"
done
