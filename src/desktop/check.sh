#!/bin/bash
# check.sh <lab>: one frame just before each beat ends (labelled), plus sound checks. Look at c-1.jpg, c-2.jpg...
cd ~/rec/$1; rm -f /tmp/k-*.jpg c-*.jpg
python3 - <<P >/tmp/k.txt
import json
T = json.load(open("take.json")); cuts = T["cuts"]
out = lambda t: t - sum(min(t, b) - a for a, b in cuts if t > a)
for n, (i, a, b) in enumerate(T["marks"], 1): print(f"{n:02d}", i, round(out(b) - .6, 2))
P
while read n i t; do echo "-ss $t -i $1.mp4 -frames:v 1 -vf scale=640:-1 -y /tmp/k-$n.jpg"; done </tmp/k.txt | xargs -P 3 -L 1 ffmpeg -nostdin -v error
while read n i t; do mogrify -gravity SouthEast -pointsize 26 -fill yellow -undercolor black -annotate 0 " $i " /tmp/k-$n.jpg; done </tmp/k.txt
ffmpeg -nostdin -v error -start_number 1 -i /tmp/k-%02d.jpg -vf tile=4x6 -y c-%d.jpg
ffmpeg -nostdin -hide_banner -nostats -i $1.mp4 -vn -af "silencedetect=noise=-45dB:d=4,volumedetect" -f null - 2>&1 | grep -E "Duration|mean_vol|silence_dur"
ffprobe -v error -show_entries stream=codec_type,width,height,duration -of csv=p=0 $1.mp4
