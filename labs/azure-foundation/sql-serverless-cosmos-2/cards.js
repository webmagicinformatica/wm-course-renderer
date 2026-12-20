// Cards for the Azure Foundation lab "A Cosmos DB cart container with a good partition key" (id sql-serverless-cosmos-2).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">A shopping cart in Cosmos DB</div>
      <div class="big" style="margin-top:34px">The wrong key slows everyone.<br><span class="y">The right one costs almost nothing.</span></div></div>`),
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
        <div class="row"><span class="n d">✓</span>Nothing from earlier labs</div>
        <div class="row"><span class="n d">✓</span>About 13 minutes</div>
        <div class="row"><span class="n d">!</span>Cost: under ₹1, billed per request</div></div></div>`),
    concept: (n) => page(`${box(100, 230, 1720, 250, `<span class="chip y">Partition key</span><div class="mid" style="margin-top:22px">/customerId · many values · load spreads evenly</div>`)}
      ${box(100, 540, 820, 280, `<span class="chip ok">Request units (RUs)</span><div class="txt" style="margin-top:20px;line-height:1.6">Every operation costs RUs.<br>Filter on the key: one partition, cheap.</div>`, show(2, n))}
      ${box(1000, 540, 820, 280, `<span class="chip y">Consistency</span><div class="txt" style="margin-top:20px;line-height:1.6">Strong → Eventual, five levels.<br>Default: Session.</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:240px;width:1320px">
      <div class="k">Four parts</div>
      <div class="list" style="margin-top:40px">
        ${["Create a serverless Cosmos DB account", "Add the carts container, an item, a query", "See Session consistency and PostgreSQL tiers", "Check from the CLI, delete the group"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">A key with few values</div>
      <div class="txt" style="margin-top:26px;line-height:1.6">Country or status as the key.<br>One hot partition takes the load,<br>and queries scan every partition.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Many values, used in queries</div>
        <div class="txt" style="margin-top:26px;line-height:1.6">Pick a key like customerId.<br>Filter on it in your queries.<br>It can't change without moving data.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["Serverless Cosmos DB bills per request.", "The partition key spreads data. customerId suits carts.", "Filter on the key, and a query costs a few RUs.", "Session is the default consistency: read your own writes."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Messages on a<br>Storage Queue</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
