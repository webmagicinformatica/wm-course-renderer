// Cards for the Azure Foundation lab "Explore regions, zones and region pairs" (id regions-groups-arm-1).
module.exports = ({ page, show, script }) => {
  const box = (x, chip, cls, title, body, extra = "") => `<div class="abs glass box ${extra}" style="left:${x}px;top:230px;width:500px;height:460px">
      <span class="chip ${cls}">${chip}</span><div class="mid" style="margin-top:36px">${title}</div><div class="txt" style="margin-top:22px">${body}</div></div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">Where does your app run?</div>
      <div class="big" style="margin-top:34px">Speed, cost, data law,<br><span class="y">and what survives an outage</span>.</div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · one query</div>
      <div class="big" style="font-size:92px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1300px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:420px;top:250px;width:1080px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span>Your subscription</div>
        <div class="row"><span class="n d">✓</span>Cloud Shell, from the last lab</div>
        <div class="row"><span class="n d">✓</span>About 8 minutes · free · nothing created</div></div></div>`),
    concept: (n) => page(`${box(150, "REGION", "y", "Central India", "A set of datacenters in one area (Pune).")}
      ${box(710, "AVAILABILITY ZONES", "ok", "Zones 1 · 2 · 3", "Separate buildings in the region, each with its own power and cooling.")}
      ${box(1270, "REGION PAIR", "bad", "South India", "A second region far away, linked to the first for disasters.", show(2, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:240px;width:1320px">
      <div class="k">Four parts</div>
      <div class="list" style="margin-top:44px">
        ${["Portal: Virtual machines › Create › open the <b>Region</b> list", "Pick <b>(Asia Pacific) Central India</b>", "Availability options › <b>Availability zone</b> › zones 1, 2, 3", "Cloud Shell: one query lists every region and its <b>pair</b>"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">"Zones and pairs are the same thing."</div>
      <div class="txt" style="margin-top:22px"><b style="color:var(--tx)">Zones</b>: one building fails.<br>Same region, close by.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">A PAIR</span>
        <div class="mid" style="margin-top:40px">A whole region fails</div>
        <div class="txt" style="margin-top:22px">Nothing copies itself there.<br>You set it up, for example<br><b style="color:var(--tx)">geo-redundant storage</b>.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:300px;width:2px;height:480px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:300px;width:1050px;gap:60px">
        ${["Pick a region for speed, cost, data law and services. This course: Central India.", "Central India has three availability zones: survive a building failure.", "Paired with South India, for regional disasters. Clean up: nothing to delete."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:36px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Resource groups, locks and the Activity Log</div>
      <div style="margin-top:80px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
