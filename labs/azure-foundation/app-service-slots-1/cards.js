// Cards for the Azure Foundation lab "Deploy a Node.js app to App Service" (id app-service-slots-1).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">Patching, disks, firewalls…</div>
      <div class="big" style="margin-top:34px">What if you only brought the code?<br><span class="y">That's App Service.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span>An Azure subscription and Cloud Shell</div>
        <div class="row"><span class="n d">✓</span>About 15 minutes</div>
        <div class="row"><span class="n d">✓</span>Free F1 plan: ₹0</div>
        <div class="row"><span class="n d">!</span>Keep <span class="mono y" style="font-size:32px">rg-azlab-app</span> for the next lab</div></div></div>`),
    concept: (n) => page(`${box(100, 260, 520, 300, `<span class="chip y">App Service</span><div class="mid" style="margin-top:22px">Runs your code</div><div class="txt" style="margin-top:14px">No VM, no OS to patch</div>`)}
      ${box(700, 260, 520, 300, `<span class="chip ok">plan-shopkart</span><div class="mid" style="margin-top:22px">The plan</div><div class="txt" style="margin-top:14px">Compute you pay for · Free F1</div>`, show(2, n))}
      ${box(1300, 260, 520, 300, `<span class="chip y">SLOT_NAME</span><div class="mid" style="margin-top:22px">App settings</div><div class="txt" style="margin-top:14px">Become environment variables</div>`, show(3, n))}
      ${box(100, 620, 1720, 200, `<div class="mono" style="font:600 34px 'JetBrains Mono';color:var(--y);margin-top:20px">process.env.SLOT_NAME → "production"</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:220px;width:1320px">
      <div class="k">Five parts</div>
      <div class="list" style="margin-top:40px">
        ${["Create <span class='mono y' style='font-size:34px'>shopkart-web</span> on Free F1", "Add the <span class='mono y' style='font-size:34px'>SLOT_NAME</span> setting", "Deploy v1 from Cloud Shell", "Check the plan and setting", "Keep it for the next lab"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">The default Premium plan</div>
      <div class="txt" style="margin-top:26px;line-height:1.6">It's pre-selected.<br>It bills every hour,<br>even with no visitors.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Pick Free F1</div>
        <div class="txt" style="margin-top:26px;line-height:1.6">Create a new plan and choose Free F1.<br>Using Basic B1? Delete the group<br>as soon as you're done.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["App Service runs your code, no server to patch.", "The plan is the compute you pay for. Free F1 is ₹0.", "App settings reach your code as environment variables.", "az webapp deploy pushes a zip of your code."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Deployment slots<br>and a swap</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
