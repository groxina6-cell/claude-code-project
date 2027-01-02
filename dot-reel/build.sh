#!/bin/bash
# build.sh OUT_DIR  -> OUT_DIR/reel.ecproj   (needs effectcraft-cli and the Alexandria font)
set -e; D=$(cd "$(dirname "$0")" && pwd); O=${1:-$D/../out/dot-reel}; mkdir -p "$O"; O=$(cd "$O" && pwd)
sed -e "s|__OUT__|$O/reel.ecproj|; s|__QX__|${QX:-133.5}|; s|__QY__|${QY:-1100.5}|; s|__HR__|${HR:-32}|; s|__QS__|${QS:-28}|g" "$D/reel.jsx" > "$O/reel.built.jsx"
python3 "$D/glass.py" "$O"
effectcraft-cli script "$O/reel.built.jsx" --empty
