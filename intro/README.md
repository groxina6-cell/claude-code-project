# Intro reel
Vertical 1080x1920, about 30 s. All the words are in `SLIDES` at the top of `scene.js`, and the times of the slides, lines, goals and voice pieces are in `cues.json`. The newspaper, cardboard and tape pieces are drawn in `paper.js`, and `PAGES` there says which ones sit on each slide. The sound is synthesised nature (birds, stream, breeze). A voiceover saved as `out/intro/voice.mp3` is mixed in when present.

    mkdir -p out/intro final      # put Cairo-700.ttf and Cairo-900.ttf (Google Fonts) in out/intro
    python3 intro/audio.py
    node render.mjs /intro/index.html out/intro/f 0-896 4 1080x1920
    ffmpeg -framerate 30 -i out/intro/f/%04d.jpg -i out/intro/track.wav -af alimiter=limit=.84:level=false -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac -ar 48000 -b:a 192k -shortest final/intro.mp4

The design rules come from the `arabic-brand-carousel` skill in `.claude/skills`, from https://github.com/saoudphotos/arabic-brand-carousel
