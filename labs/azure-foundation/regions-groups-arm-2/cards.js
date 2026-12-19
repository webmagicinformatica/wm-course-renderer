// Cards for the Azure Foundation lab "Resource groups, locks and the Activity Log" (id regions-groups-arm-2).
module.exports = ({ page, show, script }) => {
  const node = (x, chip, cls, title, body) => `<div class="abs glass box" style="left:${x}px;top:250px;width:480px;height:340px">
      <span class="chip ${cls}">${chip}</span><div class="mid" style="margin-top:30px">${title}</div><div class="txt" style="margin-top:16px">${body}</div></div>`;
  const arrow = (x) => `<div class="abs" style="left:${x}px;top:370px;font:700 60px Outfit;color:var(--y)">→</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">One front door</div>
      <div class="big" style="margin-top:34px">Every click and command goes through<br><span class="y">Azure Resource Manager</span>.</div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal</div>
      <div class="big" style="font-size:76px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:420px;top:250px;width:1080px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span>Your subscription</div>
        <div class="row"><span class="n d">✓</span>About 15 minutes</div>
        <div class="row"><span class="n d">✓</span>Free: a group, tags and a lock cost nothing</div></div></div>`),
    concept: (n) => page(`${node(130, "YOU", "y", "Portal or CLI", "The same request either way.")}${arrow(640)}
      ${node(720, "RESOURCE MANAGER", "ok", "Checks you", "Who you are, and what you may do.")}${arrow(1230)}
      ${node(1310, "PROVIDER", "bad", "Does the work", "Microsoft.Storage, Microsoft.Compute…")}
      <div class="abs glass box ${show(2, n)}" style="left:130px;top:650px;width:1660px">
        <div class="k">Every resource ID follows the tree</div>
        <div class="mono" style="font:500 32px 'JetBrains Mono';margin-top:22px">/subscriptions/<span class="y">&lt;id&gt;</span>/resourceGroups/<span class="y">rg-azlab-arm</span>/providers/<span class="y">Microsoft.Storage</span>/…/<span class="y">name</span></div></div>`),
    steps: () => page(`<div class="abs" style="left:300px;top:220px;width:1320px">
      <div class="k">Five parts</div>
      <div class="list" style="margin-top:40px">
        ${["Resource group <span class='mono y' style='font-size:34px'>rg-azlab-arm</span> · tags env=dev, app=shopkart", "Settings › Properties › <b>Resource ID</b>", "Settings › Locks › <b>Delete</b> lock, then try to delete the group", "<b>Activity log</b>: find the failed delete", "Clean up: remove the lock, then delete the group"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">A <b>Read-only</b> lock to stop deletes</div>
      <div class="txt" style="margin-top:22px">Read-only blocks <b style="color:var(--tx)">every</b> change, even some that look like reading (listing storage keys).</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">USE INSTEAD</span>
        <div class="mid" style="margin-top:40px">The <b>Delete</b> lock</div>
        <div class="txt" style="margin-top:22px">The CLI calls it <span class="mono y" style="font-size:32px">CanNotDelete</span>.<br>Remove it before you clean up.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:300px;width:2px;height:480px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:300px;width:1050px;gap:60px">
        ${["Every request goes through Resource Manager, then a provider.", "A Delete lock stops everyone, even the Owner. Remove it before deleting.", "The Activity Log records every write, who made it, and the result."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:36px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Create a test user and a security group</div>
      <div style="margin-top:80px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
