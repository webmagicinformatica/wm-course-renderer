# wm-course-renderer

The video engine behind the WebMagic LMS **AI course studio**. It turns one lesson's narration script and
scene plan into a narrated 1080p MP4 with WebVTT captions, on free GitHub Actions runners.

This repository holds the engine and no keys. Course-studio renders fetch the lesson from the LMS at run
time and send the results straight to Azure Blob storage. The [daily pipeline](#daily-pipeline) instead reads
lesson job files committed to `jobs/` (public lesson content) and publishes to the LMS's Blob storage. (YouTube upload is switched off; the code is kept but the workflow never runs it.)

```
LMS ──workflow_dispatch(render_id)──► render.yml (ubuntu-latest)
runner ── GET  {LMS_URL}/api/course-studio/render/{id}/job        (HMAC) ─► script + scene plan + upload URLs
runner ── POST {LMS_URL}/api/course-studio/render/{id}/callback   {status: "rendering", run_url}
runner ── Kokoro voice → timeline → Chromium frames → ffmpeg mix
runner ── PUT  MP4 (video/mp4) + VTT (text/vtt) to the write-only SAS URLs
runner ── POST .../callback {status: "done", seconds, run_url}   (or {status: "failed", error, run_url})
```

## Setup (repository owner, once)

| Where | Name | What |
|---|---|---|
| Settings → Secrets and variables → Actions → **Secrets** | `RENDER_SHARED_SECRET` | The render secret the LMS shows once in Course studio settings |
| Settings → Secrets and variables → Actions → **Variables** | `LMS_URL` (optional) | LMS base URL; defaults to `https://api.webmagicinformatica.com` (the API host, not the website) |

The LMS needs a fine-grained GitHub token for this repository with **Actions: read and write** to start
`render.yml`. Nothing else is configured here.

## How it is triggered

`.github/workflows/render.yml` runs on `workflow_dispatch` with one input, `render_id` (validated as a UUID).
It installs ffmpeg, espeak-ng, the pinned Python packages (CPU-only PyTorch, Kokoro) and Node packages
with Playwright's Chromium, caches pip, npm and the Kokoro model, then runs `node src/run.js`.
One run per render id (`concurrency: render-<id>`), 120-minute timeout, `contents: read` only.

Requests are signed: `X-Render-Timestamp` (unix seconds) and
`X-Render-Signature = hex(HMAC-SHA256(RENDER_SHARED_SECRET, "<METHOD>\n<render_id>\n<job|callback>\n<timestamp>\n<sha256 hex of the body>"))`.
A signature fits only the one request it was made for.
Any failure after the job is fetched is reported to the LMS as `{status: "failed", error}` (short text with
URLs and secrets stripped) and the run exits 1.

`.github/workflows/ci.yml` renders the bundled sample lesson on every push and pull request (real Kokoro
voice) and keeps the MP4, captions and stills as a build artifact.

## Local use

Needs Node 20+, Python 3.10–3.12, ffmpeg.

```bash
npm ci
npx playwright install chromium            # or set CHROMIUM_PATH to an existing Chromium
python3.12 -m venv .venv
.venv/bin/pip install --extra-index-url https://download.pytorch.org/whl/cpu -r requirements.txt

node src/cli.js validate --job examples/sample-job.json
node src/cli.js render --job examples/sample-job.json --out out/sample          # → out/sample/lesson.mp4, .vtt, .srt
node src/cli.js render --job examples/sample-job.json --out out/sample --stills auto        # one PNG per scene
node src/cli.js render --job examples/sample-job.json --out out/sample --stills 3,20.5,41   # PNGs at these seconds
```

Options: `--fps 30|25|24` (24 is faster), `--chunks N` (parallel render chunks, default = CPU count),
`--crf 20`, `--no-voice` (estimated timings, silent; for quick layout checks).
Environment: `RENDER_PYTHON` (Python with the requirements; default `.venv/bin/python`, then `python3`),
`RENDER_FAKE_VOICE=1` (placeholder clips instead of Kokoro, for pipeline tests only),
`RENDER_VERBOSE=1` (print the Python error on a narration failure; local use only).
The first Kokoro run downloads the model (~330 MB) into the Hugging Face cache (`HF_HOME`).
Narration clips are cached in `<out>/work/voice`, so re-renders only regenerate changed lines.

## Job format

`GET .../job` returns:

```jsonc
{
  "lesson_title": "APIs: How Apps Talk to Each Other",
  "course_title": "Backend Basics",            // optional; small kicker on the title card
  "brand": "WebMagic Informatica",             // or {"name": "..."}; first word is drawn in the accent colour
  "voice": "kokoro:am_fenrir",
  "script": {
    "id": "...", "title": "...", "subtitle": "...",
    "lines": [
      { "id": "w1", "scene": "what", "emo": "warm",
        "text": "What the voice says, and the caption.",
        "cap": "Caption if it differs (real spelling, digits)",     // optional
        "say": "Respelling for the voice only",                     // optional, replaces text for TTS
        "pre": 0.3, "post": 0.5 }                                    // optional pauses in seconds
    ]
  },
  "scene_plan": {
    "scenes": [
      { "id": "what", "template": "bullets", "title": "What an API is",
        "items": ["A **menu** of requests", "You send a **request**"],
        "cues": [{ "line": "w1", "keyword": "menu", "action": "show" }] }
    ]
  },
  "upload": { "video_put_url": "https://...", "captions_put_url": "https://..." }
}
```

- Consecutive lines with the same `scene` form one scene; a scene can come back later and keeps its state.
- `**word**` in titles and items is drawn in the accent colour, `` `code` `` in mono.
- The renderer is forgiving: unknown templates become `bullets`, scenes no line uses are skipped, a line
  whose scene is missing from the plan gets a plain heading, and every fallback is logged as a warning
  (warnings never quote lesson text).
- `voice.py` applies `pronounce.json` (generic tech terms such as API → "A P I", SQL → "sequel") to the
  spoken text when a line has no `say`. Captions always use `cap` or `text`.

### Outputs

- `lesson.mp4`: H.264 1920×1080 (yuv420p, CRF 20), AAC 160 kb/s 48 kHz stereo, narration at −16 LUFS, `+faststart`.
- Captions are **not** drawn into the picture (owner, 13 Dec 2026): the site's player shows `lesson.vtt` and starts with
  captions off.
- `lesson.vtt`: **WebVTT** captions (`WEBVTT` header, `00:00:01.000 --> 00:00:03.500` cues). This is the file
  uploaded to `captions_put_url` with `Content-Type: text/vtt`, so browsers can use it in `<track>`.
- `lesson.chapters.vtt`: **chapters** WebVTT for the player's seek bar: one cue per scene (start = scene start,
  end = next scene start), titled from the scene's `title` (`Introduction`, `Quiz`, `Recap` and `Wrap-up` for the
  title, quiz, recap and outro templates), titles up to 60 characters, scenes shorter than 8 s merged into the
  previous chapter. It is derived from the scenes, so no new job fields are needed. When the LMS upload response
  includes `chapters_put_url` it is PUT there (`text/vtt`); a failure is logged and does not fail the lesson.
