// The WebMagic Informatica lockup used in the lesson videos (src/page/engine.js cloud() + lockup()):
// a cloud mark with a tick, then the name with "WebMagic" in the accent colour.
// LOGO(ink, w, halo) → markup; w is the cloud's width (lessons use 54 in the corner, 84 on titles, 170 on outros).
// ink colours "Informatica" and the tick: light on the dark cards, dark over the (mostly white) recordings,
// where halo adds a soft white glow so the dark ink still reads over a dark console such as Cloud Shell.
window.LOGO = (ink = "#F3F5FA", w = 54, halo = false) => {
  const glow = halo ? "filter:drop-shadow(0 0 3px rgba(255,255,255,.95)) drop-shadow(0 0 8px rgba(255,255,255,.7));" : "";
  const fs = { 54: 27, 84: 40, 170: 76 }[w] || Math.round(w * 0.47);
  return `<div style="display:inline-flex;align-items:center;gap:22px;${glow}">` +
    `<svg width="${w}" height="${Math.round((w * 66) / 108)}" viewBox="9 3 108 66" fill="none" aria-hidden="true">` +
    `<path d="M31 64 H92 A19 19 0 1 0 83.7 27.9 A24 24 0 0 0 36 30.8 A17 17 0 1 0 31 64 Z" stroke="#F8B304" stroke-width="6.5" stroke-linejoin="round"/>` +
    `<path d="M45 51 L56 40 L64 47 L79 32" stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>` +
    `<span style="font:600 ${fs}px Outfit;letter-spacing:-0.01em;white-space:nowrap;color:${ink}"><span style="color:#F8B304">WebMagic</span> Informatica</span></div>`;
};
