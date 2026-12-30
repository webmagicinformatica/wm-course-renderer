// Validates and normalises a render job (the JSON the LMS serves) into the shape the engine uses.
// Forgiving by design: anything unknown falls back to a safe default and is reported as a warning
// (warnings never contain lesson text, so they are safe to print in public CI logs).
const fs = require("fs");
const path = require("path");
const logos = require("./logos");

// terminal and clicks (LV-03, 30 Dec): lab walkthrough scenes, a terminal that types each command and shows the
// guide's expected output, and a console click path. Lessons may use them too.
const TEMPLATES = ["title", "bullets", "diagram", "code", "terminal", "clicks", "compare", "quiz", "recap", "outro"];
const MAX_LINES = 400;
const MAX_TEXT = 2000;

const str = (v, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : typeof v === "number" ? String(v) : "");
const num = (v, lo, hi) => (typeof v === "number" && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : undefined);

function loadPronounce(file = path.join(__dirname, "..", "pronounce.json")) {
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const rules = [];
  for (const [k, v] of Object.entries(raw)) {
    if (k.startsWith("_") || typeof v !== "string") continue;
    const esc = k.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
    const caseSensitive = k === k.toUpperCase() && /[A-Z]/.test(k);
    rules.push({ re: new RegExp(`(?<![\\w-])${esc}(?![\\w-])`, caseSensitive ? "g" : "gi"), to: v });
  }
  // longer keys first so "APIs" wins over "API"
  rules.sort((a, b) => b.re.source.length - a.re.source.length);
  return rules;
}

function applyPronounce(text, rules) {
  let out = text;
  for (const r of rules) out = out.replace(r.re, (m) => (m[0] === m[0].toUpperCase() ? r.to[0].toUpperCase() + r.to.slice(1) : r.to));
  return out;
}

function normItem(v) {
  if (typeof v === "string" || typeof v === "number") return str(v, 300);
  if (v && typeof v === "object") {
    // compare columns: {title, points|items}
    const pts = Array.isArray(v.points) ? v.points : Array.isArray(v.items) ? v.items : [];
    return { title: str(v.title ?? v.label ?? v.name, 120), points: pts.map((p) => str(p, 200)).filter(Boolean).slice(0, 8) };
  }
  return "";
}

