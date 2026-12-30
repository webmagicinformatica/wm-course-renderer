// Product logos (owner, 22 Dec 2026: real product logos only, never drawn). The library is assets/logos/:
// official files listed in index.json with their aliases. This module finds which logo, if any, goes with a
// piece of on-screen text, and checks the explicit fields writers can set:
//   - scene "icon": "<key>"   → the logo on that scene's title card (title template) or next to its heading;
//                               "none" turns automatic logos off for the scene
//   - job "icon": "<key>"     → the logo on the lesson's opening title card ("none": no logo there)
//   - "[icon:<key>]" in an item → that item's logo (a diagram box, a bullet, a compare heading); "[icon:none]" → none
// Automatic matching: aliases are whole words or phrases, case-insensitive (exact case for "=" aliases), the longest
// alias wins, no fuzzy guesses. Cloud-scoped aliases ("aws:IAM") only count in a lesson about that cloud.
const fs = require("fs");
const path = require("path");

const DIR = path.join(__dirname, "..", "assets", "logos");
const MARK = /\[icon:([^\]]*)\]/gi; // any [icon:…]; a key that is not in the manifest fails validate-jobs
const CLOUDS = { aws: /\b(AWS|Amazon)\b/g, gcp: /\b(Google Cloud|GCP)\b/g, azure: /\b(Azure)\b/g };
const SLUG_CLOUD = { aws: /(^|-)aws(-|$)|amazon/, gcp: /google-cloud|(^|-)gcp(-|$)/, azure: /azure/ };

let LIB = null;
function library() {
  if (LIB) return LIB;
  const man = JSON.parse(fs.readFileSync(path.join(DIR, "index.json"), "utf8"));
  const byKey = new Map();
  const aliases = [];
  for (const e of man.logos) {
    byKey.set(e.key, e);
    for (const a0 of e.aliases) {
      let a = a0, ctx = null, cs = false;
      const m = a.match(/^(aws|gcp|azure):/);
      if (m) { ctx = m[1]; a = a.slice(m[0].length); }
      if (a.startsWith("=")) { cs = true; a = a.slice(1); }
      const esc = a.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&").replace(/\s+/g, "\\s+");
      // "Microsoft Copilot" / "Microsoft 365 Copilot" are other products: a bare Copilot alias never matches after them
      // a bare "Copilot" is GitHub's only when it isn't Microsoft's (Microsoft 365 / Windows / Azure / Security
      // Copilot, Copilot Studio); a bare "Vault" is HashiCorp's, never "Key Vault"
      const guard = /^copilot$/i.test(a) ? "(?<!(?:Microsoft|365|Windows|Azure|Security|Dynamics)\\s)" : /^vault$/i.test(a) ? "(?<!Key\\s)" : "";
      const tail = /^copilot$/i.test(a) ? "(?!\\s+Studio)" : "";
      aliases.push({ key: e.key, text: a, ctx, re: new RegExp(`${guard}(?<![\\w./@-])${esc}(?![\\w-]|[./]\\w)${tail}`, cs ? "g" : "gi") });
    }
  }
  aliases.sort((x, y) => y.text.length - x.text.length);
  LIB = { byKey, aliases, dir: DIR };
  return LIB;
}

