// Daily pipeline: job files in jobs/<course-slug>/<nnn>-<lesson_id>.json, their validation, the
// published state (state/published.json) and the planner that picks the pending jobs.
// Messages name files and fields only, never lesson text (logs are public).
const fs = require("fs");
const path = require("path");
const { normalizeJob, loadPronounce } = require("./job");

const ROOT = path.join(__dirname, "..");
const JOBS_DIR = path.join(ROOT, "jobs");
const STATE_FILE = path.join(ROOT, "state", "published.json");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9][a-z0-9-]{0,99}$/;
const FILE = /^(\d{1,4})-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.json$/i;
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

  const id = typeof raw.lesson_id === "string" ? raw.lesson_id : "";
  if (!UUID.test(id)) errors.push("lesson_id must be a UUID");
  else if (m && m[2].toLowerCase() !== id.toLowerCase()) errors.push("lesson_id does not match the file name");

  const slug = typeof raw.course_slug === "string" ? raw.course_slug : "";
  if (!SLUG.test(slug)) errors.push("course_slug must be lowercase letters, digits and hyphens");
  else if (!folder.startsWith("_") && slug !== folder) errors.push("course_slug does not match the folder name");

  if (typeof raw.course_url !== "string" || !/^https:\/\/[^\s<>"]+$/.test(raw.course_url)) errors.push("course_url must be an https URL");
  if (typeof raw.lesson_title !== "string" || !raw.lesson_title.trim()) errors.push("lesson_title is missing");
  if (raw.upload !== undefined) errors.push("upload must not be set in a job file");
  if (raw.voice !== undefined && raw.voice !== VOICE) errors.push(`voice must be "${VOICE}" (or left out)`);
  if (!raw.scene_plan || !Array.isArray(raw.scene_plan.scenes)) errors.push("scene_plan.scenes is missing");

  const yt = raw.youtube;
  if (!yt || typeof yt !== "object" || Array.isArray(yt)) errors.push("youtube is missing");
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

  let job;
  try {
    job = normalizeJob(raw, { pronounce: pronounce || loadPronounce() });
    warnings.push(...job.warnings);
  } catch (e) {
    errors.push(`render job: ${e.message}`);
  }
  return { errors, warnings, job, lessonId: UUID.test(id) ? id.toLowerCase() : null, raw };
}

// every *.json under jobs/<folder>/ (folders starting with "_" only when includeUnderscore)
function listJobFiles({ dir = JOBS_DIR, includeUnderscore = false } = {}) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!d.isDirectory() || d.name.startsWith(".")) continue;
    if (d.name.startsWith("_") && !includeUnderscore) continue;
    for (const f of fs.readdirSync(path.join(dir, d.name), { withFileTypes: true })) {
      if (f.isFile() && f.name.endsWith(".json")) out.push({ slug: d.name, name: f.name, file: path.join(dir, d.name, f.name) });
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
function needs(entry, { hasYouTube = false, hasLms = false } = {}) {
  if (!entry) return "full";
  if (entry.skipped) return null;
  if (entry.youtube_id && entry.yt_attach === false && entry.blob && hasLms) return "attach";
  if (entry.blob && !entry.youtube_id && hasYouTube) return "youtube";
  return null;
}

function clampLimit(v) {
  const n = parseInt(String(v ?? "").trim(), 10);
  return Number.isFinite(n) ? Math.min(100, Math.max(1, n)) : 30;
}

// Pending job files, in publishing order, at most `limit`. Invalid files are skipped and reported.
function plan({ dir = JOBS_DIR, state = {}, limit = 30, hasYouTube = false, hasLms = false } = {}) {
  const pronounce = loadPronounce();
  const files = sortJobs(listJobFiles({ dir }), readOrder(dir));
  const picked = [], invalid = [], seen = new Set();
  for (const e of files) {
    const m = e.name.match(FILE);
    const id = m ? m[2].toLowerCase() : null;
    if (id && !needs(state[id], { hasYouTube, hasLms })) continue; // cheap check before parsing
    if (picked.length >= limit) break;
    const v = validateJobFile(e.file, { pronounce });
    if (v.errors.length || seen.has(v.lessonId)) { invalid.push({ file: rel(e.file), errors: v.errors.length ? v.errors : ["duplicate lesson_id"] }); continue; }
    seen.add(v.lessonId);
    picked.push({ file: rel(e.file), lesson_id: v.lessonId, mode: needs(state[v.lessonId], { hasYouTube, hasLms }) });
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
    const ytId = typeof r.youtube_id === "string" && /^[A-Za-z0-9_-]{6,20}$/.test(r.youtube_id) ? r.youtube_id : null;
    let entry;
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
    next[id] = entry;
    changed.push(id);
  }
  return { state: next, changed };
}

module.exports = { validateJobFile, listJobFiles, readOrder, sortJobs, readState, writeState, needs, clampLimit, plan, mergeResults, rel, UUID, ROOT, JOBS_DIR, STATE_FILE };
