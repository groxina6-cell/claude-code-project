# Dkhoon Leather film

A 39 s vertical film (1080x1920, 24 fps). The bottle stands still and the camera does the work, the way a new car is filmed: low rushes, whips and full sweeps round it while the sand breaks on the glass; everything is path traced with Blender Cycles; words, spray mist, the glass search card and the closing sand logo are drawn on top in the browser.

Needs in `out/dkhoon/` (not in the repo): the fonts loaded by `labels.html` and `finish.js` (google/fonts), `sign.json` (`{"role","name"}`), `vo1.wav`, `vo2.wav`, `spray.wav` (ElevenLabs, 48 kHz, 16 bit) and `sfx/wind.wav`, `wave.wav`, `trickle.wav`, `boom.wav`, `whoosh.wav` (ElevenLabs sound effects, same format).

```
pip install bpy                                             # Python 3.13
node render.mjs /dkhoon/labels.html out/dkhoon/lab 0,1 1    # print and engraving artwork
PY=python dkhoon/plates.sh                                  # plates, about 12 s a frame on 4 cores; restarts where it stopped
ffmpeg -framerate 24 -i out/dkhoon/p4/%04d.jpg -vf scale=1080:1920:flags=lanczos,unsharp=5:5:0.5 -q:v 2 -start_number 0 out/dkhoon/u/%04d.jpg
python3 dkhoon/mist.py
node render.mjs /dkhoon/index.html out/dkhoon/f 0-935 4
python3 dkhoon/audio.py
```

For 4K at 60 fps (2160x3840), after the plates above. The in-between frames are estimated and the plates upscaled; words, spray and logo are drawn at full size:

```
pip install openvino opencv-python-headless
UP=<models> python dkhoon/hi.py out/dkhoon/p4 out/dkhoon/h   # about 1.2 s a frame on 4 cores; see the top of hi.py for the models
python3 dkhoon/mist.py 60
node render.mjs "/dkhoon/index.html?k=2" out/dkhoon/f4 0-2339 4
```

`motion.py` holds the shot list: the camera path, its speed ramps and the light. `sandsim.py` simulates the flying sand once per shot (gravity, air drag by grain size, bounces off the glass) and keeps it in `out/dkhoon/sim/`; delete that folder after changing it.
