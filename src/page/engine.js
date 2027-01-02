// Scene engine: builds every scene from window.DATA once, then window.seek(t) draws frame t.
// seek is a pure function of t (no timers, transitions or randomness), so any frame can be
// rendered on its own and chunks can render in parallel.
(function () {
  const D = window.DATA;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    out: (k) => 1 - Math.pow(1 - k, 3),
    out5: (k) => 1 - Math.pow(1 - k, 5),
    inOut: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  };
  const P = (t, t0, d = 0.6, e = E.out) => e(clamp((t - t0) / d));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // **text** → accent span (after escaping)
  const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<span class="acc">$1</span>').replace(/`([^`]+)`/g, '<span class="mono acc">$1</span>');
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  function st(el, { op = 1, x = 0, y = 0, s = 1 } = {}) {
    if (!el) return;
    el.style.opacity = clamp(op).toFixed(3);
    el.style.transform = x || y || s !== 1 ? `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})` : "none";
  }
  // calm entrance: fade + short rise, eased in and settled
  const ent = (t, tin, { d = 0.7, dy = 26, s0 = 0.985 } = {}) => { const a = P(t, tin, d, E.out); return { op: a, y: (1 - a) * dy, s: lerp(s0, 1, a) }; };

  // shrink an element's font until it fits a height (run once, after fonts load)
  function fit(el, maxH, minPx = 22, maxW) {
    let size = parseFloat(getComputedStyle(el).fontSize);
    while ((el.scrollHeight > maxH || (maxW && el.scrollWidth > maxW)) && size > minPx) { size -= 2; el.style.fontSize = size + "px"; }
    return size;
  }

  // brand lockup: a cloud mark + the brand name (first word in the accent colour)
  function cloud(w) {
    return `<svg width="${w}" height="${Math.round((w * 66) / 108)}" viewBox="9 3 108 66" fill="none" aria-hidden="true">
      <path d="M31 64 H92 A19 19 0 1 0 83.7 27.9 A24 24 0 0 0 36 30.8 A17 17 0 1 0 31 64 Z" stroke="#F8B304" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M45 51 L56 40 L64 47 L79 32" stroke="#F3F5FA" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  function lockup(w) {
    const parts = D.brand.name.split(/\s+/);
    const name = `<span class="acc">${esc(parts[0])}</span>${parts.length > 1 ? " " + esc(parts.slice(1).join(" ")) : ""}`;
    return `<div class="lock">${cloud(w)}<span class="nm">${name}</span></div>`;
  }

  // product logo: an official file from assets/logos (copied next to the page) on a light tile, never stretched
  const LOGOS = D.logos || {};
  const logoTile = (key, px, cls = "") => (key && LOGOS[key] ? `<span class="lg ${cls}" style="width:${px}px;height:${px}px;padding:${Math.round(px * 0.14)}px"><img src="${esc(LOGOS[key])}" alt=""></span>` : "");

  // focus: which unit leads at time t (reveals and highlight cues); others dim
  function focusAt(sc, t) {
    let cur = -1, prev = -1, tf = -1e9;
    for (const [ft, i] of sc.focus) if (ft <= t) { if (i !== cur) { prev = cur; cur = i; tf = ft; } } else break;
    return { cur, prev, k: P(t, tf, 0.5, E.inOut) };
  }
  // opacity multiplier for unit i: the focused unit is full, the one before it fades to `dim`
  function dimFor(i, f, dim = 0.5) {
    if (i === f.cur) return f.prev === -1 ? 1 : lerp(dim, 1, f.k);
    if (i === f.prev) return lerp(1, dim, f.k);
    return dim;
  }

  function heading(root, text, logoKey) {
    const hd = h("div", "head" + (logoKey && LOGOS[logoKey] ? " withlogo" : ""));
    const h1 = h("h1", "h", logoTile(logoKey, 92, "hl0") + `<span>${rich(text)}</span>`);
    const rule = h("div", "rule");
    hd.append(h1, rule);
    root.append(hd);
    return { hd, h1, rule, draw(t, t0) { st(h1, ent(t, t0 + 0.05)); rule.style.transform = `scaleX(${P(t, t0 + 0.25, 0.7, E.inOut).toFixed(3)})`; rule.style.opacity = P(t, t0 + 0.25, 0.3); } };
  }

  // ---------- templates ----------
  const T = {};

  T.title = (root, sc, isIntro) => {
    const title = isIntro ? D.lessonTitle : sc.title || D.lessonTitle;
    const sub = isIntro ? D.subtitle : sc.subtitle;
    const card = h("div", "tcard");
    const lock = h("div", "", lockup(84));
    const kick = h("div", "kick", esc(D.kicker || ""));
    const tt = h("div", "tt", rich(title));
    const rule = h("div", "rule");
    const subEl = h("div", "sub", rich(sub || ""));
    const lkey = isIntro ? D.introLogo : sc.logo;
    const lg = lkey && LOGOS[lkey] ? h("div", "tlogo", logoTile(lkey, 148)) : null;
    card.append(lock, kick, ...(lg ? [lg] : []), tt, rule, subEl);
    root.append(card);
    if (!D.kicker) kick.style.display = "none";
    if (!sub) subEl.style.display = "none";
    return {
      fit() { fit(tt, 330, 56); fit(subEl, 120, 28); },
      draw(t, t0) {
        st(lock, ent(t, t0 + 0.1, { dy: 14 }));
        st(kick, ent(t, t0 + 0.35));
        if (lg) st(lg, ent(t, t0 + 0.4, { dy: 20, s0: 0.94, d: 0.8 }));
        st(tt, ent(t, t0 + 0.55, { dy: 34, d: 0.9 }));
        rule.style.transform = `scaleX(${P(t, t0 + 1.0, 0.8, E.inOut).toFixed(3)})`;
        st(subEl, ent(t, t0 + 1.25));
      },
    };
  };

  T.outro = (root, sc, isSynthetic) => {
    const card = h("div", "ocard");
    const lock = h("div", "", lockup(170));
    const msg = h("div", "msg", rich((!isSynthetic && sc.title) || (D.isLab ? "Nice work" : "Thanks for learning with us")));
    const sub = h("div", "sub", rich((!isSynthetic && sc.subtitle) || (D.isLab ? "Lab complete: see you in the next one" : "See you in the next lesson")));
    card.append(lock, msg, sub);
    root.append(card);
    return {
      fit() { fit(msg, 140, 36); fit(sub, 100, 26); },
      draw(t, t0) {
        st(lock, ent(t, t0 + 0.1, { dy: 16, s0: 0.97, d: 0.9 }));
        st(msg, ent(t, t0 + 0.6));
        st(sub, ent(t, t0 + 0.9));
      },
    };
  };

  T.bullets = (root, sc) => {
    if (!sc.units.length) {
      const box = h("div", "statement");
      const h1 = h("h1", "h", rich(sc.title || D.lessonTitle));
      const rule = h("div", "rule");
      box.append(h1, rule);
      root.append(box);
      return { fit() { fit(h1, 420, 44); }, draw(t, t0) { st(h1, ent(t, t0 + 0.1, { dy: 30 })); rule.style.transform = `scaleX(${P(t, t0 + 0.5, 0.8, E.inOut).toFixed(3)})`; } };
    }
    const hd = sc.title ? heading(root, sc.title, sc.headLogo) : null;
    const n = sc.units.length;
    const list = h("div", "list" + (n > 6 ? " two" : ""));
    if (!hd) list.style.top = "160px";
    const rows = sc.units.map((u, i) => {
      const lk = (sc.unitLogos || [])[i];
      const li = h("div", "li" + (lk && LOGOS[lk] ? " haslogo" : ""));
      const fx = h("i", "fx");
      const mk = lk && LOGOS[lk] ? h("span", "lgw", logoTile(lk, n > 6 ? 56 : 66)) : h("i", "mk");
      const tx = h("div", "tx", rich(u.text));
      li.append(fx, mk, tx);
      list.append(li);
      return { li, fx, mk, tx };
    });
    root.append(list);
    return {
      fit() {
        let size = n > 6 ? 34 : n > 4 ? 40 : 46;
        rows.forEach((r) => (r.tx.style.fontSize = size + "px"));
        while (list.scrollHeight > list.clientHeight + 2 && size > 26) { size -= 2; rows.forEach((r) => (r.tx.style.fontSize = size + "px")); }
        if (hd) fit(hd.h1, 150, 40);
      },
      draw(t, t0) {
        hd?.draw(t, t0);
        const f = focusAt(sc, t);
        rows.forEach((r, i) => {
          const e = ent(t, sc.reveal[i]);
          const seen = t >= sc.reveal[i];
          const lead = seen ? dimFor(i, f, 0.55) : 1;
          st(r.li, { ...e, op: e.op * lead });
          r.fx.style.opacity = (i === f.cur ? (f.prev === -1 ? 1 : f.k) : i === f.prev ? 1 - f.k : 0).toFixed(3);
        });
      },
    };
  };

  T.recap = (root, sc) => {
    const hd = heading(root, sc.title || "Quick recap", sc.headLogo);
    const box = h("div", "recap");
    const rows = sc.units.slice(0, 6).map((u, i) => {
      const r = h("div", "rc", `<div class="n">${i + 1}</div><div class="tx">${rich(u.text)}</div>`);
      box.append(r);
      return r;
    });
    root.append(box);
    return {
      fit() {
        let size = rows.length > 4 ? 38 : 46;
        const set = () => rows.forEach((r) => (r.lastChild.style.fontSize = size + "px"));
        set();
        while (box.scrollHeight > box.clientHeight + 2 && size > 26) { size -= 2; set(); }
        fit(hd.h1, 150, 40);
      },
      draw(t, t0) {
        hd.draw(t, t0);
        const f = focusAt(sc, t);
        rows.forEach((r, i) => {
          const e = ent(t, sc.reveal[i], { dy: 0 });
          const x = (1 - P(t, sc.reveal[i], 0.7)) * -30;
          const lead = t >= sc.reveal[i] ? dimFor(i, f, 0.45) : 1;
          st(r, { op: e.op * lead, x });
        });
      },
    };
  };

  T.compare = (root, sc) => {
    const hd = sc.title ? heading(root, sc.title, sc.headLogo) : null;
    const wrap = h("div", "cmpw");
    root.append(wrap);
    const cols = sc.columns.map((c, side) => {
      const p = h("div", "cmp card " + (side ? "r" : "l"));
      const ch = h("div", "ch", logoTile(c.logo, 64) + `<span>${rich(c.title || (side ? "After" : "Before"))}</span>`);
      const rows = h("div", "rows");
      const rs = c.points.map((pt) => { const r = h("div", "row", `<i></i><span>${rich(pt)}</span>`); if (!pt) r.style.visibility = "hidden"; rows.append(r); return r; });
      p.append(ch, rows);
      wrap.append(p);
      if (!c.title) ch.style.display = "none";
      return { p, ch, rows, rs };
    });
    const vs = h("div", "vs", "vs");
    wrap.append(vs);
    if (!hd) wrap.style.top = "170px";
    return {
      fit() {
        let size = 36;
        const set = () => cols.forEach((c) => c.rs.forEach((r) => (r.style.fontSize = size + "px")));
        while (wrap.scrollHeight > 592 && size > 24) { size -= 2; set(); }
        if (hd) fit(hd.h1, 150, 40);
      },
      draw(t, t0) {
        hd?.draw(t, t0);
        st(cols[0].p, ent(t, t0 + 0.3, { dy: 20 }));
        st(cols[1].p, ent(t, t0 + 0.45, { dy: 20 }));
        st(vs, { op: P(t, t0 + 0.7, 0.5), s: lerp(0.85, 1, P(t, t0 + 0.7, 0.6)) });
        const f = focusAt(sc, t);
        cols.forEach((c) => c.rs.forEach((r, i) => {
          if (i >= sc.reveal.length) return;
          const e = ent(t, sc.reveal[i], { dy: 16 });
          const lead = t >= sc.reveal[i] ? dimFor(i, f, 0.6) : 1;
          st(r, { ...e, op: e.op * lead });
        }));
      },
    };
  };

  // light syntax colouring (keywords, strings, comments, numbers); good enough for teaching snippets
  const KW = new Set("def class return if elif else for while in import from as with try except finally raise lambda yield async await pass break continue and or not is None True False const let var function new this typeof instanceof export default switch case throw catch null undefined true false public private static void int string bool fn pub use mut impl struct enum match go func package select where insert update delete create table into values echo sudo apt pip npm".split(" "));
  function colour(line) {
    let out = "", i = 0;
    const m = (re) => { re.lastIndex = i; const r = re.exec(line); return r && r.index === i ? r[0] : null; };
    while (i < line.length) {
      let s;
      if ((s = m(/(#|\/\/|--\s).*/y))) { out += `<span class="tk-c">${esc(s)}</span>`; i += s.length; continue; }
      if ((s = m(/("([^"\\]|\\.)*"?|'([^'\\]|\\.)*'?|`[^`]*`?)/y))) { out += `<span class="tk-s">${esc(s)}</span>`; i += s.length; continue; }
      if ((s = m(/\b\d+(\.\d+)?\b/y))) { out += `<span class="tk-n">${s}</span>`; i += s.length; continue; }
      if ((s = m(/[A-Za-z_][A-Za-z0-9_]*/y))) {
        const call = line[i + s.length] === "(";
        out += KW.has(s) ? `<span class="tk-k">${s}</span>` : call ? `<span class="tk-f">${s}</span>` : s;
        i += s.length; continue;
      }
      out += esc(line[i]); i++;
    }
    return out || " ";
  }

  T.code = (root, sc) => {
    const hd = sc.title ? heading(root, sc.title, sc.headLogo) : null;
    const notes = (sc.items || []).filter((x) => typeof x === "string").slice(0, 4);
    const box = h("div", "code card");
    box.style.right = notes.length ? "660px" : "140px";
    const bar = h("div", "bar", `<i></i><i></i><i></i><b>${esc(sc.language || "")}</b>`);
    const body = h("div", "body");
    const groupOf = [];
    sc.units.forEach((u, g) => u.lines.forEach((li) => (groupOf[li] = g)));
    // blank lines arrive with the code after them (or before them, at the end)
    for (let i = sc.code.length - 1, next; i >= 0; i--) { if (groupOf[i] === undefined) groupOf[i] = next; else next = groupOf[i]; }
    for (let i = 0, prev; i < sc.code.length; i++) { if (groupOf[i] === undefined) groupOf[i] = prev; else prev = groupOf[i]; }
    const rows = sc.code.map((src, i) => {
      const r = h("div", "cl", `<span class="hl"></span><span class="ln">${i + 1}</span><span class="src">${colour(src)}</span>`);
      body.append(r);
      return r;
    });
    box.append(bar, body);
    root.append(box);
    if (!hd) box.style.top = "150px";
    const noteEls = notes.map((n) => { const e = h("div", "note", rich(n)); return e; });
    let nbox = null;
    if (noteEls.length) { nbox = h("div", "notes"); noteEls.forEach((e) => nbox.append(e)); root.append(nbox); if (!hd) nbox.style.top = "150px"; }
    return {
      fit() {
        const avail = 600 - 58 - 56;
        const width = body.clientWidth - 84 - 50;
        const longest = Math.max(1, ...sc.code.map((l) => l.length));
        let fs = Math.min(32, avail / (rows.length * 1.5), width / (longest * 0.6));
        fs = Math.max(16, Math.floor(fs));
        rows.forEach((r) => { r.style.fontSize = fs + "px"; r.style.lineHeight = Math.round(fs * 1.5) + "px"; });
        if (hd) fit(hd.h1, 150, 40);
        noteEls.forEach((e) => fit(e, 200, 22));
      },
      draw(t, t0) {
        hd?.draw(t, t0);
        st(box, ent(t, t0 + 0.3, { dy: 18 }));
        const f = focusAt(sc, t);
        rows.forEach((r, i) => {
          const g = groupOf[i];
          const hl = r.firstChild;
          if (g === undefined) { r.style.opacity = P(t, sc.reveal[0] ?? t0, 0.5).toFixed(3); hl.style.opacity = 0; return; }
          const a = P(t, sc.reveal[g], 0.55, E.out);
          r.style.opacity = a.toFixed(3);
          r.style.transform = `translateX(${((1 - a) * 14).toFixed(1)}px)`;
          // the group being explained gets a soft accent band; it fades once the next group arrives
          const on = !sc.code[i].trim() || sc.units.length < 2 ? 0 : g === f.cur ? (f.prev === -1 ? P(t, sc.reveal[g], 0.5) : f.k) : g === f.prev ? 1 - f.k : 0;
          hl.style.opacity = (on * 0.95).toFixed(3);
        });
        noteEls.forEach((e, i) => st(e, ent(t, sc.reveal[Math.min(i, sc.reveal.length - 1)] ?? t0 + 0.6)));
      },
    };
  };

  // terminal (LV-03): a terminal window; each command types out when its show cue fires, then its output appears.
  // Typing is a pure function of t: characters appear at a fixed rate, capped so long commands take at most 1.4 s.
  T.terminal = (root, sc) => {
    const hd = sc.title ? heading(root, sc.title, sc.headLogo) : null;
    // items are side notes only when the session is in `code` (without code, the items are the session itself)
    const notes = sc.hasCode ? (sc.items || []).filter((x) => typeof x === "string").slice(0, 3) : [];
    const box = h("div", "term card");
    box.style.right = notes.length ? "660px" : "140px";
    if (!hd) box.style.top = "150px";
    const bar = h("div", "bar", `<i></i><i></i><i></i><b>${esc(sc.language || "terminal")}</b>`);
    const body = h("div", "body");
    const blocks = sc.units.map((u) => {
      const b = h("div", "tb");
      const cmd = h("div", "cmd", `<span class="ps">$</span> <span class="tx"></span><span class="cur"></span>`);
      const out = h("div", "out", u.out.map((l) => `<div>${esc(l) || "&nbsp;"}</div>`).join(""));
      b.append(cmd, out);
      body.append(b);
      return { b, tx: cmd.querySelector(".tx"), cur: cmd.querySelector(".cur"), out, cmd: u.cmd, outN: u.out.length };
    });
    box.append(bar, body);
    root.append(box);
    const noteEls = notes.map((n) => h("div", "note", rich(n)));
    if (noteEls.length) { const nbox = h("div", "notes"); noteEls.forEach((e) => nbox.append(e)); root.append(nbox); if (!hd) nbox.style.top = "150px"; }
    const typeDur = (c) => Math.min(1.4, 0.25 + c.length * 0.028);
    let fsz = 28;
    return {
      fit() {
        const H = (hd ? 600 : 740) - 58 - 52;
        const width = body.clientWidth - 70;
        // long lines wrap, so one long command doesn't shrink the whole window: the largest size whose wrapped
        // rows fit (24 px and up; smaller only when the session itself is too tall)
        const lens = sc.units.flatMap((u) => [u.cmd.length + 3, ...u.out.map((l) => l.length)]);
        const fits = (fs) => {
          const cols = Math.max(20, Math.floor(width / (fs * 0.6)));
          const rowsN = lens.reduce((n, l) => n + Math.max(1, Math.ceil(l / cols)), 0) + blocks.length * 0.5;
          return rowsN * Math.round(fs * 1.45) <= H;
        };
        const longest = Math.max(10, ...lens);
        const unwrapped = Math.floor(width / (longest * 0.6));
        fsz = Math.min(30, Math.max(unwrapped, 24));
        while (fsz > 17 && !fits(fsz)) fsz--;
        body.style.fontSize = fsz + "px";
        body.style.lineHeight = Math.round(fsz * 1.45) + "px";
        if (hd) fit(hd.h1, 150, 40);
        noteEls.forEach((e) => fit(e, 200, 22));
      },
      draw(t, t0) {
        hd?.draw(t, t0);
        st(box, ent(t, t0 + 0.3, { dy: 18 }));
        const f = focusAt(sc, t);
        let last = -1;
        blocks.forEach((bl, i) => {
          const r = sc.reveal[i] ?? t0 + 0.6 + i;
          if (t < r) { bl.b.style.display = "none"; return; }
          bl.b.style.display = "";
          last = i;
          const td = typeDur(bl.cmd);
          const n = Math.round(bl.cmd.length * clamp((t - r) / td));
          bl.tx.textContent = bl.cmd.slice(0, n);
          const typing = t < r + td + 0.25;
          bl.out.style.opacity = P(t, r + td + 0.25, 0.35).toFixed(3);
          bl.cur.style.opacity = typing ? 1 : 0;
          bl.b.style.opacity = (sc.units.length < 2 || i === f.cur || f.cur === -1 ? 1 : lerp(0.55, 1, i === f.prev ? 1 - f.k : 0)).toFixed(3);
        });
        // keep the newest command in view: scroll the body so the last shown block's end is visible
        const lastEl = last >= 0 ? blocks[last].b : null;
        if (lastEl) { const over = lastEl.offsetTop - body.offsetTop + lastEl.offsetHeight - body.clientHeight + 8; body.scrollTop = Math.max(0, over); }
        noteEls.forEach((e, i) => st(e, ent(t, sc.reveal[Math.min(i, sc.reveal.length - 1)] ?? t0 + 0.6)));
      },
    };
  };

  // clicks (LV-03): a console click path. An item with ">" is a path drawn as chips (Console > IAM > Roles), any
  // other item is a field or a check ("Name: lab-role"). One row per show cue; the newest leads, earlier ones dim.
  T.clicks = (root, sc) => {
    const hd = sc.title ? heading(root, sc.title, sc.headLogo) : null;
    const box = h("div", "clk card");
    if (!hd) box.style.top = "150px";
    const rows = sc.units.map((u, i) => {
      const parts = u.text.split(/\s+>\s+/);
      let inner;
      if (parts.length > 1) inner = `<div class="path">${parts.map((p, k) => `<span class="chip${k === parts.length - 1 ? " end" : ""}">${rich(p)}</span>`).join('<span class="sep">›</span>')}</div>`;
      else {
        const m = u.text.match(/^([^:]{1,40}):\s+(.+)$/);
        inner = m ? `<div class="fld"><span class="lb">${rich(m[1])}</span><span class="val">${rich(m[2])}</span></div>` : `<div class="txt">${rich(u.text)}</div>`;
      }
      const r = h("div", "crow", `<span class="n">${i + 1}</span>${inner}`);
      box.append(r);
      return r;
    });
    root.append(box);
    return {
      fit() { if (hd) fit(hd.h1, 150, 40); fit(box, hd ? 640 : 780, 24); },
      draw(t, t0) {
        hd?.draw(t, t0);
        st(box, ent(t, t0 + 0.25, { dy: 16 }));
        const f = focusAt(sc, t);
        rows.forEach((r, i) => {
          const e = ent(t, sc.reveal[i] ?? t0 + 0.6 + i * 0.4, { dy: 16 });
          st(r, { ...e, op: e.op * dimFor(i, f, 0.5) });
        });
      },
    };
  };

  T.diagram = (root, sc) => {
    const hd = sc.title ? heading(root, sc.title, sc.headLogo) : null;
    const g = sc.graph;
    const area = h("div", "dgm");
    if (!hd) area.style.top = "170px";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    area.append(svg);
    const nodes = g.nodes.map((n) => {
      const withLogo = n.logo && LOGOS[n.logo];
      const e = h("div", "node" + (withLogo ? " haslogo" : ""), (withLogo ? logoTile(n.logo, 72, "nl") : "") + `<span>${rich(n.label)}</span><i class="fx"></i>`);
      area.append(e); return e;
    });
    root.append(area);
    let edges = [];
    return {
      fit() {
        // layers by longest path (cycles ignored), then spread each layer vertically
        const n = g.nodes.length, W = area.clientWidth, H = area.clientHeight;
        const layer = new Array(n).fill(0);
        const order = [...Array(n).keys()];
        for (let pass = 0; pass < n; pass++) {
          let changed = false;
          for (const e of g.edges) if (e.from !== e.to && layer[e.to] < layer[e.from] + 1 && layer[e.from] + 1 < n) { layer[e.to] = layer[e.from] + 1; changed = true; }
          if (!changed) break;
        }
        let L = Math.max(...layer) + 1;
        let cols = [...Array(L)].map((_, i) => order.filter((k) => layer[k] === i));
        // a long row of unconnected boxes wraps into two rows
        if (L === 1 && n > 4) { cols = [...Array(Math.ceil(n / 2))].map((_, i) => order.slice(i * 2, i * 2 + 2)); L = cols.length; cols.forEach((c, i) => c.forEach((k) => (layer[k] = i))); }
        const colW = W / L;
        const font = L >= 6 ? 26 : L >= 5 ? 30 : L >= 4 ? 34 : 38;
        const maxW = Math.min(380, colW - (L > 1 ? 90 : 0));
        // logo beside the label; stacked above it in narrow columns (4+ layers) that hold at most two boxes
        const lpx = Math.round(font * (L >= 4 ? 2.4 : 1.75));
        cols.forEach((c) => c.forEach((k) => nodes[k].classList.toggle("stack", L >= 4 && c.length <= 2)));
        // stacked logos make boxes taller: give every box in a stacked diagram the same height so rows stay even
        const evenUp = () => { if (!nodes.some((e) => e.classList.contains("stack") && e.querySelector(".lg"))) return; const mh = Math.max(...nodes.map((e) => e.offsetHeight)); nodes.forEach((e) => (e.style.minHeight = mh + "px")); };
        nodes.forEach((e) => { e.style.fontSize = font + "px"; e.style.maxWidth = maxW + "px"; const t = e.querySelector(".lg"); if (t) { t.style.width = t.style.height = lpx + "px"; t.style.padding = Math.round(lpx * 0.14) + "px"; } });
        evenUp();
        const pos = [];
        cols.forEach((c, ci) => {
          // order by the mean position of predecessors to limit crossings
          c.sort((a, b) => bary(a) - bary(b));
          const hs = c.map((k) => nodes[k].offsetHeight);
          const gap = Math.min(70, (H - hs.reduce((x, y) => x + y, 0)) / Math.max(1, c.length));
          const tot = hs.reduce((x, y) => x + y, 0) + gap * (c.length - 1);
          let y = (H - tot) / 2;
          c.forEach((k, j) => {
            const w = nodes[k].offsetWidth, hh = hs[j];
            const x = colW * ci + (colW - w) / 2;
            pos[k] = { x, y, w, h: hh, cx: x + w / 2, cy: y + hh / 2 };
            nodes[k].style.left = x + "px"; nodes[k].style.top = y + "px";
            y += hh + gap;
          });
        });
        function bary(k) {
          const ps = g.edges.filter((e) => e.to === k && pos[e.from]).map((e) => pos[e.from].cy);
          return ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : 0;
        }
        edges = g.edges.map((e) => {
          const a = pos[e.from], b = pos[e.to];
          let d, end, dir;
          if (layer[e.to] > layer[e.from]) {
            const x1 = a.x + a.w + 6, y1 = a.cy, x2 = b.x - 14, y2 = b.cy, mx = (x2 - x1) * 0.5;
            d = `M${x1} ${y1} C${x1 + mx} ${y1}, ${x2 - mx} ${y2}, ${x2} ${y2}`; end = [x2, y2]; dir = [1, 0];
          } else if (layer[e.to] === layer[e.from]) {
            const down = b.cy > a.cy;
            const x1 = a.cx, y1 = down ? a.y + a.h + 6 : a.y - 6, x2 = b.cx, y2 = down ? b.y - 14 : b.y + b.h + 14;
            d = `M${x1} ${y1} L${x2} ${y2}`; end = [x2, y2]; dir = [0, down ? 1 : -1];
          } else {
            const x1 = a.cx, y1 = a.y + a.h + 6, x2 = b.cx, y2 = b.y + b.h + 14, yy = Math.max(y1, y2) + 90;
            d = `M${x1} ${y1} C${x1} ${yy}, ${x2} ${yy}, ${x2} ${y2}`; end = [x2, y2]; dir = [0, -1];
          }
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("d", d); path.setAttribute("fill", "none"); path.setAttribute("stroke", "#8E9BB4"); path.setAttribute("stroke-width", "4"); path.setAttribute("stroke-linecap", "round");
          svg.append(path);
          const len = path.getTotalLength();
          path.style.strokeDasharray = `${len} ${len}`;
          const head = document.createElementNS("http://www.w3.org/2000/svg", "path");
          const [ex, ey] = end, [dx, dy] = dir, px = -dy, py = dx;
          head.setAttribute("d", `M${ex + dx * 12} ${ey + dy * 12} L${ex - dx * 6 + px * 11} ${ey - dy * 6 + py * 11} L${ex - dx * 6 - px * 11} ${ey - dy * 6 - py * 11} Z`);
          head.setAttribute("fill", "#F8B304");
          svg.append(head);
          let lab = null;
          if (e.label) {
            const mid = path.getPointAtLength(len / 2);
            lab = h("div", "elabel", rich(e.label));
            lab.style.left = mid.x + "px"; lab.style.top = mid.y - 10 + "px";
            area.append(lab);
          }
          return { path, head, lab, len, unit: e.unit };
        });
        if (hd) fit(hd.h1, 150, 40);
      },
      draw(t, t0) {
        hd?.draw(t, t0);
        const f = focusAt(sc, t);
        g.nodes.forEach((nd, k) => {
          const tr = sc.reveal[nd.unit] ?? t0 + 0.5;
          const a = P(t, tr, 0.7, E.out);
          st(nodes[k], { op: a, y: (1 - a) * 18, s: lerp(0.94, 1, a) });
          // the boxes named in the current step carry the accent edge
          const fx = nodes[k].lastChild;
          const on = nd.unit === f.cur ? (f.prev === -1 ? 1 : f.k) : nd.unit === f.prev ? 1 - f.k : 0;
          fx.style.opacity = (on * P(t, tr, 0.6)).toFixed(3);
        });
        edges.forEach((e) => {
          const tr = (sc.reveal[e.unit] ?? t0 + 0.5) + 0.25;
          const p = P(t, tr, 0.8, E.inOut);
          e.path.style.strokeDashoffset = (e.len * (1 - p)).toFixed(1);
          e.path.style.opacity = p > 0 ? 1 : 0;
          e.head.style.opacity = P(t, tr + 0.65, 0.25).toFixed(3);
          if (e.lab) e.lab.style.opacity = P(t, tr + 0.6, 0.4).toFixed(3);
        });
      },
    };
  };

  T.quiz = (root, sc) => {
    const kick = h("div", "qk", "QUICK CHECK");
    const box = h("div", "qbox");
    const q = h("div", "qq", rich(sc.question));
    const opts = h("div", "opts");
    const os = sc.options.map((o, i) => {
      const e = h("div", "opt", `<i class="ok"></i><span class="lt">${String.fromCharCode(65 + i)}</span><span>${rich(o)}</span>` +
        `<span class="ck"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0B1222" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>`);
      opts.append(e);
      return e;
    });
    box.append(q, opts);
    if (!os.length) box.style.width = "1180px";
    const ring = h("div", "ring");
    const R = 150, C = 2 * Math.PI * R;
    ring.innerHTML = `<svg width="340" height="340" viewBox="0 0 340 340"><circle cx="170" cy="170" r="${R}" fill="rgba(13,22,41,.7)" stroke="rgba(255,255,255,.09)" stroke-width="14"/>
      <circle class="pr" cx="170" cy="170" r="${R}" fill="none" stroke="#F8B304" stroke-width="14" stroke-linecap="round" transform="rotate(-90 170 170)" stroke-dasharray="${C} ${C}"/></svg>
      <div class="num"></div><div class="lab">Pause and think</div>`;
    root.append(kick, box, ring);
    const pr = ring.querySelector(".pr"), num = ring.querySelector(".num");
    const dur = Math.max(0.5, sc.countEnd - sc.countStart);
    return {
      fit() {
        fit(q, os.length ? 260 : 520, 34);
        let size = 34;
        while (box.scrollHeight > box.clientHeight + 2 && size > 22) { size -= 2; os.forEach((o) => (o.style.fontSize = size + "px")); }
      },
      draw(t, t0) {
        st(kick, ent(t, t0 + 0.05, { dy: 12 }));
        st(q, ent(t, t0 + 0.2));
        const ans = P(t, sc.answerT, 0.6, E.inOut);
        os.forEach((o, i) => {
          const e = ent(t, t0 + 0.6 + i * 0.25, { dy: 16 });
          const right = i === sc.answer;
          st(o, { ...e, op: e.op * (sc.answer >= 0 && !right ? lerp(1, 0.42, ans) : 1) });
          o.firstChild.style.opacity = right ? ans : 0;
          const ck = o.lastChild;
          ck.style.opacity = right ? P(t, sc.answerT + 0.2, 0.4) : 0;
          ck.style.transform = right ? `scale(${lerp(0.7, 1, P(t, sc.answerT + 0.2, 0.5)).toFixed(3)})` : "none";
        });
        // countdown ring: visible from the end of the question, counts down the pause, then steps back
        const vis = P(t, sc.countStart - 0.4, 0.5) * (1 - P(t, Math.min(sc.answerT, sc.countEnd), 0.6, E.inOut));
        st(ring, { op: vis, s: lerp(0.94, 1, P(t, sc.countStart - 0.4, 0.6)) });
        const k = clamp((t - sc.countStart) / dur);
        pr.style.strokeDashoffset = (C * k).toFixed(1);
        const left = Math.ceil(dur - k * dur - 1e-6);
        num.textContent = String(Math.max(1, Math.min(Math.round(dur), left)));
      },
    };
  };

  // ---------- build ----------
  const scenesEl = document.getElementById("scenes");
  const built = [];
  const make = (sc, tpl, flag) => {
    const root = h("div", "scene");
    scenesEl.append(root);
    const api = (T[tpl] || T.bullets)(root, sc, flag);
    return { root, api, sc, tpl };
  };
  D.scenes.forEach((sc) => built.push(make(sc, sc.template)));
  const intro = make({ title: D.lessonTitle }, "title", true);
  const outro = make({}, "outro", true);
  const sceneFor = (seg) => (seg.scene === -1 ? intro : seg.scene === -2 ? outro : built[seg.scene]);
  const bare = new Set(["title", "outro"]);

  const tag = document.getElementById("tag"), logo = document.getElementById("logo");
  tag.lastChild.textContent = D.lessonTitle;
  logo.innerHTML = lockup(54);
  // No captions in the picture (owner, 13 Dec 2026): the site's player shows the .vtt captions, off by default.
  const bar = document.getElementById("bar");

  window.seek = function (t) {
    const on = new Map();
    for (const g of D.segments) {
      if (t < g.start - 0.01 || t >= g.end + 0.35) continue;
      const fin = g.start <= 0 ? 1 : P(t, g.start, 0.45, E.inOut);
      const fout = g.end >= D.total - 1e-3 ? 0 : P(t, g.end - 0.1, 0.45, E.inOut);
      on.set(sceneFor(g), { op: fin * (1 - fout), g });
    }
    let bareness = 0;
    for (const b of [...built, intro, outro]) {
      const s = on.get(b);
      b.root.style.visibility = s ? "visible" : "hidden";
      if (!s) continue;
      b.root.style.opacity = s.op.toFixed(3);
      b.root.style.transform = `scale(${lerp(1.012, 1, P(t, s.g.start, 0.6, E.out)).toFixed(4)})`;
      // a scene's entrance animations restart each time it comes back
      b.api.draw(t, s.g.start);
      if (bare.has(b.tpl)) bareness = Math.max(bareness, s.op);
    }
    // chrome: tag + logo hidden on title and outro cards
    const chromeOp = 1 - bareness;
    tag.style.opacity = chromeOp.toFixed(3);
    logo.style.opacity = chromeOp.toFixed(3);
    bar.style.width = ((t / D.total) * 100).toFixed(3) + "%";
    bar.style.opacity = (0.9 * chromeOp).toFixed(3);
  };

  // a logo that fails to load is a build bug (the files ship with the renderer): fail the render, never draw without it
  const imgsReady = () => Promise.all([...document.images].map((im) => im.decode().catch(() => { throw new Error("a product logo failed to load"); })));
  window.READY = document.fonts.ready.then(imgsReady)
    .then(() => Promise.all(["400 20px Outfit", "500 20px Outfit", "600 20px Outfit", "700 20px Outfit", "400 20px Inter", "500 20px Inter", "600 20px Inter", "400 20px 'JetBrains Mono'"].map((f) => document.fonts.load(f))))
    .then(() => {
      for (const b of [...built, intro, outro]) { b.root.style.visibility = "hidden"; b.api.fit?.(); }
      window.seek(0);
      return new Promise((r) => requestAnimationFrame(() => r(true)));
    });
})();
