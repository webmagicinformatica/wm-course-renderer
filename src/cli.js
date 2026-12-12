#!/usr/bin/env node
// Local use (no network besides the first Kokoro model download):
//   node src/cli.js render   --job job.json --out out/ [--fps 24] [--chunks 4] [--stills 2,10.5,30 | --stills auto] [--no-voice]
//   node src/cli.js validate --job job.json
const fs = require("fs");
const { render } = require("./pipeline");
const { normalizeJob } = require("./job");

const argv = process.argv.slice(2);
const cmd = argv[0];
const arg = (k, d) => { const i = argv.indexOf(k); return i > -1 && argv[i + 1] !== undefined ? argv[i + 1] : d; };
const flag = (k) => argv.includes(k);

function usage(code = 1) {
  console.log(`usage:
  node src/cli.js render   --job <job.json> --out <dir> [--fps 30|24] [--chunks N] [--crf 20] [--stills t1,t2,...|auto] [--no-voice]
  node src/cli.js validate --job <job.json>

env: RENDER_FAKE_VOICE=1  placeholder narration instead of Kokoro (pipeline tests only)
     RENDER_PYTHON=<path>  Python with the Kokoro requirements (default .venv/bin/python, then python3)`);
  process.exit(code);
}

(async () => {
  if (!cmd || flag("--help") || flag("-h")) usage(cmd ? 0 : 1);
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
  const res = await render(raw, {
    out: arg("--out", "out"),
    fps,
    chunks: arg("--chunks") ? parseInt(arg("--chunks"), 10) : undefined,
    crf: arg("--crf") ? parseInt(arg("--crf"), 10) : undefined,
    stills: arg("--stills"),
    noVoice: flag("--no-voice"),
  });
  if (res.mp4) console.log(`${res.mp4}\n${res.vtt}\n${res.srt}`);
})().catch((e) => {
  console.error(`error: ${e.message}`);
  process.exit(1);
});
