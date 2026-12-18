// Signs in to the Azure portal as the lab user (Entra ID: user name, password, authenticator code).
// Logs are public: nothing here prints the user, the password, codes, tenant or subscription ids,
// or page text that could hold them. Failures report a fixed step name only.
const { totp, secondsLeft } = require("./totp");
const { sleep } = require("../net");

const PORTAL = "https://portal.azure.com/";

// the screens the Microsoft sign-in flow can show, checked in this order
const SCREENS = [
  // signed in only once the portal shell (top bar with the account button) has rendered
  ["portal", async (p) => /^https:\/\/portal\.azure\.com\//.test(p.url()) && (await p.locator('.fxs-topbar:visible, #_weave_e_5:visible, .fxs-avatarmenu:visible').count()) > 0],
  ["unknown-user", (p) => p.locator('#usernameError:visible').count()],
  ["wrong-password", (p) => p.locator('#passwordError:visible').count()],
  ["wrong-code", (p) => p.locator('#idSpan_SAOTCC_Error_OTC:visible').count()],
  ["password", (p) => p.locator('input[name="passwd"]:visible').count()],
  ["code", (p) => p.locator('input[name="otc"]:visible').count()],
  ["pick-method", (p) => p.locator('[data-value="PhoneAppOTP"]:visible, [data-value="SoftwareTokenOTP"]:visible').count()],
  ["push", (p) => p.locator('#signInAnotherWay:visible, a:has-text("I can\'t use my Microsoft Authenticator app right now"):visible').count()],
  ["stay-signed-in", (p) => p.locator('#KmsiCheckboxField:visible, #idBtn_Back:visible').count()],
  ["user", (p) => p.locator('input[name="loginfmt"]:visible').count()],
  ["blocked", (p) => p.locator('#idTD_Error:visible, #ProofUpDescription:visible, text=/sign-in was blocked|Your account has been locked|More information required|Help us protect your account/i').count()],
];

async function screen(page) {
  for (const [name, test] of SCREENS) {
    try { if (await test(page)) return name; } catch { /* page moved on */ }
  }
  return "loading";
}

// types into a sign-in box once its slide-in animation has settled, and confirms the text stuck
// (filling too early leaves the box empty: "Please enter your password")
async function typeInto(page, selector, value) {
  const box = page.locator(`${selector}:visible`).first();
  await box.waitFor({ state: "visible", timeout: 20000 });
  for (let i = 0; i < 3; i++) {
    await sleep(1200);
    await box.click({ timeout: 5000 }).catch(() => {});
    await box.fill(value);
    await sleep(400);
    if ((await box.inputValue().catch(() => "")) === value) return;
  }
  throw new Error("sign-in: could not type into the sign-in box");
}

// presses the page's visible submit button, then waits for that box to slide away or an error to show,
// so a box that is still animating out is never typed into twice
async function submitAndWait(page, selector, button) {
  const box = page.locator(`${selector}:visible`).first();
  // click the visible button (pressing Enter behaves differently on Microsoft's user-name page)
  await page.locator(button || '#idSIButton9:visible, input[type="submit"]:visible').first().click({ timeout: 5000 });
  const until = Date.now() + 20000;
  while (Date.now() < until) {
    await sleep(500);
    if ((await page.locator(`${selector}:visible`).count().catch(() => 0)) === 0) break;
    if ((await page.locator("#usernameError:visible, #passwordError:visible, #idSpan_SAOTCC_Error_OTC:visible").count().catch(() => 0)) > 0) break;
  }
  await sleep(1000);
}

async function signIn(page, { user, password, totpSecret, timeoutMs = 120000 } = {}) {
  if (!user || !password || !totpSecret) throw new Error("sign-in: a lab secret is missing");
  await page.goto(PORTAL, { waitUntil: "domcontentloaded", timeout: 60000 });
  const deadline = Date.now() + timeoutMs;
  const seen = new Map();
  let lastCode = "";
  while (Date.now() < deadline) {
    const s = await screen(page);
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
    if (s === "blocked") throw new Error("sign-in blocked by Microsoft (blocked, locked, or MFA setup unfinished)");
    if (s === "user") {
      await typeInto(page, 'input[name="loginfmt"]', user);
      await submitAndWait(page, 'input[name="loginfmt"]');
    } else if (s === "password") {
      await typeInto(page, 'input[name="passwd"]', password);
      await submitAndWait(page, 'input[name="passwd"]');
    } else if (s === "push") {
      await page.locator('#signInAnotherWay:visible, a:has-text("I can\'t use my Microsoft Authenticator app right now"):visible').first().click();
    } else if (s === "pick-method") {
      await page.locator('[data-value="PhoneAppOTP"]:visible, [data-value="SoftwareTokenOTP"]:visible').first().click();
    } else if (s === "code") {
      if (secondsLeft() < 6) await sleep(secondsLeft() * 1000 + 500);
      let code = totp(totpSecret);
      if (code === lastCode) { await sleep(secondsLeft() * 1000 + 500); code = totp(totpSecret); }
      lastCode = code;
      await typeInto(page, 'input[name="otc"]', code);
      await submitAndWait(page, 'input[name="otc"]', '#idSubmit_SAOTCC_Continue:visible, input[type="submit"]:visible');
    } else if (s === "stay-signed-in") {
      await page.locator('#idBtn_Back:visible, #idSIButton9:visible').first().click();
    }
    await sleep(s === "loading" ? 1000 : 2500);
  }
  let host = "?";
  try { host = new URL(page.url()).host; } catch {}
  throw new Error(`sign-in timed out at: ${await screen(page)} (host ${host})`);
}

module.exports = { signIn, screen, PORTAL };
