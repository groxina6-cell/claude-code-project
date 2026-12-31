# Perfume ad

A 31.5 s vertical film (1080x1920, 30 fps): a Three.js bottle, GSAP camera moves, particle mist and an Arabic voice-over.

Needs these files in `out/perfume/` (not in the repo):

- `Alexandria.ttf`, `ArefRuqaa-Bold.ttf`: from google/fonts
- `sign.json`: `{"role": "...", "name": "..."}` for the corner signature and the end card
- `vo1.wav`, `spray.wav`: ElevenLabs voice and spray sound, 48 kHz mono

```
node render.mjs /perfume/index.html out/perfume/f 0-944 4
python3 perfume/audio.py
ffmpeg -framerate 30 -i out/perfume/f/%04d.jpg -i out/perfume/mix.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest out/perfume/ad.mp4
```

The word times in `cues.json` and the sentence cuts in `audio.py` belong to one voice recording; a new recording needs new times.
