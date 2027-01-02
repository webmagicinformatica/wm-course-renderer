# words.py <lab>: every ("at", word) cue and zoom word must be in the narration, in order
import importlib.util, json, re, sys
L = sys.argv[1]; s = importlib.util.spec_from_file_location("lab", f"{L}.py"); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
c = json.load(open(f"{L}/audio/clips.json")); n = lambda w: re.sub(r"\W", "", w).lower(); bad = 0
for b in m.BEATS:
    ws = [n(w) for w, _ in c[b[0]]["words"]]; k = 0
    for a in b[2]:
        if a[0] == "at":
            if n(a[1]) in ws[k:]: k += ws[k:].index(n(a[1]))
            else: bad += 1; print(b[0], "missing cue:", a[1], ws)
    for z in m.ZOOM.get(b[0], []):
        if n(z[0]) not in ws: bad += 1; print(b[0], "missing zoom word:", z[0], ws)
print("cue words:", "ok" if not bad else f"{bad} problems")
