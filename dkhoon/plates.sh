#!/bin/bash
# Renders the plates; frames already on disk are skipped, so it can be stopped and restarted. PY = python with bpy.
cd "$(dirname "$0")"; ${PY:-python} film.py ../out/dkhoon/p "${1:-0-683}" 60 8 2>&1 | grep -E "^[0-9]+ [0-9.]+$|rror" | grep -v CUEW
