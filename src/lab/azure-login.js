// Signs in to the Azure portal as the lab user (Entra ID: user name, password, authenticator code).
// Logs are public: nothing here prints the user, the password, codes, tenant or subscription ids,
// or page text that could hold them. Failures report a fixed step name only.
const { totp, secondsLeft } = require("./totp");
const { sleep } = require("../net");

const PORTAL = "https://portal.azure.com/";

// the screens the Microsoft sign-in flow can show, checked in this order
// Microsoft keeps off-screen copies of the boxes (class moveOffScreen, aria-hidden) for password managers;
// every box selector skips them.
const SCREENS = [
  // signed in only once the portal shell (top bar with the account button) has rendered
  ["portal", async (p) => /^https:\/\/portal\.azure\.com\//.test(p.url()) && (await p.locator('.fxs-topbar:visible, #_weave_e_5:visible, .fxs-avatarmenu:visible').count()) > 0],
  ["unknown-user", (p) => p.locator('#usernameError:visible').count()],
  ["wrong-password", (p) => p.locator('#passwordError:visible').count()],
  ["wrong-code", (p) => p.locator('#idSpan_SAOTCC_Error_OTC:visible').count()],
  ["password", (p) => p.locator('input[name="passwd"]:visible:not(.moveOffScreen):not([aria-hidden="true"])').count()],
  ["code", (p) => p.locator('input[name="otc"]:visible:not(.moveOffScreen):not([aria-hidden="true"])').count()],
  ["pick-method", (p) => p.locator('[data-value="PhoneAppOTP"]:visible, [data-value="SoftwareTokenOTP"]:visible').count()],
  ["push", (p) => p.locator('#signInAnotherWay:visible, a:has-text("I can\'t use my Microsoft Authenticator app right now"):visible').count()],
  ["stay-signed-in", (p) => p.locator('#KmsiCheckboxField:visible, #idBtn_Back:visible, #declineButton:visible, #acceptButton:visible, :text("Stay signed in?"):visible').count()],
  ["secure-nudge", (p) => p.locator(':text("Let\'s keep your account secure"):visible, :text("Keep your account secure"):visible, :text("More information required"):visible').count()],
  ["user", (p) => p.locator('input[name="loginfmt"]:visible:not(.moveOffScreen):not([aria-hidden="true"])').count()],
  ["blocked", (p) => p.locator('#idTD_Error:visible, #ProofUpDescription:visible, text=/sign-in was blocked|Your account has been locked|Help us protect your account/i').count()],
];

async function screen(page) {
  for (const [name, test] of SCREENS) {
    try { if (await test(page)) return name; } catch { /* page moved on */ }
  }
  return "loading";
}

// types into a sign-in box and presses the page's visible submit button. Microsoft's page can re-render
// (and clear the box) just after it appears, so it waits for the page to settle, types, and checks the
// text is still there at the moment of the click; then it waits for the box to slide away or an error.
async function typeAndSubmit(page, selector, value, button) {
  const box = page.locator(`${selector}:visible`).first();
  await box.waitFor({ state: "visible", timeout: 20000 });
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  let typed = false;
  for (let i = 0; i < 4 && !typed; i++) {
    await sleep(1500);
    await box.click({ timeout: 5000 }).catch(() => {});
    await box.fill("");
    await box.pressSequentially(value, { delay: 30 });
    await sleep(1000);
    typed = (await box.inputValue().catch(() => "")) === value;
  }
  if (!typed) throw new Error("sign-in: the sign-in box kept clearing");
  await page.locator(button || '#idSIButton9:visible, input[type="submit"]:visible').first().click({ timeout: 5000 });
  const until = Date.now() + 20000;
  while (Date.now() < until) {
    await sleep(500);
    if ((await page.locator(`${selector}:visible`).count().catch(() => 0)) === 0) break;
    if ((await page.locator("#usernameError:visible, #passwordError:visible, #idSpan_SAOTCC_Error_OTC:visible").count().catch(() => 0)) > 0) break;
  }
  await sleep(1000);
}

// headings and button labels of an unknown screen, emails and long numbers removed (for public logs)
async function describe(page) {
  const t = await page.evaluate(() => [...document.querySelectorAll('[role="heading"], h1, h2, .title, button, input[type="submit"], input[type="button"], a.btn')]
    .filter((e) => e.offsetParent && e.getBoundingClientRect().width > 20)
    .map((e) => (e.value || e.innerText || "").trim()).filter(Boolean).slice(0, 8).join(" | ")).catch(() => "");
  return t.replace(/[\w.+-]+@[\w.-]+/g, "[email]").replace(/[0-9a-f-]{16,}/gi, "[id]").replace(/\d{4,}/g, "[n]").slice(0, 240) || "nothing readable";
}

async function signIn(page, { user, password, totpSecret, timeoutMs = 120000 } = {}) {
  if (!user || !password || !totpSecret) throw new Error("sign-in: a lab secret is missing");
  await page.goto(PORTAL, { waitUntil: "domcontentloaded", timeout: 60000 });
  const deadline = Date.now() + timeoutMs;
  const seen = new Map();
  let lastCode = "";
  while (Date.now() < deadline) {
    const s = await screen(page);
    if (s !== "loading" || process.env.LAB_DEBUG) console.log(`  sign-in screen: ${s}`); // fixed names only
    seen.set(s, (seen.get(s) || 0) + 1);
    if (s !== "loading" && s !== "portal" && seen.get(s) > 6) throw new Error(`sign-in stuck at: ${s}`);
    if (s === "portal") {
      // wait for the portal shell, then dismiss the first-visit tour if it shows
      if (!seen.has("user") && !seen.has("password")) throw new Error("sign-in: portal shown without a sign-in (unexpected session)");
      await page.locator('button:has-text("Maybe later"):visible, button:has-text("Skip"):visible').first().click({ timeout: 4000 }).catch(() => {});
      return { ok: true, steps: [...seen.keys()].filter((k) => k !== "loading") };
    }
    if (s === "unknown-user") {
      const msg = await page.locator("#usernameError").innerText().catch(() => "");
      throw new Error(`Microsoft refused AZ_LAB_USER: ${msg.replace(/[\w.+-]+@[\w.-]+/g, "[email]").slice(0, 160)}`);
    }
    if (s === "wrong-password") {
      // Microsoft's own fixed error text (e.g. "incorrect" vs "locked") and the sign-in host; the caller strips secrets
      const msg = await page.locator("#passwordError").innerText().catch(() => "");
      let host = "?";
      try { host = new URL(page.url()).host; } catch {}
      throw new Error(`Microsoft rejected the password on ${host}: ${msg.replace(/[\w.+-]+@[\w.-]+/g, "[email]").slice(0, 160)}`);
    }
    if (s === "wrong-code") throw new Error("Microsoft rejected the authenticator code (check AZ_LAB_TOTP_SECRET is the secret key from the same registration you finished)");
    if (s === "secure-nudge") {
      // Microsoft's prompt to register more sign-in methods; skip it when Microsoft allows that
      const skip = page.locator('a:has-text("Skip for now"):visible, button:has-text("Skip for now"):visible, a:has-text("Skip setup"):visible, #btnAskLater:visible').first();
      if (await skip.count()) { await skip.click(); await sleep(2500); continue; }
      throw new Error("Microsoft asks the lab user to set up more security info (\"Let's keep your account secure\") and offers no skip");
    }
    if (s === "blocked") throw new Error("sign-in blocked by Microsoft (blocked, locked, or MFA setup unfinished)");
    if (s === "user") {
      await typeAndSubmit(page, 'input[name="loginfmt"]:not(.moveOffScreen):not([aria-hidden="true"])', user);
    } else if (s === "password") {
      await typeAndSubmit(page, 'input[name="passwd"]:not(.moveOffScreen):not([aria-hidden="true"])', password);
    } else if (s === "push") {
      await page.locator('#signInAnotherWay:visible, a:has-text("I can\'t use my Microsoft Authenticator app right now"):visible').first().click();
    } else if (s === "pick-method") {
      await page.locator('[data-value="PhoneAppOTP"]:visible, [data-value="SoftwareTokenOTP"]:visible').first().click();
    } else if (s === "code") {
      if (secondsLeft() < 6) await sleep(secondsLeft() * 1000 + 500);
      let code = totp(totpSecret);
      if (code === lastCode) { await sleep(secondsLeft() * 1000 + 500); code = totp(totpSecret); }
      lastCode = code;
      await typeAndSubmit(page, 'input[name="otc"]:not(.moveOffScreen):not([aria-hidden="true"])', code, '#idSubmit_SAOTCC_Continue:visible, input[type="submit"]:visible');
    } else if (s === "stay-signed-in") {
      await page.locator('#idBtn_Back:visible, #declineButton:visible, button:has-text("No"):visible, #acceptButton:visible, #idSIButton9:visible').first().click();
    }
    await sleep(s === "loading" ? 1000 : 2500);
  }
  let host = "?";
  try { host = new URL(page.url()).host; } catch {}
  throw new Error(`sign-in timed out at: ${await screen(page)} (host ${host}; page shows: ${await describe(page)})`);
}

module.exports = { signIn, screen, PORTAL };
