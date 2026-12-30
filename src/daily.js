#!/usr/bin/env node
// Daily pipeline runner (.github/workflows/daily.yml). Three steps:
//   node src/daily.js plan                  → pending job files as a JSON matrix (GITHUB_OUTPUT: files, count)
//   node src/daily.js video --file <job>    → render, upload to Blob via the LMS, upload to YouTube, result.json
//   node src/daily.js merge --results <dir> → merge result.json files into state/published.json
// Logs are public: only progress lines, file paths, lesson ids and statuses are printed. Never lesson text,
// tokens, SAS URLs, the YouTube upload session or video ids. Secrets are also registered with ::add-mask::.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { clean, mask, request, json } = require("./net");
const jobs = require("./jobs");
const yt = require("./youtube");

const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/;
const HTTPS = /^https:\/\/[a-z0-9.-]+(:\d+)?(\/\S*)?$/i;
const log = (m) => console.log(`[daily] ${m}`);

function setOutput(name, value) {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
}
function summary(md) {
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + "\n");
}

function config(env = process.env) {
  const lmsToken = (env.LMS_PIPELINE_TOKEN || "").trim();
  const ytCfg = { clientId: (env.YT_CLIENT_ID || "").trim(), clientSecret: (env.YT_CLIENT_SECRET || "").trim(), refreshToken: (env.YT_REFRESH_TOKEN || "").trim() };
  const privacy = (env.YT_PRIVACY || "unlisted").trim().toLowerCase() || "unlisted";
  return {
    lmsUrl: (env.LMS_URL || "https://api.webmagicinformatica.com").trim().replace(/\/+$/, ""),
    lmsToken,
    hasLms: !!lmsToken,
    yt: ytCfg,
    hasYouTube: !!(ytCfg.clientId && ytCfg.clientSecret && ytCfg.refreshToken),
    privacy,
  };
}

// ---------- plan ----------

function cmdPlan() {
  const env = process.env;
  const cfg = { hasYouTube: env.HAS_YT === "true", hasLms: env.HAS_LMS === "true" };
  const privacy = (env.YT_PRIVACY || "unlisted").trim().toLowerCase();
  if (!yt.PRIVACY.includes(privacy)) throw new Error(`YT_PRIVACY must be one of ${yt.PRIVACY.join(", ")}`);
  const limit = jobs.clampLimit(env.LIMIT);
  const state = jobs.readState(env.STATE_FILE || jobs.STATE_FILE);
  const only = (env.ONLY || "").trim();
  if (only && !/^jobs\/[a-z0-9_][a-z0-9-]*\/(lab-)?\d{1,4}-[0-9a-f-]{36}(\.[a-z]{2})?\.json$/i.test(only)) throw new Error("ONLY must be a job file path under jobs/");
  const before = jobs.readRerender(env.RERENDER_FILE || jobs.RERENDER_FILE);
  if (before) log(`re-render: videos published before ${before} are made again`);
  const { picked, invalid } = jobs.plan({ dir: env.JOBS_DIR || jobs.JOBS_DIR, state, limit, ...cfg, only, before });
  for (const x of invalid) log(`invalid, skipped: ${x.file}: ${x.errors.join("; ")}`);
  log(`targets: blob=${cfg.hasLms ? "on" : "off"} youtube=${cfg.hasYouTube ? "on" : "off"}; limit ${limit}; ${picked.length} pending job(s) picked`);
  for (const p of picked) log(`  ${p.file} (${p.mode})`);
  const files = picked.map((p) => p.file);
  setOutput("files", JSON.stringify(files));
  setOutput("count", String(files.length));
  if (!process.env.GITHUB_OUTPUT) console.log(JSON.stringify({ include: picked }, null, 1));
  summary(`### Daily plan\n\n${files.length} of at most ${limit} job(s) picked (blob ${cfg.hasLms ? "on" : "off"}, YouTube ${cfg.hasYouTube ? "on" : "off"}).` +
    (invalid.length ? `\n\nInvalid job files skipped:\n\n${invalid.map((x) => `- \`${x.file}\`: ${x.errors.join("; ")}`).join("\n")}` : ""));
}

// ---------- video ----------

// action: "upload" | "attach" for the lesson's video, or "tracks/<lang>/upload" | "tracks/<lang>/attach".
// kind "lab" (LV-02) uses the lab routes (P9-30): /api/video-pipeline/labs/<lab_id>/…, same bodies and answers.
async function lms(cfg, lessonId, action, body, secrets, kind = "lesson") {
  const res = await request(`${cfg.lmsUrl}/api/video-pipeline/${kind === "lab" ? "labs" : "lessons"}/${lessonId}/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", "X-Pipeline-Token": cfg.lmsToken },
    body: JSON.stringify(body),
  }, { what: `lms ${action}`, timeoutMs: 60000 });
  if (res.status === 409) {
    let detail = "";
    try { detail = String((await json(res))?.detail || ""); } catch { /* no body */ }
    // Only "this lesson already has a video" means there is nothing to do. Any other
    // 409 (no live claim, course not eligible, upload_id stale) is a failure, so the
    // lesson stays pending and the next run tries again.
    if (/already has (a|its) video/i.test(detail)) return { conflict: true, detail };
    throw Object.assign(new Error(`lms ${action} refused (409): ${detail.slice(0, 200) || "no detail"}`), { status: 409 });
  }
  if (!res.ok) throw Object.assign(new Error(`lms ${action} failed: HTTP ${res.status}`), { status: res.status });
  return { data: await json(res) };
}

