// Daily pipeline: job files in jobs/<course-slug>/<nnn>-<lesson_id>.json, their validation, the
// published state (state/published.json) and the planner that picks the pending jobs.
// Messages name files and fields only, never lesson text (logs are public).
const fs = require("fs");
const path = require("path");
const { normalizeJob, loadPronounce } = require("./job");
const lang = require("./lang");

const ROOT = path.join(__dirname, "..");
const JOBS_DIR = path.join(ROOT, "jobs");
const STATE_FILE = path.join(ROOT, "state", "published.json");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9][a-z0-9-]{0,99}$/;
// lab jobs (LV-02) are lab-<nn>-<lab_id>.json next to the course's lessons
const FILE = /^(?:lab-)?(\d{1,4})-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.json$/i;
// a second-language script next to its English job: <nnn>-<lesson_id>.<lang>.json (src/lang.js)
const LANG_FILE = /^(?:lab-)?(\d{1,4})-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.([a-z]{2})\.json$/i;
const VOICE = "kokoro:am_fenrir";
const LIMITS = { title: 100, description: 4900, tags: 500 };

const rel = (p) => path.relative(ROOT, path.resolve(p)).split(path.sep).join("/");

// The extra fields of a daily job file. Returns {errors, warnings, job, lessonId}.
function validateJobFile(file, { raw, pronounce } = {}) {
  const errors = [], warnings = [];
  const base = path.basename(file);
  const folder = path.basename(path.dirname(path.resolve(file)));
  const m = base.match(FILE);
  if (!m) errors.push("file name must be <nnn>-<lesson_id>.json");
  if (raw === undefined) {
    try { raw = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { return { errors: [`not valid JSON (${e.name})`], warnings }; }
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { errors: ["not a JSON object"], warnings };

  // A lab job (LV-02): kind "lab", lab_id and lab_title instead of lesson_id and lesson_title, a lab- file name,
  // no youtube block, and never a course title (owner, 22 Dec: no video names a course).
  const isLab = raw.kind === "lab";
  if (raw.kind !== undefined && !isLab) errors.push('kind must be "lab" (or left out for a lesson)');
  if (m && isLab !== base.startsWith("lab-")) errors.push(isLab ? "a lab job's file name is lab-<nn>-<lab_id>.json" : "a lesson job's file name must not start with lab-");
  const idKey = isLab ? "lab_id" : "lesson_id";
  const id = typeof raw[idKey] === "string" ? raw[idKey] : "";
  if (!UUID.test(id)) errors.push(`${idKey} must be a UUID`);
  else if (m && m[2].toLowerCase() !== id.toLowerCase()) errors.push(`${idKey} does not match the file name`);
  if (isLab && raw.lesson_id !== undefined) errors.push("a lab job has lab_id, not lesson_id");
  if (isLab && typeof raw.course_title === "string" && raw.course_title.trim()) errors.push("a lab job must not have a course_title");

  const slug = typeof raw.course_slug === "string" ? raw.course_slug : "";
  if (!SLUG.test(slug)) errors.push("course_slug must be lowercase letters, digits and hyphens");
  else if (!folder.startsWith("_") && slug !== folder) errors.push("course_slug does not match the folder name");

  if (typeof raw.course_url !== "string" || !/^https:\/\/[^\s<>"]+$/.test(raw.course_url)) errors.push("course_url must be an https URL");
  const titleKey = isLab ? "lab_title" : "lesson_title";
  if (typeof raw[titleKey] !== "string" || !raw[titleKey].trim()) errors.push(`${titleKey} is missing`);
  if (raw.upload !== undefined) errors.push("upload must not be set in a job file");
  if (raw.hold !== undefined && typeof raw.hold !== "boolean") errors.push("hold must be true or false");
  if (raw.voice !== undefined && raw.voice !== VOICE) errors.push(`voice must be "${VOICE}" (or left out)`);
  if (!raw.scene_plan || !Array.isArray(raw.scene_plan.scenes)) errors.push("scene_plan.scenes is missing");

  const yt = raw.youtube;
  if (isLab) { if (yt !== undefined) errors.push("a lab job has no youtube block"); }
  else if (!yt || typeof yt !== "object" || Array.isArray(yt)) errors.push("youtube is missing");
  else {
    for (const k of ["title", "description"]) {
      const v = yt[k];
      if (typeof v !== "string" || !v.trim()) { errors.push(`youtube.${k} is missing`); continue; }
      if (v.length > LIMITS[k]) errors.push(`youtube.${k} is ${v.length} characters (max ${LIMITS[k]})`);
      if (/[<>]/.test(v)) errors.push(`youtube.${k} contains < or >, which YouTube rejects`);
    }
    if (!Array.isArray(yt.tags)) errors.push("youtube.tags must be an array");
    else {
      if (!yt.tags.every((t) => typeof t === "string" && t.trim())) errors.push("youtube.tags must be non-empty strings");
      else {
        if (yt.tags.some((t) => /[<>,]/.test(t))) errors.push("youtube.tags must not contain <, > or commas");
        // YouTube counts tags with spaces as if quoted, plus a separator between tags
        const len = yt.tags.reduce((a, t) => a + t.length + (/\s/.test(t) ? 2 : 0), 0) + Math.max(0, yt.tags.length - 1);
        if (len > LIMITS.tags) errors.push(`youtube.tags total ${len} characters (max ${LIMITS.tags})`);
      }
    }
  }

  errors.push(...require("./logos").explicitErrors(raw));

  let job;
  try {
    job = normalizeJob(raw, { pronounce: pronounce || loadPronounce() });
    warnings.push(...job.warnings);
  } catch (e) {
    errors.push(`render job: ${e.message}`);
  }
  return { errors, warnings, job, lessonId: UUID.test(id) ? id.toLowerCase() : null, kind: isLab ? "lab" : "lesson", raw };
}

// A language file (<nnn>-<id>.<lang>.json): its English job must be valid, and the script must fit it.
// Returns the same shape as validateJobFile, plus lang; `raw` is the localized render job.
function validateLangFile(file, { pronounce } = {}) {
  const base = path.basename(file);
  const m = base.match(LANG_FILE);
  if (!m) return { errors: ["file name must be <nnn>-<lesson_id>.<lang>.json"], warnings: [] };
  const code = m[3].toLowerCase();
  const enFile = path.join(path.dirname(file), `${base.startsWith("lab-") ? "lab-" : ""}${m[1]}-${m[2]}.json`);
  if (!fs.existsSync(enFile)) return { errors: ["no English job file next to it"], warnings: [], lang: code };
  const en = validateJobFile(enFile, { pronounce });
  if (en.errors.length) return { errors: [`English job: ${en.errors[0]}`], warnings: [], lang: code };
  let tr;
  try { tr = lang.readJson(file); } catch (e) { return { errors: [`not valid JSON (${e.name})`], warnings: [], lang: code }; }
  const errors = lang.checkLang(en.raw, tr, code);
  if (errors.length) return { errors, warnings: [], lang: code, lessonId: en.lessonId };
  const raw = lang.localize(en.raw, tr, code);
  const warnings = [];
  let job;
  try {
    job = normalizeJob(raw, { pronounce: pronounce || loadPronounce() });
    warnings.push(...job.warnings);
  } catch (e) {
    errors.push(`render job: ${e.message}`);
  }
  return { errors, warnings, job, lessonId: en.lessonId, kind: en.kind, raw, lang: code, enFile };
}

const isLangFile = (name) => LANG_FILE.test(name);

// every *.json under jobs/<folder>/ (folders starting with "_" only when includeUnderscore)
function listJobFiles({ dir = JOBS_DIR, includeUnderscore = false } = {}) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!d.isDirectory() || d.name.startsWith(".")) continue;
    if (d.name.startsWith("_") && !includeUnderscore) continue;
    for (const f of fs.readdirSync(path.join(dir, d.name), { withFileTypes: true })) {
      if (f.isFile() && f.name.endsWith(".json")) out.push({ slug: d.name, name: f.name, file: path.join(dir, d.name, f.name), lang: (f.name.match(LANG_FILE) || [])[3]?.toLowerCase() || null });
    }
  }
  return out;
}

function readOrder(dir = JOBS_DIR) {
  const f = path.join(dir, "order.txt");
  if (!fs.existsSync(f)) return [];
  return fs.readFileSync(f, "utf8").split(/\r?\n/).map((l) => l.replace(/#.*/, "").trim()).filter(Boolean);
}

// courses in order.txt first (in that order), the rest alphabetically; then file name (numeric-aware)
function sortJobs(entries, order) {
  const rank = new Map(order.map((s, i) => [s, i]));
  const cmp = (a, b) => a.localeCompare(b, "en", { numeric: true });
  return [...entries].sort((a, b) => {
    const ra = rank.has(a.slug) ? rank.get(a.slug) : Infinity;
    const rb = rank.has(b.slug) ? rank.get(b.slug) : Infinity;
    if (ra !== rb) return ra - rb;
    if (a.slug !== b.slug) return cmp(a.slug, b.slug);
    return cmp(a.name, b.name);
  });
}

function readState(file = STATE_FILE) {
  if (!fs.existsSync(file)) return {};
  const s = JSON.parse(fs.readFileSync(file, "utf8"));
  return s && typeof s === "object" && !Array.isArray(s) ? s : {};
}

function writeState(state, file = STATE_FILE) {
  const sorted = Object.fromEntries(Object.keys(state).sort().map((k) => [k, state[k]]));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(sorted, null, 2) + "\n");
}

// What a lesson still needs, given its state entry and what is configured:
//   "full"      no entry: render, blob (if LMS), YouTube (if YouTube)
//   "youtube"   blob done, no YouTube id, YouTube configured: render, YouTube upload, attach youtube
//   "attach"    YouTube id known but the LMS attach is still owed (yt_attach: false), LMS configured
//   null        nothing to do
function needs(entry, { hasYouTube = false, hasLms = false, before = "" } = {}) {
  if (!entry) return "full";
  if (entry.skipped) return null;
  if (hasLms && stale(entry, before)) return "full"; // published before the re-render cutoff (state/rerender.json)
  if (entry.youtube_id && entry.yt_attach === false && entry.blob && hasLms) return "attach";
  if (entry.blob && !entry.youtube_id && hasYouTube) return "youtube";
  return null;
}

// A second-language video is owed once the English one is in Blob and this language has none yet.
function heldLang(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")).hold === true;
  } catch {
    return false; // unreadable: validateLangFile reports it
  }
}

function needsLang(entry, code, before = "") {
  if (!entry || !entry.blob || entry.skipped) return null;
  const e = entry[code];
  if (e && stale(e, before)) return "lang";
  return e && (e.blob || e.skipped) ? null : "lang";
}

// Re-render cutoff (owner, 22 Dec 2026: no video names a course). state/rerender.json {"before": "<ISO time>"}:
// every Blob video published before that time is made again, English and other languages, by the normal daily
// runs (the LMS takes an English replacement once `rerender_video_lessons` has claimed the lesson). Empty or
// missing: nothing is re-rendered.
const RERENDER_FILE = path.join(ROOT, "state", "rerender.json");

function readRerender(file = RERENDER_FILE) {
  try {
    const before = String(JSON.parse(fs.readFileSync(file, "utf8")).before || "").trim();
    return before && !Number.isNaN(Date.parse(before)) ? new Date(before).toISOString() : "";
  } catch {
    return "";
  }
}

function stale(e, before) {
  if (!before || !e || !e.blob || e.skipped) return false;
  if (e.kept_at && Date.parse(e.kept_at) >= Date.parse(before)) return false; // the LMS refused it under this cutoff
  return !e.at || Date.parse(e.at) < Date.parse(before);
}

function clampLimit(v) {
  const n = parseInt(String(v ?? "").trim(), 10);
  return Number.isFinite(n) ? Math.min(100, Math.max(1, n)) : 30;
}

// Pending job files, in publishing order, at most `limit`. Invalid files are skipped and reported.
// English videos first, then second-language videos (only for lessons whose English video is in Blob).
// `only` (a repo-relative job path) picks just that file, whatever the state (a sample render).
function plan({ dir = JOBS_DIR, state = {}, limit = 30, hasYouTube = false, hasLms = false, only = "", before = "" } = {}) {
  const pronounce = loadPronounce();
  const all = sortJobs(listJobFiles({ dir, includeUnderscore: !!only }), readOrder(dir));
  const picked = [], invalid = [], seen = new Set();
  if (only) {
    const e = all.find((x) => rel(x.file) === only);
    if (!e) return { picked, invalid: [{ file: String(only).slice(0, 200), errors: ["no such job file"] }] };
    const v = e.lang ? validateLangFile(e.file, { pronounce }) : validateJobFile(e.file, { pronounce });
    if (v.errors.length) invalid.push({ file: rel(e.file), errors: v.errors });
    else picked.push({ file: rel(e.file), lesson_id: v.lessonId, kind: v.kind, mode: e.lang ? "lang" : "full", ...(e.lang ? { lang: e.lang } : {}) });
    return { picked, invalid };
  }
  for (const e of all.filter((x) => !x.lang)) {
    const m = e.name.match(FILE);
    const id = m ? m[2].toLowerCase() : null;
    const yt = hasYouTube && !e.name.startsWith("lab-"); // a lab never goes to YouTube
    if (id && !needs(state[id], { hasYouTube: yt, hasLms, before })) continue; // cheap check before parsing
    if (picked.length >= limit) break;
    const v = validateJobFile(e.file, { pronounce });
    if (v.errors.length || seen.has(v.lessonId)) { invalid.push({ file: rel(e.file), errors: v.errors.length ? v.errors : ["duplicate lesson_id"] }); continue; }
    if (v.raw && v.raw.hold === true) continue; // "hold": true, waiting for the owner's OK (sample runs use `only`)
    seen.add(v.lessonId);
    picked.push({ file: rel(e.file), lesson_id: v.lessonId, kind: v.kind, mode: needs(state[v.lessonId], { hasYouTube: yt, hasLms, before }) });
  }
  if (hasLms) {
    // English job file per lesson: a lesson whose English job is held gets no second-language video either
    // (its English video can already be in Blob from a sample run with `only`)
    const english = new Map();
    for (const e of all.filter((x) => !x.lang)) {
      const m = e.name.match(FILE);
      if (m) english.set(m[2].toLowerCase(), e.file);
    }
    for (const e of all.filter((x) => x.lang)) {
      const id = e.name.match(LANG_FILE)[2].toLowerCase();
      if (!needsLang(state[id], e.lang, before)) continue;
      if (heldLang(e.file)) continue; // "hold": true, waiting for the owner's OK (sample runs use `only`)
      if (english.has(id) && heldLang(english.get(id))) continue; // the English job is held
      if (picked.length >= limit) break;
      const v = validateLangFile(e.file, { pronounce });
      if (v.errors.length) { invalid.push({ file: rel(e.file), errors: v.errors }); continue; }
      picked.push({ file: rel(e.file), lesson_id: v.lessonId, kind: v.kind, mode: "lang", lang: e.lang });
    }
  }
  return { picked, invalid };
}

// Merges one run's result.json files into the state. Failed and dry-run results change nothing,
// so those lessons are tried again on the next run.
function mergeResults(state, results, { run = "", now = new Date().toISOString() } = {}) {
  const next = { ...state };
  const changed = [];
  for (const r of results) {
    if (!r || typeof r.lesson_id !== "string" || !UUID.test(r.lesson_id)) continue;
    const id = r.lesson_id.toLowerCase();
    const prev = next[id] || null;
    if (typeof r.lang === "string" && r.lang) {
      const code = r.lang.toLowerCase();
      if (!lang.LANGS[code] || !prev) continue;
      let le;
      if (r.status === "kept") {
        if (!prev[code]) continue;
        next[id] = { ...prev, [code]: { ...prev[code], kept_at: now } };
        changed.push(`${id}:${code}`);
        continue;
      }
      if (r.status === "skipped") le = { blob: false, skipped: true };
      else if (r.status === "published" && r.blob) le = { blob: true };
      else continue;
      if (Number.isFinite(r.duration_seconds)) le.duration_seconds = Math.round(r.duration_seconds);
      le.at = now;
      le.run = String(run);
      next[id] = { ...prev, [code]: le };
      changed.push(`${id}:${code}`);
      continue;
    }
    const ytId = typeof r.youtube_id === "string" && /^[A-Za-z0-9_-]{6,20}$/.test(r.youtube_id) ? r.youtube_id : null;
    let entry;
    if (r.status === "kept") {
      // re-render refused by the LMS: the old video and its record stay, marked so this cutoff skips it
      if (!prev) continue;
      next[id] = { ...prev, kept_at: now };
      changed.push(id);
      continue;
    }
    if (r.status === "skipped") {
      entry = { youtube_id: prev?.youtube_id ?? null, blob: !!prev?.blob, skipped: true };
    } else if (["published", "partial", "attached"].includes(r.status)) {
      entry = { youtube_id: ytId || prev?.youtube_id || null, blob: !!(r.blob || prev?.blob) };
      if (entry.youtube_id && entry.blob && r.yt_attach === false) entry.yt_attach = false;
      if (!entry.youtube_id && !entry.blob) continue; // nothing was published
    } else continue;
    const dur = Number.isFinite(r.duration_seconds) ? Math.round(r.duration_seconds) : prev?.duration_seconds;
    if (dur) entry.duration_seconds = dur;
    entry.at = now;
    entry.run = String(run);
    for (const code of Object.keys(lang.LANGS)) if (prev && prev[code]) entry[code] = prev[code];
    next[id] = entry;
    changed.push(id);
  }
  return { state: next, changed };
}

module.exports = { readRerender, stale, RERENDER_FILE, validateJobFile, validateLangFile, isLangFile, needsLang, LANG_FILE, listJobFiles, readOrder, sortJobs, readState, writeState, needs, clampLimit, plan, mergeResults, rel, UUID, ROOT, JOBS_DIR, STATE_FILE };
