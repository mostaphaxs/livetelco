#!/bin/bash
# encode.sh <clip> <qp>  → out/<clip>.mp4 (H.264, BT.601 matrix so #0b1220 decodes exactly, no audio).
# First and last frames are both keyframes at the same constant QP, so they decode bit-identical (exact loop).
cd /home/mustaphafs/Desktop/Desktop/test/services_clips/out
N=$(ls frames_$1 | wc -l)
ffmpeg -v error -y -framerate 30 -i frames_$1/frame_%06d.png \
  -vf "format=rgb24,scale=out_color_matrix=bt601:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p" \
  -c:v libx264 -preset veryslow -tune animation -qp ${2:-24} -profile:v high -g 300 \
  -force_key_frames "expr:eq(n,0)+eq(n,$((N-1)))" -x264-params "scenecut=0" \
  -colorspace smpte170m -color_primaries bt709 -color_trc bt709 -color_range tv \
  -an -movflags +faststart $1.mp4
SP=/tmp/claude-1000/-home-mustaphafs-Desktop-Desktop-test/29c144e2-9023-432a-8d88-90aaf09d23ed/scratchpad/v
ffmpeg -v error -y -i $1.mp4 -vf "select='eq(n\,0)+eq(n\,$((N-1)))'" -vsync 0 -f rawvideo -pix_fmt yuv420p $SP/$1.yuv
python3 -c "
d=open('$SP/$1.yuv','rb').read(); h=len(d)//2
print('$1', 'size', $(stat -c%s $1.mp4), 'first==last:', d[:h]==d[h:])"
