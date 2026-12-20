// Cards for the Azure Foundation lab "Peer to a hub and look at private and hybrid links" (id shopkart-network-4).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">Beyond one network</div>
      <div class="big" style="margin-top:34px">Reach the hub, and the office.<br><span class="y">Privately.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span><span><span class="mono y" style="font-size:32px">rg-azlab-net</span> with <span class="mono y" style="font-size:32px">vnet-shopkart</span></span></div>
        <div class="row"><span class="n d">✓</span>About 12 minutes</div>
        <div class="row"><span class="n d">!</span>Gateways bill hourly: we only look at them</div>
        <div class="row"><span class="n d">!</span>The whole group is deleted at the end</div></div></div>`),
    concept: (n) => page(`${box(100, 260, 500, 300, `<span class="chip y">vnet-shopkart</span><div class="mono" style="font:500 30px 'JetBrains Mono';margin-top:22px">10.10.0.0/16</div><div class="txt" style="margin-top:16px">web · app · data</div>`)}
      ${box(640, 330, 280, 160, `<div class="k">Peering</div><div class="mono" style="font:600 40px 'JetBrains Mono';color:var(--y);margin-top:14px">⇄</div>`)}
      ${box(960, 260, 500, 300, `<span class="chip ok">vnet-hub</span><div class="mono" style="font:500 30px 'JetBrains Mono';margin-top:22px">10.0.0.0/16</div><div class="txt" style="margin-top:16px">snet-shared</div>`)}
      ${box(1500, 260, 320, 300, `<div class="k">Ranges</div><div class="mid" style="margin-top:22px">Must not overlap</div>`, show(2, n))}
      ${box(100, 620, 860, 200, `<span class="chip y">Private endpoint</span><div class="txt" style="margin-top:18px">A service on a private IP in your VNet, with private DNS</div>`, show(3, n))}
      ${box(1000, 620, 820, 200, `<span class="chip bad">VPN / ExpressRoute</span><div class="txt" style="margin-top:18px">Gateways to your office. They bill every hour.</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:220px;width:1320px">
      <div class="k">Five parts</div>
      <div class="list" style="margin-top:40px">
        ${["Hub VNet <span class='mono y' style='font-size:34px'>vnet-hub</span>, 10.0.0.0/16", "Peer it to <span class='mono y' style='font-size:34px'>vnet-shopkart</span>", "Look at private endpoints and gateways, create nothing", "Two checks in Cloud Shell", "Delete <span class='mono y' style='font-size:34px'>rg-azlab-net</span>"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">The same range on both networks</div>
      <div class="mono" style="font:500 28px 'JetBrains Mono';margin-top:26px;line-height:1.7">vnet-a 10.0.0.0/16<br>vnet-b 10.0.0.0/16</div>
      <div class="txt" style="margin-top:22px">They can't be peered.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Plan ranges up front</div>
        <div class="txt" style="margin-top:22px">One block per network, no overlap, your office included.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["Peering joins two VNets privately: a link on each side.", "Address ranges must not overlap.", "A private endpoint: a service on a private IP, with private DNS.", "VPN and ExpressRoute gateways reach the office, and bill hourly."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Create a web VM<br>with cloud-init</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
