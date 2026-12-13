#!/usr/bin/env node
// One-time YouTube sign-in for the daily pipeline. Run it on your own computer, never in CI:
//   YT_CLIENT_ID=... YT_CLIENT_SECRET=... node src/youtube-auth.js
// Installed-app loopback flow with PKCE (http://127.0.0.1:<random port>), offline access, consent prompt.
// Prints the sign-in URL, waits for Google to redirect back, exchanges the code, then prints only the
// refresh token and the channel title. Save the token as the GitHub Actions secret YT_REFRESH_TOKEN.
// No dependencies (Node 20+).
const crypto = require("crypto");
const http = require("http");

const SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.force-ssl"];
const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const CHANNELS_URL = "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true";
const WAIT_MS = 5 * 60000;

const b64url = (buf) => buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

function page(res, status, title, text) {
  res.writeHead(status, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
  res.end(`<!doctype html><meta charset="utf-8"><title>${title}</title><body style="font:16px system-ui;margin:3rem;max-width:40rem"><h1>${title}</h1><p>${text}</p></body>`);
}

// starts the loopback server and resolves with the authorization code
function waitForCode(server, state) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("no sign-in within 5 minutes")), WAIT_MS);
    server.on("request", (req, res) => {
      const url = new URL(req.url, "http://127.0.0.1");
      if (url.pathname !== "/") return page(res, 404, "Not found", "");
      const err = url.searchParams.get("error");
      if (err) { page(res, 400, "Sign-in cancelled", "You can close this tab."); clearTimeout(timer); return reject(new Error(`sign-in failed: ${err.replace(/[^\w.-]/g, "").slice(0, 60)}`)); }
      if (url.searchParams.get("state") !== state) return page(res, 400, "Wrong request", "The state did not match. Start again.");
      const code = url.searchParams.get("code");
      if (!code) return page(res, 400, "No code", "Start again.");
      page(res, 200, "Signed in", "You can close this tab and go back to the terminal.");
      clearTimeout(timer);
      resolve(code);
    });
  });
}

async function main() {
  const clientId = (process.env.YT_CLIENT_ID || "").trim();
  const clientSecret = (process.env.YT_CLIENT_SECRET || "").trim();
  if (!clientId || !clientSecret) {
    console.error("Set YT_CLIENT_ID and YT_CLIENT_SECRET (your Desktop OAuth client) first:\n  YT_CLIENT_ID=... YT_CLIENT_SECRET=... node src/youtube-auth.js");
    process.exit(1);
  }

  const verifier = b64url(crypto.randomBytes(48));
  const challenge = b64url(crypto.createHash("sha256").update(verifier).digest());
  const state = b64url(crypto.randomBytes(24));

  const server = http.createServer();
  await new Promise((r, j) => server.listen(0, "127.0.0.1", r).on("error", j));
  const redirectUri = `http://127.0.0.1:${server.address().port}`;
  const codeP = waitForCode(server, state);

  const auth = new URL(AUTH_URL);
  auth.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
    code_challenge: challenge,
    code_challenge_method: "S256",
    state,
  }).toString();
  console.log("1. Open this link in a browser and sign in with the Google account that owns the YouTube channel:\n");
  console.log(`   ${auth.toString()}\n`);
  console.log(`2. Waiting for Google to send you back to ${redirectUri} ...`);

  let code;
  try { code = await codeP; } finally { server.close(); }

  const tokRes = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code", code_verifier: verifier }).toString(),
  });
  const tok = await tokRes.json().catch(() => ({}));
  if (!tokRes.ok) throw new Error(`code exchange failed: HTTP ${tokRes.status} ${typeof tok.error === "string" ? tok.error : ""}`.trim());
  if (!tok.refresh_token) throw new Error("Google returned no refresh token. Remove this app's access at https://myaccount.google.com/permissions and run again.");
  const granted = String(tok.scope || "").split(" ");
  const missing = SCOPES.filter((s) => !granted.includes(s));

  let channel = "(could not read the channel)";
  const chRes = await fetch(CHANNELS_URL, { headers: { Authorization: `Bearer ${tok.access_token}` } });
  if (chRes.ok) {
    const ch = await chRes.json().catch(() => ({}));
    channel = ch.items && ch.items[0] ? ch.items[0].snippet.title : "(this Google account has no YouTube channel)";
  }

  console.log(`\nChannel: ${channel}`);
  if (missing.length) console.log(`Warning: these scopes were not granted, so uploads or captions will fail: ${missing.join(", ")}`);
  console.log(`\nRefresh token:\n\n${tok.refresh_token}\n`);
  console.log("Save it in GitHub: wm-course-renderer → Settings → Secrets and variables → Actions → New repository secret,");
  console.log("name YT_REFRESH_TOKEN. Do not paste it anywhere else (chat, issues, files), and clear your terminal afterwards.");
  console.log("If the OAuth consent screen is still in Testing mode, this token stops working after 7 days: publish it to Production.");
}

main().catch((e) => {
  console.error(`error: ${e.message}`);
  process.exit(1);
});
