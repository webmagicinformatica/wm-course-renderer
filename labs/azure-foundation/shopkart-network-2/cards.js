// Cards for the Azure Foundation lab "Fixed outbound access with NAT Gateway" (id shopkart-network-2).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">Going out, safely</div>
      <div class="big" style="margin-top:34px">One address the world can trust.<br><span class="y">No way in.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span><span><span class="mono y" style="font-size:32px">rg-azlab-net</span> and <span class="mono y" style="font-size:32px">vnet-shopkart</span> from the last lab</span></div>
        <div class="row"><span class="n d">✓</span>About 12 minutes</div>
        <div class="row"><span class="n d">!</span>NAT gateway + public IP bill hourly (≈ ₹5/h): deleted at the end</div></div></div>`),
    concept: (n) => page(`${box(100, 240, 480, 340, `<span class="chip y">snet-web</span><div class="mono" style="font:500 30px 'JetBrains Mono';margin-top:20px">10.10.1.0/24</div><div class="txt" style="margin-top:20px">VM · VM · VM</div>`)}
      ${arrow(600, 370)}
      ${box(690, 240, 560, 340, `<span class="chip ok">NAT GATEWAY</span><div class="mono y" style="font:600 36px 'JetBrains Mono';margin-top:26px">natgw-shopkart</div><div class="mono" style="font:500 28px 'JetBrains Mono';margin-top:14px">pip-nat<br>one static IP</div>`)}
      ${arrow(1270, 370, "→", show(2, n))}
      ${box(1360, 240, 460, 340, `<div class="k">Internet</div><div class="mid" style="margin-top:26px">Sees <span class="y">one</span> address</div><div class="txt" style="margin-top:14px">Can't start a connection back in</div>`, show(2, n))}
      ${box(100, 650, 1720, 150, `<div class="k">Why</div><div class="mid" style="margin-top:14px">Default outbound access is being retired: new subnets are <span class="y">private</span>.</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:220px;width:1320px">
      <div class="k">Five parts</div>
      <div class="list" style="margin-top:40px">
        ${["NAT gateway <span class='mono y' style='font-size:34px'>natgw-shopkart</span> + new IP <span class='mono y' style='font-size:34px'>pip-nat</span>, on snet-web", "Look at Outbound IP and Networking", "Azure Bastion: look, don't deploy", "Two checks in Cloud Shell", "Clean up: detach, delete the gateway, delete the IP"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">Deleting the NAT gateway while a subnet uses it</div>
      <div class="txt" style="margin-top:22px">Azure refuses the delete.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">ORDER</span>
        <div class="list" style="margin-top:34px">
          <div class="row"><span class="n">1</span>Subnet › NAT gateway: None</div>
          <div class="row"><span class="n">2</span>Delete the NAT gateway</div>
          <div class="row"><span class="n">3</span>Delete the public IP</div></div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["A NAT gateway: one fixed outbound address, no way in.", "Plan outbound: new subnets are private by default.", "Bastion needs AzureBastionSubnet and bills hourly.", "Paid parts come off: detach, then delete."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Filter traffic with an NSG<br>and an application security group</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
