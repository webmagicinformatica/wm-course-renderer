#!/usr/bin/env python3
"""Records a lab on a real Linux desktop: types, clicks and opens the browser while the narration plays.
  record.py <lab module> voice            generate the narration
  record.py <lab module> take [--fast]    perform and capture (--fast: no narration pacing, for testing)
  record.py <lab module> edit             cut the long waits, add voice and captions
Runs on the recording machine only (DISPLAY :1, 1920x1080)."""
import glob, importlib.util, json, os, re, subprocess as sp, sys, threading, time
H = os.path.expanduser("~"); R = f"{H}/rec"; LAB = sys.argv[1]; W = f"{R}/{LAB}"; os.makedirs(W, exist_ok=True)
spec = importlib.util.spec_from_file_location("lab", f"{R}/{LAB}.py"); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
BEATS = [(b[0], b[1], b[2], b[3] if len(b) > 3 else b[1]) for b in m.BEATS]
SPOKEN = [(r"\bnginx\b", "engine X"), (r"\bsudo\b", "soodoo"), (r"\bUbuntu\b", "Oobuntoo")]
GAP = 0.45; DONE = "/tmp/pc.count"
env = {**os.environ, "DISPLAY": ":1"}

def sh(*a, **k): return sp.run(a, env=env, capture_output=True, text=True, **k).stdout.strip()

def voice():
    lines = []
    for i, say, _, _ in BEATS:
        for a, b in SPOKEN: say = re.sub(a, b, say)
        lines.append({"id": i, "spoken": say})
    json.dump({"voice": "am_fenrir", "speed": 0.95, "dir": f"{W}/audio", "lines": lines}, open(f"{W}/voice.json", "w"))
    sp.run([f"{H}/venv/bin/python", f"{H}/voice.py", f"{W}/voice.json"], check=True)

