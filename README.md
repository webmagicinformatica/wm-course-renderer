# wm-course-renderer

The video engine behind the WebMagic LMS **AI course studio**. It turns one lesson's narration script and
scene plan into a narrated 1080p MP4 with WebVTT captions, on free GitHub Actions runners.

This repository holds **engine code only**: no course content, no keys. Lessons are fetched from the LMS
at run time and the results go straight to Azure Blob storage.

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
- `lesson.vtt`: **WebVTT** captions (`WEBVTT` header, `00:00:01.000 --> 00:00:03.500` cues). This is the file
  uploaded to `captions_put_url` with `Content-Type: text/vtt`, so browsers can use it in `<track>`.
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
| `compare` | Two panels with a "vs" badge. Items as `"Left | Right"` rows (first row = headings), or two objects `{title, points:[...]}` | each row |
| `quiz` | Question (`question` or `title`, else the first line), options A–E (`items`), a countdown ring during the pause, then the answer turns green | answer: scene `answer` (index, letter or option text), an option starting with `*` or ending `(correct)`, or an `answer` cue |
| `recap` | Numbered points (`title` defaults to "Quick recap") | each item |
| `outro` | Brand lockup, `title` (default "Thanks for learning with us"), `items[0]` as the line under it | none |

Unknown template → `bullets`. A `bullets` scene with no items shows its title as one large statement.
If the plan does not start with a `title` scene, a 3.2 s lesson title card is added before the first line;
if it does not end with an `outro`, a 3.2 s brand card is added after the last line.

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

## Code map

| File | Does |
|---|---|
| `src/cli.js` | Local CLI: `render`, `validate` |
| `src/run.js` | CI runner: signed fetch, callbacks, render, uploads |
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
- The only secret is `RENDER_SHARED_SECRET`, stored as an Actions secret. Nothing secret lives in code,
  variables or files.
- The workflow input is just a UUID. The job is fetched at run time over HTTPS with an HMAC signature
  (the LMS rejects timestamps older than 10 minutes), and uploads use write-only SAS URLs that expire.
- The workflow token has `contents: read` only; checkout does not persist credentials.
- Error text sent back to the LMS is shortened and has URLs and secrets removed.

## License

MIT, see `LICENSE`. Kokoro-82M is Apache-2.0; the bundled fonts are under the SIL Open Font License.
