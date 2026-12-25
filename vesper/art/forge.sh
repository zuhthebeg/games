#!/bin/bash
set -eu
cd "$(dirname "$0")"
out=$(mktemp -d /mnt/c/Users/user/AppData/Local/Temp/vesper-XXXXXX)
echo "$out"
cp keeper.py "$out/"
'/mnt/c/Program Files/Blender Foundation/Blender 5.2/blender.exe' --background --factory-startup --python-exit-code 1 --python "$(wslpath -w "$out/keeper.py")" -- "$@" > "$out/build.log" 2>&1 || { tail -20 "$out/build.log"; exit 1; }
cp "$out/keeper.glb" ../assets/
if [ -f "$out/front.png" ];then cp "$out/front.png" ../../../keeper-front.png;fi
tail -5 "$out/build.log"