class Take:
    def __init__(s, fast):
        s.fast = fast; s.clips = {} if fast else json.load(open(f"{W}/audio/clips.json")); s.marks = []; s.cuts = []; s.errors = []; s.geo = {}
    def now(s): return time.time() - s.t0
    def count(s):
        try: return os.path.getsize(DONE)
        except OSError: return 0
    def focus(s, name):
        ids = [l.split()[0] for l in sh("wmctrl", "-lx").splitlines() if name in l.lower()]
        if not ids: raise RuntimeError(f"no window {name}")
        sh("wmctrl", "-ia", ids[-1]); time.sleep(.35); return ids[-1]
    def find(s, name, limit=20):
        a = time.time()
        while name not in sh("wmctrl", "-lx").lower():
            if time.time() - a > limit: raise RuntimeError(f"no window {name}")
            time.sleep(.1)
    def place(s, name, x, y, w, h):
        s.geo[name] = (x, y, w, h)
        i = s.focus(name); sh("wmctrl", "-ir", i, "-b", "remove,maximized_vert,maximized_horz"); time.sleep(.2)
        sh("wmctrl", "-ir", i, "-e", f"0,{x},{y},{w},{h}"); time.sleep(.3)
    def desktop(s):  # "show desktop" skips the slides window, so minimise everything by id
        for l in sh("wmctrl", "-lx").splitlines():
            if any(n in l.lower() for n in ("lessonslides", "xfce4-terminal", "chromium", "microsoft.vscode")): sh("xdotool", "windowminimize", str(int(l.split()[0], 16)))
        time.sleep(.3)
    def full(s, name): s.place(name, 0, 27, 1920, 975)  # between the top bar and the dock
    def typ(s, t, d=42):
        for k in range(0, len(t), 40): sh("xdotool", "type", "--delay", str(8 if s.fast else d), "--", t[k:k + 40])
    def key(s, *k): sh("xdotool", "key", "--clearmodifiers", *k)
    def move(s, x, y):
        cx, cy = map(int, re.findall(r"\d+", sh("xdotool", "getmouselocation"))[:2])
        for i in range(1, 21):
            f = i / 20; f = f * f * (3 - 2 * f); sh("xdotool", "mousemove", str(int(cx + (x - cx) * f)), str(int(cy + (y - cy) * f))); time.sleep(.012)
    def click(s, x, y): s.move(x, y); time.sleep(.25); sh("xdotool", "click", "1")
    def wait_done(s, n, limit=240):
        a = s.now()
        while s.count() <= n:
            if s.now() - a > limit: raise RuntimeError("command did not finish")
            time.sleep(.05)
        b = s.now(); s.slow.append((a, b))
    def failed(s):  # the shell writes 0 or 1 after each command (PROMPT_COMMAND in .bashrc)
        with open(DONE) as f: return f.read()[-1:] == "1"
    def act(s, a, b0, words):
        k = a[0]
        if k == "at":
            hit = next((t for w, t in words[s.wi:] if re.sub(r"\W", "", w).lower() == a[1].lower()), None)
            if s.fast: time.sleep(.3); return
            if hit is None: s.errors.append(f"no word {a[1]}"); return
            s.wi = next(i for i, (w, t) in enumerate(words) if t == hit)
            time.sleep(max(0, b0 + hit - s.now()))
        elif k == "slide":
            open(f"{R}/state.txt", "w").write(f"{a[1]} {a[2]}"); time.sleep(.15); s.focus("lessonslides")
        elif k == "desktop": s.desktop()
        elif k == "open_term": time.sleep(.6); s.click(887, 1057); time.sleep(.4); s.move(1890, 640); s.find("xfce4-terminal"); time.sleep(1); s.full("xfce4-terminal")
        elif k == "term": s.focus("xfce4-terminal")
        elif k == "type": s.pend = s.count(); s.typ(a[1])
        elif k == "enter": s.key("Return")
        elif k == "wait_done": s.wait_done(s.pend)
        elif k in ("run", "run_fail"):  # run_fail: a mistake made on purpose, so it must fail
            n = s.count(); s.typ(a[1]); time.sleep(.35); s.key("Return"); s.wait_done(n)
            if s.failed() != (k == "run_fail"): s.errors.append(("unexpected failure: " if k == "run" else "should have failed: ") + a[1][:80])
            if a[1] != "clear": time.sleep(.5)
        elif k == "run_shell": n = s.count(); s.typ(a[1]); time.sleep(.3); s.key("Return"); s.wait_done(n)
        elif k == "open_browser": s.desktop(); time.sleep(.6); s.click(984, 1057); time.sleep(.4); s.move(1890, 640); s.find("chromium"); time.sleep(1); s.full("chromium")
        elif k == "url": s.focus("chromium"); s.key("ctrl+l"); time.sleep(.5); s.typ(a[1], 90); time.sleep(.6); s.key("Return"); time.sleep(1.2)
        elif k == "url_tab": s.focus("chromium"); s.key("ctrl+t"); time.sleep(.6); s.typ(a[1], 90); time.sleep(.5); s.key("Return"); time.sleep(1.2)
        elif k == "refresh": s.focus("chromium"); time.sleep(.3); s.key("F5"); time.sleep(1)
        elif k == "key": s.focus("xfce4-terminal"); s.key(a[1])
        elif k == "small":  # smaller terminal text for long or wide output (edit zooms in on it)
            s.focus("xfce4-terminal"); s.key("ctrl+0")
            for _ in range(a[1]): s.key("ctrl+minus")
            time.sleep(.3); s.place("xfce4-terminal", *s.geo["xfce4-terminal"])
        elif k == "full_term": s.full("xfce4-terminal")
        elif k == "code":  # opens files in VS Code from the terminal, as the learner does
            s.focus("xfce4-terminal"); n = s.count(); s.typ("code " + a[1]); time.sleep(.35); s.key("Return"); s.wait_done(n); s.find("microsoft.vscode", 40); time.sleep(4 if "microsoft.vscode" not in s.geo else 1.2); s.full("microsoft.vscode")
        elif k == "editor": s.focus("microsoft.vscode")
        elif k == "vkey": s.focus("microsoft.vscode"); time.sleep(.3); s.key(a[1]); time.sleep(.6)  # ctrl+Tab: the file before this one
        elif k == "etype": s.focus("microsoft.vscode"); s.typ(a[1], 30)
        elif k == "save": s.focus("microsoft.vscode"); time.sleep(.3); s.key("ctrl+s"); time.sleep(.6)
        elif k == "goto": s.focus("microsoft.vscode"); s.key("ctrl+g"); time.sleep(.5); s.typ(str(a[1])); time.sleep(.2); s.key("Return"); time.sleep(.3); s.key("End")
        elif k == "erase":  # delete n characters to the left, slowly enough to follow
            for _ in range(a[1]): s.key("BackSpace"); time.sleep(.07)
        elif k == "left":
            for _ in range(a[1]): s.key("Left")
        elif k == "sleep": time.sleep(a[1])
        elif k == "answer": s.typ(a[1], 120); time.sleep(.6); s.key("Return")
        elif k == "side": s.place("chromium", 1160, 27, 760, 980); s.place("xfce4-terminal", 0, 27, 1150, 980)
        else: raise RuntimeError(f"unknown action {k}")
    def run(s):
        sp.run(["pkill", "-f", "lessonslides"]); sp.run(["pkill", "-x", "chrome"]); sp.run(["pkill", "-f", "chromium"]); sp.run(["pkill", "-f", "xfce4-terminal"]); sp.run(["pkill", "-f", "/usr/share/code/"]); time.sleep(1)
        open(f"{R}/state.txt", "w").write("title 0"); open(DONE, "w").close()
        open(f"{R}/now.html", "w").write(open(f"{R}/slides.html").read().replace("<!--SLIDES-->", m.SLIDES))
        srv = sp.Popen([sys.executable, "-m", "http.server", "9999", "--bind", "127.0.0.1", "-d", R], stdout=sp.DEVNULL, stderr=sp.DEVNULL)
        time.sleep(.7)
        if getattr(m, "SETUP", ""): sp.run(["bash", "-euc", m.SETUP], check=True, stdout=sp.DEVNULL, stderr=sp.DEVNULL)  # what the learner has from earlier labs
        q = dict(stdout=sp.DEVNULL, stderr=sp.DEVNULL, env=env, start_new_session=True)
        sp.Popen(["google-chrome", "--force-device-scale-factor=1", f"--user-data-dir={H}/.slides", "--no-first-run", "--class=lessonslides", "--app=http://localhost:9999/now.html", "--start-fullscreen", "--password-store=basic"], **q)
        time.sleep(5); i = s.focus("lessonslides"); sh("wmctrl", "-ir", i, "-b", "add,skip_taskbar"); sh("xdotool", "mousemove", "1900", "700")
        cap = sp.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "x11grab", "-framerate", "30", "-video_size", "1920x1080", "-i", ":1", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "14", "-pix_fmt", "yuv420p", f"{W}/take.mkv"], stdin=sp.PIPE, env=env)
        while not (os.path.exists(f"{W}/take.mkv") and time.time() - os.path.getmtime(f"{W}/take.mkv") < 1 and os.path.getsize(f"{W}/take.mkv") > 1000): time.sleep(.02)
        s.t0 = time.time(); time.sleep(.6)
        try:
            for i, say, acts, cap_ in BEATS:
                b0 = s.now(); c = s.clips.get(i, {"dur": .2, "words": []}); s.wi = 0; s.slow = []
                for a in acts:
                    try: s.act(a, b0, c["words"])
                    except Exception as e:
                        s.errors.append(f"{i} {a[0]}: {e}")
                        if a[0].startswith("open_") or "finish" in str(e): print("STOP", s.errors); raise SystemExit(1)
                sh("import", "-window", "root", "-resize", "960x", f"{W}/shot-{len(s.marks):02d}-{i}.jpg") if s.fast else None
                time.sleep(max(0, b0 + c["dur"] - s.now()))
                # a wait that outlasts the narration: keep 1.2 s after the voice ends and the last 1.5 s
                for x, y in s.slow:
                    x2 = max(x + 2, b0 + c["dur"] + 1.2)
                    if y - 1.5 - x2 > 1: s.cuts.append([x2, y - 1.5])
                time.sleep(GAP); s.marks.append([i, b0, s.now()]); print(f"{i} {s.now() - b0:.1f}s", flush=True)
        finally:
            time.sleep(1); cap.communicate(b"q", timeout=30); srv.terminate()
        json.dump({"marks": s.marks, "cuts": s.cuts, "errors": s.errors}, open(f"{W}/take.json", "w"))
        print("errors:", s.errors, "cuts:", s.cuts)