- `lesson.srt`: the same cues as SRT, kept locally (not uploaded).

Long lines are split into caption chunks of up to ~84 characters at sentence and comma breaks, each timed
by its share of the clip. The on-screen caption bar shows the same chunks.

## Templates

| Template | Shows | Reveal units (one per `show` cue) |
|---|---|---|
| `title` | Brand lockup, course title, lesson `title`, subtitle (`items[0]` or `script.subtitle`) | none |
| `bullets` | Heading + item cards; the newest item leads, earlier ones dim | each item |
| `diagram` | Boxes and arrows laid out left to right from items like `"A -> B"`, `"A -> B -> C"`, `"A -> B: label"` (a plain `"A"` adds a box) | each item (its new boxes, then its arrows) |
| `code` | Code card (`code`, `language`), light syntax colouring, current block highlighted; up to 4 `items` as side notes | blocks separated by blank lines; if the cue count differs, the code is split into that many even groups |
| `terminal` | A terminal window (`code`): lines starting `$ ` are commands, the lines after each are its output; up to 3 `items` as side notes (lab walkthroughs, LV-03) | each command (typed, then its output) |
| `clicks` | A console click path panel: items with ` > ` become chips (`IAM > Roles > **Create role**`), `Label: value` items become fields | each item |
| `compare` | Two panels with a "vs" badge. Items as `"Left | Right"` rows (first row = headings), or two objects `{title, points:[...]}` | each row |
| `quiz` | Question (`question` or `title`, else the first line), options A–E (`items`), a countdown ring during the pause, then the answer turns green | answer: scene `answer` (index, letter or option text), an option starting with `*` or ending `(correct)`, or an `answer` cue |
| `recap` | Numbered points (`title` defaults to "Quick recap") | each item |
| `outro` | Brand lockup, `title` (default "Thanks for learning with us"), `items[0]` as the line under it | none |

