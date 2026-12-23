// Frames: loads the scene page in headless Chromium, seeks frame by frame and pipes JPEG frames
// into ffmpeg (libx264). The video is split into N chunks rendered in parallel, then joined.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, execFileSync } = require("child_process");
const { chromium } = require("playwright");

const PAGE = path.join(__dirname, "page");
const FONTS = [
  ["outfit", ["400", "500", "600", "700"]],
  ["inter", ["400", "500", "600"]],
  ["jetbrains-mono", ["400", "600"]],
];

// writes the page, fonts and data into dir; returns the page URL
function preparePage(dir, data) {
  fs.mkdirSync(path.join(dir, "fonts"), { recursive: true });
  for (const f of ["index.html", "style.css", "engine.js"]) fs.copyFileSync(path.join(PAGE, f), path.join(dir, f));
  for (const [fam, weights] of FONTS) {
    const pkg = path.dirname(require.resolve(`@fontsource/${fam}/package.json`));
    for (const w of weights) fs.copyFileSync(path.join(pkg, "files", `${fam}-latin-${w}-normal.woff2`), path.join(dir, "fonts", `${fam}-latin-${w}-normal.woff2`));
  }
  // product logos used by this lesson (assets/logos/, official files only)
  const logoFiles = Object.values(data.logos || {});
  if (logoFiles.length) fs.mkdirSync(path.join(dir, "logos"), { recursive: true });
  for (const rel of logoFiles) fs.copyFileSync(path.join(__dirname, "..", "assets", rel), path.join(dir, rel));
  fs.writeFileSync(path.join(dir, "data.js"), "window.DATA = " + JSON.stringify(data) + ";\n");
  return "file://" + path.join(dir, "index.html");
}

async function launch() {
  const args = ["--disable-gpu", "--font-render-hinting=none", "--disable-lcd-text", "--hide-scrollbars"];
  try {
    return await chromium.launch({ args });
  } catch (e) {
    // fall back to a pre-installed Chromium (e.g. a dev container) when Playwright's own isn't there
    const cands = [process.env.CHROMIUM_PATH, ...globDirs("/opt/pw-browsers", /^chromium-\d+$/).map((d) => path.join(d, "chrome-linux64", "chrome"))].filter(Boolean);
    for (const c of cands) if (fs.existsSync(c)) return chromium.launch({ args, executablePath: c });
    throw e;
  }
}
function globDirs(root, re) {
  try { return fs.readdirSync(root).filter((d) => re.test(d)).sort().reverse().map((d) => path.join(root, d)); } catch { return []; }
}

async function openPage(browser, url, onError) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => onError?.(e));
  await page.goto(url);
  await page.evaluate(() => window.READY);
  return page;
}

async function grabber(page) {
  const cdp = await page.context().newCDPSession(page);
  return async (quality) => Buffer.from((await cdp.send("Page.captureScreenshot", { format: "jpeg", quality, optimizeForSpeed: true })).data, "base64");
}

async function renderChunk(url, { from, to, fps, out, crf, preset, onFrame, onError }) {
  const browser = await launch();
  try {
    const page = await openPage(browser, url, onError);
    const grab = await grabber(page);
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-",
      "-c:v", "libx264", "-preset", preset, "-crf", String(crf), "-pix_fmt", "yuv420p", "-r", String(fps), "-threads", "2", out],
      { stdio: ["pipe", "ignore", "pipe"] });
    let ffErr = "";
    ff.stderr.on("data", (d) => (ffErr = (ffErr + d).slice(-2000)));
    const closed = new Promise((r) => ff.on("close", r));
    for (let f = from; f < to; f++) {
      await page.evaluate((t) => window.seek(t), f / fps);
      const buf = await grab(92);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
      onFrame?.();
    }
    ff.stdin.end();
    const code = await closed;
    if (code !== 0) throw new Error("ffmpeg failed while encoding frames: " + ffErr.split("\n")[0].slice(0, 160));
  } finally {
    await browser.close();
  }
}

async function renderVideo(data, dir, { fps = 30, chunks = os.cpus().length, crf = 20, preset = "veryfast", log = console.log, onPageError } = {}) {
  const url = preparePage(path.join(dir, "page"), data);
  const frames = Math.round(data.total * fps);
  const n = Math.max(1, Math.min(chunks, Math.ceil(frames / (fps * 2))));
  const per = Math.ceil(frames / n);
  const parts = [];
  for (let i = 0; i < n; i++) {
    const a = i * per, b = Math.min(frames, (i + 1) * per);
    if (a < b) parts.push({ from: a, to: b, out: path.join(dir, `part${String(i).padStart(2, "0")}.mp4`) });
  }
  let done = 0, lastPct = -1;
  const t0 = Date.now();
  const onFrame = () => {
    done++;
    const pct = Math.floor((done / frames) * 10) * 10;
    if (pct !== lastPct) { lastPct = pct; log(`frames ${pct}% (${done}/${frames}, ${((Date.now() - t0) / 1000).toFixed(0)}s)`); }
  };
  log(`frames: ${frames} at ${fps} fps in ${parts.length} parallel chunk(s)`);
  await Promise.all(parts.map((p) => renderChunk(url, { ...p, fps, crf, preset, onFrame, onError: onPageError })));
  const list = path.join(dir, "parts.txt");
  fs.writeFileSync(list, parts.map((p) => `file '${p.out}'`).join("\n"));
  const out = path.join(dir, "video.mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", out]);
  parts.forEach((p) => fs.unlinkSync(p.out));
  return { file: out, frames, seconds: (Date.now() - t0) / 1000 };
}

async function renderStills(data, dir, times, outDir, { onPageError } = {}) {
  const url = preparePage(path.join(dir, "page"), data);
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await launch();
  const files = [];
  try {
    const page = await openPage(browser, url, onPageError);
    for (const t of times) {
      await page.evaluate((x) => window.seek(x), t);
      const f = path.join(outDir, `still-${t.toFixed(2).padStart(7, "0")}.png`);
      await page.screenshot({ path: f });
      files.push(f);
    }
  } finally {
    await browser.close();
  }
  return files;
}

module.exports = { renderVideo, renderStills, preparePage };
