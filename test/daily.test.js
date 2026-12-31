// Unit tests for the daily pipeline with a mocked fetch: YouTube request building, the LMS flow,
// state merging and planning. No network, no render.   node test/daily.test.js
const assert = require("assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const yt = require("../src/youtube");
const jobs = require("../src/jobs");
const { processJob } = require("../src/daily");
const { chapters, chaptersVtt, cleanTitle } = require("../src/chapters");

const EXAMPLE = path.join(__dirname, "..", "jobs", "_example", "001-3f6c2a1e-8b4d-4c7a-9e2f-5a1b7c9d0e42.json");
const ID = "3f6c2a1e-8b4d-4c7a-9e2f-5a1b7c9d0e42";
const SECRETS = { LMS_PIPELINE_TOKEN: "lms-token-SECRET-123", YT_CLIENT_ID: "client-id-abc.apps.googleusercontent.com", YT_CLIENT_SECRET: "client-SECRET-xyz", YT_REFRESH_TOKEN: "1//refresh-SECRET-token" };
const SAS = "sv=2024&sig=SASSIGNATURE123";
const ACCESS = "ya29.ACCESS-SECRET";
const SESSION = "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&upload_id=SESSION-SECRET";

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
// processJob reads state/rerender.json through env.RERENDER_FILE; point it at a file that never exists
const NO_RERENDER = path.join(os.tmpdir(), "no-such-rerender.json");
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "daily-test-"));

// fetch mock: a list of [matcher, responder]; records every call
function mockFetch(routes) {
  const calls = [];
  global.fetch = async (url, opts = {}) => {
    const call = { url: String(url), method: opts.method || "GET", headers: opts.headers || {}, body: opts.body };
    calls.push(call);
    for (const [match, respond] of routes) {
      if (match(call)) {
        const r = typeof respond === "function" ? await respond(call) : respond;
        if (r instanceof Error) throw r;
        return new Response(r.body === undefined ? null : typeof r.body === "string" ? r.body : JSON.stringify(r.body), { status: r.status || 200, headers: r.headers || {} });
      }
    }
    throw new Error(`unexpected fetch ${call.method} ${call.url}`);
  };
  return calls;
}