function normalizeJob(raw, { pronounce } = {}) {
  if (!raw || typeof raw !== "object") throw new Error("job is not a JSON object");
  const warnings = [];
  const script = raw.script && typeof raw.script === "object" ? raw.script : null;
  if (!script || !Array.isArray(script.lines)) throw new Error("job.script.lines is missing");
  const plan = raw.scene_plan && typeof raw.scene_plan === "object" ? raw.scene_plan : { scenes: [] };
  const rules = pronounce ?? loadPronounce();

  const brandName = str(typeof raw.brand === "object" && raw.brand ? raw.brand.name : raw.brand, 60) || "WebMagic Informatica";
  // a lab job (kind "lab", LV-02) names the lab in lab_title; the title card's small kicker says "Hands-on lab"
  const isLab = raw.kind === "lab";
  const lessonTitle = logos.stripMarks(str(isLab ? raw.lab_title : raw.lesson_title, 160) || str(script.title, 160)) || (isLab ? "Lab" : "Lesson");
  const kicker = isLab ? "Hands-on lab" : "";
  // No video names a course (owner, 22 Dec 2026): one lesson's video plays in every course that lists it, and the
  // lesson page already shows the course. `course_title` stays accepted in job files but is never drawn, so the
  // title card has no course line and the closing line reads "See you in the next lesson".
  const courseTitle = "";
  const subtitle = str(script.subtitle, 200);
  const voice = str(raw.voice, 60) || "kokoro:am_fenrir";

  // lines
  const lines = [];
  const seen = new Set();
  let lastScene = "main";
  script.lines.slice(0, MAX_LINES).forEach((l, i) => {
    if (!l || typeof l !== "object") return warnings.push(`line ${i + 1}: not an object, skipped`);
    const text = str(l.text, MAX_TEXT);
    if (!text) return warnings.push(`line ${i + 1}: empty text, skipped`);
    let id = str(l.id, 60) || `l${i + 1}`;
    while (seen.has(id)) id += "_";
    seen.add(id);
    const scene = str(l.scene, 60) || lastScene;
    lastScene = scene;
    const say = str(l.say, MAX_TEXT);
    lines.push({
      id, scene, text,
      cap: str(l.cap, MAX_TEXT) || null,
      spoken: say || applyPronounce(text, rules),
      hasSay: !!say,
      pre: num(l.pre, 0, 10),
      post: num(l.post, 0, 15),
    });
  });
  if (script.lines.length > MAX_LINES) warnings.push(`only the first ${MAX_LINES} lines are used`);
  if (!lines.length) throw new Error("script has no usable lines");

  // scenes from the plan
  const planScenes = new Map();
  (Array.isArray(plan.scenes) ? plan.scenes : []).forEach((s, i) => {
    if (!s || typeof s !== "object") return;
    const id = str(s.id, 60);
    if (!id) return warnings.push(`scene ${i + 1}: no id, skipped`);
    let template = str(s.template, 30).toLowerCase();
    if (!TEMPLATES.includes(template)) {
      warnings.push(`scene ${i + 1}: unknown template "${template.slice(0, 20)}", using bullets`);
      template = "bullets";
    }
    const items = (Array.isArray(s.items) ? s.items : []).map(normItem).filter((x) => x && (typeof x === "string" || x.title || x.points.length)).slice(0, 12);
    const cues = (Array.isArray(s.cues) ? s.cues : [])
      .filter((c) => c && typeof c === "object")
      .map((c) => ({
        line: str(c.line, 60),
        keyword: str(c.keyword, 80),
        action: str(c.action, 30).toLowerCase() || "show",
        item: Number.isInteger(c.item) ? c.item : undefined,
      }))
      .slice(0, 40);
    planScenes.set(id, {
      id, template, items, cues,
      title: str(s.title, 200),
      code: typeof s.code === "string" ? s.code.replace(/\t/g, "    ").replace(/\r/g, "").slice(0, 4000) : "",
      language: str(s.language ?? s.lang, 30),
      answer: typeof s.answer === "number" || typeof s.answer === "string" ? s.answer : undefined,
      question: str(s.question, 400),
      icon: iconKey(s.icon, warnings, `scene ${i + 1}`),
    });
  });

  // every scene a line uses must exist; scenes no line uses are dropped
  const used = [...new Set(lines.map((l) => l.scene))];
  const scenes = used.map((id) => {
    if (planScenes.has(id)) return planScenes.get(id);
    warnings.push(`a line uses a scene missing from the plan; shown as a plain heading`);
    return { id, template: "bullets", items: [], cues: [], title: humanize(id), code: "", language: "" };
  });
  const dropped = [...planScenes.keys()].filter((id) => !used.includes(id)).length;
  if (dropped) warnings.push(`${dropped} plan scene(s) have no narration lines and are skipped`);
  // cues pointing at lines that don't exist are kept but resolve to the scene start
  const lineIds = new Set(lines.map((l) => l.id));
  for (const s of scenes) for (const c of s.cues) if (c.line && !lineIds.has(c.line)) warnings.push(`a cue points at an unknown line; it fires at the scene start`);

  const icon = iconKey(raw.icon, warnings, "job");
  const cloud = [...logos.cloudContext(raw)];
  const courseSlug = str(raw.course_slug, 100);
  return { lessonTitle, courseTitle, kicker, isLab, subtitle, brand: { name: brandName }, voice, lines, scenes, icon, cloud, courseSlug, warnings: [...new Set(warnings)] };
}

// an explicit logo key ("icon"): a key from assets/logos/index.json, "none", or "" (automatic). Unknown keys are
// dropped with a warning here; validate-jobs turns them into errors (src/logos.js explicitErrors).
function iconKey(v, warnings, where) {
  const k = str(v, 60).toLowerCase();
  if (!k || k === "none" || logos.has(k)) return k;
  warnings.push(`${where}: unknown icon key, ignored`);
  return "";
}

function humanize(id) {
  const s = id.replace(/[_-]+/g, " ").replace(/\d+$/, "").trim();
  return s ? s[0].toUpperCase() + s.slice(1) : "";
}

module.exports = { normalizeJob, loadPronounce, applyPronounce, TEMPLATES };