Unknown template → `bullets`. A `bullets` scene with no items shows its title as one large statement.
If the plan does not start with a `title` scene, a 3.2 s lesson title card is added before the first line;
if it does not end with an `outro`, a 3.2 s brand card is added after the last line.

### Product logos

Lesson videos show the real logo of every product the screen names (owner, 22 Dec 2026: real logos only, never
drawn). The library is `assets/logos/`: 430 official files (AWS and Azure architecture icons, Google Cloud icons,
the CNCF artwork repository, Simple Icons and devicon), each listed in `assets/logos/index.json` with its display
name, aliases, source URL and source file, and its terms in `assets/logos/LICENSES.md`. `tools/logos/spec.py` is
the source list and `tools/logos/build.py` rebuilds the folder from the downloaded packages (files are copied
unmodified; only a missing `viewBox` is added and Simple Icons marks get their official brand colour).

Matching (`src/logos.js`): product names and aliases as whole words, case-insensitive (exact case for names
that are ordinary words), longest first, cloud-scoped aliases (`IAM`, `Cloud Run`, `AKS`) only in that cloud's
lessons, no fuzzy guesses. Logos appear on the title card (the lesson's product), on bullets that start with or
bold a product, on diagram boxes and on compare headings; never on quiz, code or recap scenes. Writers can set
`"icon": "<key>"` on a scene or the job, or `[icon:<key>]` in an item (`"none"` turns a logo off); unknown keys
fail `validate-jobs`. Each logo sits on a light rounded tile so any vendor colours read on the dark scenes, sized
consistently and never stretched. Full rules for writers: [`docs/script-guide.md`](docs/script-guide.md#product-logos).

### Cue rules

A cue is `{ "line": "<line id>", "keyword": "<word>", "action": "show" | "highlight" | "answer", "item"?: <index> }`.

- **Time**: line start + clip duration × (index of the keyword's first word among the line's words ÷ word
  count). When Kokoro reports word timings and the keyword is spoken as written, its real start time is used
  instead. Matching ignores case and punctuation; an exact word wins, else the first word starting with
  the keyword (3+ letters). Not found → the line start. Unknown line → just after the scene starts.
  Things begin to appear 0.15 s before their word.
- **show** (and any other action) reveals the next unit, or unit `item` if given. Units without a cue are
  spread over the rest of the scene's narration.
- **highlight** moves the lead to unit `item`, or the unit whose text contains the keyword.
- **answer** (quiz) marks when the answer turns green; never before the countdown ends.

### Timing

- Pauses: `pre` 0.25 s and `post` 0.35 s by default (clips already carry ~0.35 s of natural tail), 0.8 s before
  the first line of a new scene, 0.6 s before the very first line.
- A quiz scene's first line (the question) gets `post` 5 s unless set: the countdown runs during that pause.
- A scene appears up to 0.6 s before its first line; scenes cross-fade over ~0.45 s.
- Total = end of the last line + 2 s (plan with its own outro), or the added brand card.

## Style

Dark navy background, accent yellow `#F8B304`, Outfit / Inter / JetBrains Mono (bundled from
`@fontsource`, no network fonts), calm eased motion (fade and short rise, nothing flashes or shakes),
large type, a caption bar at the bottom, the lesson title as a small tag top-left and the brand lockup
top-right (both hidden on title and outro cards), a thin progress bar. No lesson or module numbers are
drawn anywhere. Every frame is a pure function of time (`window.seek(t)`), so chunks render in parallel.

## Daily pipeline

A second, LMS-independent way to make videos: lesson job files are committed to `jobs/`, and
`.github/workflows/daily.yml` renders a batch every day, uploads each video to Azure Blob through the LMS
and to YouTube, and records what it published in `state/published.json`. No AI runs on the LMS side.

```
jobs/<course-slug>/<nnn>-<lesson_id>.json   written by a separate Claude session (see docs/script-guide.md)
jobs/<course-slug>/lab-<nn>-<lab_id>.json   a lab walkthrough ("kind": "lab", LV-02): uploads to the LMS lab routes, no YouTube
jobs/order.txt                              course publishing order, one slug per line
state/published.json                        lesson_id → {youtube_id, blob, at, run}, committed by the workflow
```

Lesson scripts live in a private content library, one per lesson, written against this repo's
`docs/script-guide.md`. After lessons are loaded into the LMS, its **"Sync to renderer"** workflow writes the job
files here, through one normal pull request from a `content-sync/` branch: `jobs/<slug>/<nnn>-<lesson_id>.json`
and `.hi.json` for lessons that still need a video (one job per lesson id; a lesson shared by two courses keeps
the job in the folder that already holds it), and the course slug in `jobs/order.txt`. It runs
`validate-jobs --strict` before proposing anything, keeps any `"hold"` already in a file, and can hold new files.
It runs this repository's code only in a job that has no secrets. Unchanged scripts mean no pull request.

### How a run works

1. **plan** (cron 01:17 UTC daily, or *Run workflow* with an optional `limit`): picks up to
   N = `limit` ‖ `VIDEOS_PER_DAY` ‖ 30 (clamped to 1–100) pending job files. Courses listed in
   `jobs/order.txt` go first, in that order, then the others alphabetically; within a course, by file name.
   Folders starting with `_` are ignored. Invalid files are skipped and listed in the run summary.
   **Re-render cutoff:** `state/rerender.json` `{"before": "<ISO time>"}` makes every Blob video (English and other
   languages) published before that time pending again, so normal runs make them again in this same order (the LMS
   takes English replacements once `rerender_video_lessons` has claimed the lessons). Since 22 Dec 2026 no video
   names a course: `src/job.js` ignores `course_title`.
   A run with `only` renders that file even when its lesson is already published (`RERENDER=1`): that is how a
   changed job replaces a video, once the LMS script `rerender_video_lessons` has claimed the lesson.
   A file with `"hold": true` is skipped until someone removes the hold (a run with `only` still renders it,
   for a sample). While an English job is held, its lesson's second-language files are skipped too.
   A lesson is pending when it has no state entry, or when it has `blob: true` but no `youtube_id` and
   YouTube is configured (then only the YouTube upload is done). If nothing is pending, the run stops there.
2. **video** (a matrix, 20 at a time, 120 min each, `fail-fast: false`): renders the MP4 and WebVTT, then
   - **Blob**, if `LMS_PIPELINE_TOKEN` is set: `POST {LMS_URL}/api/video-pipeline/lessons/{lesson_id}/upload`
     (header `X-Pipeline-Token`) → `{upload_id, video_put_url, captions_put_url, expires_at}`; PUT the MP4
     (`video/mp4`) and VTT (`text/vtt`) with `x-ms-blob-type: BlockBlob`; then
     `POST …/attach {source: "blob", upload_id, duration_seconds}`. A 409 means the lesson already has a
     video: the lesson is recorded as skipped and not sent to YouTube.
   - **YouTube**, if `YT_CLIENT_ID`, `YT_CLIENT_SECRET` and `YT_REFRESH_TOKEN` are set: refresh-token
     exchange, resumable `videos.insert` (category 27 Education, English, `selfDeclaredMadeForKids: false`,
     embeddable, privacy from `YT_PRIVACY`), then `captions.insert` with the VTT (a caption failure is logged,
     not fatal), then `POST …/attach {source: "youtube", youtube_id, duration_seconds}` when the LMS token is
     set. 5xx and network errors are retried with backoff (the upload resumes where it stopped).
     `quotaExceeded` / `uploadLimitExceeded` stop YouTube for that lesson; it is retried the next day.
   - Each lesson writes `result.json` (lesson id, status, blob, YouTube id, a short secret-free error) as the
     artifact `result-<lesson_id>`. With neither the LMS token nor the YouTube secrets set, the run is a
     **dry run**: the MP4 and VTT are kept as the artifact `dry-run-<lesson_id>` for 7 days and nothing is
     recorded.
3. **finish** (always, after the matrix): merges the results into `state/published.json`, commits it as
   `github-actions[bot]` (retrying with `git pull --rebase`), and writes a table of lesson ids and statuses
   to the run summary. Only this job has `contents: write`.

Statuses: `published` (every configured target done), `partial` (blob done, YouTube failed or quota:
retried for YouTube next day), `skipped` (409), `attached` (an owed YouTube attach was made), `failed`
(nothing published, retried next day), `dry_run`. If the LMS attach of a YouTube video fails, the entry
gets `yt_attach: false` and a later run only calls attach (no render).

### Hindi narration (second language)

Each lesson can also have a Hindi video (owner, 13 Dec 2026). The Hindi script sits next to the English job as
`jobs/<course>/<nnn>-<lesson_id>.hi.json` and holds only the spoken words, line by line, with the English line ids;
the scenes come from the English job, so slides stay the same (English terms on screen). Format and rules are in
`src/lang.js`:

- `text` is the caption: Hinglish in Devanagari with English terms in English letters ("Cloud का मतलब है…").
- `say` is what the voice reads: all Devanagari, English terms spelled out ("क्लाउड का मतलब है…"). Kokoro's
  Hindi voice reads Latin letters with an English accent, so the check refuses Latin letters in what is spoken.
- `kw` (optional) maps an English cue keyword to a word in `text`, so items appear on the Hindi word.
- Voice: `kokoro:hm_psi` (owner's pick from an A/B/C/D test). Kokoro reports no word times for Hindi, so cues use
  the word's position in the line.

The planner renders English videos first, then Hindi ones for lessons whose English video is already in Blob.
A Hindi video goes to the lesson's Hindi track: `POST …/lessons/{id}/tracks/hi/upload`, the same PUTs, then
`POST …/lessons/{id}/tracks/hi/attach {upload_id, duration_seconds}`. The state records it as
`state/published.json[<lesson_id>].hi`.

**Samples:** run the daily workflow by hand with `only` = a job file path and `dry_run` ticked. Nothing is
uploaded; the MP4 and captions are kept as the run's `dry-run-…` artifact.

**Hold:** `"hold": true` in a language file keeps the daily run from publishing it (a sample run with `only`
still renders it). Take it out once the owner has approved the sample.

### Setup

| Where (Settings → Secrets and variables → Actions) | Name | What |
|---|---|---|
| Secret | `LMS_PIPELINE_TOKEN` | The video pipeline token from the LMS. Without it, no Blob upload or LMS attach |
| Secret | `YT_CLIENT_ID` | Desktop OAuth client id (Google Cloud) |
| Secret | `YT_CLIENT_SECRET` | Desktop OAuth client secret |
| Secret | `YT_REFRESH_TOKEN` | From `node src/youtube-auth.js` (below) |
| Variable | `VIDEOS_PER_DAY` (optional) | Videos per daily run, 1–100; default 30 |
| Variable | `YT_PRIVACY` (optional) | `unlisted` (default), `public` or `private`; anything else stops the run |
| Variable | `LMS_URL` (optional) | Defaults to `https://api.webmagicinformatica.com` |

Google Cloud, once:

1. Create (or pick) a project and enable **YouTube Data API v3** (APIs & Services → Library).
2. **OAuth consent screen**: user type **External**; add the scopes `youtube.upload` and `youtube.force-ssl`
   (captions need force-ssl); then **Publish app → In production**. In *Testing* mode, refresh tokens
   expire after 7 days and the daily run starts failing with `invalid_grant`. An unverified production app
   shows a warning screen at sign-in; as the owner you can continue past it.
3. **Credentials → Create credentials → OAuth client ID → Desktop app**. Save its id and secret as the
   `YT_CLIENT_ID` and `YT_CLIENT_SECRET` secrets.
4. On your own computer (Node 20+, no install needed):
   ```bash
   YT_CLIENT_ID=... YT_CLIENT_SECRET=... node src/youtube-auth.js
   ```
   Open the printed link, sign in with the account that owns the channel and allow access. The script
   prints the channel title and the refresh token; save the token as the `YT_REFRESH_TOKEN` secret and clear
   your terminal. It uses a loopback redirect (`http://127.0.0.1:<random port>`) with PKCE and asks for
   offline access.

**Quota** (as of Dec 2026): `videos.insert` has its own bucket of **100 uploads a day** at 1 unit each;
`captions.insert` costs **400 units** of the default **10,000-unit** daily pool, so captions for about 25
videos fit in a day (the token exchange is free). At more than about 25 videos a day, caption uploads start
failing with `quotaExceeded`; the videos still publish and the LMS keeps its own WebVTT. Ask Google for a
quota increase before raising `VIDEOS_PER_DAY` beyond that.
Channels that are not verified may also hit YouTube's own per-channel daily upload limit
(`uploadLimitExceeded`); those lessons are retried the next day.

### Checking job files

```bash
node src/cli.js validate-jobs                        # every file in jobs/ (including _ folders)
node src/cli.js validate-jobs jobs/<slug>/<file>.json [--strict]   # --strict also fails on warnings
node test/daily.test.js                              # pipeline unit tests (mocked fetch)
HAS_LMS=true HAS_YT=true LIMIT=5 node src/daily.js plan   # what the next run would pick
```

`validate-jobs` checks `lesson_id` (UUID, matches the file name), `course_slug` (matches the folder),
`course_url` (https), the `youtube` block (title ≤ 100 and description ≤ 4,900 characters with no `<` or `>`,
tags as strings, ≤ 500 characters in total), that there is no `upload` key, and then the normal render-job
validation. CI runs it on every push. The writing rules are in [`docs/script-guide.md`](docs/script-guide.md).

## Code map

| File | Does |
|---|---|
| `src/cli.js` | Local CLI: `render`, `validate`, `validate-jobs` |
| `src/run.js` | CI runner: signed fetch, callbacks, render, uploads |
| `src/daily.js` | Daily pipeline runner: `plan`, `video`, `merge` |
| `src/jobs.js` | Daily job files: validation, ordering, pending logic, state merge |
| `src/youtube.js` | YouTube Data API: token exchange, resumable upload, captions (plain `fetch`) |
| `src/youtube-auth.js` | One-time owner sign-in that prints the YouTube refresh token |
| `src/net.js` | Retrying fetch, `clean()` error text, `::add-mask::` |
| `src/pipeline.js` | job → voice → timeline → frames → mix |
| `src/job.js` | Validates and normalises the job; pronunciation map |
| `src/voice.js`, `src/voice.py` | Kokoro narration (one 24 kHz WAV per line, durations, word times); placeholder voice |
| `src/timeline.js` | Line, caption, scene and cue times; diagram/code/compare/quiz preparation |
| `src/page/` | The scene page: `engine.js` (templates + `seek`), `style.css`, `index.html` |
| `src/frames.js` | Chromium frame capture → ffmpeg chunks → concat; stills |
| `src/mix.js` | Narration track, two-pass loudnorm, AAC, mux, WebVTT + SRT |
| `src/wav.js` | Small 16-bit WAV reader/writer |

## Security

- This repository is **public**, and so are its Actions logs. The runner prints progress lines only
  (counts, percentages, sizes). It never prints the job JSON, lesson text, the SAS upload URLs or the secret;
  the URLs and secret are also registered with `::add-mask::` in case anything echoes them.
- Secrets (`RENDER_SHARED_SECRET`; for the daily pipeline `LMS_PIPELINE_TOKEN`, `YT_CLIENT_ID`,
  `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`) are Actions secrets only. Nothing secret lives in code, variables
  or files. The daily runner also masks the YouTube access token, the upload session URL and the SAS URLs,
  and never prints lesson text or YouTube video ids.
- Daily job files and `state/published.json` are public. The state holds YouTube ids, so an `unlisted`
  video's id can be read from this repository.
- The workflow input is just a UUID. The job is fetched at run time over HTTPS with an HMAC signature
  (the LMS rejects timestamps older than 10 minutes), and uploads use write-only SAS URLs that expire.
- The workflow token has `contents: read` only; checkout does not persist credentials. The one exception
  is the daily `finish` job, which has `contents: write` to commit `state/published.json`.
- Error text sent back to the LMS is shortened and has URLs and secrets removed.
- Commits must carry a real git name and email. A commit made on an Azure VM without one carries the VM's
  internal host name, and a squash merge would copy it into `main`; the `no-internal-hosts` CI check fails
  such a pull request. Fix: `git config user.name` / `git config user.email` on that machine, then
  `git commit --amend --reset-author --no-edit` (or rebase the branch) and push again. Older history is
  left as it is.

## License

MIT, see `LICENSE`. Kokoro-82M is Apache-2.0; the bundled fonts are under the SIL Open Font License.
