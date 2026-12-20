// Cards for the Azure Foundation lab "Share one blob with a user delegation SAS" (id storage-tiers-security-web-2).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">A customer needs one invoice</div>
      <div class="big" style="margin-top:34px">Don't open the whole container.<br><span class="y">Share one file, for one hour.</span></div></div>`),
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
        <div class="row"><span class="n d">✓</span>About 10 minutes</div>
        <div class="row"><span class="n d">!</span>Cost: well under ₹1</div></div></div>`),
    concept: (n) => page(`${box(100, 230, 1720, 250, `<span class="chip y">SAS = signed link</span><div class="mid" style="margin-top:22px">what you can do · on which file · until when</div>`)}
      ${box(100, 540, 820, 280, `<span class="chip bad">account key SAS</span><div class="txt" style="margin-top:20px;line-height:1.6">Signed with the storage key.<br>Stops working when key access is off.</div>`, show(2, n))}
      ${box(1000, 540, 820, 280, `<span class="chip ok">user delegation SAS</span><div class="txt" style="margin-top:20px;line-height:1.6">Signed with your Entra sign-in.<br>Keeps working with keys off.</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:260px;width:1320px">
      <div class="k">Three parts</div>
      <div class="list" style="margin-top:40px">
        ${["Share one invoice: read only, one hour, HTTPS", "Turn off account key access", "Check it from the CLI"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">All permissions, one year</div>
      <div class="txt" style="margin-top:26px;line-height:1.6">If the link leaks, anyone<br>can change your data<br>for a whole year.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Least, shortest</div>
        <div class="txt" style="margin-top:26px;line-height:1.6">Read only, HTTPS only,<br>the shortest expiry that works.<br>Prefer user delegation keys.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["A SAS is a signed link: permissions, target, expiry.", "A user delegation SAS is signed with Entra, not the account key.", "Turn off key access, and only Entra can authorize.", "A SAS expires on its own. Keep it short."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Host a static website<br>and close the firewall</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
