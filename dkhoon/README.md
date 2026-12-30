# Dkhoon Leather film

A 36 s vertical film (1080x1920, 24 fps). The bottle, the sand and the light are path traced with Blender Cycles; words, spray haze, the glass search card and the closing sand logo are drawn on top in the browser.

Needs in `out/dkhoon/` (not in the repo): the fonts loaded by `labels.html` and `finish.js` (google/fonts), `sign.json` (`{"role","name"}`), and `vo1.wav`, `spray.wav` (ElevenLabs, 48 kHz mono).

```
pip install bpy                                             # Python 3.13
node render.mjs /dkhoon/labels.html out/dkhoon/lab 0,1 1    # print and engraving artwork
PY=python dkhoon/plates.sh                                  # plates, about 17 s a frame on 4 cores; restarts where it stopped
ffmpeg -framerate 24 -i out/dkhoon/p/%04d.jpg -vf scale=1080:1920:flags=lanczos,unsharp=5:5:0.5 -q:v 2 -start_number 0 out/dkhoon/u/%04d.jpg
python3 dkhoon/mist.py
node render.mjs /dkhoon/index.html out/dkhoon/f 0-863 4
python3 dkhoon/audio.py
```

`shots.json` sets the number of flying grains, `motion.py` holds the camera, light and particle moves.
