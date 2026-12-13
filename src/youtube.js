// YouTube Data API v3 with plain fetch: refresh-token exchange, resumable video upload, caption upload.
// Nothing here prints; callers log short, secret-free lines. Tokens and the upload session URL are
// masked by the caller (see daily.js).
const fs = require("fs");
const { request, json, sleep } = require("./net");

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const UPLOAD_URL = "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status";
const CAPTIONS_URL = "https://www.googleapis.com/upload/youtube/v3/captions?uploadType=multipart&part=snippet";
const PRIVACY = ["unlisted", "public", "private"];
const QUOTA_REASONS = ["quotaExceeded", "uploadLimitExceeded", "dailyLimitExceeded"];

class YouTubeError extends Error {
  constructor(message, { status, reason, quota } = {}) {
    super(message);
    this.status = status;
    this.reason = reason;
    this.quota = !!quota;
  }
}

// the API's machine-readable reason ("quotaExceeded", "invalid_grant", ...); never its prose
async function failure(res, what) {
  const body = await json(res);
  const reason = body?.error?.errors?.[0]?.reason || (typeof body?.error === "string" ? body.error : body?.error?.status) || "";
  const safe = /^[A-Za-z_]{1,60}$/.test(reason) ? reason : "";
  return new YouTubeError(`${what}: HTTP ${res.status}${safe ? ` ${safe}` : ""}`, { status: res.status, reason: safe, quota: QUOTA_REASONS.includes(safe) });
}

async function accessToken({ clientId, clientSecret, refreshToken }) {
  const body = new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: "refresh_token" });
  const res = await request(TOKEN_URL, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() },
    { what: "youtube token", timeoutMs: 30000 });
  if (!res.ok) throw await failure(res, "youtube token");
  const data = await json(res);
  if (!data.access_token) throw new YouTubeError("youtube token: no access_token");
  return data.access_token;
}

function videoMetadata(meta, privacy = "unlisted") {
  return {
    snippet: {
      title: meta.title,
      description: meta.description,
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      categoryId: "27",
      defaultLanguage: "en",
      defaultAudioLanguage: "en",
    },
    status: {
      privacyStatus: PRIVACY.includes(privacy) ? privacy : "unlisted",
      selfDeclaredMadeForKids: false,
      embeddable: true,
    },
  };
}

// Starts a resumable session; returns the session URL (Location header).
async function startUpload(token, metadata, size) {
  const res = await request(UPLOAD_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": "video/mp4",
      "X-Upload-Content-Length": String(size),
    },
    body: JSON.stringify(metadata),
  }, { what: "youtube upload start", timeoutMs: 60000 });
  if (!res.ok) throw await failure(res, "youtube upload start");
  const loc = res.headers.get("location");
  if (!loc || !/^https:\/\//.test(loc)) throw new YouTubeError("youtube upload start: no session URL");
  return loc;
}

// Uploads the bytes to a resumable session, resuming after network errors and 5xx (up to `tries`).
async function sendBytes(session, data, { tries = 6, baseDelayMs = 3000, timeoutMs = 30 * 60000 } = {}) {
  const size = data.length;
  let offset = 0;
  let lastErr = "network error";
  for (let i = 1; i <= tries; i++) {
    let res;
    try {
      const chunk = offset ? data.subarray(offset) : data;
      const headers = { "Content-Type": "video/mp4" };
      if (offset) headers["Content-Range"] = `bytes ${offset}-${size - 1}/${size}`;
      res = await fetch(session, { method: "PUT", headers, body: chunk, signal: AbortSignal.timeout(timeoutMs) });
    } catch (e) {
      res = null;
      lastErr = e.name === "TimeoutError" ? "timeout" : e.name || "network error";
    }
    if (res && (res.status === 200 || res.status === 201)) {
      const body = await json(res);
      if (!body.id) throw new YouTubeError("youtube upload: no video id");
      return body.id;
    }
    if (res && res.status < 500 && res.status !== 308) throw await failure(res, "youtube upload");
    if (res) lastErr = `HTTP ${res.status}`;
    if (i === tries) break;
    await sleep(baseDelayMs * 2 ** (i - 1));
    // ask how much arrived, then resume from there
    try {
      const st = await fetch(session, { method: "PUT", headers: { "Content-Range": `bytes */${size}` }, signal: AbortSignal.timeout(60000) });
      if (st.status === 200 || st.status === 201) { const b = await json(st); if (b.id) return b.id; }
      if (st.status === 308) { const r = st.headers.get("range"); offset = r ? parseInt(r.split("-")[1], 10) + 1 : 0; }
      else if (st.status === 404 || st.status === 410) throw new YouTubeError(`youtube upload: session expired (HTTP ${st.status})`);
    } catch (e) {
      if (e instanceof YouTubeError) throw e;
      // could not ask; retry from the last known offset
    }
  }
  throw new YouTubeError(`youtube upload failed: ${lastErr}`);
}

async function uploadVideo({ token, file, meta, privacy, sendOpts }) {
  const data = fs.readFileSync(file);
  const session = await startUpload(token, videoMetadata(meta, privacy), data.length);
  return { id: await sendBytes(session, data, sendOpts), session };
}

function captionsBody(videoId, vtt, boundary) {
  const meta = JSON.stringify({ snippet: { videoId, language: "en", name: "English" } });
  return Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`),
    Buffer.isBuffer(vtt) ? vtt : Buffer.from(vtt),
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
}

async function uploadCaptions({ token, videoId, file }) {
  const boundary = `wmcr${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  const res = await request(CAPTIONS_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": `multipart/related; boundary=${boundary}` },
    body: captionsBody(videoId, fs.readFileSync(file), boundary),
  }, { what: "youtube captions", timeoutMs: 120000 });
  if (!res.ok) throw await failure(res, "youtube captions");
  const body = await json(res);
  return body.id || null;
}

module.exports = { accessToken, videoMetadata, startUpload, sendBytes, uploadVideo, uploadCaptions, captionsBody, YouTubeError, PRIVACY, TOKEN_URL, UPLOAD_URL, CAPTIONS_URL };
