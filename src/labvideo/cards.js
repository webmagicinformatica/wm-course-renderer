// Renders a lab video's still cards (title, prereq, recap, …), the plain background and the logo still
// that go with the screen recording, as PNGs.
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
const LABEL = script.label || "HANDS-ON LAB"; // no course name on any card (owner, 22 Dec)

const FONTS = [["outfit", "Outfit", [300, 400, 500, 600, 700, 800]], ["inter", "Inter", [400, 500, 600, 700]],
  ["jetbrains-mono", "JetBrains Mono", [400, 600, 700]]];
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
<div id="chrome">${opt.noTag ? "" : tag}${opt.noLogo ? "" : '<div id="logo"></div>'}</div>${LOGOJS}
<script>const l=document.getElementById("logo"); if(l) l.innerHTML=LOGO("#F3F5FA",54);
document.querySelectorAll("[data-logo]").forEach(e=>e.innerHTML=LOGO("#F3F5FA",+e.dataset.logo));</script></body></html>`;
const show = (k, n) => (k <= n ? "" : "hide");
const CARDS = require(MOD)({ page, show, script });
// screen segments: the recording fills the frame (full width, top-aligned) over a plain background,
// with only the lesson logo bottom-right; no step bar (owner, 19 Dec). Recordings are mostly white, so the
// mark there uses dark ink with a white halo (white ink vanished on the Azure portal).
const screenBg = `${head}${css}</head><body><div class="scene"></div></body></html>`;
const logoMark = `${head}${css}</head><body style="background:transparent"><div id="m" style="position:absolute;left:0;top:0;padding:12px" data-logo="54"></div>${LOGOJS}
  <script>document.querySelectorAll("[data-logo]").forEach(e=>e.innerHTML=LOGO("#0B1220",+e.dataset.logo,true));</script></body></html>`;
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
  await shot(screenBg, "screen-bg");
  { const f = path.join(OUT, "_t.html"); fs.writeFileSync(f, logoMark.replace("<head>", "<head><style>html,body{background:transparent!important}</style>"));
    await p.goto("file://" + f, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.locator("#m").screenshot({ path: path.join(OUT, "logo-mark.png"), omitBackground: true }); }
  fs.unlinkSync(path.join(OUT, "_t.html"));
  await b.close();
  console.log(`cards: ${states.size + 2} stills`);
})().catch((e) => { console.error(e.message); process.exit(1); });
