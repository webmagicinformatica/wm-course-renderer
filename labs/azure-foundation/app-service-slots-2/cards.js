// Cards for the Azure Foundation lab "Deployment slots and a swap" (id app-service-slots-2).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">Straight to production?</div>
      <div class="big" style="margin-top:34px">Customers see the bug first.<br><span class="y">Test in staging, then swap.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span><span>The web app in <span class="mono y" style="font-size:32px">rg-azlab-app</span></span></div>
        <div class="row"><span class="n d">✓</span>About 17 minutes</div>
        <div class="row"><span class="n d">!</span>Standard S1: about ₹7 an hour</div>
        <div class="row"><span class="n d">!</span>We delete the whole group at the end</div></div></div>`),
    concept: (n) => page(`${box(100, 260, 520, 300, `<span class="chip y">staging</span><div class="mid" style="margin-top:22px">A live copy</div><div class="txt" style="margin-top:14px">Own address, same plan</div>`)}
      ${box(700, 330, 160, 160, `<div class="mono" style="font:600 46px 'JetBrains Mono';color:var(--y);margin-top:30px;text-align:center">⇄</div>`, show(2, n))}
      ${box(940, 260, 520, 300, `<span class="chip ok">production</span><div class="mid" style="margin-top:22px">Swap</div><div class="txt" style="margin-top:14px">Warmed first, no cold start</div>`, show(2, n))}
      ${box(100, 620, 1360, 200, `<span class="chip y">SLOT_NAME ✓ slot setting</span><div class="txt" style="margin-top:18px">Stays with its slot · rollback = one more swap</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:220px;width:1320px">
      <div class="k">Five parts</div>
      <div class="list" style="margin-top:40px">
        ${["Scale the plan up to <span class='mono y' style='font-size:34px'>S1</span>", "Add a <span class='mono y' style='font-size:34px'>staging</span> slot and its setting", "Deploy v2 to staging", "Swap, then swap back", "Check and delete the group"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">No slot setting tick</div>
      <div class="txt" style="margin-top:26px;line-height:1.6">The setting swaps with the code.<br>Production starts using<br>staging's database or keys.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Tick slot setting</div>
        <div class="txt" style="margin-top:26px;line-height:1.6">For connection strings and keys.<br>Read the Config changes preview<br>before every swap.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["Slots need Standard or higher. Scale up = size, scale out = instances.", "Deploy to staging, test, then swap. Azure warms it first.", "Slot settings stay with their slot.", "Rollback is one more swap. Delete the group after."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Blobs, tiers and<br>a lifecycle rule</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
