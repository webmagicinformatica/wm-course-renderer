// The ShopKart architecture card shared by the three capstone labs (LV-12): every component, how one order flows,
// and which part builds what. `part` (1-3) lights up what that lab builds; the rest stays dim. No course name.
module.exports = ({ page, show }, part, n = 9) => {
  const P = { browser: 0, web: 2, app: 2, plan: 2, logs: 2, images: 1, orders: 1, kv: 1, id: 1 };
  const on = (k) => (part === 3 || P[k] === 0 || P[k] === part ? "" : "dim");
  const box = (k, x, y, w, title, sub, chip = "y") => `<div class="abs glass box ${on(k)}" style="left:${x}px;top:${y}px;width:${w}px;min-height:120px;padding:18px 24px">
      <span class="chip ${chip}">${title}</span><div class="txt" style="margin-top:12px;font-size:26px;line-height:1.35">${sub}</div></div>`;
  const line = (x, y, w, h, t = "", cls = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:var(--edge)"></div>${t ? `<div class="abs ${cls}" style="left:${x + 10}px;top:${y - 40}px;font:500 22px Inter;color:var(--tx2)">${t}</div>` : ""}`;
  return page(`<div class="abs k" style="left:110px;top:150px">What you're building${part ? ` · this lab builds part ${part}` : ""}</div>
    ${box("browser", 110, 300, 360, "Shopper", "Browser, HTTPS")}
    ${line(470, 360, 120, 4, "", show(2, n))}
    <div class="abs ${show(2, n)}" style="left:590px;top:230px;width:1230px;height:440px;border:2px dashed var(--edge);border-radius:28px"></div>
    <div class="abs ${show(2, n)}" style="left:620px;top:246px;font:600 22px Inter;color:var(--tx2)">App Service plan plan-shopkart, Linux B1 (part 2)</div>
    <div class="${show(2, n)}">${box("web", 620, 300, 330, "HTTPS address", "app-shopkart-…azurewebsites.net")}
    ${box("app", 990, 300, 380, "ShopKart web app", "Python code from a zip, runs as id-shopkart-web")}
    ${box("plan", 1410, 300, 380, "Instances", "One B1 machine; part 3 adds a second")}
    ${box("logs", 1410, 500, 380, "Log stream", "Every request's log line")}</div>
    <div class="${show(3, n)}">${line(1178, 486, 4, 214)}
    ${box("images", 620, 700, 400, "Blob: product-images", "Catalogue and pictures (read)", "ok")}
    ${box("orders", 1050, 700, 330, "Blob: orders", "One file per order (write)", "ok")}
    ${box("kv", 1410, 700, 380, "Key Vault", "order-signing-key", "ok")}</div>
    <div class="${show(4, n)}">${box("id", 110, 905, 1680, "Managed identity id-shopkart-web (part 1)", "The app's own sign-in to storage and to the vault: no keys or passwords anywhere.", "ok")}</div>`);
};
