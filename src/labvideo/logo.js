// WebMagic Informatica logo, redrawn as vector (sharp at any size). LOGO(textColor) → inline SVG markup.
// Needs the "Fira Sans" 500 web font loaded on the page.
window.LOGO = (ink = "#FFFFFF", w = 300) => `<svg width="${w}" height="${Math.round((w * 325) / 630)}" viewBox="0 0 630 325" style="display:block">
<path transform="translate(-6,0)" d="M188 136 C 205 100, 255 78, 284 90 C 300 -2, 455 -8, 468 86 C 525 70, 568 98, 558 142 C 628 160, 628 262, 536 274 C 520 302, 458 302, 440 274 C 418 320, 342 320, 322 272 C 292 304, 222 300, 190 258" fill="none" stroke="#F8B304" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
<text x="26" y="212" font-family="Fira Sans" font-weight="500" font-size="50" fill="#F8B304">WebMagic</text>
<text x="276" y="212" font-family="Fira Sans" font-weight="500" font-size="51" fill="${ink}">Informatica</text></svg>`;

// dabeer.ai logo (owner's free YouTube/Instagram channel): chat bubble + sparkle, "dabeer" yellow + ".ai" white.
window.LOGO_DB = (ink = "#FFFFFF", w = 300) => `<svg width="${w}" height="${Math.round((w * 325) / 630)}" viewBox="0 0 630 325" style="display:block">
<path d="M215 262 L 120 300 L 150 238" fill="none" stroke="#F8B304" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M150 238 C 95 215, 70 190, 70 160 C 70 95, 125 40, 210 40 L 420 40 C 505 40, 560 95, 560 165 C 560 230, 505 262, 430 262 L 280 262" fill="none" stroke="#F8B304" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M500 18 l 10 26 l 26 10 l -26 10 l -10 26 l -10 -26 l -26 -10 l 26 -10 z" fill="${ink}"/>
<text x="140" y="190" font-family="Fira Sans" font-weight="600" font-size="78" fill="#F8B304">dabeer<tspan fill="${ink}">.ai</tspan></text></svg>`;
// handles line for outros
window.HANDLES = `<span style="display:inline-flex;align-items:center;gap:14px"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#A9B4C8" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="#A9B4C8"/></svg>@dabeer.ai</span><span style="display:inline-flex;align-items:center;gap:14px;margin-left:48px"><svg width="40" height="30" viewBox="0 0 28 20"><rect x="0" y="0" width="28" height="20" rx="6" fill="#A9B4C8"/><path d="M11 5.5v9l7.5-4.5z" fill="#0B1222"/></svg>@dabeer.ai</span>`;
