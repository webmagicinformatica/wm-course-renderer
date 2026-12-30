// Second-language narration (Phase 9c, owner 13 Dec 2026): a lesson's Hindi script lives next to its
// English job file as jobs/<course>/<nnn>-<lesson_id>.hi.json and is rendered as its own video, with the
// same scenes. The English job stays the single source of the scene plan; the language file only holds
// what is spoken and captioned, line by line:
//
//   { "lesson_id": "<uuid>", "lang": "hi", "voice": "kokoro:hm_psi",
//     "subtitle": "optional title-card subtitle",
//     "lines": [ { "id": "w1",                          // an id of the English script, every one, same order
//                  "text": "Cloud का मतलब है…",          // caption: Hinglish, English terms in English letters
//                  "say":  "क्लाउड का मतलब है…",          // what the voice reads: all Devanagari (Kokoro Hindi
//                                                      // says Latin words with an English lisp)
//                  "kw": { "renting": "किराए" } } ] }    // optional: English cue keyword → word in "text"
//
// localize(english, lang) returns an ordinary render job, so the rest of the engine is unchanged.
// Messages name files, ids and fields only (logs are public).
const fs = require("fs");

const LANGS = { hi: { voices: ["kokoro:hm_psi", "kokoro:hm_omega", "kokoro:hf_alpha", "kokoro:hf_beta"], default: "kokoro:hm_psi" } };
const MAX_TEXT = 1200;

const langFileOf = (file, lang) => file.replace(/\.json$/i, `.${lang}.json`);

// Errors for a language file against its English job (raw objects). [] when it is usable.
function checkLang(en, tr, lang) {
  const errors = [];
  const L = LANGS[lang];
  if (!L) return [`unknown language "${lang}"`];
  if (!tr || typeof tr !== "object" || Array.isArray(tr)) return ["not a JSON object"];
  if (tr.lang !== lang) errors.push(`lang must be "${lang}"`);
  // a lab's language file carries lab_id like its English job (LV-02)
  const idKey = en.kind === "lab" ? "lab_id" : "lesson_id";
  if (typeof tr[idKey] !== "string" || tr[idKey].toLowerCase() !== String(en[idKey] || "").toLowerCase()) errors.push(`${idKey} does not match the English job`);
  if (tr.hold !== undefined && typeof tr.hold !== "boolean") errors.push("hold must be true or false");
  if (tr.voice !== undefined && !L.voices.includes(tr.voice)) errors.push(`voice must be one of ${L.voices.join(", ")}`);
  const enLines = (en.script && Array.isArray(en.script.lines) ? en.script.lines : []).map((l) => l && l.id);
  const lines = Array.isArray(tr.lines) ? tr.lines : null;
  if (!lines) return [...errors, "lines must be an array"];
  const ids = lines.map((l) => l && l.id);
  const missing = enLines.filter((id) => !ids.includes(id));
  const extra = ids.filter((id) => !enLines.includes(id));
  if (missing.length) errors.push(`missing line(s): ${missing.slice(0, 8).join(", ")}`);
  if (extra.length) errors.push(`line(s) not in the English script: ${extra.slice(0, 8).join(", ")}`);
  lines.forEach((l, i) => {
    const where = `line ${l && l.id ? l.id : i + 1}`;
    if (!l || typeof l.text !== "string" || !l.text.trim()) return errors.push(`${where}: text is missing`);
    if (l.text.length > MAX_TEXT) errors.push(`${where}: text is too long`);
    if (l.say !== undefined && (typeof l.say !== "string" || !l.say.trim())) errors.push(`${where}: say must be text`);
    // the voice gets "say", or "text" when there is none: either way, no Latin letters for Kokoro Hindi
    if (/[A-Za-z]/.test(l.say || l.text)) errors.push(`${where}: what the voice reads has Latin letters (write them in Devanagari in "say")`);
    if (l.kw !== undefined && (typeof l.kw !== "object" || Array.isArray(l.kw) || !Object.values(l.kw).every((v) => typeof v === "string" && v.trim()))) errors.push(`${where}: kw must map keywords to words`);
  });
  return errors;
}

// The render job for `lang`: the English job with its lines' words swapped and cue keywords mapped.
function localize(en, tr, lang) {
  const errors = checkLang(en, tr, lang);
  if (errors.length) throw new Error(`${lang} script: ${errors[0]}`);
  const byId = new Map(tr.lines.map((l) => [l.id, l]));
  const lines = en.script.lines.map((l) => {
    const t = byId.get(l.id);
    const { cap, say, takes, ...rest } = l; // English caption and respelling don't apply
    const out = { ...rest, text: t.text };
    if (t.say) out.say = t.say;
    return out;
  });
  const kwOf = (lineId, kw) => {
    const t = byId.get(lineId);
    return (t && t.kw && kw && t.kw[kw]) || kw;
  };
  const scenes = (en.scene_plan.scenes || []).map((s) => ({
    ...s,
    cues: (s.cues || []).map((c) => (c && c.keyword ? { ...c, keyword: kwOf(c.line, c.keyword) } : c)),
  }));
  const { youtube, ...base } = en;
  return {
    ...base,
    lang,
    voice: tr.voice || LANGS[lang].default,
    script: { ...en.script, ...(tr.subtitle ? { subtitle: tr.subtitle } : {}), lines },
    scene_plan: { ...en.scene_plan, scenes },
  };
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

module.exports = { LANGS, langFileOf, checkLang, localize, readJson };
