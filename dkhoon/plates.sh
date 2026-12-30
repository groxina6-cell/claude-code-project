#!/bin/bash
# Renders the plates; frames already on disk are skipped, so it can be stopped and restarted. PY = python with bpy.
cd "$(dirname "$0")"; ${PY:-python} film.py ../out/dkhoon/p4 "${1:-0-700}" 60 8 2>&1 | grep -E "^[0-9]+ [0-9.]+$|rror" | grep -v CUEW
exit "${PIPESTATUS[0]}" # the renderer's own status, not grep's
