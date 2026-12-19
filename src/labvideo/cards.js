// Renders a lab video's still cards (title, prereq, recap, …) and the step frames that hold the
// screen recording, as 1920x1080 PNGs.
//   node src/labvideo/cards.js <work dir> <lab cards module>
// <work dir> holds script.json; stills go to <work dir>/cards. The lab module (labs/<course>/<lab>/cards.js)
// returns the card templates; fonts and the logo come from this repo, so nothing is fetched.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const [WORK, MOD] = process.argv.slice(2).map((p) => path.resolve(p));
if (!WORK || !MOD) { console.error("usage: cards.js <work dir> <lab cards module>"); process.exit(2); }
const OUT = path.join(WORK, "cards");
fs.mkdirSync(OUT, { recursive: true });
const script = JSON.parse(fs.readFileSync(path.join(WORK, "script.json"), "utf8"));
const LABEL = script.label || "AZURE FOUNDATION · LAB";

const FONTS = [["outfit", "Outfit", [300, 400, 500, 600, 700, 800]], ["inter", "Inter", [400, 500, 600, 700]],
  ["jetbrains-mono", "JetBrains Mono", [400, 600, 700]], ["fira-sans", "Fira Sans", [500]]];
const faces = FONTS.flatMap(([pkg, fam, ws]) => {
  const dir = path.join(path.dirname(require.resolve(`@fontsource/${pkg}/package.json`)), "files");
  return ws.map((w) => path.join(dir, `${pkg}-latin-${w}-normal.woff2`)).filter((f) => fs.existsSync(f))
    .map((f) => `@font-face{font-family:"${fam}";font-weight:${f.match(/-(\d+)-normal/)[1]};font-display:block;src:url("file://${f}") format("woff2")}`);
}).join("\n");
const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${faces}</style>` +
  fs.readFileSync(path.join(__dirname, "head.html"), "utf8");
const LOGOJS = `<script src="file://${path.join(__dirname, "logo.js")}"></script>`;

const css = `<style>
.scene{visibility:visible}
.k{font:600 26px Outfit;letter-spacing:.14em;color:var(--tx3);text-transform:uppercase}
.big{font:700 76px Outfit;letter-spacing:-.02em;line-height:1.12}
.mid{font:600 50px Outfit;line-height:1.2}
.txt{font:400 34px Inter;color:var(--tx2);line-height:1.45}
.y{color:var(--y)} .ok{color:var(--ok)} .bad{color:var(--bad)}
.list{display:flex;flex-direction:column;gap:26px}
.row{display:flex;align-items:center;gap:26px;font:500 40px Inter}
.n{flex:none;width:64px;height:64px;border-radius:16px;background:var(--y);color:#111A2C;font:700 34px Outfit;display:grid;place-items:center}
.n.d{background:transparent;border:2px solid var(--edge);color:var(--y)}
.box{padding:40px 48px}
.hide{visibility:hidden}
.dim{opacity:.35}
</style>`;

const tag = `<div id="tag"><b>${LABEL}</b><span>${script.title}</span></div>`;
const page = (body, opt = {}) => `${head}${css}</head><body><div class="scene">${body}</div>
<div id="chrome">${opt.noTag ? "" : tag}${opt.noLogo ? "" : '<div id="logo" style="opacity:.9"></div>'}</div>${LOGOJS}
<script>const l=document.getElementById("logo"); if(l) l.innerHTML=LOGO("#FFFFFF",200);
document.querySelectorAll("[data-logo]").forEach(e=>e.innerHTML=LOGO("#FFFFFF",+e.dataset.logo));</script></body></html>`;
const show = (k, n) => (k <= n ? "" : "hide");
const CARDS = require(MOD)({ page, show, script });
const STEPS = script.steps;
const frame = (k) => `${head}${css}</head><body style="background:var(--bg0)">
  <div class="abs" style="left:56px;top:6px;width:1808px;height:1018px;border-radius:14px;background:#000;box-shadow:0 0 0 2px var(--edge)"></div>
  <div class="abs" style="left:64px;bottom:10px;height:44px;display:flex;align-items:center;gap:12px">
    <span class="chip y" style="font-size:20px;padding:6px 14px">${LABEL}</span>
    ${STEPS.map((s, i) => `<span class="chip ${i + 1 === k ? "y" : "d"}" style="font-size:20px;padding:6px 16px;${i + 1 < k ? "opacity:.55" : ""}">${i + 1} · ${s}</span>`).join("")}</div>
  <div class="abs" style="right:60px;bottom:6px" data-logo="96"></div>${LOGOJS}
  <script>document.querySelectorAll("[data-logo]").forEach(e=>e.innerHTML=LOGO("#FFFFFF",+e.dataset.logo));</script></body></html>`;

(async () => {
  const states = new Set(script.lines.filter((l) => l.card).map((l) => `${l.card}-${l.show}`));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--font-render-hinting=none", "--disable-lcd-text", "--allow-file-access-from-files"] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.route(/^https?:/, (r) => r.abort());
  const shot = async (html, name) => {
    const f = path.join(OUT, "_t.html"); fs.writeFileSync(f, html);
    await p.goto("file://" + f, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, name + ".png") });
  };
  for (const s of states) { const [c, n] = s.split("-"); if (!CARDS[c]) throw new Error(`no card ${c}`); await shot(CARDS[c](+n), s); }
  for (let k = 1; k <= STEPS.length; k++) await shot(frame(k), `frame-${k}`);
  fs.unlinkSync(path.join(OUT, "_t.html"));
  await b.close();
  console.log(`cards: ${states.size + STEPS.length} stills`);
})().catch((e) => { console.error(e.message); process.exit(1); });
