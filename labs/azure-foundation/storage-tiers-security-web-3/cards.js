// Cards for the Azure Foundation lab "Host a static website and close the firewall" (id storage-tiers-security-web-3).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">A storage account can serve a website</div>
      <div class="big" style="margin-top:34px">No server to patch.<br><span class="y">And one switch shuts every network out.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span><span>The storage account in <span class="mono y" style="font-size:32px">rg-azlab-st</span></span></div>
        <div class="row"><span class="n d">✓</span>Your data role and the invoices container</div>
        <div class="row"><span class="n d">✓</span>About 12 minutes</div>
        <div class="row"><span class="n d">!</span>Cost: well under ₹1. No Front Door.</div></div></div>`),
    concept: (n) => page(`${box(100, 230, 1720, 250, `<span class="chip y">Static website</span><div class="mid" style="margin-top:22px">files served from the <span class="mono">$web</span> container · no server-side code</div>`)}
      ${box(100, 540, 820, 280, `<span class="chip bad">Front Door</span><div class="txt" style="margin-top:20px;line-height:1.6">Your domain and an edge cache.<br>Monthly base fee: look, don't create.</div>`, show(2, n))}
      ${box(1000, 540, 820, 280, `<span class="chip ok">Firewall</span><div class="txt" style="margin-top:20px;line-height:1.6">Selected networks, none added.<br>Every outside request is refused.</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:260px;width:1320px">
      <div class="k">Three parts</div>
      <div class="list" style="margin-top:40px">
        ${["Host a static page from $web", "Close the firewall, test with a SAS link", "Check from the CLI, delete the group"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">An IP left behind</div>
      <div class="txt" style="margin-top:26px;line-height:1.6">Selected networks, plus your<br>own IP, then forgotten.<br>Everyone behind it gets in.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Allow only what you need</div>
        <div class="txt" style="margin-top:26px;line-height:1.6">Review the list.<br>Apps in Azure:<br>use a private endpoint.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["Static website serves files from $web.", "Front Door adds a domain and edge cache, with a base fee.", "Selected networks with none allowed refuses everyone. Even a valid SAS.", "Delete the resource group, and everything inside goes."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">A serverless Azure SQL database<br>with Entra sign-in</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