const is = (method, re) => (c) => c.method === method && re.test(c.url);
const lmsRoutes = ({ uploadStatus = 200, attach = 200, detail = "This lesson already has a video.", chapters = false, chaptersPut = { status: 201 } } = {}) => [
  [is("POST", /^https:\/\/lms\.test\/api\/video-pipeline\/lessons\/[0-9a-f-]+\/upload$/), { status: uploadStatus, body: uploadStatus === 200 ? { upload_id: "up-1", video_put_url: `https://blob.test/v.mp4?${SAS}`, captions_put_url: `https://blob.test/v.vtt?${SAS}`, ...(chapters ? { chapters_put_url: `https://blob.test/v.chapters.vtt?${SAS}` } : {}), expires_at: "2026-12-14T00:00:00Z" } : { detail } }],
  [is("PUT", /^https:\/\/blob\.test\/v\.chapters\.vtt/), chaptersPut],
  [is("PUT", /^https:\/\/blob\.test\//), { status: 201 }],
  [is("POST", /\/attach$/), typeof attach === "function" ? attach : { status: attach, body: {} }],
];
const ytRoutes = ({ init = null } = {}) => [
  [is("POST", /^https:\/\/oauth2\.googleapis\.com\/token$/), { body: { access_token: ACCESS, expires_in: 3599 } }],
  [is("POST", /^https:\/\/www\.googleapis\.com\/upload\/youtube\/v3\/videos\?uploadType=resumable&part=snippet,status$/), init || { status: 200, headers: { Location: SESSION } }],
  [is("PUT", /upload_id=SESSION-SECRET/), { status: 200, body: { id: "dQw4w9WgXcQ" } }],
  [is("POST", /\/youtube\/v3\/captions\?uploadType=multipart&part=snippet$/), { body: { id: "cap1" } }],
];

function fakeRender() {
  return async (raw, { out }) => {
    fs.mkdirSync(out, { recursive: true });
    const mp4 = path.join(out, "lesson.mp4"), vtt = path.join(out, "lesson.vtt");
    fs.writeFileSync(mp4, Buffer.alloc(1000, 7));
    fs.writeFileSync(vtt, "WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nhello\n");
    const chapters = path.join(out, "lesson.chapters.vtt");
    fs.writeFileSync(chapters, "WEBVTT\n\n00:00:00.000 --> 00:04:01.600\nIntroduction\n");
    return { mp4, vtt, chapters, seconds: 241.6 };
  };
}

// runs processJob with console output captured, and checks no secret reached it
async function run(env, opts = {}) {
  const lines = [];
  const orig = console.log;
  // "::add-mask::<value>" is a GitHub Actions command (it is consumed by the runner and never shown in the log);
  // it is only printed when GITHUB_ACTIONS is set, so it is left out of the leak check.
  console.log = (...a) => { const l = a.join(" "); if (!l.startsWith("::add-mask::")) lines.push(l); };
  try {
    const res = await processJob({ file: opts.file || EXAMPLE, env: { LMS_URL: "https://lms.test", RERENDER_FILE: NO_RERENDER, ...env }, render: fakeRender(), outDir: path.join(tmp(), "out"), state: opts.state || {}, ytSendOpts: { baseDelayMs: 1 } });
    const text = lines.join("\n") + JSON.stringify(res);
    for (const s of [...Object.values(SECRETS), SAS, "SASSIGNATURE123", ACCESS, "SESSION-SECRET", "dQw4w9WgXcQ\n"]) assert.ok(!lines.join("\n").includes(s), `log leaked a secret`);
    for (const s of [SECRETS.LMS_PIPELINE_TOKEN, SECRETS.YT_REFRESH_TOKEN, ACCESS, SAS]) assert.ok(!text.includes(s), "result leaked a secret");
    assert.ok(!lines.join("\n").includes("dQw4w9WgXcQ"), "log printed the YouTube id");
    return { res, lines };
  } finally { console.log = orig; }
}

// ---------- YouTube request building ----------

test("video metadata: snippet and status", () => {
  const m = yt.videoMetadata({ title: "T", description: "D", tags: ["a", "b"] }, "public");
  assert.deepEqual(m, {
    snippet: { title: "T", description: "D", tags: ["a", "b"], categoryId: "27", defaultLanguage: "en", defaultAudioLanguage: "en" },
    status: { privacyStatus: "public", selfDeclaredMadeForKids: false, embeddable: true },
  });
  assert.equal(yt.videoMetadata({ title: "T", description: "D" }, "everyone").status.privacyStatus, "unlisted");
});

test("token exchange: form body to oauth2.googleapis.com", async () => {
  const calls = mockFetch([[is("POST", /oauth2\.googleapis\.com\/token/), { body: { access_token: ACCESS } }]]);
  const t = await yt.accessToken({ clientId: "cid", clientSecret: "cs", refreshToken: "rt" });
  assert.equal(t, ACCESS);
  assert.equal(calls[0].headers["Content-Type"], "application/x-www-form-urlencoded");
  const p = new URLSearchParams(calls[0].body);
  assert.deepEqual(Object.fromEntries(p), { client_id: "cid", client_secret: "cs", refresh_token: "rt", grant_type: "refresh_token" });
});

test("token exchange: invalid_grant is reported by reason only", async () => {
  mockFetch([[is("POST", /token/), { status: 400, body: { error: "invalid_grant", error_description: "Token has been expired or revoked." } }]]);
  await assert.rejects(yt.accessToken({ clientId: "a", clientSecret: "b", refreshToken: "c" }), (e) => e.message === "youtube token: HTTP 400 invalid_grant" && !e.quota);
});

test("resumable upload: init headers and body, then PUT of the bytes", async () => {
  const dir = tmp();
  const file = path.join(dir, "v.mp4");
  fs.writeFileSync(file, Buffer.alloc(1234, 1));
  const calls = mockFetch(ytRoutes());
  const up = await yt.uploadVideo({ token: ACCESS, file, meta: { title: "T", description: "D", tags: ["x"] }, privacy: "unlisted" });
  assert.equal(up.id, "dQw4w9WgXcQ");
  const [init, put] = calls;
  assert.equal(init.headers.Authorization, `Bearer ${ACCESS}`);
  assert.equal(init.headers["X-Upload-Content-Type"], "video/mp4");
  assert.equal(init.headers["X-Upload-Content-Length"], "1234");
  assert.equal(JSON.parse(init.body).snippet.categoryId, "27");
  assert.equal(put.method, "PUT");
  assert.equal(put.body.length, 1234);
  assert.equal(put.headers["Content-Range"], undefined);
});

test("resumable upload: resumes after a network error from the reported offset", async () => {
  const data = Buffer.alloc(500, 2);
  let n = 0;
  const calls = mockFetch([
    [(c) => c.method === "PUT" && c.headers["Content-Range"] === "bytes */500", { status: 308, headers: { Range: "bytes=0-199" } }],
    [(c) => c.method === "PUT", () => (++n === 1 ? new TypeError("fetch failed") : { status: 201, body: { id: "abcdefghijk" } })],
  ]);
  const id = await yt.sendBytes(SESSION, data, { baseDelayMs: 1 });
  assert.equal(id, "abcdefghijk");
  const last = calls[calls.length - 1];
  assert.equal(last.headers["Content-Range"], "bytes 200-499/500");
  assert.equal(last.body.length, 300);
});

test("resumable upload: quotaExceeded and uploadLimitExceeded are flagged as quota", async () => {
  for (const reason of ["quotaExceeded", "uploadLimitExceeded"]) {
    mockFetch([[is("POST", /videos/), { status: 403, body: { error: { code: 403, message: "x", errors: [{ reason, message: "x" }] } } }]]);
    await assert.rejects(yt.startUpload(ACCESS, {}, 10), (e) => e.quota === true && e.reason === reason);
  }
});

test("captions: multipart/related body with snippet then the VTT", async () => {
  const dir = tmp();
  const file = path.join(dir, "c.vtt");
  fs.writeFileSync(file, "WEBVTT\n\n00:00:00.000 --> 00:00:01.000\nhi\n");
  const calls = mockFetch([[is("POST", /captions/), { body: { id: "c1" } }]]);
  await yt.uploadCaptions({ token: ACCESS, videoId: "VID12345678", file });
  const c = calls[0];
  const b = c.headers["Content-Type"].match(/^multipart\/related; boundary=(\S+)$/)[1];
  const body = c.body.toString();
  assert.ok(body.startsWith(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n`));
  assert.ok(body.includes(JSON.stringify({ snippet: { videoId: "VID12345678", language: "en", name: "English" } })));
  assert.ok(body.includes("\r\nContent-Type: application/octet-stream\r\n\r\nWEBVTT"));
  assert.ok(body.endsWith(`\r\n--${b}--\r\n`));
});

// ---------- the per-lesson flow ----------

test("full run: LMS upload, blob PUTs, attach blob, YouTube, captions, attach youtube", async () => {
  const calls = mockFetch([...lmsRoutes(), ...ytRoutes()]);
  const { res } = await run({ ...SECRETS, YT_PRIVACY: "unlisted" });
  assert.equal(res.status, "published");
  assert.equal(res.blob, true);
  assert.equal(res.youtube_id, "dQw4w9WgXcQ");
  assert.equal(res.duration_seconds, 242);
  const seq = calls.map((c) => `${c.method} ${c.url.replace(/\?.*/, "").replace(/^https:\/\/[^/]+/, "")}`);
  assert.deepEqual(seq, [
    `POST /api/video-pipeline/lessons/${ID}/upload`,
    "PUT /v.mp4", "PUT /v.vtt",
    `POST /api/video-pipeline/lessons/${ID}/attach`,
    "POST /token", "POST /upload/youtube/v3/videos", "PUT /upload/youtube/v3/videos", "POST /upload/youtube/v3/captions",
    `POST /api/video-pipeline/lessons/${ID}/attach`,
  ]);
  assert.equal(calls[0].headers["X-Pipeline-Token"], SECRETS.LMS_PIPELINE_TOKEN);
  assert.equal(calls[1].headers["x-ms-blob-type"], "BlockBlob");
  assert.equal(calls[1].headers["Content-Type"], "video/mp4");
  assert.equal(calls[2].headers["Content-Type"], "text/vtt");
  assert.deepEqual(JSON.parse(calls[3].body), { source: "blob", upload_id: "up-1", duration_seconds: 242 });
  const meta = JSON.parse(calls[5].body);
  const job = JSON.parse(fs.readFileSync(EXAMPLE, "utf8"));
  assert.equal(meta.snippet.title, job.youtube.title);
  assert.deepEqual(meta.snippet.tags, job.youtube.tags);
  assert.equal(meta.status.privacyStatus, "unlisted");
  assert.deepEqual(JSON.parse(calls[8].body), { source: "youtube", youtube_id: "dQw4w9WgXcQ", duration_seconds: 242 });
});

test("chapters: PUT after captions when chapters_put_url is present; URL never printed", async () => {
  const calls = mockFetch(lmsRoutes({ chapters: true }));
  const { res, lines } = await run({ LMS_PIPELINE_TOKEN: SECRETS.LMS_PIPELINE_TOKEN });
  assert.equal(res.status, "published");
  const puts = calls.filter((c) => c.method === "PUT");
  assert.deepEqual(puts.map((c) => c.url.replace(/\?.*/, "")), ["https://blob.test/v.mp4", "https://blob.test/v.vtt", "https://blob.test/v.chapters.vtt"]);
  assert.equal(puts[2].headers["Content-Type"], "text/vtt");
  assert.equal(puts[2].headers["x-ms-blob-type"], "BlockBlob");
  assert.ok(String(puts[2].body).startsWith("WEBVTT"));
  assert.ok(!lines.join("\n").includes("v.chapters.vtt"), "chapters URL printed");
});

test("chapters: skipped when the LMS returns no chapters_put_url", async () => {
  const calls = mockFetch(lmsRoutes());
  const { res } = await run({ LMS_PIPELINE_TOKEN: SECRETS.LMS_PIPELINE_TOKEN });
  assert.equal(res.status, "published");
  assert.equal(calls.filter((c) => c.method === "PUT").length, 2);
});

test("chapters: upload failure is not fatal, video still attaches, nothing leaks", async () => {
  const calls = mockFetch(lmsRoutes({ chapters: true, chaptersPut: { status: 403 } }));
  const { res, lines } = await run({ LMS_PIPELINE_TOKEN: SECRETS.LMS_PIPELINE_TOKEN });
  assert.equal(res.status, "published");
  assert.equal(res.blob, true);
  assert.ok(lines.some((l) => l.includes("chapters upload failed (not fatal):")));
  assert.ok(calls.some((c) => c.method === "POST" && /\/attach$/.test(c.url)));
});

test("chapters builder: titles, merging short scenes, timestamp format", () => {
  const scenes = [
    { id: "title", template: "title", title: "How DNS works" },
    { id: "why", template: "bullets", title: "Why **names** need a `lookup`" },
    { id: "blip", template: "bullets", title: "Tiny" },
    { id: "cmp", template: "compare", title: "A --> B title that is far too long to fit into one chapter label on the bar" },
    { id: "quiz", template: "quiz", title: "Which answer is right?" },
    { id: "recap", template: "recap", title: "Quick recap" },
    { id: "no_title", template: "diagram", title: "" },
  ];
  const tl = { total: 3725.5, segments: [
    { scene: 0, start: 0 }, { scene: 1, start: 21.4 }, { scene: 2, start: 60 }, { scene: 3, start: 64 },
    { scene: 4, start: 100 }, { scene: 5, start: 130 }, { scene: 6, start: 160 }, { scene: -2, start: 3700 },
  ] };
  const list = chapters(tl, scenes);
  assert.deepEqual(list.map((c) => c.title.slice(0, 12)), ["Introduction", "Why names ne", "A \u2192 B title ", "Quiz", "Recap", "No title", "Wrap-up"]);
  assert.equal(list[1].start, 21.4);
  assert.equal(list[1].end, 64);
  for (const c of list) { assert.ok(c.title.length <= 60); assert.ok(!c.title.includes("-->")); assert.ok(!/\n/.test(c.title)); }
  const vtt = chaptersVtt(tl, scenes);
  assert.ok(vtt.startsWith("WEBVTT\n\n00:00:00.000 --> 00:00:21.400\nIntroduction\n\n00:00:21.400 --> 00:01:04.000\n"));
  assert.ok(vtt.includes("--> 01:02:05.500\nWrap-up\n"));
  assert.equal(chapters({ total: 30, segments: [{ scene: -1, start: 0 }, { scene: 0, start: 3.2 }] }, [{ id: "a", template: "bullets", title: "First" }])[0].title, "First");
  assert.equal(cleanTitle("**x**\n\n`y`"), "x y");
});

test("409 from the LMS upload: skipped, no blob, no YouTube", async () => {
  const calls = mockFetch([...lmsRoutes({ uploadStatus: 409 }), ...ytRoutes()]);
  const { res } = await run(SECRETS);
  assert.equal(res.status, "skipped");
  assert.equal(calls.length, 1);
});

test("409 'claim first' from the LMS upload: failed (stays pending), not skipped", async () => {
  const calls = mockFetch([...lmsRoutes({ uploadStatus: 409, detail: "Claim this lesson first: it has no live claim." }), ...ytRoutes()]);
  const { res } = await run(SECRETS);
  assert.equal(res.status, "failed");
  assert.match(res.error, /Claim this lesson first/);
  assert.equal(calls.length, 1);
});

test("LMS 5xx is retried", async () => {
  let n = 0;
  const routes = lmsRoutes();
  routes.unshift([is("POST", /\/upload$/), () => (++n === 1 ? { status: 503 } : routes[1][1])]);
  const calls = mockFetch(routes);
  const { res } = await run({ LMS_PIPELINE_TOKEN: SECRETS.LMS_PIPELINE_TOKEN });
  assert.equal(res.status, "published");
  assert.equal(calls.filter((c) => /\/upload$/.test(c.url)).length, 2);
});

test("YouTube quota: blob kept, partial, no more YouTube calls; state makes it pending for YouTube", async () => {
  const calls = mockFetch([...lmsRoutes(), ...ytRoutes({ init: { status: 403, body: { error: { errors: [{ reason: "quotaExceeded" }] } } } })]);
  const { res } = await run(SECRETS);
  assert.equal(res.status, "partial");
  assert.equal(res.blob, true);
  assert.equal(res.youtube_id, null);
  assert.equal(res.quota, true);
  assert.match(res.error, /quotaExceeded/);
  assert.equal(calls.filter((c) => /googleapis\.com\/upload/.test(c.url)).length, 1);
  const { state } = jobs.mergeResults({}, [res], { run: "1", now: "T" });
  assert.deepEqual(state[ID], { youtube_id: null, blob: true, duration_seconds: 242, at: "T", run: "1" });
  assert.equal(jobs.needs(state[ID], { hasYouTube: true, hasLms: true }), "youtube");
  assert.equal(jobs.needs(state[ID], { hasYouTube: false, hasLms: true }), null);
});

test("youtube-only rerun: no LMS upload, YouTube then attach youtube", async () => {
  const calls = mockFetch([...lmsRoutes(), ...ytRoutes()]);
  const { res } = await run(SECRETS, { state: { [ID]: { youtube_id: null, blob: true, at: "T", run: "1" } } });
  assert.equal(res.status, "published");
  assert.equal(res.blob, true);
  assert.ok(!calls.some((c) => /\/upload$/.test(c.url) || /blob\.test/.test(c.url)));
  assert.equal(JSON.parse(calls[calls.length - 1].body).source, "youtube");
});

test("attach youtube fails: partial with yt_attach false, then an attach-only run", async () => {
  mockFetch([...lmsRoutes({ attach: (c) => (JSON.parse(c.body).source === "youtube" ? { status: 400, body: {} } : { status: 200, body: {} }) }), ...ytRoutes()]);
  const { res } = await run(SECRETS);
  assert.equal(res.status, "partial");
  assert.equal(res.yt_attach, false);
  const { state } = jobs.mergeResults({}, [res], { run: "1", now: "T" });
  assert.equal(state[ID].yt_attach, false);
  assert.equal(jobs.needs(state[ID], { hasLms: true, hasYouTube: true }), "attach");
  const calls = mockFetch(lmsRoutes());
  let rendered = false;
  const r2 = await processJob({ file: EXAMPLE, env: { LMS_URL: "https://lms.test", RERENDER_FILE: NO_RERENDER, ...SECRETS }, render: async () => { rendered = true; }, state });
  assert.equal(rendered, false);
  assert.equal(r2.status, "attached");
  assert.equal(calls.length, 1);
  assert.deepEqual(JSON.parse(calls[0].body), { source: "youtube", youtube_id: "dQw4w9WgXcQ", duration_seconds: 242 });
  const s3 = jobs.mergeResults(state, [r2], { run: "2", now: "T2" }).state;
  assert.equal(s3[ID].yt_attach, undefined);
  assert.equal(jobs.needs(s3[ID], { hasLms: true, hasYouTube: true }), null);
});

test("dry run: neither target configured, MP4 kept, state untouched", async () => {
  const calls = mockFetch([]);
  const keep = path.join(tmp(), "keep");
  const res = await processJob({ file: EXAMPLE, env: { LMS_URL: "https://lms.test", RERENDER_FILE: NO_RERENDER }, render: fakeRender(), outDir: path.join(tmp(), "o"), keepDir: keep, state: {} });
  assert.equal(res.status, "dry_run");
  assert.equal(calls.length, 0);
  assert.ok(fs.existsSync(path.join(keep, "lesson.mp4")) && fs.existsSync(path.join(keep, "lesson.vtt")));
  assert.equal(jobs.mergeResults({}, [res]).changed.length, 0);
});

test("errors are cleaned: SAS URL in a failure never reaches the result", async () => {
  mockFetch([...lmsRoutes().slice(0, 1), [is("PUT", /blob\.test/), new TypeError(`connect failed https://blob.test/v.mp4?${SAS}`)]]);
  const { res } = await run({ LMS_PIPELINE_TOKEN: SECRETS.LMS_PIPELINE_TOKEN });
  assert.equal(res.status, "failed");
  assert.match(res.error, /^blob upload: video upload failed/);
});

test("published lesson: a normal run is a noop; RERENDER=1 (an `only` run) uploads and attaches again", async () => {
  const state = { [ID]: { youtube_id: null, blob: true, at: "2026-12-14T18:08:51.425Z", hi: { blob: true } } };
  let calls = mockFetch([...lmsRoutes()]);
  let { res } = await run({ LMS_PIPELINE_TOKEN: SECRETS.LMS_PIPELINE_TOKEN }, { state });
  assert.equal(res.status, "noop");
  assert.equal(calls.length, 0);
  calls = mockFetch([...lmsRoutes()]);
  ({ res } = await run({ LMS_PIPELINE_TOKEN: SECRETS.LMS_PIPELINE_TOKEN, RERENDER: "1" }, { state }));
  assert.equal(res.status, "published");
  assert.equal(res.blob, true);
  const seq = calls.map((c) => `${c.method} ${c.url.replace(/\?.*/, "").replace(/^https:\/\/[^/]+/, "")}`);
  assert.deepEqual(seq.filter((x) => x.startsWith("POST")), [
    `POST /api/video-pipeline/lessons/${ID}/upload`, `POST /api/video-pipeline/lessons/${ID}/attach`,
  ]);
  // The new entry keeps the lesson's other-language entry.
  const merged = jobs.mergeResults(state, [res]).state[ID];
  assert.equal(merged.blob, true);
  assert.deepEqual(merged.hi, { blob: true });
});

// ---------- state and planning ----------

test("mergeResults: statuses", () => {
  const prev = { "11111111-1111-4111-8111-111111111111": { youtube_id: null, blob: true, at: "old", run: "0" } };
  const r = [
    { lesson_id: "11111111-1111-4111-8111-111111111111", status: "published", youtube_id: "abcdefghijk", blob: true, duration_seconds: 300.4 },
    { lesson_id: "22222222-2222-4222-8222-222222222222", status: "failed", error: "x" },
    { lesson_id: "33333333-3333-4333-8333-333333333333", status: "skipped" },
    { lesson_id: "44444444-4444-4444-8444-444444444444", status: "published", youtube_id: "zyxwvutsrqp", blob: false },
    { lesson_id: "not-a-uuid", status: "published", blob: true },
    { lesson_id: "55555555-5555-4555-8555-555555555555", status: "published", youtube_id: "bad id <script>", blob: true },
  ];
  const { state, changed } = jobs.mergeResults(prev, r, { run: "9", now: "NOW" });
  assert.deepEqual(state["11111111-1111-4111-8111-111111111111"], { youtube_id: "abcdefghijk", blob: true, duration_seconds: 300, at: "NOW", run: "9" });
  assert.equal(state["22222222-2222-4222-8222-222222222222"], undefined);
  assert.deepEqual(state["33333333-3333-4333-8333-333333333333"], { youtube_id: null, blob: false, skipped: true, at: "NOW", run: "9" });
  assert.deepEqual(state["44444444-4444-4444-8444-444444444444"], { youtube_id: "zyxwvutsrqp", blob: false, at: "NOW", run: "9" });
  assert.equal(state["55555555-5555-4555-8555-555555555555"].youtube_id, null);
  assert.equal(changed.length, 4);
  assert.equal(jobs.needs(state["33333333-3333-4333-8333-333333333333"], { hasYouTube: true, hasLms: true }), null);
});

test("writeState/readState round trip, sorted keys", () => {
  const f = path.join(tmp(), "state", "published.json");
  jobs.writeState({ b: { blob: true }, a: { blob: false } }, f);
  assert.deepEqual(Object.keys(jobs.readState(f)), ["a", "b"]);
  assert.ok(fs.readFileSync(f, "utf8").endsWith("}\n"));
});

test("clampLimit", () => {
  assert.equal(jobs.clampLimit(""), 30);
  assert.equal(jobs.clampLimit("abc"), 30);
  assert.equal(jobs.clampLimit("0"), 1);
  assert.equal(jobs.clampLimit("250"), 100);
  assert.equal(jobs.clampLimit(" 12 "), 12);
});

function fixtureJobs() {
  const dir = path.join(tmp(), "jobs");
  const base = JSON.parse(fs.readFileSync(EXAMPLE, "utf8"));
  let n = 0;
  const add = (slug, nnn) => {
    const id = `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
    fs.mkdirSync(path.join(dir, slug), { recursive: true });
    fs.writeFileSync(path.join(dir, slug, `${nnn}-${id}.json`), JSON.stringify({ ...base, lesson_id: id, course_slug: slug.replace(/^_/, "x") }));
    return id;
  };
  const ids = {
    b2: add("beta", "002"), b1: add("beta", "001"), b10: add("beta", "010"),
    a1: add("alpha", "001"), z1: add("zeta", "001"), ex: add("_example", "001"),
  };
  fs.writeFileSync(path.join(dir, "zeta", "002-bad.json"), "{}");
  fs.writeFileSync(path.join(dir, "order.txt"), "# comment\nzeta\n\nbeta  # second\n");
  return { dir, ids };
}

test("plan: order.txt first, then alphabetical; file names numeric; _ folders ignored; limit", () => {
  const { dir, ids } = fixtureJobs();
  const { picked, invalid } = jobs.plan({ dir, state: {}, limit: 30 });
  assert.deepEqual(picked.map((p) => p.lesson_id), [ids.z1, ids.b1, ids.b2, ids.b10, ids.a1]);
  assert.equal(invalid.length, 1);
  assert.equal(jobs.plan({ dir, state: {}, limit: 2 }).picked.length, 2);
});

test("plan: an English job with \"hold\": true waits for the owner; `only` still renders it; hold must be boolean", () => {
  const { dir, ids } = fixtureJobs();
  const file = path.join(dir, "beta", `001-${ids.b1}.json`);
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), hold: true }));
  assert.deepEqual(jobs.plan({ dir, state: {}, limit: 30 }).picked.map((p) => p.lesson_id), [ids.z1, ids.b2, ids.b10, ids.a1]);
  assert.equal(jobs.validateJobFile(file).errors.length, 0);
  assert.deepEqual(jobs.plan({ dir, only: jobs.rel(file) }).picked.map((p) => p.lesson_id), [ids.b1]);
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), hold: "yes" }));
  assert.match(jobs.validateJobFile(file).errors.join(), /hold must be true or false/);
});

test("plan: skips published, picks youtube-pending only when YouTube is configured", () => {
  const { dir, ids } = fixtureJobs();
  const state = { [ids.z1]: { youtube_id: "abcdefghijk", blob: true }, [ids.b1]: { youtube_id: null, blob: true }, [ids.b2]: { skipped: true, blob: false, youtube_id: null } };
  assert.deepEqual(jobs.plan({ dir, state, limit: 30 }).picked.map((p) => p.lesson_id), [ids.b10, ids.a1]);
  const withYt = jobs.plan({ dir, state, limit: 30, hasYouTube: true }).picked;
  assert.deepEqual(withYt.map((p) => [p.lesson_id, p.mode]), [[ids.b1, "youtube"], [ids.b10, "full"], [ids.a1, "full"]]);
});

test("re-render cutoff: Blob videos published before it are pending again, English then Hindi", () => {
  const { dir, ids } = fixtureJobs();
  const before = "2026-12-22T18:00:00.000Z";
  const old = "2026-12-14T10:00:00.000Z", fresh = "2026-12-22T19:00:00.000Z";
  const state = {
    [ids.z1]: { youtube_id: null, blob: true, at: old },
    [ids.b1]: { youtube_id: null, blob: true, at: fresh },
    [ids.b2]: { youtube_id: null, blob: false, skipped: true, at: old },
    [ids.b10]: { youtube_id: "abcdefghijk", blob: false, at: old },
    [ids.a1]: { youtube_id: null, blob: true },
  };
  // no cutoff: nothing to do but the never-recorded lessons
  assert.deepEqual(jobs.plan({ dir, state, limit: 30, hasLms: true }).picked.map((p) => p.lesson_id), []);
  const picked = jobs.plan({ dir, state, limit: 30, hasLms: true, before }).picked;
  // old Blob video and one with no time are picked; fresh, skipped and YouTube-only ones are not
  assert.deepEqual(picked.map((p) => [p.lesson_id, p.mode]), [[ids.z1, "full"], [ids.a1, "full"]]);
  // without the LMS there is nothing to replace
  assert.equal(jobs.plan({ dir, state, limit: 30, before }).picked.length, 0);
  // languages: an old track is owed again, a fresh one isn't
  assert.equal(jobs.needsLang({ blob: true, hi: { blob: true, at: old } }, "hi", before), "lang");
  assert.equal(jobs.needsLang({ blob: true, hi: { blob: true, at: fresh } }, "hi", before), null);
  assert.equal(jobs.needsLang({ blob: true, hi: { blob: true, at: old } }, "hi", ""), null);
});

test("readRerender: ISO time from the file; empty, missing or bad means none", () => {
  const d = tmp();
  const f = path.join(d, "r.json");
  assert.equal(jobs.readRerender(f), "");
  fs.writeFileSync(f, JSON.stringify({ before: "2026-12-22T18:00:00Z" }));
  assert.equal(jobs.readRerender(f), "2026-12-22T18:00:00.000Z");
  fs.writeFileSync(f, JSON.stringify({ before: "" }));
  assert.equal(jobs.readRerender(f), "");
  fs.writeFileSync(f, JSON.stringify({ before: "soon" }));
  assert.equal(jobs.readRerender(f), "");
  fs.writeFileSync(f, "not json");
  assert.equal(jobs.readRerender(f), "");
});

test("re-render cutoff in processJob: an old published lesson renders and attaches again", async () => {
  const f = path.join(tmp(), "r.json");
  fs.writeFileSync(f, JSON.stringify({ before: "2026-12-22T18:00:00Z" }));
  const state = { [ID]: { youtube_id: null, blob: true, at: "2026-12-14T18:08:51.425Z" } };
  const calls = mockFetch([...lmsRoutes()]);
  const { res } = await run({ LMS_PIPELINE_TOKEN: SECRETS.LMS_PIPELINE_TOKEN, RERENDER_FILE: f }, { state });
  assert.equal(res.status, "published");
  assert.ok(calls.some((c) => c.url.endsWith(`/lessons/${ID}/attach`)));
});

test("re-render failures: refused by the LMS is \"kept\" (not picked again under this cutoff); other errors stay failed", async () => {
  const f = path.join(tmp(), "r.json");
  const before = "2026-12-22T18:00:00.000Z";
  fs.writeFileSync(f, JSON.stringify({ before }));
  const old = { youtube_id: null, blob: true, duration_seconds: 300, at: "2026-12-14T18:08:51.425Z" };
  const env = { LMS_PIPELINE_TOKEN: SECRETS.LMS_PIPELINE_TOKEN, RERENDER_FILE: f };
  // no live claim: 409 on upload
  mockFetch(lmsRoutes({ uploadStatus: 409, detail: "This lesson's video was attached more than 3 days ago" }));
  let { res } = await run(env, { state: { [ID]: old } });
  assert.equal(res.status, "kept");
  assert.equal(res.blob, false);
  const merged = jobs.mergeResults({ [ID]: old }, [res], { now: "2026-12-22T19:00:00.000Z" }).state[ID];
  assert.deepEqual({ ...merged, kept_at: undefined }, { ...old, kept_at: undefined }); // old record unchanged
  assert.equal(jobs.needs(merged, { hasLms: true, before }), null);
  assert.equal(jobs.needs(merged, { hasLms: true, before: "2026-12-23T00:00:00.000Z" }), "full"); // a later cutoff retries
  // a server error or failed attach: "failed" (not "partial"), the lesson stays stale for the next run
  mockFetch(lmsRoutes({ attach: 500 }));
  ({ res } = await run(env, { state: { [ID]: old } }));
  assert.equal(res.status, "failed");
  assert.equal(res.blob, false);
  assert.equal(jobs.mergeResults({ [ID]: old }, [res]).changed.length, 0);
});

test("re-render of a language track: refused is kept; a fresh track isn't re-rendered", () => {
  const before = "2026-12-22T18:00:00.000Z";
  const entry = { blob: true, at: "2026-12-14T10:00:00.000Z", hi: { blob: true, at: "2026-12-14T10:00:00.000Z" } };
  const merged = jobs.mergeResults({ [ID]: entry }, [{ lesson_id: ID, lang: "hi", status: "kept" }], { now: "2026-12-22T19:00:00.000Z" }).state[ID];
  assert.equal(merged.hi.blob, true);
  assert.equal(jobs.needsLang(merged, "hi", before), null);
  assert.equal(merged.at, entry.at);
});

test("no video draws a course name: course_title is accepted but never used", () => {
  const { normalizeJob } = require("../src/job");
  const raw = JSON.parse(fs.readFileSync(EXAMPLE, "utf8"));
  assert.equal(normalizeJob({ ...raw, course_title: "Some Course (XX-100) Exam Prep" }).courseTitle, "");
});

test("validateJobFile: YouTube rules and extra fields", () => {
  const base = JSON.parse(fs.readFileSync(EXAMPLE, "utf8"));
  const dir = path.join(tmp(), "jobs", "networking-fundamentals");
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `001-${ID}.json`);
  const check = (mut) => { const j = structuredClone(base); mut(j); return jobs.validateJobFile(f, { raw: j }).errors; };
  assert.deepEqual(check(() => {}), []);
  assert.ok(check((j) => (j.youtube.title = "a".repeat(101))).some((e) => /youtube.title is 101/.test(e)));
  assert.ok(check((j) => (j.youtube.description += " <b>")).some((e) => /< or >/.test(e)));
  assert.ok(check((j) => (j.youtube.description = "x".repeat(4901))).some((e) => /max 4900/.test(e)));
  assert.ok(check((j) => (j.upload = {})).some((e) => /upload/.test(e)));
  assert.ok(check((j) => (j.lesson_id = "00000000-0000-4000-8000-000000000000")).some((e) => /file name/.test(e)));
  assert.ok(check((j) => (j.course_slug = "other")).some((e) => /folder/.test(e)));
  assert.ok(check((j) => (j.course_url = "http://x")).some((e) => /course_url/.test(e)));
  assert.ok(check((j) => (j.youtube.tags = ["a,b"])).some((e) => /commas/.test(e)));
  assert.ok(check((j) => (j.script.lines = [])).some((e) => /render job/.test(e)));
  assert.ok(check((j) => (j.voice = "kokoro:af_heart")).some((e) => /voice/.test(e)));
});

// ---------- second language (Hindi) ----------

const lang = require("../src/lang");

// a Hindi file for the example job, written next to a copy of it in a temp jobs dir
function hindiFixture(mutate) {
  const dir = path.join(tmp(), "jobs", "_example");
  fs.mkdirSync(dir, { recursive: true });
  const en = JSON.parse(fs.readFileSync(EXAMPLE, "utf8"));
  const enFile = path.join(dir, path.basename(EXAMPLE));
  fs.writeFileSync(enFile, JSON.stringify(en));
  const firstCue = en.scene_plan.scenes.flatMap((s) => s.cues || []).find((c) => c.keyword);
  const tr = {
    lesson_id: ID, lang: "hi", voice: "kokoro:hm_psi",
    lines: en.script.lines.map((l) => ({ id: l.id, text: `हिंदी ${l.id} text`, say: "हिंदी टेक्स्ट", ...(firstCue && l.id === firstCue.line ? { kw: { [firstCue.keyword]: "हिंदी" } } : {}) })),
  };
  if (mutate) mutate(tr);
  const hiFile = enFile.replace(/\.json$/, ".hi.json");
  fs.writeFileSync(hiFile, JSON.stringify(tr));
  return { en, tr, enFile, hiFile, firstCue };
}

test("localize: Hindi words replace the English, scenes kept, cue keyword mapped, voice set", () => {
  const { en, tr, firstCue } = hindiFixture();
  const job = lang.localize(en, tr, "hi");
  assert.equal(job.voice, "kokoro:hm_psi");
  assert.equal(job.script.lines.length, en.script.lines.length);
  assert.equal(job.script.lines[0].scene, en.script.lines[0].scene);
  assert.ok(job.script.lines.every((l) => l.text.startsWith("हिंदी") && !("cap" in l)));
  assert.deepEqual(job.scene_plan.scenes.map((s) => s.id), en.scene_plan.scenes.map((s) => s.id));
  if (firstCue) assert.ok(job.scene_plan.scenes.flatMap((s) => s.cues).some((c) => c.line === firstCue.line && c.keyword === "हिंदी"));
  assert.equal(job.youtube, undefined);
});

test("checkLang: missing lines, Latin letters in the voice text, wrong lesson", () => {
  const { en, tr } = hindiFixture();
  assert.deepEqual(lang.checkLang(en, tr, "hi"), []);
  assert.match(lang.checkLang(en, { ...tr, lines: tr.lines.slice(1) }, "hi").join(";"), /missing line/);
  assert.match(lang.checkLang(en, { ...tr, lines: tr.lines.map((l, i) => (i ? l : { ...l, say: "web सर्वर" })) }, "hi").join(";"), /Latin letters/);
  assert.match(lang.checkLang(en, { ...tr, lesson_id: "00000000-0000-4000-8000-000000000000" }, "hi").join(";"), /lesson_id/);
  assert.match(lang.checkLang(en, { ...tr, voice: "kokoro:am_fenrir" }, "hi").join(";"), /voice/);
});

test("plan: no Hindi video for a lesson whose English job is held (even after an English sample run)", () => {
  const { hiFile, enFile } = hindiFixture();
  const dir = path.dirname(path.dirname(hiFile));
  const course = path.join(dir, "example");
  fs.renameSync(path.dirname(hiFile), course);
  const en = path.join(course, path.basename(enFile));
  fs.writeFileSync(en, JSON.stringify({ ...JSON.parse(fs.readFileSync(en, "utf8")), course_slug: "example", hold: true }));
  const pick = (state) => jobs.plan({ dir, state, limit: 30, hasLms: true }).picked.map((p) => [p.mode, p.lang || null]);
  assert.deepEqual(pick({}), []);
  assert.deepEqual(pick({ [ID]: { blob: true, youtube_id: null } }), []); // English in Blob from an `only` sample
  fs.writeFileSync(en, JSON.stringify({ ...JSON.parse(fs.readFileSync(en, "utf8")), hold: false }));
  assert.deepEqual(pick({ [ID]: { blob: true, youtube_id: null } }), [["lang", "hi"]]);
});

test("plan: a held Hindi file waits, also under a re-render cutoff, and is never reported invalid (Hindi paused, owner 31 Dec)", () => {
  const { hiFile, enFile } = hindiFixture();
  const dir = path.dirname(path.dirname(hiFile));
  const course = path.join(dir, "example");
  fs.renameSync(path.dirname(hiFile), course);
  const en = path.join(course, path.basename(enFile));
  fs.writeFileSync(en, JSON.stringify({ ...JSON.parse(fs.readFileSync(en, "utf8")), course_slug: "example" }));
  const hi = path.join(course, path.basename(hiFile));
  fs.writeFileSync(hi, JSON.stringify({ ...JSON.parse(fs.readFileSync(hi, "utf8")), hold: true }));
  const before = "2026-12-22T17:28:02.000Z", old = "2026-12-01T00:00:00.000Z";
  const run = (state) => jobs.plan({ dir, state, limit: 30, hasLms: true, before });
  // no Hindi video yet
  let r = run({ [ID]: { blob: true, youtube_id: null, at: "2026-12-30T00:00:00.000Z" } });
  assert.deepEqual([r.picked, r.invalid], [[], []]);
  // a published Hindi video older than the cutoff: the English one is re-rendered, the Hindi one waits
  r = run({ [ID]: { blob: true, youtube_id: null, at: old, hi: { blob: true, at: old } } });
  assert.deepEqual(r.picked.map((p) => [p.mode, p.lang || null]), [["full", null]]);
  assert.deepEqual(r.invalid, []);
  // `only` still renders it (a sample), and taking hold off brings it back
  assert.deepEqual(jobs.plan({ dir, state: {}, hasLms: true, only: jobs.rel(hi) }).picked.map((p) => p.lang), ["hi"]);
  fs.writeFileSync(hi, JSON.stringify({ ...JSON.parse(fs.readFileSync(hi, "utf8")), hold: false }));
  r = run({ [ID]: { blob: true, youtube_id: null, at: "2026-12-30T00:00:00.000Z", hi: { blob: true, at: old } } });
  assert.deepEqual(r.picked.map((p) => [p.mode, p.lang || null]), [["lang", "hi"]]);
});

test("plan: Hindi only after the English video is in Blob, and only once", () => {
  const { hiFile } = hindiFixture();
  const dir = path.dirname(path.dirname(hiFile));
  // rename the _example folder so the planner sees it
  const course = path.join(dir, "example");
  fs.renameSync(path.dirname(hiFile), course);
  for (const f of fs.readdirSync(course)) {
    const p = path.join(course, f);
    if (!f.includes(".hi.")) fs.writeFileSync(p, JSON.stringify({ ...JSON.parse(fs.readFileSync(p, "utf8")), course_slug: "example" }));
  }
  const pick = (state) => jobs.plan({ dir, state, limit: 30, hasLms: true }).picked.map((p) => [p.mode, p.lang || null]);
  assert.deepEqual(pick({}), [["full", null]]);
  assert.deepEqual(pick({ [ID]: { blob: true, youtube_id: null } }), [["lang", "hi"]]);
  assert.deepEqual(pick({ [ID]: { blob: true, youtube_id: null, hi: { blob: true } } }), []);
  assert.deepEqual(jobs.plan({ dir, state: { [ID]: { blob: true } }, limit: 30, hasLms: false }).picked, []);
  const only = jobs.plan({ dir, state: { [ID]: { blob: true, hi: { blob: true } } }, limit: 30, only: jobs.rel(path.join(course, path.basename(hiFile))) });
  assert.deepEqual(only.picked.map((p) => p.lang), ["hi"]);
  // "hold": true keeps it out of the daily run until the owner approves; a sample run (`only`) still renders it
  const heldFile = path.join(course, path.basename(hiFile));
  fs.writeFileSync(heldFile, JSON.stringify({ ...JSON.parse(fs.readFileSync(heldFile, "utf8")), hold: true }));
  assert.deepEqual(pick({ [ID]: { blob: true, youtube_id: null } }), []);
  const onlyHeld = jobs.plan({ dir, state: { [ID]: { blob: true } }, limit: 30, hasLms: true, only: jobs.rel(heldFile) });
  assert.deepEqual(onlyHeld.picked.map((p) => p.lang), ["hi"]);
  fs.writeFileSync(heldFile, JSON.stringify({ ...JSON.parse(fs.readFileSync(heldFile, "utf8")), hold: "yes" }));
  assert.match(jobs.validateLangFile(heldFile).errors.join(), /hold must be true or false/);
});

test("mergeResults: Hindi result goes under the lesson; an English update keeps it", () => {
  const prev = { [ID]: { youtube_id: null, blob: true, at: "x", run: "1" } };
  const a = jobs.mergeResults(prev, [{ lesson_id: ID, lang: "hi", status: "published", blob: true, duration_seconds: 300.4 }], { run: "2", now: "t" }).state;
  assert.deepEqual(a[ID].hi, { blob: true, duration_seconds: 300, at: "t", run: "2" });
  assert.equal(a[ID].blob, true);
  const b = jobs.mergeResults(a, [{ lesson_id: ID, status: "published", blob: true }], { run: "3", now: "u" }).state;
  assert.deepEqual(b[ID].hi, a[ID].hi);
  // failed and dry-run Hindi results change nothing; no English entry, nothing recorded
  assert.deepEqual(jobs.mergeResults(prev, [{ lesson_id: ID, lang: "hi", status: "failed" }, { lesson_id: ID, lang: "hi", status: "dry_run" }]).changed, []);
  assert.deepEqual(jobs.mergeResults({}, [{ lesson_id: ID, lang: "hi", status: "published", blob: true }]).changed, []);
});

test("Hindi video: track upload, PUTs, track attach; nothing leaks", async () => {
  const { hiFile } = hindiFixture();
  const calls = mockFetch([
    [is("POST", /\/lessons\/[0-9a-f-]+\/tracks\/hi\/upload$/), { body: { upload_id: "up-hi", video_put_url: `https://blob.test/h.mp4?${SAS}`, captions_put_url: `https://blob.test/h.vtt?${SAS}`, chapters_put_url: `https://blob.test/h.chapters.vtt?${SAS}` } }],
    [is("PUT", /^https:\/\/blob\.test\//), { status: 201 }],
    [is("POST", /\/tracks\/hi\/attach$/), { body: {} }],
  ]);
  const lines = [];
  const orig = console.log;
  console.log = (...a) => { const l = a.join(" "); if (!l.startsWith("::add-mask::")) lines.push(l); };
  let res;
  try {
    res = await processJob({ file: hiFile, env: { LMS_URL: "https://lms.test", RERENDER_FILE: NO_RERENDER, ...SECRETS }, render: fakeRender(), outDir: path.join(tmp(), "out"), state: { [ID]: { blob: true, youtube_id: null } } });
  } finally { console.log = orig; }
  assert.equal(res.status, "published");
  assert.equal(res.lang, "hi");
  assert.equal(res.blob, true);
  const seq = calls.map((c) => `${c.method} ${c.url.replace(/\?.*/, "").replace(/^https:\/\/[^/]+/, "")}`);
  assert.deepEqual(seq, [`POST /api/video-pipeline/lessons/${ID}/tracks/hi/upload`, "PUT /h.mp4", "PUT /h.vtt", "PUT /h.chapters.vtt", `POST /api/video-pipeline/lessons/${ID}/tracks/hi/attach`]);
  assert.deepEqual(JSON.parse(calls[4].body), { upload_id: "up-hi", duration_seconds: 242 });
  for (const s of [SECRETS.LMS_PIPELINE_TOKEN, SAS]) assert.ok(!lines.join("\n").includes(s) && !JSON.stringify(res).includes(s), "leaked a secret");
});

test("Hindi video: refused before the English video is in Blob; dry run keeps the files", async () => {
  const { hiFile } = hindiFixture();
  mockFetch([]);
  const orig = console.log;
  console.log = () => {};
  try {
    const r1 = await processJob({ file: hiFile, env: { LMS_URL: "https://lms.test", RERENDER_FILE: NO_RERENDER, ...SECRETS }, render: fakeRender(), outDir: path.join(tmp(), "out"), state: {} });
    assert.equal(r1.status, "failed");
    const keep = path.join(tmp(), "keep");
    const r2 = await processJob({ file: hiFile, env: { LMS_URL: "https://lms.test", RERENDER_FILE: NO_RERENDER }, render: fakeRender(), outDir: path.join(tmp(), "out"), keepDir: keep, state: {} });
    assert.equal(r2.status, "dry_run");
    assert.ok(fs.existsSync(path.join(keep, "lesson.hi.mp4")) && fs.existsSync(path.join(keep, "lesson.hi.vtt")));
  } finally { console.log = orig; }
});

// ---------- lab jobs (LV-02) ----------

const LAB = path.join(__dirname, "..", "jobs", "_example", "lab-01-5d1c2b7a-3e4f-4a6b-9c8d-0e1f2a3b4c5d.json");
const LAB_ID = "5d1c2b7a-3e4f-4a6b-9c8d-0e1f2a3b4c5d";
const labRoutes = ({ uploadStatus = 200, detail = "This lab already has a video." } = {}) => [
  [is("POST", /^https:\/\/lms\.test\/api\/video-pipeline\/labs\/[0-9a-f-]+\/upload$/), { status: uploadStatus, body: uploadStatus === 200 ? { upload_id: "up-1", video_put_url: `https://blob.test/v.mp4?${SAS}`, captions_put_url: `https://blob.test/v.vtt?${SAS}`, chapters_put_url: `https://blob.test/v.chapters.vtt?${SAS}` } : { detail } }],
  [is("PUT", /^https:\/\/blob\.test\//), { status: 201 }],
  [is("POST", /^https:\/\/lms\.test\/api\/video-pipeline\/labs\/[0-9a-f-]+\/attach$/), { status: 200, body: {} }],
];

test("lab job: uploads and attaches through the lab routes; never YouTube, even with YouTube secrets", async () => {
  const calls = mockFetch(labRoutes());
  const { res } = await run({ ...SECRETS }, { file: LAB });
  assert.equal(res.status, "published");
  assert.equal(res.kind, "lab");
  assert.equal(res.lesson_id, LAB_ID);
  assert.equal(res.youtube_id, null);
  const seq = calls.map((c) => `${c.method} ${c.url.replace(/\?.*/, "").replace(/^https:\/\/[^/]+/, "")}`);
  assert.deepEqual(seq, [`POST /api/video-pipeline/labs/${LAB_ID}/upload`, "PUT /v.mp4", "PUT /v.vtt", "PUT /v.chapters.vtt", `POST /api/video-pipeline/labs/${LAB_ID}/attach`]);
  assert.deepEqual(JSON.parse(calls[4].body), { source: "blob", upload_id: "up-1", duration_seconds: 242 });
});

test("lab job: 'This lab already has a video.' is skipped; any other 409 fails (stays pending)", async () => {
  mockFetch(labRoutes({ uploadStatus: 409 }));
  assert.equal((await run({ LMS_PIPELINE_TOKEN: SECRETS.LMS_PIPELINE_TOKEN }, { file: LAB })).res.status, "skipped");
  mockFetch(labRoutes({ uploadStatus: 409, detail: "This lab's pipeline video was attached more than 3 days ago, so the pipeline can't replace it now." }));
  assert.equal((await run({ LMS_PIPELINE_TOKEN: SECRETS.LMS_PIPELINE_TOKEN }, { file: LAB })).res.status, "failed");
});

test("lab job validation: lab- file name, lab_id, lab_title, no youtube, never a course title", () => {
  const dir = path.join(tmp(), "example-course");
  fs.mkdirSync(dir);
  const base = JSON.parse(fs.readFileSync(LAB, "utf8"));
  const check = (name, raw) => jobs.validateJobFile(path.join(dir, name), { raw }).errors;
  assert.deepEqual(check(`lab-01-${LAB_ID}.json`, base), []);
  assert.equal(jobs.validateJobFile(path.join(dir, `lab-01-${LAB_ID}.json`), { raw: base }).kind, "lab");
  assert.ok(check(`001-${LAB_ID}.json`, base).some((e) => /lab-<nn>/.test(e)));
  assert.ok(check(`lab-01-${LAB_ID}.json`, { ...base, course_title: "Some Course" }).some((e) => /course_title/.test(e)));
  assert.ok(check(`lab-01-${LAB_ID}.json`, { ...base, youtube: { title: "x", description: "y", tags: [] } }).some((e) => /youtube/.test(e)));
  assert.ok(check(`lab-01-${LAB_ID}.json`, { ...base, lab_title: "" }).some((e) => /lab_title/.test(e)));
  assert.ok(check(`lab-01-00000000-0000-4000-8000-000000000001.json`, base).some((e) => /lab_id does not match/.test(e)));
  assert.ok(check(`lab-01-${LAB_ID}.json`, { ...base, kind: "quiz" }).some((e) => /kind must be/.test(e)));
  const lesson = JSON.parse(fs.readFileSync(EXAMPLE, "utf8"));
  assert.ok(check(`lab-01-${ID}.json`, { ...lesson, course_slug: "example-course" }).some((e) => /must not start with lab-/.test(e)));
});

test("lab job render data: 'Hands-on lab' kicker, lab title, no course line, lab closing line", () => {
  const { normalizeJob } = require("../src/job");
  const j = normalizeJob({ ...JSON.parse(fs.readFileSync(LAB, "utf8")), course_title: "Should Never Show" });
  assert.equal(j.kicker, "Hands-on lab");
  assert.equal(j.isLab, true);
  assert.equal(j.courseTitle, "");
  assert.equal(j.lessonTitle, "Set up the Docker lab in a Codespace and run your first containers");
  const lessonJob = normalizeJob(JSON.parse(fs.readFileSync(EXAMPLE, "utf8")));
  assert.equal(lessonJob.kicker, "");
  const engine = fs.readFileSync(path.join(__dirname, "..", "src", "page", "engine.js"), "utf8");
  assert.ok(!/D\.courseTitle\s*\|\|/.test(engine) && !/Keep going with/.test(engine), "the page must never draw the course title");
});

test("terminal scene: one unit per $ command with its output; text before the first command is its own unit", () => {
  const { unitsFor } = require("../src/timeline");
  const u = unitsFor({ template: "terminal", items: [], cues: [], code: "$ pwd\n/workspaces/x\n$ docker ps\nCONTAINER ID   IMAGE\n\n$ echo hi\nhi\n" }).list;
  assert.deepEqual(u.map((x) => x.cmd), ["pwd", "docker ps", "echo hi"]);
  assert.deepEqual(u[1].out, ["CONTAINER ID   IMAGE"]);
  assert.deepEqual(u[2].out, ["hi"]);
  const c = unitsFor({ template: "clicks", items: ["IAM > Roles > **Create role**", "Name: lab-role"], cues: [] }).list;
  assert.equal(c.length, 2);
});

test("plan: a course's lab jobs come after its lessons, carry kind lab, and `only` takes a lab path", () => {
  const dir = path.join(tmp(), "jobs");
  fs.mkdirSync(path.join(dir, "example-course"), { recursive: true });
  const lesson = JSON.parse(fs.readFileSync(EXAMPLE, "utf8"));
  const lab = JSON.parse(fs.readFileSync(LAB, "utf8"));
  fs.writeFileSync(path.join(dir, "example-course", `lab-01-${LAB_ID}.json`), JSON.stringify({ ...lab, hold: false }));
  fs.writeFileSync(path.join(dir, "example-course", `002-${ID}.json`), JSON.stringify({ ...lesson, course_slug: "example-course" }));
  const { picked, invalid } = jobs.plan({ dir, state: {}, limit: 30, hasLms: true });
  assert.deepEqual(invalid, []);
  assert.deepEqual(picked.map((p) => [p.lesson_id, p.kind]), [[ID, "lesson"], [LAB_ID, "lab"]]);
  // held lab jobs wait like lessons
  fs.writeFileSync(path.join(dir, "example-course", `lab-01-${LAB_ID}.json`), JSON.stringify(lab));
  assert.deepEqual(jobs.plan({ dir, state: {}, limit: 30, hasLms: true }).picked.map((p) => p.kind), ["lesson"]);
});

test("lab Hindi file: validates against its lab job by lab_id; a lesson_id is refused", () => {
  const dir = path.join(tmp(), "example-course");
  fs.mkdirSync(dir);
  const lab = JSON.parse(fs.readFileSync(LAB, "utf8"));
  fs.writeFileSync(path.join(dir, `lab-01-${LAB_ID}.json`), JSON.stringify(lab));
  const lines = lab.script.lines.map((l) => ({ id: l.id, text: "यह एक लैब है" }));
  const hi = path.join(dir, `lab-01-${LAB_ID}.hi.json`);
  fs.writeFileSync(hi, JSON.stringify({ lab_id: LAB_ID, lang: "hi", lines }));
  const v = jobs.validateLangFile(hi);
  assert.deepEqual(v.errors, []);
  assert.equal(v.kind, "lab");
  fs.writeFileSync(hi, JSON.stringify({ lesson_id: LAB_ID, lang: "hi", lines }));
  assert.ok(jobs.validateLangFile(hi).errors.some((e) => /lab_id does not match/.test(e)));
});

test("plan: a published lab is never pending for YouTube, even when YouTube is configured", () => {
  const dir = path.join(tmp(), "jobs");
  fs.mkdirSync(path.join(dir, "example-course"), { recursive: true });
  const lab = JSON.parse(fs.readFileSync(LAB, "utf8"));
  fs.writeFileSync(path.join(dir, "example-course", `lab-01-${LAB_ID}.json`), JSON.stringify({ ...lab, hold: false }));
  const state = { [LAB_ID]: { blob: true, youtube_id: null, at: "2026-12-30T00:00:00Z" } };
  assert.deepEqual(jobs.plan({ dir, state, limit: 30, hasLms: true, hasYouTube: true }).picked, []);
});

test("docs/script-guide.md embeds the example job file unchanged", () => {
  const guide = fs.readFileSync(path.join(__dirname, "..", "docs", "script-guide.md"), "utf8");
  assert.ok(guide.includes("```json\n" + fs.readFileSync(EXAMPLE, "utf8").trimEnd() + "\n```"), "update the example in docs/script-guide.md");
});

(async () => {
  let failed = 0;
  for (const t of tests) {
    try { await t.fn(); console.log(`ok   ${t.name}`); } catch (e) { failed++; console.log(`FAIL ${t.name}\n     ${e.stack.split("\n").slice(0, 3).join("\n     ")}`); }
  }
  console.log(`${tests.length - failed}/${tests.length} passed`);
  process.exitCode = failed ? 1 : 0;
})();
