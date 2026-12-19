// Edits a lab video from the blurred screen recording (proxy.mp4), the cards and the narration.
//   node src/labvideo/build.js <work dir> [--lang hi]
// <work dir> holds script.json, script.<lang>.json, proxy.mp4, cards/ and audio-<lang>/ (from voice.py);
// writes out/<slug>[-<lang>].mp4 with .vtt, .srt and a small -share.mp4. src spans are seconds into the proxy.
// Logs print progress only.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const WORK = path.resolve(process.argv[2] || ""), DIR = WORK, OUT = path.join(WORK, "out"), SEG = path.join(OUT, "seg");
const lang = process.argv.includes("--lang") ? process.argv[process.argv.indexOf("--lang") + 1] : "en";
fs.mkdirSync(SEG, { recursive: true });
const script = JSON.parse(fs.readFileSync(path.join(DIR, "script.json"), "utf8"));
const tr = lang === "en" ? null : JSON.parse(fs.readFileSync(path.join(DIR, `script.${lang}.json`), "utf8"));
const trBy = tr ? new Map(tr.lines.map((l) => [l.id, l])) : null;
const ADIR = path.join(DIR, `audio-${lang}`);
const clips = JSON.parse(fs.readFileSync(path.join(ADIR, "cache.json"), "utf8"));
const ff = (args) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args]);
const dur = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();
const ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30", "-an"];
const MAXSPEED = 2.5;
const LOGO_BOTTOM = 18; // centres the 50-px logo still in the 87-px strip under a 993-px recording

// 1. the proxy (blurred and cropped on the recording machine) is the only screen source here
const proxy = path.join(WORK, "proxy.mp4");
if (!fs.existsSync(proxy)) throw new Error("proxy.mp4 missing");

// 2. segments
let t = 0, lastEnd = null;
const timeline = [];
for (const [i, l] of script.lines.entries()) {
  const c = clips[l.id];
  if (!c) throw new Error(`no narration for ${l.id} (${lang})`);
  const pre = l.pre ?? 0.55, post = l.post ?? 0.55;
  let D = +(pre + c.dur + post).toFixed(3);
  const seg = path.join(SEG, `${lang}-${String(i).padStart(2, "0")}-${l.id}.mp4`);
  if (l.src) {
    let spans = l.src.length ? l.src : [[lastEnd - 0.1, lastEnd]];
    lastEnd = spans[spans.length - 1][1];
    const S0 = spans.reduce((s, [a, b]) => s + (b - a), 0);
    if (S0 / D > MAXSPEED) D = +(S0 / MAXSPEED).toFixed(3);
    const parts = spans.map(([a, b], k) => { const p = path.join(SEG, `_${l.id}-${k}.mp4`); ff(["-ss", String(a), "-to", String(b), "-i", proxy, ...ENC, p]); return p; });
    const speed = Math.min(MAXSPEED, Math.max(1, S0 / D)), hold = Math.max(0, D - S0 / speed);
    // full width, top-aligned; the logo sits in the strip below a 993-px-tall recording, or over the page
    // bottom-right when the recording is a full 1080
    ff(["-loop", "1", "-i", path.join(DIR, "cards", "screen-bg.png"), "-loop", "1", "-i", path.join(DIR, "cards", "logo-mark.png"),
      ...parts.flatMap((p) => ["-i", p]), "-filter_complex",
      parts.map((_, k) => `[${k + 2}:v]`).join("") + `concat=n=${parts.length}:v=1:a=0[raw];` +
      `[raw]setpts=PTS/${speed.toFixed(4)},fps=30,tpad=stop_mode=clone:stop_duration=${hold.toFixed(3)},` +
      `scale=1920:1080:force_original_aspect_ratio=decrease:flags=lanczos[s];` +
      `[0:v][s]overlay=(W-w)/2:0:shortest=0[b];[1:v]format=rgba,colorchannelmixer=aa=0.92[lg];` +
      `[b][lg]overlay=W-w-58:H-h-${LOGO_BOTTOM},trim=duration=${D}[v]`, "-map", "[v]", "-t", String(D), ...ENC, seg]);
    parts.forEach((p) => fs.unlinkSync(p));
  } else {
    ff(["-loop", "1", "-i", path.join(DIR, "cards", `${l.card}-${l.show}.png`), "-t", D.toFixed(3), ...ENC, seg]);
  }
  const real = dur(seg);
  timeline.push({ id: l.id, seg, start: t, speech: t + pre, dur: real });
  t += real;
  if ((i + 1) % 10 === 0 || i + 1 === script.lines.length) console.log(`edit ${lang} ${i + 1}/${script.lines.length}`);
}
console.log(`video ${lang} ${t.toFixed(1)}s`);