const has = (key) => library().byKey.has(key);
const plain = (s) => String(s || "").replace(MARK, "").replace(/\*\*|`/g, "").replace(/\s+/g, " ").trim();
const stripMarks = (s) => String(s || "").replace(MARK, "").replace(/\s{2,}/g, " ").trim();

// explicit [icon:key] in a string: key, "none", or null when there is no marker
function marker(s) {
  MARK.lastIndex = 0;
  const m = MARK.exec(String(s || ""));
  return m ? (m[1].trim().toLowerCase() || "none") : null;
}

// every product named in text, left to right, longest alias first, no overlaps
function matches(text, ctx = new Set()) {
  const t = plain(text);
  const taken = [];
  const out = [];
  for (const a of library().aliases) {
    if (a.ctx && !ctx.has(a.ctx)) continue;
    a.re.lastIndex = 0;
    let m;
    while ((m = a.re.exec(t))) {
      const s = m.index, e = s + m[0].length;
      if (taken.some(([x, y]) => s < y && e > x)) continue;
      taken.push([s, e]);
      out.push({ key: a.key, index: s, text: m[0] });
    }
  }
  return out.sort((x, y) => x.index - y.index);
}

// the lesson's cloud(s): from the course slug, else the lesson title, else the cloud the script names most (≥ 2 times)
function cloudContext(raw) {
  const set = new Set();
  const slug = String(raw?.course_slug || "").toLowerCase();
  for (const [c, re] of Object.entries(SLUG_CLOUD)) if (re.test(slug)) set.add(c);
  if (set.size) return set;
  const count = (s, re) => (String(s || "").match(re) || []).length;
  const title = `${raw?.lesson_title || raw?.lab_title || ""} ${raw?.course_title || ""} ${raw?.script?.title || ""}`;
  for (const [c, re] of Object.entries(CLOUDS)) if (count(title, re)) set.add(c);
  if (set.size) return set;
  const lines = (raw?.script?.lines || []).map((l) => (l && typeof l === "object" ? `${l.text || ""} ${l.cap || ""}` : "")).join(" ");
  const n = Object.entries(CLOUDS).map(([c, re]) => [c, count(lines, re)]).sort((a, b) => b[1] - a[1]);
  if (n[0][1] >= 2 && n[0][1] > n[1][1]) set.add(n[0][0]);
  return set;
}

// a bullet's logo: explicit marker, else the product it starts with, else a product that is exactly a **bold** phrase
// ("Runs on **Linux**"); a bullet that only mentions products in passing gets none
function forItem(text, ctx) {
  const mk = marker(text);
  if (mk) return mk === "none" || !has(mk) ? null : mk;
  const ms = matches(text, ctx);
  if (!ms.length) return null;
  if (ms[0].index === 0) return ms[0].key;
  for (const m of String(text).matchAll(/\*\*(.+?)\*\*/g)) {
    const inner = plain(m[1]);
    const hit = matches(inner, ctx);
    if (hit.length === 1 && hit[0].index === 0 && hit[0].text.length === inner.length) return hit[0].key;
  }
  return null;
}
// a title card's logo: explicit key, else the only product the title names; when it names several, the one the
// course is about (named in the course slug), else none
function forTitle(text, ctx, slug = "") {
  const mk = marker(text);
  if (mk) return mk === "none" || !has(mk) ? null : mk;
  const keys = [...new Set(matches(text, ctx).map((m) => m.key))];
  if (keys.length <= 1) return keys[0] || null;
  const course = new Set(matches(String(slug).replace(/-/g, " "), ctx).map((m) => m.key));
  return keys.find((k) => course.has(k)) || null;
}
// a diagram box or compare heading: explicit marker, else the first product it names
function forLabel(text, ctx) {
  const mk = marker(text);
  if (mk) return mk === "none" || !has(mk) ? null : mk;
  return matches(text, ctx)[0]?.key || null;
}

// Validation of the explicit fields: unknown keys are errors (validate-jobs fails), so a typo never ships silently.
function explicitErrors(raw) {
  const errs = [];
  const bad = (k) => k && k !== "none" && !has(k);
  if (raw && raw.icon !== undefined && (typeof raw.icon !== "string" || bad(raw.icon.trim().toLowerCase()))) errs.push(`icon "${String(raw.icon).slice(0, 40)}" is not a key in assets/logos/index.json`);
  if (typeof raw?.lesson_title === "string" && marker(raw.lesson_title)) errs.push(`lesson_title: use the job's "icon" field, not an [icon:] marker`);
  const scenes = Array.isArray(raw?.scene_plan?.scenes) ? raw.scene_plan.scenes : [];
  scenes.forEach((s, i) => {
    if (!s || typeof s !== "object") return;
    if (s.icon !== undefined && (typeof s.icon !== "string" || bad(s.icon.trim().toLowerCase()))) errs.push(`scene ${i + 1}: icon "${String(s.icon).slice(0, 40)}" is not a key in assets/logos/index.json`);
    const strs = [];
    (Array.isArray(s.items) ? s.items : []).forEach((x) => { if (typeof x === "string") strs.push(x); else if (x && typeof x === "object") strs.push(String(x.title ?? ""), ...(Array.isArray(x.points) ? x.points.map(String) : [])); });
    for (const t of strs) { MARK.lastIndex = 0; let m; while ((m = MARK.exec(t))) { const k = (m[1] || "").trim().toLowerCase(); if (!k) errs.push(`scene ${i + 1}: empty [icon:] marker`); else if (bad(k)) errs.push(`scene ${i + 1}: [icon:${k.slice(0, 40)}] is not a key in assets/logos/index.json`); } }
  });
  return [...new Set(errs)];
}

const file = (key) => path.join(DIR, library().byKey.get(key).file);

module.exports = { library, has, matches, marker, forItem, forLabel, forTitle, cloudContext, explicitErrors, stripMarks, plain, file, DIR };
