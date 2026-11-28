#!/bin/bash
# usage: snap.sh <clip> <times>  → PNGs in scratchpad/snap/<clip>
cd /home/mustaphafs/Desktop/Desktop/test/services_clips && python3 shared/gen.py >/dev/null
S=/tmp/claude-1000/-home-mustaphafs-Desktop-Desktop-test/29c144e2-9023-432a-8d88-90aaf09d23ed/scratchpad/snap/$1
rm -rf $S; cd $1 && timeout 300 npx --yes hyperframes@0.8.192 snapshot --at $2 --no-end --describe false -o $S . 2>&1 | grep -iE "error|warn" ; ls $S/*.png
