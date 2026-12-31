// Cards for the ShopKart capstone lab, part 1 (LV-12, 31 Dec: no course name on any card) (id capstone-shopkart-1).
module.exports = ({ page, show, script }) => {
  const box = (x, y, w, h, inner, cls = "") => `<div class="abs glass box ${cls}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px">${inner}</div>`;
  const arrow = (x, y, t = "→", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font:700 60px Outfit;color:var(--y)">${t}</div>`;
  const CARDS = {
    arch: (n) => require("./arch.js")({ page, show }, 1, n),
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">Capstone: ShopKart</div>
      <div class="big" style="margin-top:34px">A real shop<br><span class="y">with no passwords.</span></div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:80px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1350px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:400px;top:250px;width:1120px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span>Azure subscription, portal + Cloud Shell</div>
        <div class="row"><span class="n d">✓</span>About 20 minutes</div>
        <div class="row"><span class="n d">!</span>Cost: a few rupees (pay per use)</div>
        <div class="row"><span class="n d">!</span>Keep the group for parts 2 and 3</div>
      </div></div>`),
    concept: (n) => page(`${box(100, 230, 1720, 250, `<span class="chip y">Why each part</span><div class="mid" style="margin-top:22px">Storage for the shop, a vault for its key, one identity for the app.</div>`)}
      ${box(100, 540, 820, 280, `<span class="chip ok">Without the identity</span><div class="txt" style="margin-top:22px">A storage key in the app:<br>a secret that leaks and never expires.</div>`, show(2, n))}
      ${box(1000, 540, 820, 280, `<span class="chip ok">Least privilege</span><div class="txt" style="margin-top:22px">Read pictures, add orders,<br>read one secret. Nothing more.</div>`, show(3, n))}`),
    steps: () => page(`<div class="abs" style="left:300px;top:240px;width:1320px">
      <div class="k">Four parts</div>
      <div class="list" style="margin-top:40px">
        ${["What you are building", "Group and storage, with the catalogue", "The signing key in Key Vault", "One identity, the smallest scopes"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">Roles on the whole account</div>
      <div class="txt" style="margin-top:26px;line-height:1.6">The app could change<br>or delete the catalogue.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">FIX</span>
        <div class="mid" style="margin-top:40px">Scope to the container</div>
        <div class="txt" style="margin-top:26px;line-height:1.6">Reader on product-images,<br>contributor on orders only.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:250px;width:2px;height:580px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:250px;width:1050px;gap:50px">
        ${["ShopKart: browser, app, storage, vault, identity.", "The catalogue sits in private Blob storage.", "The receipt key lives in Key Vault.", "The identity can do only what the app does."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:34px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Capstone, part 2:<br>run ShopKart and shop on it</div>
      <div style="margin-top:70px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
