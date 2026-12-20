// Cards for the Azure Foundation lab "Store blobs, change a tier and add a lifecycle rule" (id storage-tiers-security-web-1).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">Every file on Hot storage?</div>
      <div class="big" style="margin-top:34px">You pay top price for old invoices.<br><span class="y">Tier them, and let a rule do it.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span>Your Azure subscription</div>
        <div class="row"><span class="n d">✓</span>About 15 minutes</div>
        <div class="row"><span class="n d">!</span>A few rupees a month for storage</div>
        <div class="row"><span class="n d">!</span>Keep <span class="mono y" style="font-size:32px">rg-azlab-st</span>&nbsp;for the next two labs</div></div></div>`),
    concept: (n) => page(`${box(100, 230, 560, 330, `<span class="chip y">storage account</span><div class="mid" style="margin-top:22px">containers → blobs</div><div class="txt" style="margin-top:14px">A blob is just a file</div>`)}
      ${box(720, 230, 1100, 330, `<span class="chip y">access tiers</span><div class="list" style="margin-top:22px;gap:14px">
        <div class="row" style="font-size:32px"><span class="mono y" style="width:270px;white-space:nowrap">Hot</span>read often</div>
        <div class="row" style="font-size:32px"><span class="mono y" style="width:270px;white-space:nowrap">Cool · Cold</span>cheaper to store, dearer to read</div>
        <div class="row" style="font-size:32px"><span class="mono y" style="width:270px;white-space:nowrap">Archive</span>cheapest, offline</div></div>`, show(2, n))}
      ${box(100, 620, 1720, 200, `<span class="chip ok">lifecycle rule + Entra sign-in</span><div class="txt" style="margin-top:18px">Blobs move tier by age · a data role means no account keys</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:220px;width:1320px">
      <div class="k">Five parts</div>
      <div class="list" style="margin-top:40px">
        ${["Create the storage account", "Give yourself <span class='mono y' style='font-size:34px'>Storage Blob Data Contributor</span>", "Upload two blobs, move one to Cool", "Add a lifecycle rule", "Check it from the CLI"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">Anonymous access on</div>
      <div class="txt" style="margin-top:26px;line-height:1.6">Turned on to share one file.<br>Now anyone with the link<br>can read it.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Keep it off</div>
        <div class="txt" style="margin-top:26px;line-height:1.6">Share one blob with a<br>short-lived SAS link.<br>That's the next lab.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["A storage account holds containers; containers hold blobs.", "Hot, Cool, Cold, Archive: cooler = cheaper to store, dearer to read.", "A data role with Entra sign-in means no account keys.", "Lifecycle rules move or delete blobs by age; a prefix limits where."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Share one blob with<br>a user delegation SAS</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
