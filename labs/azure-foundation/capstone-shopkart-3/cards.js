// Cards for the Azure Foundation lab "Capstone, part 3: review and clean up" (id capstone-shopkart-3).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">Capstone: ShopKart</div>
      <div class="big" style="margin-top:34px">Prove it.<br><span class="y">Then remove it.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span>Parts 1 and 2 done</div>
        <div class="row"><span class="n d">✓</span>About 18 minutes</div>
        <div class="row"><span class="n d">!</span>Cost: nothing new is created</div>
        <div class="row"><span class="n d">!</span>Delete and purge at the end</div></div></div>`),
    concept: (n) => page(`${box(100, 230, 1720, 250, `<span class="chip y">Resource Graph</span><div class="mid" style="margin-top:22px">Query every resource you can see, in seconds.</div>`)}
      ${box(100, 540, 820, 280, `<span class="chip ok">Design review</span><div class="txt" style="margin-top:20px;line-height:1.6">The build against<br>the five pillars.</div>`, show(2, n))}
      ${box(1000, 540, 820, 280, `<span class="chip ok">Clean up</span><div class="txt" style="margin-top:20px;line-height:1.6">The group, and the<br>soft-deleted vault.</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:240px;width:1320px">
      <div class="k">Four parts</div>
      <div class="list" style="margin-top:40px">
        ${["Fleet query", "The identity's roles", "Design review", "Delete and purge"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">Vault left soft-deleted</div>
      <div class="txt" style="margin-top:26px;line-height:1.6">The group is gone,<br>but the name stays taken.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Purge, then check</div>
        <div class="txt" style="margin-top:26px;line-height:1.6">No lab groups left.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["Resource Graph finds tagged and untagged.", "The identity holds exactly two read roles.", "The review weighs five pillars.", "Delete, purge, then check."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Capstone</div>
      <div class="big" style="margin-top:26px">Capstone complete.<br>Well done.</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
