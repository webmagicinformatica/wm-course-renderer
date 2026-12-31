# Script guide: writing daily job files

This is the guide for the session that writes lesson job files for the daily pipeline
(`.github/workflows/daily.yml`). Each file becomes one narrated 1080p video with captions, uploaded to the
LMS and to YouTube. Everything here comes from what the renderer actually supports (`src/job.js`,
`src/timeline.js`, `src/page/engine.js`). Fields it doesn't know are ignored; nothing else is drawn.

Check every file before you commit it:

```bash
node src/cli.js validate-jobs jobs/<course-slug>/<file>.json     # or no paths: every job file
node src/cli.js render --job jobs/<course-slug>/<file>.json --out out/check --stills auto   # optional: one PNG per scene
```

`validate-jobs` must print `ok` with no warnings. Warnings mean something will fall back (a scene missing
from the plan, a cue pointing at a line that doesn't exist), so fix them too.

## The repository is public

Job files, `state/published.json` and the Actions logs are all public. Put only lesson content in a job
file: no keys, internal links, learner data or anything you wouldn't publish on YouTube.

## Where files go

```
jobs/<course-slug>/<nnn>-<lesson_id>.json
jobs/order.txt          one course slug per line; publishing order (unlisted courses follow, alphabetically)
```

- `<course-slug>`: lowercase letters, digits and hyphens. It must equal the file's `course_slug`.
- `<nnn>`: the lesson's position in the course, zero-padded (`001`, `002`, ... `120`). Lessons publish
  in this order within a course.
- `<lesson_id>`: the LMS lesson UUID, the same as the file's `lesson_id`.
- Folders whose names start with `_` (for example `jobs/_example/`) are checked by `validate-jobs` but
  never published.
- Once a lesson is in `state/published.json`, editing its file does not re-publish it.
- **Hindi is paused (owner, 31 Dec 2026).** Every `*.hi.json` carries `"hold": true`, so the daily run makes no
  Hindi video (not even under a re-render cutoff; published Hindi tracks stay). The wm-content sync writes new Hindi
  files held. To turn Hindi back on, remove the holds and flip the sync's switch (wm-content `tools/renderer_sync.py`).
- **Claim before committing.** The LMS only accepts an upload for a lesson with a live claim
  (`POST /api/video-pipeline/claim`, which holds a lesson for 7 days). The writer claims the lessons it
  commits job files for, and commits no more than the daily run can publish inside those 7 days. A lesson
  whose claim has lapsed fails with "Claim this lesson first" and stays pending; claim it again and the next
  run picks it up.

## File format

One JSON object:

| Field | Required | Rules |
|---|---|---|
| `lesson_id` | yes | LMS lesson UUID; matches the file name |
| `course_slug` | yes | matches the folder name |
| `course_url` | yes | `https://` link to the course page on WebMagic Informatica |
| `lesson_title` | yes | up to 160 characters; shown on the title card and as the small tag top-left |
| `course_title` | recommended | up to 160 characters; small kicker above the title |
| `brand` | yes | `"WebMagic Informatica"` |
| `voice` | optional | `"kokoro:am_fenrir"` or left out; nothing else is allowed |
| `youtube` | yes | `{ "title", "description", "tags" }`, see [YouTube metadata](#youtube-metadata) |
| `script` | yes | `{ "id", "title", "subtitle", "lines": [...] }` |
| `scene_plan` | yes | `{ "scenes": [...] }` |
| `upload` | **no** | must not be present |
| `hold` | optional | `true` keeps the file out of the daily run until the owner approves (a sample run with `only` still renders it); remove it to publish |

### Lines (`script.lines`)

Each line is one narration clip and one or more captions:

```jsonc
{ "id": "w1", "scene": "why", "emo": "calm",
  "text": "What the voice says, and the caption.",
  "cap": "Caption, if it should differ from text",       // optional
  "say": "Respelling for the voice only",                // optional
  "pre": 0.3, "post": 0.5 }                               // optional pauses, seconds
```

- `id`: short and unique (`t1`, `w2`, `q1`). Cues refer to it.
- `scene`: the id of a scene in the plan. Consecutive lines with the same scene form one scene. A scene can
  come back later and keeps its state, but plan the lesson so it doesn't need to.
- `text`: up to 2,000 characters, but keep a line to **one or two sentences (roughly 12 to 40 words)**.
  Captions are cut into chunks of about 84 characters at sentence and comma breaks, and each line is its own
  narration clip, so short lines give cleaner captions and better timing.
- `cap`: use when the caption should be spelled differently from the narration, for example narration
  "example dot com" with caption "example.com", or "three thousand six hundred" with caption "3600".
- `say`: replaces `text` for the voice only. Use it for terms the voice gets wrong that aren't in
  `pronounce.json` (see below). A line with `say` loses exact word timing for its cues; they fall back to
  the word's position in `text`, which is usually close enough.
- `emo`: `"warm"` or `"calm"`. It is stored with the line but **the current voice does not change with it**;
  use `warm` for the hook, the quiz and the outro, `calm` for teaching lines, so the files are ready if it is
  used later. Don't invent other values.
- `pre` / `post`: leave them out. Defaults: 0.25 s before a line, 0.35 s after, 0.8 s before the first
  line of a new scene. The first line of a quiz scene gets a 5 s pause after it, for the countdown. Allowed
  ranges: `pre` 0 to 10, `post` 0 to 15.
- At most 400 lines; a lesson needs 20 to 45.

### Pronunciation (`pronounce.json`)

Before narration, `pronounce.json` respells common tech terms in the spoken text of lines with no `say`:
API → "A P I", JSON → "Jason", SQL → "sequel", YAML → "yammel", DNS, HTTP, HTTPS, URL, CLI, CPU, GPU, SDK,
IAM, VPC, CIDR, CI/CD, npm, AI, ML, LLM, IDE, OS, SSL, TLS, GraphQL and a few more. All-caps keys only match
all-caps words. Captions always keep the real spelling.

If a term isn't in the list and the voice might spell it badly (IP, TTL, IPv4, kubectl, PostgreSQL, a
product name), put the whole line in `say` with the term respelled ("I P", "T T L", "I P v four",
"cube control", "postgres Q L"). Write numbers in `text` the way they should be spoken unless a `cap` gives
the digits.

### Scenes (`scene_plan.scenes`)

```jsonc
{ "id": "why", "template": "bullets", "title": "Why names need a lookup",
  "items": ["Machines use **IP addresses**", "People use **names**"],
  "cues": [{ "line": "w1", "keyword": "IP", "action": "show" }] }
```

- `id`: up to 60 characters; every line's `scene` must match one. Scenes no line uses are skipped.
- `template`: one of `title`, `bullets`, `diagram`, `code`, `terminal`, `clicks`, `compare`, `quiz`, `recap`, `outro`. Anything else
  turns into `bullets` with a warning.
- `title`: up to 200 characters, but keep headings under about 50.
- `items`: up to 12, each up to 300 characters. In titles and items, `**word**` is drawn in the accent
  yellow and `` `code` `` in monospace. Use accent on one or two key words per item, not whole sentences.
- `cues`: up to 40, see [Cues](#cues).

Chapters on the video's seek bar come from the scenes: each scene's `title` becomes a chapter (quiz, recap and
outro scenes are called "Quiz", "Recap" and "Wrap-up"), so give every scene a short, meaningful title. Scenes
shorter than about 8 seconds are folded into the previous chapter. No extra fields are needed.

Every word on screen must come from the lesson's own content. Screen text is a summary of the narration,
never a transcript of it.

### Product logos

Videos show the **real logo** of every product the screen names (owner, 22 Dec 2026): official files only, in
`assets/logos/` (sources and terms in `assets/logos/LICENSES.md`). Logos are never drawn: a product with no file
gets no logo, never a placeholder. **Usually you do nothing beyond naming products exactly.**

Where logos appear, automatically:

| Where | Which logo |
|---|---|
| Opening title card (and a `title` scene) | The only product the lesson title names; if it names several, the one the course is about (its slug), else none |
| `bullets` item | The product the item **starts with** (`"**CloudTrail**: who called which API"`), or a product that is exactly a **bold** phrase (`"Runs on **Linux** runners"`). A passing mention gets none |
| `diagram` box | The first product its label names (`"GitHub Actions -> Amazon ECR: push"`: both boxes get logos) |
| `compare` column heading | The first product the heading names |
| `quiz`, `code`, `recap`, `outro` | Never (a logo could give a quiz answer away) |

Matching rules (`src/logos.js`): the product's name or a listed alias (`assets/logos/index.json`), whole words,
case-insensitive, the longest name wins ("Google Kubernetes Engine" beats "Kubernetes"), no fuzzy guesses.
Names that are also ordinary words match only with their capital letters (`Vault`, `Cursor`, `Helm`, `Lambda`,
`Copilot`, `Cloud Storage`…). Short or shared names count only in a lesson about that cloud: `IAM`, `KMS`,
`EKS`, `Lambda` in AWS lessons; `Cloud Run`, `GCS`, `Pub/Sub` in Google Cloud lessons; `AKS`, `VNet`, `Key Vault`
in Azure lessons. The cloud comes from the course slug, else the lesson title, else the cloud the narration
names most.

So write the product's **real name** in items and labels: "Amazon S3", "Cloud Run", "GitHub Actions",
"Argo CD", "HashiCorp Vault", not "the bucket service" or "S-3".

Explicit fields, when automatic matching is wrong or not enough:

- `"icon": "<key>"` on a scene: the logo on that scene's title card (`title` template) or beside its heading.
  `"icon": "none"` turns automatic logos off for the whole scene.
- `"icon": "<key>"` at the top of the job: the logo on the opening title card (`"none"`: no logo there).
- `[icon:<key>]` inside an item: that bullet, box or compare heading gets this logo (`"Registry [icon:gcp-artifact-registry]"`,
  `"[icon:kubernetes] Cluster"`); `[icon:none]` stops one. The marker is never shown.

Keys are the `key` values in `assets/logos/index.json` (for example `aws-s3`, `gcp-cloud-run`, `azure-key-vault`,
`kubernetes`, `prometheus`, `argo`, `vault`, `terraform`, `github-actions`, `github-copilot`, `n8n`, `claude`).
An unknown key fails `validate-jobs`. Products with no official file (OpenAI/ChatGPT, Entra ID, Kustomize,
systemd and others) are listed under `misses` in the manifest: they simply get no logo.

#### `title`

The opening card: brand, `course_title`, the scene `title` (defaults to the lesson title), a rule and the
subtitle (`items[0]`, else `script.subtitle`). No cues. Put the hook lines here. If a plan doesn't start
with a `title` scene, a 3.2 s title card is added automatically; always include one so the hook has a
scene.

#### `bullets`

A heading and item cards. The newest item leads and earlier ones dim. One `show` cue reveals one item.
**3 to 5 items of up to about 60 characters.** More than 6 switches to two columns with smaller type.
A `bullets` scene with no items shows its title as one large statement, which suits a single key idea.

#### `diagram`

Boxes and arrows laid out left to right. Items:

- `"A -> B"`: two boxes and an arrow.
- `"A -> B -> C"`: a chain.
- `"A -> B: label"`: a labelled arrow (label up to 40 characters).
- `"A"`: a box on its own.

Boxes are matched by name (case-insensitive), so repeat a name exactly to reuse its box. Each item is
one reveal unit (its new boxes, then its arrows). Keep it to **3 to 6 items and at most 8 boxes**
(hard limit 14) with box names under about 25 characters (hard limit 60).

#### `code`

A code card with light syntax colouring; the current block is highlighted. Fields: `code` (a string with
`\n` line breaks, up to 4,000 characters, up to 40 lines shown; tabs become 4 spaces), `language` (for
example `python`, `bash`, `javascript`, `sql`, `yaml`) and up to 4 `items` as short side notes.

Blank lines split the code into blocks, and each `show` cue reveals the next block. Match the number of
`show` cues to the number of blocks; if they differ, the code is cut into that many even groups instead.
Keep it to **about 4 to 15 lines and 2 to 4 blocks**, short enough to read in the time it's on screen.
Use real, runnable code; don't show secrets, tokens or real hostnames you don't own (use `example.com`).

#### `terminal`

A terminal window for a lab step (LV-03). Put the session in `code`: every line starting with `$ ` is a
command, and the lines after it (until the next command) are its output. Each `show` cue types the next command
(at most 1.4 s), then its output fades in; the newest command leads, earlier ones dim, and the window scrolls
to keep it in view. `language` sets the label in the title bar (default `terminal`); up to 3 `items` are short
side notes.

- **Output comes from the guide.** Show what the guide says the command prints, shortened with `...`; never
  invent output, versions or IDs. Where the guide gives a pattern (`29.10.x`), keep the pattern.
- **2 to 6 commands** a scene, up to about 14 output lines in all; one `show` cue per command.
- No secrets, tokens, real account IDs or real hostnames: use the guide's placeholders.

#### `clicks`

A web console step, drawn as a panel of numbered rows (LV-03). Each item is one row, revealed by one `show` cue:

- a click path, with ` > ` between the parts: `"IAM > Roles > **Create role**"` (drawn as chips; the last one is
  the button to select);
- a field and its value, `"Label: value"` (`"Repository name: **docker-lab**"`);
- or any short instruction or check (`"Look for: **Welcome to nginx!**"`).

**2 to 6 rows.** Names of menus, buttons and fields are exactly as the guide gives them. No screenshots and no
vendor console styling: the panel is ours.

#### `compare`

Two panels with a "vs" badge. Either:

- string rows `"Left | Right"`, where the first row is the two headings: `["REST | GraphQL", "Many URLs | One endpoint"]`, or
- two objects: `[{ "title": "REST", "points": ["..."] }, { "title": "GraphQL", "points": ["..."] }]` (up to 8 points each).

Each row (after the headings) is one reveal unit. **3 to 5 rows of up to about 40 characters a side.**

#### `quiz`

A question, options A to E, a countdown ring during the pause after the question line, then the right
answer turns green.

- Question: `question` or `title` (up to 400 characters, keep it under about 120).
- Options: `items`, 2 to 5 (more are dropped), each under about 60 characters.
- Answer: `"answer": "B"` (a letter), an index (`1`), or the option text. Use the letter.
- Lines: the first line asks the question (the 5 s countdown follows it); the second line gives the answer
  and why. Add an `answer` cue on the second line so the green appears as the answer is spoken.

#### `recap`

Numbered points with the title (default "Quick recap"). One `show` cue per point. **3 to 5 points**
(only the first 6 are drawn), each a short restatement of something the lesson already said.

#### `outro`

The closing card: brand, `title` (default "Thanks for learning with us") and `items[0]` as the line under
it ("Next: <next lesson topic>"). No cues. If a plan doesn't end with an `outro` scene, a 3.2 s brand card
is added; always include one.

### Cues

```jsonc
{ "line": "<line id>", "keyword": "<word>", "action": "show" | "highlight" | "answer", "item": 2 }
```

- **Timing:** a cue fires when its keyword is spoken: Kokoro's real word time when the keyword is spoken
  as written, otherwise the line start plus the clip length times the keyword's position among the line's
  words. Things begin to appear 0.15 s before their word.
- **Matching:** only the keyword's first word counts. Case and punctuation are ignored. An exact word wins,
  else the first word that starts with the keyword (3 or more letters). `one` to `ten` also match `1` to
  `10`. Not found: the cue fires at the line start. Unknown line: just after the scene starts.
- **Pick keywords that appear in the line's `text` exactly**, ideally a distinctive word near where that
  item's idea is spoken. Avoid words that also appear earlier in the same line.
- **`show`** reveals the next unit in order (or unit `item`, zero-based). Write one `show` cue per item,
  in order, spread across the scene's lines. Items without a cue are spread over the rest of the scene.
- **`highlight`** moves the lead back to unit `item`, or to the unit whose text contains the keyword.
- **`answer`** (quiz only) marks when the answer turns green; never before the countdown ends.
- `title` and `outro` scenes take no cues (`"cues": []`).

## Lab jobs (LV-02)

A lab walkthrough is a job like a lesson, with these differences:

| | Lesson | Lab |
|---|---|---|
| File | `jobs/<course>/<nnn>-<lesson_id>.json` | `jobs/<course>/lab-<nn>-<lab_id>.json` (`<nn>`: the lab's place among the course's labs) |
| Fields | `lesson_id`, `lesson_title`, `youtube` | `"kind": "lab"`, `lab_id`, `lab_title`; **no** `youtube`, **no** `course_title` |
| Upload | `/api/video-pipeline/lessons/<id>/…` (needs a claim) | `/api/video-pipeline/labs/<id>/…` (no claim; the lab must have no video) |
| Title card | the lesson title | the lab title, with the kicker **Hands-on lab** |

Everything else is shared: `state/published.json` (keyed by the lab id), `hold`, `only`, the re-render cutoff and
the matrix. Within a course, lab jobs come after its lessons. A Hindi script sits next to it as
`lab-<nn>-<lab_id>.hi.json`. No lab video names a course (owner, 22 Dec): say "this lab" and "the next lab".

**Shape:** about 4 to 7 minutes (500 to 900 words), written from the lab's guide after its guide has passed the
guide test:

| Part | Template | What it does |
|---|---|---|
| Hook | `title` | What you'll build and what you need (account, cost, time) |
| Plan | `bullets` | The 3 to 5 stages of the lab |
| Steps | `terminal`, `clicks`, `code` | Each stage of the guide in order: commands with their expected output, click paths, files to create |
| Check | `bullets` | The guide's "done when" |
| Clean-up | `terminal` or `clicks` | The guide's clean-up, always |
| Recap | `recap` | 3 to 5 points |
| Outro | `outro` | "Lab complete", then "Next: <the next lab's topic>" |

Narration says what to do and why, in the guide's order, and never adds a step the guide doesn't have. Example:
`jobs/_example/lab-01-5d1c2b7a-3e4f-4a6b-9c8d-0e1f2a3b4c5d.json`.

## Lesson shape

About **4 to 8 minutes: roughly 550 to 1,100 spoken words**. The voice speaks about 2.45 words a second
and pauses, the quiz countdown and the cards add about 15%; `validate-jobs` prints the word count and a
narration estimate. 550 words is the floor (the example below, 559 words, renders to 3.6 minutes), so aim
for 650 to 1,000. Use this order:

| Part | Template | Lines | What it does |
|---|---|---|---|
| Hook | `title` | 1 to 2 | A concrete situation or question the learner recognises, then what this lesson will show |
| Concept | `bullets` | 3 to 5 | The core idea in plain words |
| Build | `diagram` or `bullets` | 3 to 6 | How it works, step by step |
| Worked example | `code` or `diagram` | 2 to 4 | One real example, walked through (code when the topic has code, a diagram when it's a flow or an architecture) |
| Contrast (optional) | `compare` | 2 to 3 | Two things learners mix up |
| Quiz | `quiz` | 2 | One question, then its answer and why |
| Recap | `recap` | 2 to 3 | The 3 to 5 points to remember |
| Outro | `outro` | 1 | One line pointing to the next lesson |

Use 7 to 10 scenes. Long lessons can add a second concept or example scene; don't add filler.

## Style rules

- **Classroom, not promo.** Calm, conversational, second person ("you'll see", "your browser"). Explain the
  way a good teacher talks to one learner.
- **No exclamation marks**, anywhere: narration, captions, screen text, YouTube metadata.
- **No lesson, module or section numbers** in narration or on screen ("In lesson 3", "Module 2", "Part one").
  Refer to other lessons by topic: "Next, we'll look at record types."
- **No hype:** no "amazing", "super easy", "game-changer", "in this video", "don't forget to subscribe",
  "smash that like button".
- **Vendor-neutral** unless the course is about a vendor. Prefer the generic concept and open tools; name a
  product only when the lesson is about it.
- **Facts come from the lesson.** Every scene's text and every claim in the narration must come from the
  lesson's own content. Don't invent statistics, dates, version numbers, prices, quotes or "studies show".
  If an example needs a value, use an obviously illustrative one (`example.com`, `203.0.113.10`, "Asha's
  shop").
- **Hook:** open with something concrete (a situation, a question, a familiar annoyance), never with
  "Welcome to this lesson" or "Hi everyone".
- **Quiz:** one question with one clearly right option and plausible wrong ones; the answer line says which
  option is right and why in a sentence.
- **Recap:** restate; don't introduce anything new.
- **Outro:** one line, "Next, we'll ..." with the next lesson's topic.
- Screen text is short and scannable; narration carries the explanation. Sentence case for headings.
- Plain English for an international audience: short sentences, no idioms that don't translate, explain a
  term the first time it's used.

## YouTube metadata

```json
"youtube": {
  "title": "How DNS Turns a Name into an Address | Networking Fundamentals",
  "description": "Two or three summary sentences.\n\nFull course on WebMagic Informatica: https://...\n\nBrand: WebMagic Informatica\n\n#DNS #Networking #WebMagicInformatica",
  "tags": ["DNS", "Domain Name System", "networking basics", "WebMagic Informatica"]
}
```

- **title**: up to 100 characters (aim for 50 to 70). The lesson title, then ` | ` and the course title if
  it fits. Plain words people search for; no clickbait, no ALL CAPS, no emoji, no exclamation marks, no
  lesson numbers.
- **description**: up to 4,900 characters, in this order:
  1. 2 to 3 sentences summarising what the learner will understand, from the lesson's content;
  2. a blank line;
  3. `Full course on WebMagic Informatica: <course_url>`;
  4. a blank line;
  5. `Brand: WebMagic Informatica`;
  6. a blank line and 2 to 4 hashtags (`#Topic #Area #WebMagicInformatica`).
- **tags**: 5 to 12 search phrases, specific to general, ending with `WebMagic Informatica`. No commas,
  `<` or `>` inside a tag; at most 500 characters in total (a tag with spaces counts 2 extra).
- Title and description must not contain `<` or `>` (YouTube rejects them). Use `->` nowhere in them.
  Write `\n` for line breaks inside the JSON string.

## Complete example

This is `jobs/_example/001-3f6c2a1e-8b4d-4c7a-9e2f-5a1b7c9d0e42.json`. It passes `validate-jobs` with no
warnings and renders to a 3.6-minute video (559 words), so a real lesson should be a little longer: aim for
650 words or more.

```json
{
  "lesson_id": "3f6c2a1e-8b4d-4c7a-9e2f-5a1b7c9d0e42",
  "course_slug": "networking-fundamentals",
  "course_url": "https://webmagicinformatica.com/courses/networking-fundamentals",
  "lesson_title": "How DNS Turns a Name into an Address",
  "course_title": "Networking Fundamentals",
  "brand": "WebMagic Informatica",
  "voice": "kokoro:am_fenrir",
  "youtube": {
    "title": "How DNS Turns a Name into an Address | Networking Fundamentals",
    "description": "When you type a web address, your computer first has to find the server's IP address. This lesson follows one DNS lookup from your browser to the resolver, the root servers, the top level domain servers and the authoritative server. You will also see how TTL-based caching keeps lookups fast, and how to check a record yourself with dig.\n\nFull course on WebMagic Informatica: https://webmagicinformatica.com/courses/networking-fundamentals\n\nBrand: WebMagic Informatica\n\n#DNS #Networking #WebMagicInformatica",
    "tags": ["DNS", "Domain Name System", "DNS resolver", "authoritative DNS server", "TTL", "dig command", "networking basics", "networking fundamentals", "WebMagic Informatica"]
  },
  "script": {
    "id": "networking-fundamentals-dns-lookup",
    "title": "How DNS Turns a Name into an Address",
    "subtitle": "From a name you type to an address your computer can reach",
    "lines": [
      { "id": "t1", "scene": "title", "emo": "warm", "text": "You type a web address, press enter, and a page appears in under a second. But your computer has no idea where that name lives." },
      { "id": "t2", "scene": "title", "emo": "warm", "text": "In the next few minutes, you'll follow one lookup from start to finish, and see how a system called DNS finds the answer." },

      { "id": "w1", "scene": "why", "emo": "calm", "text": "Computers on a network find each other by numbers called IP addresses.", "say": "Computers on a network find each other by numbers called I P addresses." },
      { "id": "w2", "scene": "why", "emo": "calm", "text": "Names like example dot com are for people. They're easy to remember, but a network can't route them.", "cap": "Names like example.com are for people. They're easy to remember, but a network can't route them." },
      { "id": "w3", "scene": "why", "emo": "calm", "text": "So before any page can load, something has to translate the name into an address. That something is the Domain Name System." },
      { "id": "w4", "scene": "why", "emo": "calm", "text": "Think of it as the internet's phone book, except that no single place holds the whole book." },

      { "id": "s1", "scene": "lookup", "emo": "calm", "text": "Here's what happens on a first visit. Your browser asks the operating system, and the operating system asks a resolver, usually run by your network or internet provider." },
      { "id": "s2", "scene": "lookup", "emo": "calm", "text": "The resolver doesn't know the answer yet, so it starts at the top. It asks a root server, which points it to the servers for dot com.", "cap": "The resolver doesn't know the answer yet, so it starts at the top. It asks a root server, which points it to the servers for .com." },
      { "id": "s3", "scene": "lookup", "emo": "calm", "text": "Those servers point it to the authoritative server for example dot com. That server holds the real record, and it answers with the address.", "cap": "Those servers point it to the authoritative server for example.com. That server holds the real record, and it answers with the address." },
      { "id": "s4", "scene": "lookup", "emo": "calm", "text": "The resolver passes the address back, and only then does your browser connect to the website." },
      { "id": "s5", "scene": "lookup", "emo": "calm", "text": "The whole chain usually takes a few dozen milliseconds. And most of the time, it doesn't happen at all, as you're about to see." },

      { "id": "c1", "scene": "cache", "emo": "calm", "text": "That sounds like a lot of work for every click. It would be, except that every answer comes with a time to live, or TTL.", "say": "That sounds like a lot of work for every click. It would be, except that every answer comes with a time to live, or T T L." },
      { "id": "c2", "scene": "cache", "emo": "calm", "text": "The TTL says how many seconds the answer may be reused. Until it runs out, your browser, your operating system and the resolver can all answer from memory.", "say": "The T T L says how many seconds the answer may be reused. Until it runs out, your browser, your operating system and the resolver can all answer from memory." },
      { "id": "c3", "scene": "cache", "emo": "calm", "text": "That's why a second visit feels instant, and why a change to a DNS record can take a while to reach everyone." },

      { "id": "k1", "scene": "dig", "emo": "calm", "text": "You can watch this yourself with a command line tool called dig. Ask it for the A record of a name, the record that holds an IPv4 address.", "say": "You can watch this yourself with a command line tool called dig. Ask it for the A record of a name, the record that holds an I P v four address." },
      { "id": "k2", "scene": "dig", "emo": "calm", "text": "The answer comes back as one line: the name, the TTL in seconds, the record type, and finally the address.", "say": "The answer comes back as one line: the name, the T T L in seconds, the record type, and finally the address." },
      { "id": "k3", "scene": "dig", "emo": "calm", "text": "Run it twice and watch the TTL. On the second run it's lower, because the resolver is counting down its cached copy.", "say": "Run it twice and watch the T T L. On the second run it's lower, because the resolver is counting down its cached copy." },

      { "id": "m1", "scene": "servers", "emo": "calm", "text": "It helps to keep the two main kinds of server apart. A resolver asks questions on your behalf, and caches what it learns." },
      { "id": "m2", "scene": "servers", "emo": "calm", "text": "An authoritative server holds the real records, answers only for its own domains, and is run by whoever owns or hosts the domain." },
      { "id": "m3", "scene": "servers", "emo": "calm", "text": "When something breaks, this split tells you where to look. A stale answer points to a cache, and a wrong answer points to the record itself." },

      { "id": "q1", "scene": "quiz", "emo": "warm", "text": "Quick question. You change the address in a DNS record that has a TTL of one hour, and some visitors still reach the old server for a while. Why?", "say": "Quick question. You change the address in a D N S record that has a T T L of one hour, and some visitors still reach the old server for a while. Why?" },
      { "id": "q2", "scene": "quiz", "emo": "warm", "text": "Resolvers are still using their cached answers. Once the TTL runs out, they ask again and get the new address.", "say": "Resolvers are still using their cached answers. Once the T T L runs out, they ask again and get the new address." },

      { "id": "r1", "scene": "recap", "emo": "calm", "text": "So, machines find each other by IP address, and DNS translates names into those addresses.", "say": "So, machines find each other by I P address, and D N S translates names into those addresses." },
      { "id": "r2", "scene": "recap", "emo": "calm", "text": "A resolver does the asking: first the root, then the top level domain, then the authoritative server." },
      { "id": "r3", "scene": "recap", "emo": "calm", "text": "And caching, controlled by the TTL, keeps it all fast.", "say": "And caching, controlled by the T T L, keeps it all fast." },

      { "id": "o1", "scene": "outro", "emo": "warm", "text": "Next, we'll look at the different DNS record types, and what each one is for." }
    ]
  },
  "scene_plan": {
    "scenes": [
      { "id": "title", "template": "title", "title": "How DNS Turns a Name into an Address", "cues": [] },
      { "id": "why", "template": "bullets", "title": "Why names need a lookup",
        "items": ["Machines use **IP addresses**", "People use **names**", "DNS **translates** one into the other"],
        "cues": [{ "line": "w1", "keyword": "IP", "action": "show" }, { "line": "w2", "keyword": "Names", "action": "show" }, { "line": "w3", "keyword": "translate", "action": "show" }] },
      { "id": "lookup", "template": "diagram", "title": "One lookup, step by step",
        "items": ["Browser -> Resolver: example.com?", "Resolver -> Root server", "Resolver -> .com servers", "Resolver -> Authoritative server: the address", "Browser -> Website: connect"],
        "cues": [{ "line": "s1", "keyword": "resolver", "action": "show" }, { "line": "s2", "keyword": "root", "action": "show" }, { "line": "s3", "keyword": "point", "action": "show" }, { "line": "s3", "keyword": "authoritative", "action": "show" }, { "line": "s4", "keyword": "connect", "action": "show" }] },
      { "id": "cache", "template": "bullets", "title": "Caching makes it fast",
        "items": ["Every answer has a **TTL**", "Until it runs out, answers come from **cache**", "Record changes spread as caches **expire**"],
        "cues": [{ "line": "c1", "keyword": "TTL", "action": "show" }, { "line": "c2", "keyword": "memory", "action": "show" }, { "line": "c3", "keyword": "change", "action": "show" }] },
      { "id": "dig", "template": "code", "title": "Look it up yourself", "language": "bash",
        "code": "$ dig example.com A +noall +answer\n\nexample.com.   3600   IN   A   203.0.113.10",
        "items": ["**A** record: name to IPv4 address", "**3600**: the TTL in seconds"],
        "cues": [{ "line": "k1", "keyword": "dig", "action": "show" }, { "line": "k2", "keyword": "answer", "action": "show" }] },
      { "id": "servers", "template": "compare", "title": "Two kinds of DNS server",
        "items": ["Resolver | Authoritative server", "Asks on your behalf | Holds the real records", "Caches what it learns | Answers for its own domains", "Run by your network or provider | Run by the domain's owner or host"],
        "cues": [{ "line": "m1", "keyword": "asks", "action": "show" }, { "line": "m1", "keyword": "caches", "action": "show" }, { "line": "m2", "keyword": "run", "action": "show" }] },
      { "id": "quiz", "template": "quiz", "title": "You changed a DNS record with a one hour TTL. Why do some visitors still reach the old server?",
        "items": ["The authoritative server is offline", "Resolvers are still using cached answers", "Browsers ignore DNS for an hour"], "answer": "B",
        "cues": [{ "line": "q2", "keyword": "Resolvers", "action": "answer" }] },
      { "id": "recap", "template": "recap", "title": "Quick recap",
        "items": ["DNS turns **names** into **IP addresses**", "A resolver asks root, then TLD, then authoritative", "The **TTL** controls how long answers are cached"],
        "cues": [{ "line": "r1", "keyword": "translates", "action": "show" }, { "line": "r2", "keyword": "resolver", "action": "show" }, { "line": "r3", "keyword": "caching", "action": "show" }] },
      { "id": "outro", "template": "outro", "title": "Thanks for learning with us", "items": ["Next: DNS record types"], "cues": [] }
    ]
  }
}
```
