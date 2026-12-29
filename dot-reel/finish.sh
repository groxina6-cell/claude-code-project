#!/bin/bash
# finish.sh OUT_DIR START END [START END ...]  - re-render those pieces (short ones: the tunnel is memory hungry),
# then join every seg/START-END.mp4 in time order and add mix.wav -> dot-reel.mp4
cd "${1:?out dir}" || exit 1; shift; mkdir -p seg
while [ $# -ge 2 ]; do
  effectcraft-cli render --project reel.ecproj --comp REEL --start "$1" --end "$2" --out "seg/$1-$2.mp4" --bitrate 16000 --audio off >"seg/$1-$2.log" 2>&1
  echo "$1-$2 exit $? frames $(ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "seg/$1-$2.mp4" 2>&1 | tail -1)"; shift 2
done
ls seg/*-*.mp4 | sed 's|seg/||' | sort -n | sed "s|.*|file 'seg/&'|" > list.txt; cat list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy video.mp4
ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a \
  -vf "fillborders=left=2:right=2:top=2:bottom=2:mode=smear" -c:v libx264 -preset medium -crf 16 -maxrate 20M -bufsize 40M -pix_fmt yuv420p -r 30 \
  -af "volume=${GAIN:-5}dB,alimiter=limit=0.8:level=false,afade=t=out:st=29.8:d=0.2" -t 30 -c:a aac -b:a 256k -ar 48000 -movflags +faststart dot-reel.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration,nb_frames,pix_fmt -show_entries format=size,duration -of compact dot-reel.mp4
ffmpeg -hide_banner -nostats -i dot-reel.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|Peak:"
ffmpeg -v error -y -i dot-reel.mp4 -vf "fps=1.4,scale=250:-1,tile=11x4" -frames:v 1 final.png
