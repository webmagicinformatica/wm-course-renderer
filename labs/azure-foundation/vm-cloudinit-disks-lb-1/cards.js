// Cards for the Azure Foundation lab "Create a web VM with cloud-init" (id vm-cloudinit-disks-lb-1).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">A web server</div>
      <div class="big" style="margin-top:34px">Nobody logs in.<br><span class="y">It builds itself.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span>Your subscription, about 15 minutes</div>
        <div class="row"><span class="n d">✓</span><span><span class="mono y" style="font-size:32px">Standard_B1s</span>: about ₹1 an hour</span></div>
        <div class="row"><span class="n d">!</span>Disks and IP: a few rupees a day</div>
        <div class="row"><span class="n d">!</span><span>Keep <span class="mono y" style="font-size:32px">rg-azlab-vm</span> for the next two labs</span></div></div></div>`),
    concept: (n) => page(`${box(100, 260, 480, 300, `<span class="chip y">cloud-init</span><div class="mono" style="font:500 26px 'JetBrains Mono';margin-top:22px;line-height:1.6">packages: nginx<br>runcmd: write page</div><div class="txt" style="margin-top:14px">Runs once, first boot</div>`)}
      ${box(620, 330, 160, 160, `<div class="mono" style="font:600 46px 'JetBrains Mono';color:var(--y);margin-top:30px;text-align:center">→</div>`)}
      ${box(820, 260, 560, 300, `<span class="chip ok">vm-web1</span><div class="mid" style="margin-top:22px">Ubuntu 24.04 · B1s</div><div class="txt" style="margin-top:14px">nginx serving the ShopKart page</div>`)}
      ${box(1420, 260, 400, 300, `<div class="k">Disks</div><div class="txt" style="margin-top:20px;line-height:1.5">OS disk, temp disk<br><span class="y">disk-data1</span> 8 GiB</div>`, show(2, n))}
      ${box(100, 620, 860, 200, `<span class="chip ok">Stop in the portal</span><div class="txt" style="margin-top:18px">Stopped (deallocated): compute billing stops</div>`, show(3, n))}
      ${box(1000, 620, 820, 200, `<span class="chip bad">Shut down inside Linux</span><div class="txt" style="margin-top:18px">Stopped: still paying for compute</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:220px;width:1320px">
      <div class="k">Five parts</div>
      <div class="list" style="margin-top:40px">
        ${["Create <span class='mono y' style='font-size:34px'>vm-web1</span>, SSH closed", "Add a small data disk", "Pass in cloud-init", "Open port 80 and test", "Stop it the right way"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">Shutting down from inside Linux</div>
      <div class="mono" style="font:500 28px 'JetBrains Mono';margin-top:26px;line-height:1.7">sudo shutdown now<br>Status: Stopped</div>
      <div class="txt" style="margin-top:22px">Compute is still billed.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Stop in the portal</div>
        <div class="mono" style="font:500 28px 'JetBrains Mono';margin-top:26px;line-height:1.7">az vm deallocate<br>Stopped (deallocated)</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["cloud-init sets the server up on first boot. Nobody logs in.", "Keep SSH closed. Open only the port you need.", "Data goes on a data disk, sized small for a lab.", "Stop in the portal deallocates. Only then does compute billing stop."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Snapshot and restore<br>a data disk</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
