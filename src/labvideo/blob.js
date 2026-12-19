// Moves lab recording files to and from the private Blob container through a container SAS URL
// (env LAB_REC_SAS). Never prints the URL.
//   node src/labvideo/blob.js get <blob prefix> <local dir> <name>...
//   node src/labvideo/blob.js put <local file> <blob path>
const fs = require("fs");
const path = require("path");

const sas = process.env.LAB_REC_SAS || "";
if (!/^https:\/\/[a-z0-9]+\.blob\.core\.windows\.net\/[a-z0-9-]+\?.*sig=/.test(sas.trim())) { console.error("LAB_REC_SAS missing or not a container SAS URL"); process.exit(2); }
const [base, query] = sas.trim().split("?");
const safe = (p) => { if (!/^[A-Za-z0-9._\/-]+$/.test(p) || p.includes("..")) throw new Error("bad blob path"); return p; };
const url = (p) => `${base}/${safe(p).split("/").map(encodeURIComponent).join("/")}?${query}`;

async function get(prefix, dir, names) {
  fs.mkdirSync(dir, { recursive: true });
  for (const n of names) {
    const r = await fetch(url(`${prefix}/${n}`));
    if (!r.ok) throw new Error(`get ${n}: HTTP ${r.status}`);
    const buf = Buffer.from(await r.arrayBuffer());
    fs.writeFileSync(path.join(dir, n), buf);
    console.log(`got ${n} (${(buf.length / 1e6).toFixed(1)} MB)`);
  }
}

async function put(file, dest) {
  const buf = fs.readFileSync(file);
  const type = { ".mp4": "video/mp4", ".vtt": "text/vtt", ".srt": "application/x-subrip", ".json": "application/json" }[path.extname(file)] || "application/octet-stream";
  const r = await fetch(url(dest), { method: "PUT", body: buf, headers: { "x-ms-blob-type": "BlockBlob", "x-ms-blob-content-type": type } });
  if (!r.ok) throw new Error(`put ${path.basename(file)}: HTTP ${r.status}`);
  console.log(`put ${dest} (${(buf.length / 1e6).toFixed(1)} MB)`);
}

const [cmd, ...a] = process.argv.slice(2);
(cmd === "get" ? get(a[0], a[1], a.slice(2)) : cmd === "put" ? put(a[0], a[1]) : Promise.reject(new Error("usage: get|put")))
  .catch((e) => { console.error(e.message); process.exit(1); });
