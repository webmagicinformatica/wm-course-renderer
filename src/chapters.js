// Chapters WebVTT (lesson.chapters.vtt): one cue per scene segment, titled from the scene's own data.
// The site's player reads this file for the chapter list on the seek bar. No extra job fields are needed.
const MIN_CHAPTER = 8; // seconds; shorter chapters are merged so the seek bar stays readable
const MAX_TITLE = 60;

const FIXED = { quiz: "Quiz", recap: "Recap", outro: "Wrap-up", title: "Introduction" };

const humanize = (id) => String(id || "").replace(/[-_]+/g, " ").trim().replace(/^./, (c) => c.toUpperCase());

// plain one-line title: drop **accent** / `code` markup, no "-->", no blank lines, at most 60 characters
function cleanTitle(s) {
  let t = String(s || "").replace(/\*\*/g, "").replace(/`/g, "").replace(/-->/g, "\u2192").replace(/[<>&]/g, "")
    .replace(/\s+/g, " ").trim();
  if (t.length > MAX_TITLE) {
    t = t.slice(0, MAX_TITLE - 1);
    const sp = t.lastIndexOf(" ");
    if (sp > MAX_TITLE * 0.6) t = t.slice(0, sp);
    t = t.replace(/[\s,;:.-]+$/, "") + "…";
  }
  return t;
}

function sceneTitle(scene) {
  if (!scene) return "Lesson";
  return FIXED[scene.template] || cleanTitle(scene.title) || cleanTitle(humanize(scene.id)) || "Lesson";
}

function vttTime(s) {
  const ms = Math.max(0, Math.round(s * 1000));
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}.${p(ms % 1000, 3)}`;
}

// timeline: from timeline.build (segments + total); scenes: the normalised job.scenes (index = segment.scene)
function chapters(timeline, scenes, { minLen = MIN_CHAPTER } = {}) {
  const segs = timeline.segments || [];
  let list = segs.map((g, i) => ({
    start: i === 0 ? 0 : g.start,
    end: i < segs.length - 1 ? segs[i + 1].start : timeline.total,
    title: g.scene === -1 ? "Introduction" : g.scene === -2 ? "Wrap-up" : sceneTitle(scenes[g.scene]),
  }));
  // same title back to back (e.g. a scene that returns): one chapter
  list = list.reduce((a, c) => { const p = a[a.length - 1]; if (p && p.title === c.title) p.end = c.end; else a.push({ ...c }); return a; }, []);
  // short chapters join the previous one; a short first chapter is taken over by the next one
  const out = [];
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (c.end - c.start < minLen && out.length) out[out.length - 1].end = c.end;
    else if (c.end - c.start < minLen && i === 0 && list.length > 1) list[1] = { ...list[1], start: c.start };
    else out.push({ ...c });
  }
  return out;
}

function chaptersVtt(timeline, scenes, opts) {
  const list = chapters(timeline, scenes, opts);
  return "WEBVTT\n\n" + list.map((c) => `${vttTime(c.start)} --> ${vttTime(c.end)}\n${c.title}\n`).join("\n");
}

module.exports = { chapters, chaptersVtt, sceneTitle, cleanTitle, vttTime, MIN_CHAPTER };
