// Narration step: runs src/voice.py (Kokoro) and returns {lineId: {dur, words}}.
// RENDER_FAKE_VOICE=1 skips Kokoro and makes placeholder clips (espeak-ng if installed, else a soft tone)
// with word-count durations, for testing the pipeline where the model can't be downloaded.
const fs = require("fs");
const path = require("path");
const { spawn, execFileSync } = require("child_process");
const { wavInfo } = require("./wav");

const ROOT = path.join(__dirname, "..");

function pythonBin() {
  if (process.env.RENDER_PYTHON) return process.env.RENDER_PYTHON;
  const venv = path.join(ROOT, ".venv", "bin", "python");
  return fs.existsSync(venv) ? venv : "python3";
}

function has(cmd) {
  try { execFileSync("sh", ["-c", `command -v ${cmd}`], { stdio: "ignore" }); return true; } catch { return false; }
}

async function kokoro(lines, dir, voiceName, log) {
  const req = path.join(dir, "request.json");
  fs.writeFileSync(req, JSON.stringify({ voice: voiceName, dir, lines: lines.map((l) => ({ id: l.id, spoken: l.spoken })) }));
  await new Promise((resolve, reject) => {
    const p = spawn(pythonBin(), ["-u", path.join(__dirname, "voice.py"), req], {
      env: { ...process.env, PYTHONWARNINGS: "ignore", TOKENIZERS_PARALLELISM: "false" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let errTail = "";
    p.stdout.on("data", (d) => String(d).split("\n").filter((s) => /^voice\b/.test(s)).forEach((s) => log(s)));
    p.stderr.on("data", (d) => { errTail = (errTail + d).slice(-4000); });
    p.on("error", reject);
    p.on("close", (code) => {
      if (code === 0) return resolve();
      // the Python traceback can quote lesson text, so only its exception type reaches the error message
      const last = errTail.trim().split("\n").pop() || "";
      const type = (last.match(/^([A-Za-z_.]+(Error|Exception))/) || [])[1] || "error";
      if (process.env.RENDER_VERBOSE === "1") process.stderr.write(errTail);
      reject(new Error(`narration failed (${type})`));
    });
  });
  fs.unlinkSync(req);
  return JSON.parse(fs.readFileSync(path.join(dir, "clips.json"), "utf8"));
}

function fake(lines, dir, log) {
  const espeak = has("espeak-ng");
  const clips = {};
  lines.forEach((l, i) => {
    const wav = path.join(dir, `${l.id}.wav`);
    const words = l.spoken.split(/\s+/).filter(Boolean).length;
    const est = Math.max(0.8, words / 2.5);
    if (espeak) {
      const tmp = wav + ".raw.wav";
      execFileSync("espeak-ng", ["-v", "en-us", "-s", "150", "-w", tmp, l.spoken], { stdio: "ignore" });
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", tmp, "-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le", wav]);
      fs.unlinkSync(tmp);
    } else {
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", `sine=frequency=220:sample_rate=24000:duration=${est.toFixed(2)}`,
        "-af", "volume=-28dB,afade=t=in:d=0.05,afade=t=out:st=" + Math.max(0, est - 0.1).toFixed(2) + ":d=0.1", "-ac", "1", "-c:a", "pcm_s16le", wav]);
    }
    clips[l.id] = { dur: +wavInfo(wav).duration.toFixed(3), words: [] };
    if ((i + 1) % 10 === 0 || i + 1 === lines.length) log(`voice ${i + 1}/${lines.length} (placeholder)`);
  });
  fs.writeFileSync(path.join(dir, "clips.json"), JSON.stringify(clips));
  return clips;
}

async function narrate(job, dir, { log = console.log } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const [engine, name] = job.voice.includes(":") ? job.voice.split(":") : ["kokoro", job.voice];
  if (process.env.RENDER_FAKE_VOICE === "1") {
    log("voice: RENDER_FAKE_VOICE=1, using placeholder clips (not Kokoro)");
    return fake(job.lines, dir, log);
  }
  if (engine !== "kokoro") throw new Error(`unsupported voice engine "${engine.slice(0, 20)}"`);
  return kokoro(job.lines, dir, name || "am_fenrir", log);
}

module.exports = { narrate };
