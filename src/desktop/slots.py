# slots.py <lab>: after changing narration without a new take, does each line still fit its scene?
import json, sys
L = sys.argv[1]; c = json.load(open(f"{L}/audio/clips.json")); t = json.load(open(f"{L}/take.json"))
for i, a, b in t["marks"]:
    s = b - a - sum(max(0, min(b, y) - max(a, x)) for x, y in t["cuts"]); g = s - c[i]["dur"]
    if g < .3 or g > 5: print(i, f"scene {s:.1f}s, voice {c[i]['dur']:.1f}s:", "TOO LONG" if g < .3 else "long silence")
print("slots checked")