async function putBlob(url, file, type, what) {
  const body = fs.readFileSync(file);
  log(`uploading ${what} (${(body.length / 1048576).toFixed(1)} MB)`);
  const res = await request(url, { method: "PUT", headers: { "x-ms-blob-type": "BlockBlob", "Content-Type": type }, body },
    { what: `${what} upload`, timeoutMs: 15 * 60000, tries: 3 });
  if (!res.ok) throw new Error(`${what} upload failed: HTTP ${res.status}`);
}

// One job file end to end. Returns the result object (also written to resultDir/result.json).
async function processJob({ file, env = process.env, render, outDir, keepDir, state, ytSendOpts } = {}) {
  const cfg = config(env);
  const secrets = [cfg.lmsToken, cfg.yt.clientSecret, cfg.yt.refreshToken];
  mask(cfg.lmsToken, cfg.yt.clientId, cfg.yt.clientSecret, cfg.yt.refreshToken);
  if (!HTTPS.test(cfg.lmsUrl) && !LOCAL.test(cfg.lmsUrl)) throw new Error("LMS_URL must be an https URL");

  if (jobs.isLangFile(path.basename(file))) return processLangJob({ file, env, render, outDir, keepDir, state, cfg, secrets });
  const v = jobs.validateJobFile(file);
  const result = { lesson_id: v.lessonId, kind: v.kind || "lesson", file: jobs.rel(file), status: "failed", youtube_id: null, blob: false, error: null };
  if (v.errors.length) { result.error = clean(`invalid job file: ${v.errors[0]}`, secrets); return result; }
  const id = v.lessonId;
  const kind = v.kind || "lesson";
  // a lab has no YouTube path (lab jobs carry no youtube block)
  if (kind === "lab") cfg.hasYouTube = false;
  const entry = (state || jobs.readState())[id];
  // RERENDER=1 (a run with `only`): render and publish again whatever the state says, so a changed job file
  // replaces the lesson's video (the LMS takes it once `rerender_video_lessons` has claimed the lesson).
  const force = env.RERENDER === "1";
  const need = jobs.needs(entry, { ...cfg, before: jobs.readRerender(env.RERENDER_FILE || jobs.RERENDER_FILE) });
  const mode = force ? "full" : need || "full";
  if (entry && !force && !need) { result.status = "noop"; result.blob = !!entry.blob; return result; }
  // Replacing a video the lesson already has: `blob` only turns true once the new one is attached, so a failed
  // re-render stays "failed" (pending) instead of being recorded as done with the old video still live.
  const redo = mode === "full" && !!entry?.blob;
  result.blob = redo ? false : !!entry?.blob;
  log(`${kind} ${id}: mode ${mode}${redo ? " (re-render)" : ""}`);

  let stage = "start";
  let ytStop = false;
  const note = (msg) => { if (!result.error) result.error = clean(msg, secrets); };
  try {
    // YouTube id known, only the LMS attach is owed
    if (mode === "attach") {
      stage = "attach youtube";
      const r = await lms(cfg, id, "attach", { source: "youtube", youtube_id: entry.youtube_id, duration_seconds: entry.duration_seconds || 0 }, secrets, kind);
      result.youtube_id = entry.youtube_id;
      result.duration_seconds = entry.duration_seconds;
      result.status = "attached";
      log(r.conflict ? "attach youtube: lesson already has a video (409), not retried" : "attach youtube: done");
      return result;
    }

    stage = "render";
    const out = outDir || path.join(env.RUNNER_TEMP || os.tmpdir(), `daily-${id}`);
    const fps = parseInt(env.RENDER_FPS || "30", 10);
    const rendered = await render(v.raw, { out, fps: [24, 25, 30].includes(fps) ? fps : 30, log, quiet: true });
    const duration = Math.max(1, Math.round(rendered.seconds));
    result.duration_seconds = duration;

    if (!cfg.hasLms && !cfg.hasYouTube) {
      if (keepDir) {
        fs.mkdirSync(keepDir, { recursive: true });
        fs.copyFileSync(rendered.mp4, path.join(keepDir, "lesson.mp4"));
        fs.copyFileSync(rendered.vtt, path.join(keepDir, "lesson.vtt"));
        if (rendered.chapters) fs.copyFileSync(rendered.chapters, path.join(keepDir, "lesson.chapters.vtt"));
      }
      result.status = "dry_run";
      log("dry run: no LMS token and no YouTube secrets, the MP4 is kept as an artifact");
      return result;
    }

    // 1. Azure Blob through the LMS
    if (mode === "full" && cfg.hasLms) {
      stage = "lms upload";
      const up = await lms(cfg, id, "upload", {}, secrets, kind);
      if (up.conflict) { result.status = "skipped"; log(`lms: ${kind} already has a video (409), skipped`); return result; }
      const { upload_id: uploadId, video_put_url: vUrl, captions_put_url: cUrl } = up.data || {};
      if (typeof uploadId !== "string" || !uploadId) throw new Error("lms upload: no upload_id");
      for (const u of [vUrl, cUrl]) {
        if (typeof u !== "string" || !(/^https:\/\//.test(u) || LOCAL.test(u))) throw new Error("lms upload: no upload URLs");
        secrets.push(u, u.split("?")[1]);
        mask(u, u.split("?")[1]);
      }
      stage = "blob upload";
      await putBlob(vUrl, rendered.mp4, "video/mp4", "video");
      await putBlob(cUrl, rendered.vtt, "text/vtt", "captions");
      // chapters (optional until the LMS returns chapters_put_url); never fails the lesson
      const chUrl = up.data && up.data.chapters_put_url;
      if (typeof chUrl === "string" && (/^https:\/\//.test(chUrl) || LOCAL.test(chUrl)) && rendered.chapters) {
        secrets.push(chUrl, chUrl.split("?")[1]);
        mask(chUrl, chUrl.split("?")[1]);
        try { await putBlob(chUrl, rendered.chapters, "text/vtt", "chapters"); } catch (e) { log(`chapters upload failed (not fatal): ${clean(e.message, secrets)}`); }
      }
      stage = "attach blob";
      const at = await lms(cfg, id, "attach", { source: "blob", upload_id: uploadId, duration_seconds: duration }, secrets, kind);
      if (at.conflict) { result.status = "skipped"; log(`lms attach: ${kind} already has a video (409), skipped`); return result; }
      result.blob = true;
      log("blob: attached");
    }

    // 2. YouTube
    if (cfg.hasYouTube) {
      try {
        stage = "youtube token";
        const token = await yt.accessToken(cfg.yt);
        secrets.push(token);
        mask(token);
        stage = "youtube upload";
        log("youtube: uploading video");
        const up = await yt.uploadVideo({ token, file: rendered.mp4, meta: v.raw.youtube, privacy: cfg.privacy, sendOpts: ytSendOpts });
        secrets.push(up.session);
        mask(up.session);
        result.youtube_id = up.id;
        log("youtube: video uploaded");
        stage = "youtube captions";
        try {
          await yt.uploadCaptions({ token, videoId: up.id, file: rendered.vtt });
          log("youtube: captions uploaded");
        } catch (e) {
          if (e.quota) ytStop = true;
          log(`youtube captions failed (not fatal): ${clean(e.message, secrets)}`);
        }
      } catch (e) {
        if (e.quota) { ytStop = true; log(`youtube: ${e.reason}, no more YouTube calls in this job`); }
        note(`${stage}: ${e.message}`);
        log(`youtube failed: ${clean(e.message, secrets)}`);
      }
      if (result.youtube_id && cfg.hasLms) {
        stage = "attach youtube";
        try {
          const r = await lms(cfg, id, "attach", { source: "youtube", youtube_id: result.youtube_id, duration_seconds: duration }, secrets, kind);
          log(r.conflict ? "attach youtube: lesson already has a video (409), not retried" : "attach youtube: done");
        } catch (e) {
          result.yt_attach = false;
          note(`attach youtube: ${e.message}`);
          log(`attach youtube failed: ${clean(e.message, secrets)}`);
        }
      } else if (result.youtube_id && result.blob) result.yt_attach = false; // owed once the LMS token is set
    }
    if (ytStop) result.quota = true;
    result.status = result.error ? (result.blob || result.youtube_id ? "partial" : "failed") : "published";
    return result;
  } catch (e) {
    result.error = clean(`${stage}: ${e.message}`, secrets);
    if (redo && e.status === 409 && stage === "lms upload") {
      // The LMS won't take a replacement (no live claim, course not eligible): the old video stays. Recorded as
      // "kept" so this cutoff doesn't pick it every run; claim it and move the cutoff later to try again.
      result.status = "kept";
      log(`kept the current video: ${result.error}`);
      return result;
    }
    result.status = result.blob || result.youtube_id ? "partial" : "failed";
    log(`failed: ${result.error}`);
    return result;
  }
}

// A second-language video (jobs/<course>/<nnn>-<id>.<lang>.json): render the localized job, then upload it
// to the lesson's language track (POST …/tracks/<lang>/upload, PUT the files, POST …/tracks/<lang>/attach).
// The LMS keeps it next to the English video; the player offers both.
async function processLangJob({ file, env, render, outDir, keepDir, state, cfg, secrets }) {
  const v = jobs.validateLangFile(file);
  const result = { lesson_id: v.lessonId || null, kind: v.kind || "lesson", lang: v.lang || null, file: jobs.rel(file), status: "failed", youtube_id: null, blob: false, error: null };
  if (v.errors.length) { result.error = clean(`invalid job file: ${v.errors[0]}`, secrets); return result; }
  const id = v.lessonId;
  const code = v.lang;
  const entry = (state || jobs.readState())[id];
  if (cfg.hasLms && !jobs.needsLang(entry, code, jobs.readRerender(env.RERENDER_FILE || jobs.RERENDER_FILE)) && env.RERENDER !== "1") {
    result.status = entry && entry[code] && entry[code].blob ? "noop" : "failed";
    if (result.status === "failed") result.error = "the English video isn't in Blob yet";
    return result;
  }
  const redo = !!(entry && entry[code] && entry[code].blob);
  const kind = v.kind || "lesson";
  log(`${kind} ${id}: ${code} video${redo ? " (re-render)" : ""}`);
  let stage = "render";
  try {
    const out = outDir || path.join(env.RUNNER_TEMP || os.tmpdir(), `daily-${id}-${code}`);
    const fps = parseInt(env.RENDER_FPS || "30", 10);
    const rendered = await render(v.raw, { out, fps: [24, 25, 30].includes(fps) ? fps : 30, log, quiet: true });
    const duration = Math.max(1, Math.round(rendered.seconds));
    result.duration_seconds = duration;
    if (!cfg.hasLms) {
      if (keepDir) {
        fs.mkdirSync(keepDir, { recursive: true });
        fs.copyFileSync(rendered.mp4, path.join(keepDir, `lesson.${code}.mp4`));
        fs.copyFileSync(rendered.vtt, path.join(keepDir, `lesson.${code}.vtt`));
        if (rendered.chapters) fs.copyFileSync(rendered.chapters, path.join(keepDir, `lesson.${code}.chapters.vtt`));
      }
      result.status = "dry_run";
      log("dry run: no LMS token, the MP4 is kept as an artifact");
      return result;
    }
    stage = "lms upload";
    const up = await lms(cfg, id, `tracks/${code}/upload`, {}, secrets, kind);
    if (up.conflict) { result.status = "skipped"; log(`lms: ${code} track refused (409), skipped`); return result; }
    const { upload_id: uploadId, video_put_url: vUrl, captions_put_url: cUrl, chapters_put_url: chUrl } = up.data || {};
    if (typeof uploadId !== "string" || !uploadId) throw new Error("lms upload: no upload_id");
    for (const u of [vUrl, cUrl]) {
      if (typeof u !== "string" || !(/^https:\/\//.test(u) || LOCAL.test(u))) throw new Error("lms upload: no upload URLs");
      secrets.push(u, u.split("?")[1]);
      mask(u, u.split("?")[1]);
    }
    stage = "blob upload";
    await putBlob(vUrl, rendered.mp4, "video/mp4", "video");
    await putBlob(cUrl, rendered.vtt, "text/vtt", "captions");
    if (typeof chUrl === "string" && (/^https:\/\//.test(chUrl) || LOCAL.test(chUrl)) && rendered.chapters) {
      secrets.push(chUrl, chUrl.split("?")[1]);
      mask(chUrl, chUrl.split("?")[1]);
      try { await putBlob(chUrl, rendered.chapters, "text/vtt", "chapters"); } catch (e) { log(`chapters upload failed (not fatal): ${clean(e.message, secrets)}`); }
    }
    stage = "attach";
    const at = await lms(cfg, id, `tracks/${code}/attach`, { upload_id: uploadId, duration_seconds: duration }, secrets, kind);
    if (at.conflict) { result.status = "skipped"; log(`lms attach: ${code} track refused (409), skipped`); return result; }
    result.blob = true;
    result.status = "published";
    log(`${code}: attached`);
    return result;
  } catch (e) {
    result.error = clean(`${stage}: ${e.message}`, secrets);
    if (redo && e.status === 409 && stage === "lms upload") {
      result.status = "kept"; // the LMS won't take a replacement track: the old one stays (see processJob)
      log(`kept the current ${code} video: ${result.error}`);
      return result;
    }
    log(`failed: ${result.error}`);
    return result;
  }
}

async function cmdVideo(file) {
  if (!file) throw new Error("--file is required");
  const resultDir = process.env.DAILY_RESULT_DIR || path.join(process.env.RUNNER_TEMP || os.tmpdir(), "daily-result");
  const keepDir = process.env.DAILY_KEEP_DIR || "";
  let result;
  try {
    const { render } = require("./pipeline");
    result = await processJob({ file, render, keepDir });
  } catch (e) {
    const cfg = config();
    const m = path.basename(file).match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:\.[a-z]{2})?\.json$/i);
    result = { lesson_id: m ? m[1].toLowerCase() : null, file, status: "failed", youtube_id: null, blob: false, error: clean(e.message, [cfg.lmsToken, cfg.yt.clientSecret, cfg.yt.refreshToken]) };
  }
  fs.mkdirSync(resultDir, { recursive: true });
  fs.writeFileSync(path.join(resultDir, "result.json"), JSON.stringify(result, null, 1) + "\n");
  log(`result: ${result.status}${result.error ? ` (${result.error})` : ""}`);
  setOutput("status", result.status);
  setOutput("dry_run", String(result.status === "dry_run"));
  if (result.status === "failed") process.exitCode = 1;
}

// ---------- merge ----------

function findResults(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) out.push(...findResults(p));
    else if (d.name === "result.json") { try { out.push(JSON.parse(fs.readFileSync(p, "utf8"))); } catch { log(`unreadable result file skipped`); } }
  }
  return out;
}

function cmdMerge(dir, stateFile, run) {
  const results = findResults(dir);
  const { state, changed } = jobs.mergeResults(jobs.readState(stateFile), results, { run });
  jobs.writeState(state, stateFile);
  log(`${results.length} result(s), ${changed.length} state entr${changed.length === 1 ? "y" : "ies"} updated`);
  const counts = {};
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  const safeId = (x) => (typeof x === "string" && jobs.UUID.test(x) ? x : "unknown");
  const safeStatus = (x) => (/^[a-z_]{1,20}$/.test(x || "") ? x : "unknown");
  summary(`### Daily results\n\n${Object.entries(counts).map(([k, n]) => `${safeStatus(k)}: ${n}`).join(", ") || "no results"}\n\n` +
    `| Lesson or lab | Status | Blob | YouTube |\n|---|---|---|---|\n` +
    results.map((r) => `| ${r.kind === "lab" ? "lab " : ""}\`${safeId(r.lesson_id)}\`${/^[a-z]{2}$/.test(r.lang || "") ? ` (${r.lang})` : ""} | ${safeStatus(r.status)} | ${r.blob ? "yes" : "no"} | ${r.youtube_id ? "yes" : "no"} |`).join("\n"));
}

// ---------- cli ----------

if (require.main === module) {
  const argv = process.argv.slice(2);
  const arg = (k, d) => { const i = argv.indexOf(k); return i > -1 && argv[i + 1] !== undefined ? argv[i + 1] : d; };
  (async () => {
    if (argv[0] === "plan") return cmdPlan();
    if (argv[0] === "video") return cmdVideo(arg("--file"));
    if (argv[0] === "merge") return cmdMerge(arg("--results", "results"), arg("--state", jobs.STATE_FILE), arg("--run", process.env.GITHUB_RUN_ID || ""));
    console.log("usage: node src/daily.js plan | video --file <jobs/...json> | merge --results <dir> [--state <file>] [--run <id>]");
    process.exitCode = 1;
  })().catch((e) => {
    log(`error: ${clean(e.message, [process.env.LMS_PIPELINE_TOKEN, process.env.YT_CLIENT_SECRET, process.env.YT_REFRESH_TOKEN])}`);
    process.exitCode = 1;
  });
}

module.exports = { processJob, config, findResults };
