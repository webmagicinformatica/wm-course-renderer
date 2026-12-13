#!/usr/bin/env node
// Local use (no network besides the first Kokoro model download):
//   node src/cli.js render   --job job.json --out out/ [--fps 24] [--chunks 4] [--stills 2,10.5,30 | --stills auto] [--no-voice]
//   node src/cli.js validate --job job.json
//   node src/cli.js validate-jobs [jobs/<course>/<nnn>-<lesson_id>.json ...]   (no paths: every job file)
const fs = require("fs");
const { normalizeJob } = require("./job");

const argv = process.argv.slice(2);
const cmd = argv[0];
const arg = (k, d) => { const i = argv.indexOf(k); return i > -1 && argv[i + 1] !== undefined ? argv[i + 1] : d; };
const flag = (k) => argv.includes(k);

function usage(code = 1) {
  console.log(`usage:
  node src/cli.js render   --job <job.json> --out <dir> [--fps 30|24] [--chunks N] [--crf 20] [--stills t1,t2,...|auto] [--no-voice]
  node src/cli.js validate --job <job.json>
  node src/cli.js validate-jobs [paths...] [--strict]   daily job files (no paths: all of jobs/, including _ folders)

env: RENDER_FAKE_VOICE=1  placeholder narration instead of Kokoro (pipeline tests only)
     RENDER_PYTHON=<path>  Python with the Kokoro requirements (default .venv/bin/python, then python3)`);
  process.exit(code);
}

// Daily job files: the extra fields (lesson_id, course_slug, course_url, youtube) plus the render-job check.
// Prints file paths and field names only. Exit 1 if any file has errors (or warnings, with --strict).
function validateJobs(paths, strict) {
  const path = require("path");
  const { validateJobFile, validateLangFile, isLangFile, listJobFiles, rel } = require("./jobs");
  const { loadPronounce } = require("./job");
  const pronounce = loadPronounce();
  const files = paths.length ? paths : listJobFiles({ includeUnderscore: true }).map((e) => e.file);
  let bad = 0;
  const ids = new Map();
  for (const f of files) {
    if (!f.endsWith(".json") || path.basename(f) === "package.json") continue;
    if (!fs.existsSync(f)) { console.log(`error: ${f}: file not found`); bad++; continue; } // a deleted file in a diff
    if (isLangFile(path.basename(f))) {
      // a second-language script: checked against its English job (src/lang.js)
      const v = validateLangFile(f, { pronounce });
      const fail = v.errors.length || (strict && v.warnings.length);
      if (fail) bad++;
      console.log(`${fail ? "fail" : "ok"}: ${rel(f)}${v.job ? `: ${v.lang}, ${v.job.lines.length} lines` : ""}`);
      v.errors.forEach((e) => console.log(`  error: ${e}`));
      v.warnings.forEach((w) => console.log(`  warning: ${w}`));
      continue;
    }
    const v = validateJobFile(f, { pronounce });
    if (v.lessonId && ids.has(v.lessonId)) v.errors.push(`lesson_id also used by ${ids.get(v.lessonId)}`);
    if (v.lessonId) ids.set(v.lessonId, rel(f));
    const fail = v.errors.length || (strict && v.warnings.length);
    if (fail) bad++;
    if (!v.errors.length && v.job) {
      const words = v.job.lines.reduce((a, l) => a + l.text.split(/\s+/).length, 0);
      console.log(`${fail ? "fail" : "ok"}: ${rel(f)}: ${v.job.lines.length} lines, ${words} words (~${Math.round(words / 2.45)}s), ${v.job.scenes.length} scenes`);
    } else console.log(`fail: ${rel(f)}`);
    v.errors.forEach((e) => console.log(`  error: ${e}`));
    v.warnings.forEach((w) => console.log(`  warning: ${w}`));
  }
  console.log(`${files.length} job file(s) checked, ${bad} with problems`);
  if (bad) process.exitCode = 1;
}

(async () => {
  if (!cmd || flag("--help") || flag("-h")) usage(cmd ? 0 : 1);
  if (cmd === "validate-jobs") return validateJobs(argv.slice(1).filter((a) => a !== "--strict"), flag("--strict"));
  const jobFile = arg("--job");
  if (!jobFile) usage();
  const raw = JSON.parse(fs.readFileSync(jobFile, "utf8"));
  if (cmd === "validate") {
    const job = normalizeJob(raw);
    const words = job.lines.reduce((a, l) => a + l.text.split(/\s+/).length, 0);
    console.log(`ok: ${job.lines.length} lines, ${words} words (~${(words / 2.45).toFixed(0)}s of narration), scenes: ${job.scenes.map((s) => `${s.id}:${s.template}`).join(" ")}`);
    job.warnings.forEach((w) => console.log(`warning: ${w}`));
    return;
  }
  if (cmd !== "render") usage();
  const fps = parseInt(arg("--fps", "30"), 10);
  if (![24, 25, 30].includes(fps)) throw new Error("--fps must be 24, 25 or 30");
  const { render } = require("./pipeline");
  const res = await render(raw, {
    out: arg("--out", "out"),
    fps,
    chunks: arg("--chunks") ? parseInt(arg("--chunks"), 10) : undefined,
    crf: arg("--crf") ? parseInt(arg("--crf"), 10) : undefined,
    stills: arg("--stills"),
    noVoice: flag("--no-voice"),
  });
  if (res.mp4) console.log(`${res.mp4}\n${res.vtt}\n${res.srt}\n${res.chapters}`);
})().catch((e) => {
  console.error(`error: ${e.message}`);
  process.exit(1);
});
