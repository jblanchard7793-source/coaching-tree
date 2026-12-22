#!/bin/sh
# Rebuilds docs/ (the website GitHub Pages serves) from src/.
set -e
cd "$(dirname "$0")"
T=$(mktemp -d)
python3 src/app/build.py vendor/three/three.min.js vendor/fonts "$T/out"
rm -rf docs
mv "$T/out/website" docs
mv "$T/out/coaching-tree-computer.html" docs/
