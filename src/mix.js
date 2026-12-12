// Mix: lays every narration clip at its line start on one track, normalises loudness to -16 LUFS
// (two-pass loudnorm), encodes AAC 160k, muxes onto the silent video, and writes WebVTT + SRT captions.
const fs = require("fs");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");
const { readMono16, writeMono16 } = require("./wav");

function narrationTrack(timeline, clipsDir, out) {
  let rate = 0;
  const clips = timeline.lines.map((l) => {
    const c = readMono16(path.join(clipsDir, `${l.id}.wav`));
    if (rate && c.rate !== rate) throw new Error("narration clips have mixed sample rates");
    rate = c.rate;
    return { at: Math.round(l.start * c.rate), samples: c.samples };
  });
  const len = Math.ceil(timeline.total * rate);
  const acc = new Int32Array(len);
  for (const c of clips) for (let i = 0; i < c.samples.length && c.at + i < len; i++) acc[c.at + i] += c.samples[i];
  const pcm = new Int16Array(len);
  for (let i = 0; i < len; i++) pcm[i] = Math.max(-32768, Math.min(32767, acc[i]));
  writeMono16(out, rate, pcm);
  return out;
}

function loudnorm(input, total) {
  const base = "loudnorm=I=-16:TP=-1.5:LRA=11";
  let filter = base;
  // pass 1: measure (ffmpeg prints the loudnorm JSON on stderr); pass 2 applies it linearly
  const res = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", input, "-af", base + ":print_format=json", "-f", "null", "-"], { encoding: "utf8" });
  const m = (res.stderr || "").match(/\{[^{}]*"input_i"[^{}]*\}/s);
  if (m) {
    const j = JSON.parse(m[0]);
    const ok = ["input_i", "input_tp", "input_lra", "input_thresh", "target_offset"].every((k) => isFinite(parseFloat(j[k])));
    if (ok) filter = `${base}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
  }
  return `${filter},aresample=48000,apad=whole_dur=${total.toFixed(3)},atrim=0:${total.toFixed(3)}`;
}

function srtTime(s) {
  const ms = Math.max(0, Math.round(s * 1000));
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
}

// caption cues: each chunk, held briefly after its last word but never over the next one
function cues(timeline) {
  const caps = timeline.lines.flatMap((l) => l.caps);
  return caps.map((c, i) => {
    const end = Math.min(c.e + 0.3, caps[i + 1] ? caps[i + 1].s - 0.02 : c.e + 0.3);
    return { s: c.s, e: Math.max(end, c.s + 0.5), text: c.text };
  });
}

function srt(timeline) {
  return cues(timeline).map((c, i) => `${i + 1}\n${srtTime(c.s)} --> ${srtTime(c.e)}\n${c.text}\n`).join("\n");
}

// WebVTT (what browsers need for <track>): same cues, "." before the milliseconds
function vtt(timeline) {
  const t = (s) => srtTime(s).replace(",", ".");
  const safe = (x) => x.replace(/-->/g, "->").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return "WEBVTT\n\n" + cues(timeline).map((c) => `${t(c.s)} --> ${t(c.e)}\n${safe(c.text)}\n`).join("\n");
}

function mix(timeline, { video, clipsDir, work, outMp4, outSrt, outVtt }) {
  const track = narrationTrack(timeline, clipsDir, path.join(work, "narration.wav"));
  const af = loudnorm(track, timeline.total);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", video, "-i", track, "-filter_complex", `[1:a]${af}[a]`,
    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ac", "2", "-ar", "48000",
    "-movflags", "+faststart", "-t", timeline.total.toFixed(3), outMp4], { stdio: ["ignore", "ignore", "pipe"] });
  fs.writeFileSync(outSrt, srt(timeline));
  fs.writeFileSync(outVtt, vtt(timeline));
  return { mp4: outMp4, srt: outSrt, vtt: outVtt };
}

module.exports = { mix, srt, vtt, srtTime };
