// Publishes an approved lab render to the LMS through the video pipeline: the English video becomes the
// lab's video, every other language a track on it (owner approves each lab first; see lab-publish.yml).
//   node src/labvideo/publish.js <dir with the render> <lab id> <slug> <langs...>
// <dir> holds <slug>.mp4/.vtt (en) and <slug>-<lang>.mp4/.vtt. Needs env LMS_PIPELINE_TOKEN.
// Never prints upload links or the token.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const [DIR, LAB_ID, SLUG, ...LANGS] = process.argv.slice(2);
const API = (process.env.LMS_URL || "https://api.webmagicinformatica.com").replace(/\/$/, "");
const TOKEN = process.env.LMS_PIPELINE_TOKEN || "";
if (!TOKEN) { console.error("LMS_PIPELINE_TOKEN missing"); process.exit(2); }
if (!/^[0-9a-f-]{36}$/.test(LAB_ID || "") || !/^[a-z0-9-]+$/.test(SLUG || "")) { console.error("usage: publish.js <dir> <lab id> <slug> <langs...>"); process.exit(2); }
const dur = (f) => Math.round(+execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

async function api(p, body) {
  const r = await fetch(`${API}/api/video-pipeline${p}`, {
    method: "POST", headers: { "x-pipeline-token": TOKEN, "content-type": "application/json", "user-agent": "wm-course-renderer lab-publish" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  if (!r.ok) throw Object.assign(new Error(`${p}: HTTP ${r.status} ${text.slice(0, 200)}`), { status: r.status });
  return JSON.parse(text);
}
async function putBlob(url, file, type) {
  const r = await fetch(url, { method: "PUT", body: fs.readFileSync(file), headers: { "x-ms-blob-type": "BlockBlob", "content-type": type } });
  if (!r.ok) throw new Error(`upload ${path.basename(file)}: HTTP ${r.status}`);
}
async function publish(lang) {
  const base = path.join(DIR, SLUG + (lang === "en" ? "" : `-${lang}`));
  const mp4 = base + ".mp4", vtt = base + ".vtt";
  for (const f of [mp4, vtt]) if (!fs.existsSync(f)) throw new Error(`missing ${path.basename(f)}`);
  const where = lang === "en" ? `/labs/${LAB_ID}` : `/labs/${LAB_ID}/tracks/${lang}`;
  const slot = await api(`${where}/upload`);
  await putBlob(slot.video_put_url, mp4, "video/mp4");
  await putBlob(slot.captions_put_url, vtt, "text/vtt");
  const seconds = dur(mp4);
  const done = await api(`${where}/attach`, { upload_id: slot.upload_id, duration_seconds: seconds });
  console.log(`${lang}: attached (${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")})${done.attached ? "" : " ?"}`);
}
(async () => {
  const order = ["en", ...LANGS.filter((l) => l !== "en")];  // the English video first: tracks hang off it
  if (!LANGS.includes("en")) order.shift();
  for (const l of order) await publish(l);
})().catch((e) => { console.error(e.message); process.exit(1); });
