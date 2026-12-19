// Cards for the Azure Foundation lab "Build the ShopKart VNet and a route" (id shopkart-network-1).
module.exports = ({ page, show, script }) => {
  const sub = (x, name, cidr, extra = "") => `<div class="abs glass box" style="left:${x}px;top:320px;width:420px;height:240px">
      <div class="mono y" style="font:600 34px 'JetBrains Mono'">${name}</div>
      <div class="mono" style="font:500 30px 'JetBrains Mono';margin-top:14px">${cidr}</div>${extra}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">One private network</div>
      <div class="big" style="margin-top:34px">Three tiers, three subnets,<br>and <span class="y">one route</span> that decides where traffic goes.</div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:84px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:420px;top:250px;width:1080px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span>Your subscription</div>
        <div class="row"><span class="n d">✓</span>About 12 minutes</div>
        <div class="row"><span class="n d">✓</span>Free: VNets, subnets and route tables cost nothing on their own</div></div></div>`),
    concept: (n) => page(`<div class="abs glass box" style="left:110px;top:200px;width:1700px;height:440px">
        <span class="chip y">VNET</span><span class="mono" style="font:600 36px 'JetBrains Mono';margin-left:24px">vnet-shopkart · 10.10.0.0/16</span></div>
      ${sub(170, "snet-web", "10.10.1.0/24")}${sub(750, "snet-app", "10.10.2.0/24")}
      ${sub(1330, "snet-data", "10.10.3.0/24", `<div class="${show(3, n)}" style="margin-top:20px"><span class="chip bad">rt-data</span></div>`)}
      <div class="abs glass box ${show(2, n)}" style="left:110px;top:680px;width:820px">
        <div class="k">Per /24 subnet</div>
        <div class="mid" style="margin-top:16px">256 − 5 reserved = <span class="y">251</span> usable</div></div>
      <div class="abs glass box ${show(3, n)}" style="left:990px;top:680px;width:820px">
        <div class="k">Route drop-test</div>
        <div class="mid" style="margin-top:16px"><span class="mono" style="font-size:34px">203.0.113.0/24</span> → next hop <span class="y">None</span></div></div>`),
    steps: () => page(`<div class="abs" style="left:300px;top:220px;width:1320px">
      <div class="k">Five parts</div>
      <div class="list" style="margin-top:40px">
        ${["Resource group <span class='mono y' style='font-size:34px'>rg-azlab-net</span>", "Virtual network <span class='mono y' style='font-size:34px'>vnet-shopkart</span> · three /24 subnets", "Route table <span class='mono y' style='font-size:34px'>rt-data</span>", "Route <b>drop-test</b> → None, associated with snet-data", "One check from Cloud Shell"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">A route table that isn't <b>associated</b></div>
      <div class="txt" style="margin-top:22px">Its routes apply to nothing at all.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">CHECK</span>
        <div class="mid" style="margin-top:40px">Route table › <b>Subnets</b></div>
        <div class="txt" style="margin-top:22px">Empty means nothing uses your routes.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["A VNet is a private address space. One subnet per tier.", "Azure keeps 5 addresses per subnet: a /24 gives 251.", "A route table works only once it's associated. Next hop None drops.", "Keep rg-azlab-net: the next lab builds on it."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Fixed outbound access with NAT Gateway</div>
      <div style="margin-top:80px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