def edit():
    import numpy as np, soundfile as sf
    T = json.load(open(f"{W}/take.json")); clips = json.load(open(f"{W}/audio/clips.json")); cuts = T["cuts"]; end = T["marks"][-1][2] + .8
    dur = float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{W}/take.mkv"))
    # The capture starts some seconds before the marks' zero. The first slide change (second scene) gives the offset.
    i0 = next(i for i, b in enumerate(BEATS) if b[2] and b[2][0][0] == "slide" and i > 0); want = T["marks"][i0][1] + .15
    log = sp.run(["ffmpeg", "-hide_banner", "-t", str(want + 20), "-i", f"{W}/take.mkv", "-vf", "scale=320:-1,select=gt(scene\\,0.012),showinfo", "-f", "null", "-"], capture_output=True, text=True).stderr
    seen = [float(x) for x in re.findall(r"pts_time:([\d.]+)", log) if float(x) >= want - 1]
    if not seen: raise SystemExit("cannot find the first slide change, so voice and picture can't be aligned")
    off = max(0, seen[0] - want); dur -= off; print(f"capture offset {off:.2f}s", flush=True)
    keep, p = [], 0
    for a, b in cuts: keep.append((p, a)); p = b
    keep.append((p, min(end, dur)))
    out = lambda t: t - sum(min(t, b) - a for a, b in cuts if t > a)
    total = out(min(end, dur)); sr = 24000; buf = np.zeros(int((total + 1) * sr), "float32"); cues = []
    say = {b[0]: b[3] for b in BEATS}
    for i, a, _ in T["marks"]:
        x, r = sf.read(f"{W}/audio/{i}.wav", dtype="float32"); assert r == sr; s0 = int((out(a) + .15) * sr); buf[s0:s0 + len(x)] += x[:len(buf) - s0]
        ws = say[i].split(); n = len(ws); ch = [ws[k:k + 11] for k in range(0, n, 11)]
        if len(ch) > 1 and len(ch[-1]) < 3: last = ch.pop(); ch[-1] += last
        L = sum(len(" ".join(c)) for c in ch); q = 0
        for c in ch:
            f0 = q / L; q += len(" ".join(c)); f1 = q / L; d = clips[i]["dur"]
            cues.append((out(a) + .15 + f0 * d, out(a) + .15 + f1 * d, " ".join(c)))
    zs = []
    ends = {i: e for i, _, e in T["marks"]}
    for i, a, e in T["marks"]:
        for word, x, y, w, *until in getattr(m, "ZOOM", {}).get(i, []):
            ws = clips[i]["words"]; t = next((t for q, t in ws if re.sub(r"\W", "", q).lower() == word.lower()), None)
            if t is None: raise SystemExit(f"zoom {i}: no word {word}")
            zs.append([out(a) + .15 + t - .3, out(ends[until[0]] if until else e), 1920 / w, x + w / 2, y + w * 9 / 32])
    for k in range(len(zs) - 1): zs[k][1] = min(zs[k][1], zs[k + 1][0] + .7)
    zoom = ""
    if zs:
        e = [f"(st(0,clip((on/30-{a:.2f})/0.7,0,1)*clip(({b:.2f}-on/30)/0.7,0,1))*0+ld(0)*ld(0)*(3-2*ld(0)))" for a, b, *_ in zs]
        z = "1" + "".join(f"+{q[2] - 1:.4f}*{x}" for q, x in zip(zs, e)); tot = "+".join(e)
        cx = "(" + "+".join(f"{q[3]:.0f}*{x}" for q, x in zip(zs, e)) + f")/max({tot},0.0001)"; cy = "(" + "+".join(f"{q[4]:.0f}*{x}" for q, x in zip(zs, e)) + f")/max({tot},0.0001)"
        zoom = f",zoompan=z='{z}':x='clip({cx}-iw/zoom/2,0,iw-iw/zoom)':y='clip({cy}-ih/zoom/2,0,ih-ih/zoom)':d=1:s=1920x1080:fps=30"
    sf.write(f"{W}/voice.wav", buf, sr)
    # Cut waits are dropped frame by frame (select). Separate trims joined with concat held the whole take in memory.
    sel = "+".join(f"gte(t,{a:.3f})*lt(t,{b:.3f})" for a, b in keep)
    fl = f"[0:v]fps=30,select='{sel}',setpts=N/30/TB{zoom}[v];[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]"
    sp.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{off:.3f}", "-i", f"{W}/take.mkv", "-i", f"{W}/voice.wav", "-filter_complex", fl, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-t", f"{total:.3f}", "-movflags", "+faststart", f"{W}/{LAB}.mp4"], check=True)
    f = lambda t: f"{int(t // 3600):02d}:{int(t // 60) % 60:02d}:{t % 60:06.3f}"
    esc = lambda x: x.replace("&", "&amp;").replace("<", "&lt;")
    open(f"{W}/{LAB}.vtt", "w").write("WEBVTT\n\n" + "\n".join(f"{f(a)} --> {f(b)}\n{esc(x)}\n" for a, b, x in cues))
    print(f"{total:.1f}s, {len(cuts)} waits cut")

{"voice": voice, "take": lambda: Take("--fast" in sys.argv).run(), "edit": edit}[sys.argv[2]]()
