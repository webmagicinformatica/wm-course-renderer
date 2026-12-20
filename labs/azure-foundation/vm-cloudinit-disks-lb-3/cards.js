// Cards for the Azure Foundation lab "Put a Standard load balancer in front" (id vm-cloudinit-disks-lb-3).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">One VM, one IP</div>
      <div class="big" style="margin-top:34px">When it fails, the site is down.<br><span class="y">Add one front door.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span><span><span class="mono y" style="font-size:32px">vm-web1</span> in <span class="mono y" style="font-size:32px">rg-azlab-vm</span></span></div>
        <div class="row"><span class="n d">✓</span>About 15 minutes</div>
        <div class="row"><span class="n d">!</span>Load balancer + IP: about ₹3 an hour</div>
        <div class="row"><span class="n d">!</span>We delete the whole group at the end</div></div></div>`),
    concept: (n) => page(`${box(100, 260, 480, 300, `<span class="chip y">fe-shop</span><div class="mid" style="margin-top:22px">Frontend IP</div><div class="txt" style="margin-top:14px">pip-lb, the one public entry</div>`)}
      ${box(620, 330, 160, 160, `<div class="mono" style="font:600 46px 'JetBrains Mono';color:var(--y);margin-top:30px;text-align:center">→</div>`)}
      ${box(820, 260, 480, 300, `<span class="chip y">rule-http</span><div class="mid" style="margin-top:22px">TCP 80 → 80</div><div class="txt" style="margin-top:14px">Sends traffic to the pool</div>`)}
      ${box(1340, 260, 480, 300, `<span class="chip ok">be-web</span><div class="mid" style="margin-top:22px">Backend pool</div><div class="txt" style="margin-top:14px">vm-web1</div>`)}
      ${box(100, 620, 860, 200, `<span class="chip ok">probe-http</span><div class="txt" style="margin-top:18px">Fails the probe → no new traffic</div>`, show(2, n))}
      ${box(1000, 620, 820, 200, `<span class="chip y">Zones 1, 2, 3</span><div class="txt" style="margin-top:18px">Scale sets automate the VMs</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:220px;width:1320px">
      <div class="k">Five parts</div>
      <div class="list" style="margin-top:40px">
        ${["Start <span class='mono y' style='font-size:34px'>vm-web1</span>", "Create <span class='mono y' style='font-size:34px'>lb-shopkart</span>", "Test it through the frontend IP", "Look at scale sets", "Delete the resource group"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">The load balancer hangs</div>
      <div class="txt" style="margin-top:26px;line-height:1.6">The VM's own IP works.<br>The health probe fails,<br>so the VM gets no traffic.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Fix the probe</div>
        <div class="txt" style="margin-top:26px;line-height:1.6">Probe a port and path that return 200.<br>Don't block the AzureLoadBalancer<br>tag in the NSG.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["The frontend IP is the single public entry point.", "A rule sends traffic to the backend pool.", "The health probe decides which VMs get traffic.", "VMs in zones survive failures. Scale sets automate them."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Deploy a Node.js app<br>to App Service</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
