// Lab sign-in check: proves the lab secrets work and that Microsoft lets this runner sign in.
// Prints only which secrets are set, the sign-in screens passed, and ok / the step that failed.
const { chromium } = require("playwright");
const { signIn } = require("./azure-login");
const { clean, mask } = require("../net");

(async () => {
  const user = (process.env.AZ_LAB_USER || "").trim();
  const rawPassword = process.env.AZ_LAB_PASSWORD || "";
  // a pasted secret often carries a space or line break at either end
  const password = rawPassword.replace(/^[\s\u200b\ufeff]+|[\s\u200b\ufeff]+$/g, "");
  const totpSecret = (process.env.AZ_LAB_TOTP_SECRET || "").trim();
  mask(user, password, rawPassword, totpSecret);
  const set = { AZ_LAB_USER: !!user, AZ_LAB_PASSWORD: !!password, AZ_LAB_TOTP_SECRET: !!totpSecret };
  console.log("secrets set:", JSON.stringify(set));
  // shape only, never the value: helps spot a missing domain or a pasted label
  console.log("AZ_LAB_PASSWORD had spaces or line breaks at the ends:", rawPassword !== password ? "yes (removed)" : "no");
  if (user) console.log("AZ_LAB_USER looks like:", /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(user) ? "name@domain" : "NOT name@domain");
  if (!user || !password || !totpSecret) process.exit(2);
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, locale: "en-US" })).newPage();
  let code = 0;
  try {
    const r = await signIn(page, { user, password, totpSecret });
    console.log("signed in: yes; screens passed:", r.steps.join(" > "));
  } catch (e) {
    console.log("signed in: no;", clean(e.message, [user, password, totpSecret]));
    code = 1;
  } finally {
    await browser.close();
  }
  process.exit(code);
})();
