// Cards for the Azure Foundation lab "Route blob events with Event Grid" (id queues-topics-events-3).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">A file lands in storage</div>
      <div class="big" style="margin-top:34px">Nobody polls.<br><span class="y">Event Grid pushes the news.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span>Your subscription and Cloud Shell</div>
        <div class="row"><span class="n d">✓</span>stmsg&lt;tag&gt; in rg-azlab-msg, data roles set</div>
        <div class="row"><span class="n d">✓</span>About 10 minutes</div>
        <div class="row"><span class="n d">!</span>Cost: a fraction of a rupee</div></div></div>`),
    concept: (n) => page(`${box(100, 230, 1720, 250, `<span class="chip y">Event Grid</span><div class="mid" style="margin-top:22px">Blob Created → system topic → subscription → queue</div>`)}
      ${box(100, 540, 820, 280, `<span class="chip bad">Polling</span><div class="txt" style="margin-top:20px;line-height:1.6">Asking again and again: anything new?<br>Wastes time and money.</div>`, show(2, n))}
      ${box(1000, 540, 820, 280, `<span class="chip ok">Handler</span><div class="txt" style="margin-top:20px;line-height:1.6">A queue here. It could be<br>a function or a Logic App.</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:240px;width:1320px">
      <div class="k">Four parts</div>
      <div class="list" style="margin-top:40px">
        ${["Queue blobevents and container uploads", "Event subscription: Blob Created → queue", "Upload a file, see the event", "Check in Cloud Shell, delete the group"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">Every event type ticked</div>
      <div class="txt" style="margin-top:26px;line-height:1.6">Deletes and other changes<br>flood the queue too.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Filter the events</div>
        <div class="txt" style="margin-top:26px;line-height:1.6">Keep only what you need.<br>Here: Blob Created.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["Event Grid pushes events, so nobody polls.", "A system topic stands for the storage account.", "An event subscription filters events and picks the handler.", "Delete the group when the section is done."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Run your own image<br>on Container Apps</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
