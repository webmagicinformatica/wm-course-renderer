// Timeline: when every line, caption, scene and cue happens, from the narration clip durations.
//   line.start = previous end + post + pre;   cue = line.start + dur × (word index / word count)
// (or Kokoro's own word start time when it reports one). The result is what the scene page draws from.
const { applyPronounce } = require("./job");
const logos = require("./logos");
const path = require("path");

const D = {
  pre: 0.25,          // before a line (clips already carry ~0.05 s head and ~0.3 s tail)
  post: 0.35,         // after a line
  sceneGap: 0.8,      // `pre` of the first line of a new scene
  firstPre: 0.6,      // `pre` of the very first line
  quizPause: 5.0,     // `post` after a quiz scene's question line (the countdown)
  intro: 3.2,         // lesson title card when the plan doesn't start with a title scene
  outro: 3.2,         // brand card when the plan doesn't end with an outro scene
  tail: 2.0,          // after the last line when the plan has its own outro
  lead: 0.6,          // a scene appears up to this long before its first line
  cueLead: 0.15,      // things start appearing just before their word
};

// letters and digits only; Devanagari (U+0900–U+097F) kept for Hindi narration
const nw = (w) => String(w).toLowerCase().normalize("NFKD").replace(/[^a-z0-9\u0900-\u097f]/g, "");
const NUM = { one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10" };
const same = (a, b) => a === b || NUM[a] === b || NUM[b] === a;

function wordIndex(words, key) {
  let i = words.findIndex((w) => same(nw(w), key));
  if (i < 0 && key.length >= 3) i = words.findIndex((w) => nw(w).startsWith(key));
  return i;
}

// split a caption into readable chunks (≤ ~84 chars), timed by character share of the clip
function captionChunks(text, start, end) {
  const sentences = text.replace(/\s+/g, " ").trim().split(/(?<=[.?!;\u0964])\s+(?=\S)/); // \u0964 = "।" (Hindi full stop)
  const chunks = [];
  for (const s of sentences) {
    if (s.length <= 84) { chunks.push(s); continue; }
    const words = s.split(" ");
    const n = Math.ceil(s.length / 80);
    const per = Math.ceil(s.length / n);
    let cur = "";
    for (const w of words) {
      const next = cur ? cur + " " + w : w;
      // prefer breaking after a comma once the chunk is reasonably long
      if (cur && (next.length > 84 || (cur.length > per * 0.6 && /[,:]$/.test(cur)))) { chunks.push(cur); cur = w; } else cur = next;
    }
    if (cur) chunks.push(cur);
  }
  // merge a tiny trailing chunk into its neighbour
  for (let i = chunks.length - 1; i > 0; i--) if (chunks[i].length < 18 && chunks[i - 1].length + chunks[i].length < 90) { chunks[i - 1] += " " + chunks[i]; chunks.splice(i, 1); }
  const total = chunks.reduce((a, c) => a + c.length, 0) || 1;
  let t = start;
  return chunks.map((c, i) => {
    const s = t;
    t = i === chunks.length - 1 ? end : t + ((end - start) * c.length) / total;
    return { s: +s.toFixed(3), e: +t.toFixed(3), text: c };
  });
}

function build(job, clips, { fps = 30, pronounce } = {}) {
  const sceneById = new Map(job.scenes.map((s, i) => [s.id, { ...s, index: i }]));
  const firstTpl = sceneById.get(job.lines[0].scene).template;
  const lastTpl = sceneById.get(job.lines[job.lines.length - 1].scene).template;
  const hasIntro = firstTpl !== "title";
  const hasOutro = lastTpl !== "outro";

  // 1. line times
  let t = hasIntro ? D.intro : 0;
  const lines = [];
  job.lines.forEach((l, i) => {
    const prev = job.lines[i - 1];
    const newScene = !prev || prev.scene !== l.scene;
    const scene = sceneById.get(l.scene);
    const firstOfScene = newScene && !job.lines.slice(0, i).some((x) => x.scene === l.scene);
    const pre = l.pre ?? (i === 0 ? D.firstPre : newScene ? D.sceneGap : D.pre);
    const post = l.post ?? (scene.template === "quiz" && firstOfScene ? D.quizPause : D.post);
    t += pre;
    const dur = Math.max(0.2, clips[l.id]?.dur ?? 1);
    const line = { id: l.id, scene: l.scene, start: +t.toFixed(3), dur: +dur.toFixed(3), end: +(t + dur).toFixed(3), pre, post,
      text: l.text, spoken: l.spoken, hasSay: l.hasSay, words: clips[l.id]?.words || [] };
    line.caps = captionChunks(l.cap || l.text, line.start, line.end);
    lines.push(line);
    t += dur + post;
  });
  const lastLine = lines[lines.length - 1];
  const lastEnd = lastLine.end;

  // 2. scene segments (consecutive lines of one scene); a scene may return later and keeps its state
  const segments = [];
  if (hasIntro) segments.push({ scene: -1, kind: "intro", start: 0 });
  lines.forEach((l, i) => {
    if (i > 0 && lines[i - 1].scene === l.scene) return;
    const prevEnd = i > 0 ? lines[i - 1].end : hasIntro ? D.intro : 0;
    const gap = l.start - prevEnd;
    segments.push({ scene: sceneById.get(l.scene).index, start: segments.length ? +(l.start - Math.min(D.lead, gap * 0.6)).toFixed(3) : 0 });
  });
  let total;
  if (hasOutro) {
    const os = +(lastEnd + Math.max(1.2, lastLine.post)).toFixed(3);
    segments.push({ scene: -2, kind: "outro", start: os });
    total = os + D.outro;
  } else total = lastEnd + Math.max(D.tail, lastLine.post);
  const frames = Math.ceil(total * fps);
  total = frames / fps;
  segments.forEach((s, i) => (s.end = i < segments.length - 1 ? segments[i + 1].start : total));

  const lineById = new Map(lines.map((l) => [l.id, l]));
  const rules = pronounce;

  // 3. cue times
  function cueTime(scene, c) {
    const segs = segments.filter((s) => s.scene === scene.index);
    const l = lineById.get(c.line);
    if (!l) return segs[0].start + 0.4;
    const kw = (c.keyword || "").trim();
    if (!kw) return l.start;
    const key = nw(kw.split(/\s+/)[0]);
    if (!key) return l.start;
    // Kokoro word times, when the keyword is spoken as written
    if (l.words.length && !l.hasSay && (!rules || applyPronounce(kw, rules) === kw)) {
      const wi = wordIndex(l.words.map((w) => w[0]), key);
      if (wi >= 0) return l.start + l.words[wi][1];
    }
    const words = l.text.split(/\s+/).filter(Boolean);
    const i = wordIndex(words, key);
    if (i < 0) return l.start;
    return l.start + (l.dur * i) / words.length;
  }

  const used = new Set();
  const scenes = job.scenes.map((s0) => {
    const s = sceneById.get(s0.id);
    const own = lines.filter((l) => l.scene === s.id);
    const segs = segments.filter((g) => g.scene === s.index);
    const span = { start: own[0].start, end: own[own.length - 1].end };
    const clampT = (x) => Math.max(segs[0].start + 0.1, Math.min(segs[segs.length - 1].end - 0.3, x));
    const timed = s.cues.map((c) => ({ ...c, t: cueTime(s, c) })).sort((a, b) => a.t - b.t);
    const shows = timed.filter((c) => !["highlight", "emphasize", "focus", "answer", "countdown"].includes(c.action));

    const out = { id: s.id, template: s.template, title: logos.stripMarks(s.title), items: s.items.map((x) => (typeof x === "string" ? logos.stripMarks(x) : x)) };
    const units = unitsFor(s);
    out.units = units.list.map(({ raw, ...u }) => u);
    // reveal times: cue i → unit i (or the cue's explicit item); the rest spread over the scene
    const rev = new Array(units.list.length).fill(null);
    let next = 0;
    for (const c of shows) {
      let u = Number.isInteger(c.item) && c.item >= 0 && c.item < rev.length && rev[c.item] === null ? c.item : null;
      if (u === null) { while (next < rev.length && rev[next] !== null) next++; if (next >= rev.length) break; u = next; }
      rev[u] = c.t - D.cueLead;
    }
    const free = rev.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
    if (free.length) {
      const assigned = rev.filter((v) => v !== null);
      const from = Math.max(span.start + 0.2, assigned.length ? Math.max(...assigned) + 0.6 : span.start + 0.2);
      const to = Math.max(from + 0.7 * (free.length - 1), span.start + (span.end - span.start) * 0.8);
      free.forEach((u, k) => (rev[u] = free.length === 1 ? from : from + ((to - from) * k) / (free.length - 1)));
      if (!assigned.length) free.forEach((u, k) => (rev[u] = span.start + 0.2 + ((to - span.start - 0.2) * k) / Math.max(1, free.length)));
    }
    out.reveal = rev.map((x) => +clampT(x).toFixed(3));

    // focus events: reveals + highlight cues (the focused unit leads, earlier ones dim)
    const focus = out.reveal.map((x, i) => [x, i]);
    for (const c of timed.filter((c) => ["highlight", "emphasize", "focus"].includes(c.action))) {
      let u = Number.isInteger(c.item) ? c.item : units.list.findIndex((x) => c.keyword && x.text.toLowerCase().includes(c.keyword.toLowerCase()));
      if (u < 0) u = focus.filter((f) => f[0] <= c.t).sort((a, b) => b[0] - a[0])[0]?.[1] ?? 0;
      if (u >= 0 && u < units.list.length) focus.push([+clampT(c.t - D.cueLead).toFixed(3), u]);
    }
    out.focus = focus.sort((a, b) => a[0] - b[0]);

    if (s.template === "quiz") Object.assign(out, quizTiming(s, own, timed, lines, clampT));
    if (s.template === "code") { out.code = units.code; out.language = s.language; }
    if (s.template === "terminal") { out.language = s.language; out.hasCode = !!s.code; }
    if (s.template === "compare") out.columns = units.columns;
    if (s.template === "diagram") out.graph = units.graph;
    if (s.template === "title") out.subtitle = logos.stripMarks(s.items[0] || job.subtitle || "");
    if (s.template === "outro") out.subtitle = logos.stripMarks(s.items[0] || "");
    attachLogos(out, s, units, job, used);
    out.speakStart = span.start;
    return out;
  });

  // the opening title card: the job's "icon", else the first product the lesson title names
  const introLogo = job.icon === "none" ? null : job.icon || logos.forTitle(job.lessonTitle, new Set(job.cloud || []), job.courseSlug);
  if (introLogo) used.add(introLogo);
  return {
    introLogo, logos: Object.fromEntries([...used].sort().map((k) => [k, "logos/" + path.basename(logos.file(k))])),
    fps, frames, total: +total.toFixed(3),
    brand: job.brand, lessonTitle: job.lessonTitle, courseTitle: job.courseTitle, kicker: job.kicker || "", isLab: !!job.isLab, subtitle: job.subtitle,
    lines: lines.map(({ id, scene, start, end, dur, caps }) => ({ id, scene, start, end, dur, caps })),
    segments, scenes,
    speech: lines.reduce((a, l) => a + l.dur, 0),
  };
}

// Which logo goes where (src/logos.js has the matching rules). Quiz scenes never get logos (they could give the
// answer away); code and recap scenes neither. A scene "icon" of "none" turns them off for that scene.
function attachLogos(out, s, units, job, used) {
  const ctx = new Set(job.cloud || []);
  const take = (k) => { if (k) used.add(k); return k || null; };
  if (s.icon === "none") return;
  if (s.template === "title") { out.logo = take(s.icon || logos.forTitle(s.title || job.lessonTitle, ctx, job.courseSlug)); return; }
  if (s.icon && s.template !== "quiz") out.headLogo = take(s.icon);
  if (s.template === "bullets") out.unitLogos = units.list.map((u) => take(logos.forItem(u.raw ?? u.text, ctx)));
  if (s.template === "diagram") out.graph.nodes.forEach((n) => (n.logo = take(logos.forLabel(n.raw ?? n.label, ctx))));
  if (s.template === "compare") out.columns.forEach((c) => (c.logo = take(logos.forLabel(c.rawTitle ?? c.title, ctx))));
  if (out.graph) out.graph.nodes.forEach((n) => delete n.raw);
  if (out.columns) out.columns.forEach((c) => delete c.rawTitle);
}

// what a scene reveals, one unit per cue
function unitsFor(s) {
  const txt = (x) => (typeof x === "string" ? x : x.title || "");
  if (s.template === "code") {
    const code = (s.code || s.items.map(txt).join("\n")).replace(/\s+$/, "").split("\n").slice(0, 40);
    const showCount = s.cues.filter((c) => !["highlight", "emphasize", "focus"].includes(c.action)).length;
    const groups = codeGroups(code, showCount);
    return { list: groups.map((g) => ({ text: g.map((i) => code[i]).join("\n"), lines: g })), code };
  }
  if (s.template === "terminal") {
    // lines starting with "$ " are commands; the lines after a command (until the next one) are its output.
    // One unit per command: a show cue types it, then its output appears.
    const all = (s.code || s.items.map(txt).join("\n")).replace(/\s+$/, "").split("\n").slice(0, 60);
    const cmds = [];
    for (const l of all) {
      if (/^\$ /.test(l) || !cmds.length) cmds.push({ cmd: l.replace(/^\$ /, ""), out: [] });
      else cmds[cmds.length - 1].out.push(l);
    }
    for (const c of cmds) while (c.out.length && !c.out[c.out.length - 1].trim()) c.out.pop();
    return { list: cmds.slice(0, 8).map((c) => ({ text: [c.cmd, ...c.out].join("\n"), cmd: c.cmd, out: c.out.slice(0, 14) })) };
  }
  if (s.template === "compare") {
    const columns = compareColumns(s).map((c) => ({ title: logos.stripMarks(c.title), rawTitle: c.title, points: c.points.map((x) => logos.stripMarks(x)) }));
    const rows = Math.max(columns[0].points.length, columns[1].points.length);
    return { list: Array.from({ length: rows }, (_, i) => ({ text: `${columns[0].points[i] || ""} ${columns[1].points[i] || ""}` })), columns };
  }
  if (s.template === "diagram") {
    const graph = parseGraph(s.items.map(txt));
    return { list: graph.units.map((u) => ({ text: u.text })), graph };
  }
  if (s.template === "quiz" || s.template === "title" || s.template === "outro") return { list: [] };
  return { list: s.items.map((x) => ({ text: logos.stripMarks(txt(x)), raw: txt(x) })) };
}

function codeGroups(code, k) {
  const n = code.length;
  if (!n) return [];
  const blocks = [];
  let cur = [];
  code.forEach((l, i) => {
    if (!l.trim()) { if (cur.length) blocks.push(cur); cur = []; } else cur.push(i);
  });
  if (cur.length) blocks.push(cur);
  if (k <= 0) return blocks.length <= 6 ? blocks : [code.map((_, i) => i)];
  if (k === blocks.length) return blocks;
  const nonEmpty = code.map((l, i) => (l.trim() ? i : -1)).filter((i) => i >= 0);
  const g = Math.min(k, nonEmpty.length);
  const out = [];
  for (let j = 0; j < g; j++) out.push(nonEmpty.slice(Math.round((j * nonEmpty.length) / g), Math.round(((j + 1) * nonEmpty.length) / g)));
  return out;
}

function compareColumns(s) {
  const objs = s.items.filter((x) => typeof x === "object");
  if (objs.length >= 2) return objs.slice(0, 2).map((o) => ({ title: o.title, points: o.points }));
  const strs = s.items.filter((x) => typeof x === "string");
  const sep = /\s+(?:\||vs\.?|↔)\s+/i;
  if (strs.length && strs.every((x) => sep.test(x))) {
    const rows = strs.map((x) => x.split(sep).map((y) => y.trim()));
    const [h, ...rest] = rows;
    return [{ title: h[0], points: rest.map((r) => r[0]) }, { title: h[1], points: rest.map((r) => r[1] || "") }];
  }
  const [a, b] = (s.title || "").split(/\s+(?:vs\.?|versus)\s+/i);
  const half = Math.ceil(strs.length / 2);
  return [{ title: b ? a : "", points: strs.slice(0, half) }, { title: b || "", points: strs.slice(half) }];
}

// "A -> B -> C : label" items → nodes, edges, and one reveal unit per item
function parseGraph(items) {
  const nodes = [], edges = [], units = [];
  const key = (n) => n.toLowerCase();
  const idx = new Map();
  const node = (raw) => {
    const name = logos.stripMarks(raw).slice(0, 60);
    const k = key(name);
    if (!idx.has(k)) { idx.set(k, nodes.length); nodes.push({ label: name, raw, unit: units.length - 1 }); }
    else if (logos.marker(raw) && !logos.marker(nodes[idx.get(k)].raw)) nodes[idx.get(k)].raw = raw;
    return idx.get(k);
  };
  items.forEach((raw) => {
    let item = raw.replace(/\s*(→|=>|-->)\s*/g, " -> ");
    let label = "";
    const parts = item.split(/\s*->\s*/).map((p) => p.trim()).filter(Boolean);
    if (parts.length > 1) {
      const m = parts[parts.length - 1].match(/^(.*?)\s*:\s+(.+)$/);
      if (m) { parts[parts.length - 1] = m[1]; label = m[2]; }
    }
    const unit = { text: logos.stripMarks(raw), nodes: [], edges: [] };
    units.push(unit);
    const ids = parts.map((p) => {
      const before = nodes.length;
      const id = node(p);
      if (nodes.length > before) unit.nodes.push(id);
      return id;
    });
    for (let i = 0; i + 1 < ids.length; i++) {
      if (ids[i] === ids[i + 1]) continue;
      edges.push({ from: ids[i], to: ids[i + 1], label: i === ids.length - 2 ? logos.stripMarks(label).slice(0, 40) : "", unit: units.length - 1 });
      unit.edges.push(edges.length - 1);
    }
  });
  return { nodes: nodes.slice(0, 14), edges: edges.filter((e) => e.from < 14 && e.to < 14), units };
}

function quizTiming(s, own, timed, lines, clampT) {
  const q = own[0];
  const countStart = q.end;
  const countEnd = q.end + q.post;
  const ansCue = timed.find((c) => c.action === "answer");
  const nextLine = lines[lines.indexOf(q) + 1];
  let answerT = ansCue ? ansCue.t - 0.1 : nextLine && nextLine.scene === s.id ? nextLine.start : countEnd;
  answerT = clampT(Math.max(answerT, countEnd - 0.2));
  const options = s.items.map((x) => (typeof x === "string" ? x : x.title)).filter(Boolean).slice(0, 5);
  let answer = -1;
  const clean = options.map((o) => o.replace(/^\s*\*\s*|\s*\((correct|answer)\)\s*$/i, "").replace(/^\s*[A-Ea-e][).:]\s+/, ""));
  options.forEach((o, i) => { if (/^\s*\*|\((correct|answer)\)\s*$/i.test(o)) answer = i; });
  const a = s.answer;
  if (answer < 0 && typeof a === "number" && a >= 0 && a < options.length) answer = a;
  if (answer < 0 && typeof a === "string") {
    const L = a.trim().toUpperCase();
    if (/^[A-E]$/.test(L) && L.charCodeAt(0) - 65 < options.length) answer = L.charCodeAt(0) - 65;
    else answer = clean.findIndex((o) => o.toLowerCase() === a.trim().toLowerCase());
  }
  if (answer < 0 && ansCue) {
    if (Number.isInteger(ansCue.item) && ansCue.item < options.length) answer = ansCue.item;
    else if (ansCue.keyword) answer = clean.findIndex((o) => o.toLowerCase().includes(ansCue.keyword.toLowerCase()));
  }
  return {
    question: s.question || s.title || q.text,
    options: clean,
    answer,
    countStart: +countStart.toFixed(3), countEnd: +countEnd.toFixed(3), answerT: +answerT.toFixed(3),
  };
}

module.exports = { build, captionChunks, parseGraph, unitsFor, DEFAULTS: D };
