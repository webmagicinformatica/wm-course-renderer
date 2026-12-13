// The whole render: job → narration → timeline → frames → mix → MP4 + WebVTT (+ SRT).
const fs = require("fs");
const os = require("os");
const path = require("path");
const { normalizeJob, loadPronounce } = require("./job");
const { narrate } = require("./voice");
const { build } = require("./timeline");
const { renderVideo, renderStills } = require("./frames");
const { mix } = require("./mix");
const { chaptersVtt } = require("./chapters");

function estimateClips(job) {
  const clips = {};
  for (const l of job.lines) clips[l.id] = { dur: +(l.spoken.split(/\s+/).length / 2.45 + 0.4).toFixed(3), words: [] };
  return clips;
}

// times for "auto" stills: each scene segment shortly before it hands over
function autoStills(tl) {
  return tl.segments.map((g) => +Math.max(g.start + 0.8, g.end - 0.6).toFixed(2));
}

async function render(rawJob, opts = {}) {
  const log = opts.log || console.log;
  const fps = opts.fps || 30;
  const outDir = path.resolve(opts.out || "out");
  const work = path.join(outDir, "work");
  fs.mkdirSync(work, { recursive: true });
  const t0 = Date.now();

  const pronounce = loadPronounce();
  const job = normalizeJob(rawJob, { pronounce });
  job.warnings.forEach((w) => log(`warning: ${w}`));
  log(`job: ${job.lines.length} lines, ${job.scenes.length} scenes (${[...new Set(job.scenes.map((s) => s.template))].join(", ")})`);

  const clipsDir = path.join(work, "voice");
  const clips = opts.noVoice ? estimateClips(job) : await narrate(job, clipsDir, { log });
  const tl = build(job, clips, { fps, pronounce });
  fs.writeFileSync(path.join(work, "timeline.json"), JSON.stringify(tl, null, 1));
  log(`timeline: ${tl.total.toFixed(1)}s video, ${tl.speech.toFixed(1)}s narration${opts.noVoice ? " (estimated, no voice)" : ""}`);
  const onPageError = (e) => log(`page error: ${opts.quiet ? (e.name || "Error") : e.message}`);

  if (opts.stills) {
    const times = opts.stills === "auto" ? autoStills(tl) : String(opts.stills).split(",").map(Number).filter((x) => isFinite(x) && x >= 0);
    const files = await renderStills(tl, work, times, path.join(outDir, "stills"), { onPageError });
    log(`stills: ${files.length} PNG(s) in ${path.join(outDir, "stills")}`);
    return { stills: files, timeline: tl };
  }

  const vid = await renderVideo(tl, work, { fps, chunks: opts.chunks || os.cpus().length, crf: opts.crf ?? 20, preset: opts.preset || "veryfast", log, onPageError });
  log(`frames: done in ${vid.seconds.toFixed(0)}s`);
  if (opts.noVoice) { log("no voice: silent video only"); return { video: vid.file, timeline: tl }; }
  const res = mix(tl, { video: vid.file, clipsDir, work, outMp4: path.join(outDir, "lesson.mp4"), outSrt: path.join(outDir, "lesson.srt"), outVtt: path.join(outDir, "lesson.vtt") });
  res.chapters = path.join(outDir, "lesson.chapters.vtt");
  fs.writeFileSync(res.chapters, chaptersVtt(tl, job.scenes));
  fs.unlinkSync(vid.file);
  const wall = (Date.now() - t0) / 1000;
  log(`done: ${tl.total.toFixed(1)}s of video in ${wall.toFixed(0)}s wall time`);
  return { ...res, seconds: +tl.total.toFixed(2), wall, timeline: tl };
}

module.exports = { render };
