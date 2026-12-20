// Cards for the Azure Foundation lab "Snapshot and restore a data disk" (id vm-cloudinit-disks-lb-2).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">The data is gone</div>
      <div class="big" style="margin-top:34px">Can you get it back?<br><span class="y">Only with a copy.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span><span><span class="mono y" style="font-size:32px">vm-web1</span> and <span class="mono y" style="font-size:32px">disk-data1</span></span></div>
        <div class="row"><span class="n d">✓</span>The VM can stay stopped. About 10 minutes</div>
        <div class="row"><span class="n d">!</span>Disk and snapshot: a few rupees a month</div>
        <div class="row"><span class="n d">!</span>We delete both at the end</div></div></div>`),
    concept: (n) => page(`${box(100, 260, 480, 300, `<span class="chip y">disk-data1</span><div class="mid" style="margin-top:22px">8 GiB</div><div class="txt" style="margin-top:14px">Attached to vm-web1</div>`)}
      ${box(620, 330, 160, 160, `<div class="mono" style="font:600 46px 'JetBrains Mono';color:var(--y);margin-top:30px;text-align:center">→</div>`)}
      ${box(820, 260, 480, 300, `<span class="chip ok">snap-data1</span><div class="mid" style="margin-top:22px">Point in time</div><div class="txt" style="margin-top:14px">Incremental: only changes</div>`)}
      ${box(1340, 260, 480, 300, `<span class="chip y">disk-data1-restored</span><div class="mid" style="margin-top:22px">A new disk</div><div class="txt" style="margin-top:14px">The original is never touched</div>`, show(2, n))}
      ${box(100, 620, 860, 200, `<span class="chip y">Snapshot</span><div class="txt" style="margin-top:18px">One copy, taken by hand</div>`, show(3, n))}
      ${box(1000, 620, 820, 200, `<span class="chip ok">Azure Backup</span><div class="txt" style="margin-top:18px">Scheduled, with retention</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:220px;width:1320px">
      <div class="k">Five parts</div>
      <div class="list" style="margin-top:40px">
        ${["Find <span class='mono y' style='font-size:34px'>disk-data1</span>", "Take an incremental snapshot", "Restore it as a new disk", "Check in Cloud Shell", "Delete the copy and the snapshot"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">One snapshot as your backup</div>
      <div class="txt" style="margin-top:26px;line-height:1.6">No schedule.<br>No old copies kept.<br>Forgotten snapshots keep billing.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Azure Backup</div>
        <div class="txt" style="margin-top:26px;line-height:1.6">Scheduled backups with retention.<br>Delete snapshots you don't need.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["A snapshot is a point-in-time copy. Incremental is cheaper.", "Restore by creating a new disk from the snapshot.", "The original disk is never touched.", "For schedules and retention, use Azure Backup."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Put a Standard load balancer<br>in front</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
