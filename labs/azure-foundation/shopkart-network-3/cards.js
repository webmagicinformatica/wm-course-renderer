// Cards for the Azure Foundation lab "Filter traffic with an NSG and an application security group" (id shopkart-network-3).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">Who gets in</div>
      <div class="big" style="margin-top:34px">HTTPS to the web tier.<br><span class="y">Nothing else.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span><span><span class="mono y" style="font-size:32px">rg-azlab-net</span> and <span class="mono y" style="font-size:32px">vnet-shopkart</span> from earlier labs</span></div>
        <div class="row"><span class="n d">✓</span>About 10 minutes</div>
        <div class="row"><span class="n d">✓</span>NSGs and application security groups are free</div></div></div>`),
    concept: (n) => page(`${box(100, 300, 560, 400, `<span class="chip y">nsg-web</span><div class="mid" style="margin-top:24px">Allow / deny rules</div><div class="txt" style="margin-top:16px">Attached to <span class="mono y">snet-web</span></div>`)}
      ${box(720, 300, 600, 400, `<div class="k">Inbound, in order</div><div class="mono" style="font:500 28px 'JetBrains Mono';margin-top:22px;line-height:1.7">100 &nbsp;allow-https <span style="color:var(--ok)">Allow</span><br>200 &nbsp;deny-internet <span style="color:var(--bad)">Deny</span><br><span style="opacity:.6">65000+ defaults</span></div><div class="txt" style="margin-top:14px">First match wins</div>`, show(2, n))}
      ${box(1380, 300, 440, 400, `<span class="chip ok">asg-web</span><div class="mid" style="margin-top:24px">A label, not IPs</div><div class="txt" style="margin-top:16px">New web VMs join it, the rule covers them</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:220px;width:1320px">
      <div class="k">Five parts</div>
      <div class="list" style="margin-top:40px">
        ${["Application security group <span class='mono y' style='font-size:34px'>asg-web</span>", "NSG <span class='mono y' style='font-size:34px'>nsg-web</span>", "Two inbound rules: allow HTTPS at 100, deny internet at 200", "Attach the NSG to <span class='mono y' style='font-size:34px'>snet-web</span>", "Two checks in Cloud Shell"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">Priorities the wrong way round</div>
      <div class="mono" style="font:500 28px 'JetBrains Mono';margin-top:26px;line-height:1.7">100 deny-internet <span style="color:var(--bad)">Deny</span><br>200 allow-https <span style="color:var(--ok)">Allow</span></div>
      <div class="txt" style="margin-top:22px">HTTPS is blocked: the deny matches first.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Narrow allow at the lower number</div>
        <div class="txt" style="margin-top:22px">The broad deny comes after it.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["An NSG: allow and deny rules on a subnet or NIC.", "Lowest number first. First match wins.", "An application security group: target a role, not IPs.", "Defaults already deny inbound internet. Yours sit above."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Peer to a hub and look at<br>private and hybrid links</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