// 3. join, voice at each line's speech start, −16 LUFS
const list = path.join(OUT, `segments-${lang}.txt`);
fs.writeFileSync(list, timeline.map((s) => `file '${s.seg}'`).join("\n"));
const silent = path.join(OUT, `video-${lang}.mp4`);
ff(["-f", "concat", "-safe", "0", "-i", list, "-c", "copy", silent]);
const py = `
import json,sys,numpy as np,soundfile as sf
tl=json.load(open(sys.argv[1])); sr=None; buf=None
for s in tl:
    x,r=sf.read(sys.argv[2]+'/'+s['id']+'.wav',dtype='float32')
    if x.ndim>1: x=x.mean(1)
    if buf is None: sr=r; buf=np.zeros(int((tl[-1]['start']+tl[-1]['dur']+1)*sr),dtype='float32')
    a=int(s['speech']*sr); buf[a:a+len(x)]+=x[:len(buf)-a]
sf.write(sys.argv[3],buf,sr)`;
const tlf = path.join(OUT, `timeline-${lang}.json`);
fs.writeFileSync(tlf, JSON.stringify(timeline, null, 1));
fs.writeFileSync(path.join(OUT, "_mixa.py"), py);
const voice = path.join(OUT, `voice-${lang}.wav`);
execFileSync(process.env.RENDER_PYTHON || "python3", ["-I", path.join(OUT, "_mixa.py"), tlf, ADIR, voice]);
const out = path.join(OUT, script.slug + (lang === "en" ? "" : `-${lang}`) + ".mp4");
ff(["-i", silent, "-i", voice, "-filter_complex", "[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]", "-map", "0:v", "-map", "[a]",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out]);

// 4. captions (≤ 12 words a chunk, timed by word starts when the voice gives them, else by share of characters)
const ts = (x, sep) => { const ms = Math.max(0, Math.round(x * 1000)); const p = (n, k = 2) => String(n).padStart(k, "0"); return `${p(Math.floor(ms / 3.6e6))}:${p(Math.floor(ms / 6e4) % 60)}:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`; };
const cues = [];
for (const [i, l] of script.lines.entries()) {
  const s = timeline[i], c = clips[l.id], words = c.words || [];
  const text = tr ? trBy.get(l.id).text : (l.cap || l.text);
  const cap = text.split(/\s+/); const chunks = []; for (let k = 0; k < cap.length; k += 12) chunks.push(cap.slice(k, k + 12));
  const total = text.length; let acc = 0;
  const at = (f) => { if (words.length > 3) { const w = words[Math.min(words.length - 1, Math.floor(f * words.length))]; return w[1]; } return f * c.dur; };
  chunks.forEach((ch, k) => {
    const f0 = acc / total; acc += ch.join(" ").length + 1; const f1 = acc / total;
    const a = s.speech + (k ? at(f0) : 0), b = k + 1 < chunks.length ? s.speech + at(f1) : s.speech + c.dur + 0.3;
    cues.push([a, b, ch.join(" ")]);
  });
}
fs.writeFileSync(out.replace(/\.mp4$/, ".srt"), cues.map(([a, b, x], n) => `${n + 1}\n${ts(a, ",")} --> ${ts(b, ",")}\n${x}\n`).join("\n"));
fs.writeFileSync(out.replace(/\.mp4$/, ".vtt"), "WEBVTT\n\n" + cues.map(([a, b, x]) => `${ts(a, ".")} --> ${ts(b, ".")}\n${x}\n`).join("\n"));
const share = out.replace(/\.mp4$/, "-share.mp4");
ff(["-i", out, "-c:v", "libx264", "-crf", "25", "-maxrate", "700k", "-bufsize", "1400k", "-c:a", "aac", "-b:a", "128k", share]);
console.log(`done ${lang}: ${path.basename(out)} ${dur(out).toFixed(1)}s`);
