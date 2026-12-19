// Writes the voice.py request for one language of a lab video.
//   node src/labvideo/voicereq.js <work dir> <en|hi>
// English speaks each line's text (respelled for the voice); Hindi speaks the Devanagari "say" form.
const fs = require("fs");
const path = require("path");

const [work, lang] = process.argv.slice(2);
const VOICES = { en: "am_fenrir", hi: "hm_psi" };
if (!work || !VOICES[lang]) { console.error("usage: voicereq.js <work dir> <en|hi>"); process.exit(2); }
const W = path.resolve(work);
const en = JSON.parse(fs.readFileSync(path.join(W, "script.json"), "utf8"));
const tr = lang === "en" ? null : new Map(JSON.parse(fs.readFileSync(path.join(W, `script.${lang}.json`), "utf8")).lines.map((l) => [l.id, l]));
const lines = en.lines.map((l) => {
  const spoken = tr ? tr.get(l.id)?.say : l.text;
  if (!spoken) throw new Error(`line ${l.id} has no ${lang} narration`);
  if (lang === "hi" && /[A-Za-z]/.test(spoken)) throw new Error(`line ${l.id}: Hindi "say" has Latin letters`);
  return { id: l.id, spoken };
});
fs.writeFileSync(path.join(W, `voice-${lang}.json`), JSON.stringify({ voice: VOICES[lang], dir: path.join(W, `audio-${lang}`), lines }));
console.log(`voice request ${lang}: ${lines.length} lines`);
