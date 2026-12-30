# Intro reel
Vertical 1080x1920, about 29 s, with a voiceover. All the words are in `SLIDES` in `scene.js`. Every word, picture and effect lands on the moment it is spoken: `sync.py` reads the word times in `voice.json`, checks them against the audio and writes `cues.json`. The sound is synthesised nature (birds, stream, breeze), about 23 dB below the voice while it speaks (`NATURE` in `audio.py`). There is no music. The newspaper, cardboard and tape pieces are drawn in `paper.js`; `PAGES` there says which ones sit on each slide.

    mkdir -p out/intro final      # put the full Cairo font from github.com/google/fonts (ofl/cairo) as Cairo-700.ttf and Cairo-900.ttf and the voiceover, voice-raw.mp3, in out/intro
    python3 intro/sync.py         # prints the frame range to render
    python3 intro/audio.py
    node render.mjs /intro/index.html out/intro/f 0-881 4 1080x1920
    ffmpeg -framerate 30 -i out/intro/f/%04d.jpg -i out/intro/track.wav -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest final/intro.mp4

The voiceover audio is not in the repository. A new recording needs new word times in `voice.json`; the page stops with an error if a word on screen does not match the speech.

The design rules come from the `arabic-brand-carousel` skill in `.claude/skills`, from https://github.com/saoudphotos/arabic-brand-carousel
