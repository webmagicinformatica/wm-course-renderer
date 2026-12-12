#!/usr/bin/env node
// CI entry point (GitHub Actions). Fetches the job from the LMS with an HMAC signature, renders it,
// uploads the MP4 + WebVTT captions to the pre-signed Blob URLs, and reports back.
//   env: RENDER_ID, LMS_URL, RENDER_SHARED_SECRET  (+ GITHUB_* for the run link)
// Logs are public on a public repo: only progress lines are printed. Never the job, the SAS URLs or the secret.
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { render } = require("./pipeline");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// plain http only to this machine (local tests against a mock LMS)
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/;
const log = (m) => console.log(`[render] ${m}`);

// HMAC over method, render id, endpoint, timestamp and the body's SHA-256: a signature fits one request only.
function sign(secret, id, method, action, body = "") {
  const ts = Math.floor(Date.now() / 1000).toString();
  const bodyHash = crypto.createHash("sha256").update(body).digest("hex");
  const msg = `${method}\n${id}\n${action}\n${ts}\n${bodyHash}`;
  const sig = crypto.createHmac("sha256", secret).update(msg).digest("hex");
  return { "X-Render-Timestamp": ts, "X-Render-Signature": sig };
}

// short, secret-free error text for the LMS and the log
function clean(msg, secrets) {
  let s = String(msg || "error");
  for (const x of secrets) if (x) s = s.split(x).join("[redacted]");
  s = s.replace(/https?:\/\/\S+/g, "[url]").replace(/sig=[^&\s]+/gi, "sig=[redacted]").replace(/\s+/g, " ").trim();
  return s.slice(0, 300);
}

async function http(url, opts, { tries = 3, timeoutMs = 60000, what = "request" } = {}) {
  let last;
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(timeoutMs) });
      if (res.ok) return res;
      last = new Error(`${what} failed: HTTP ${res.status}`);
      if (res.status < 500 && res.status !== 408 && res.status !== 429) break; // not worth retrying
    } catch (e) {
      last = new Error(`${what} failed: ${e.name === "TimeoutError" ? "timeout" : e.name || "network error"}`);
    }
    if (i < tries) await new Promise((r) => setTimeout(r, 2000 * i));
  }
  throw last;
}

async function main() {
  const id = (process.env.RENDER_ID || "").trim();
  const base = (process.env.LMS_URL || "https://api.webmagicinformatica.com").trim().replace(/\/+$/, "");
  const secret = process.env.RENDER_SHARED_SECRET || "";
  const server = process.env.GITHUB_SERVER_URL || "https://github.com";
  const runUrl = process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID ? `${server}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}` : undefined;
  if (!UUID.test(id)) throw Object.assign(new Error("RENDER_ID is not a UUID"), { noCallback: true });
  if (!/^https:\/\/[a-z0-9.-]+(:\d+)?(\/.*)?$/i.test(base) && !LOCAL.test(base)) throw Object.assign(new Error("LMS_URL must be an https URL"), { noCallback: true });
  if (!secret) throw Object.assign(new Error("RENDER_SHARED_SECRET is not set"), { noCallback: true });
  if (process.env.GITHUB_ACTIONS) console.log(`::add-mask::${secret}`);

  const api = `${base}/api/course-studio/render/${id}`;
  const secrets = [secret];
  const callback = async (body) => {
    const payload = JSON.stringify({ ...body, run_url: runUrl });
    await http(`${api}/callback`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...sign(secret, id, "POST", "callback", payload) },
      body: payload,
    }, { what: "callback", timeoutMs: 30000 });
  };

  let stage = "fetch";
  try {
    log("fetching job");
    const res = await http(`${api}/job`, { headers: { Accept: "application/json", ...sign(secret, id, "GET", "job") } }, { what: "job fetch" });
    const job = await res.json();
    const up = job && job.upload ? job.upload : {};
    for (const u of [up.video_put_url, up.captions_put_url]) {
      if (typeof u !== "string" || !(/^https:\/\//.test(u) || LOCAL.test(u))) throw new Error("job has no upload URLs");
      secrets.push(u, u.split("?")[1]);
      if (process.env.GITHUB_ACTIONS) { console.log(`::add-mask::${u}`); console.log(`::add-mask::${u.split("?")[1] || u}`); }
    }

    stage = "callback";
    await callback({ status: "rendering" });
    log("status: rendering");

    stage = "render";
    const out = path.join(process.env.RUNNER_TEMP || os.tmpdir(), `render-${id}`);
    const fps = parseInt(process.env.RENDER_FPS || "30", 10);
    const result = await render(job, { out, fps: [24, 25, 30].includes(fps) ? fps : 30, log, quiet: true });

    stage = "upload";
    const put = async (url, file, type, what) => {
      const body = fs.readFileSync(file);
      log(`uploading ${what} (${(body.length / 1048576).toFixed(1)} MB)`);
      await http(url, { method: "PUT", headers: { "x-ms-blob-type": "BlockBlob", "Content-Type": type }, body },
        { what: `${what} upload`, timeoutMs: 15 * 60000 });
    };
    await put(up.video_put_url, result.mp4, "video/mp4", "video");
    await put(up.captions_put_url, result.vtt, "text/vtt", "captions");

    stage = "callback";
    await callback({ status: "done", seconds: result.seconds });
    log(`status: done (${result.seconds.toFixed(1)}s of video)`);
  } catch (e) {
    const error = clean(`${stage}: ${e.message}`, secrets);
    log(`failed: ${error}`);
    try { await callback({ status: "failed", error }); } catch (e2) { log(`could not report the failure: ${clean(e2.message, secrets)}`); }
    process.exitCode = 1;
  }
}

main().catch((e) => {
  log(`failed: ${clean(e.message, [process.env.RENDER_SHARED_SECRET])}`);
  process.exitCode = 1;
});
