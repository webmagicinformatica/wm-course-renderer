// Product logo matching and validation (src/logos.js), the manifest and its files.
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const L = require("../src/logos");
const { normalizeJob } = require("../src/job");
const { build } = require("../src/timeline");
const { validateJobFile } = require("../src/jobs");

let n = 0;
const t = (name, fn) => { fn(); n++; };
const AWS = new Set(["aws"]), GCP = new Set(["gcp"]), NONE = new Set();
const keys = (s, c = NONE) => L.matches(s, c).map((m) => m.key);

t("manifest: every entry has a file, a source and aliases; no alias is shared", () => {
  const man = JSON.parse(fs.readFileSync(path.join(L.DIR, "index.json"), "utf8"));
  assert(man.logos.length > 300);
  const seen = new Map();
  for (const e of man.logos) {
    assert(/^[a-z0-9-]+$/.test(e.key), e.key);
    assert(fs.existsSync(path.join(L.DIR, e.file)), e.file);
    assert(man.sources[e.source] && e.source_url && e.source_file, e.key);
    assert(e.aliases.length, e.key);
    const svg = fs.readFileSync(path.join(L.DIR, e.file), "utf8");
    assert(!/<script|<foreignobject/i.test(svg), e.file);
    assert(/<svg\b[^>]*viewBox/i.test(svg), `${e.file} has no viewBox`);
    for (const a of e.aliases) { const k = a.replace(/^(aws|gcp|azure):/, "").replace(/^=/, "").toLowerCase(); assert(!seen.has(k) || seen.get(k) === e.key, a); seen.set(k, e.key); }
  }
});

t("whole words, case-insensitive, longest alias wins", () => {
  assert.deepStrictEqual(keys("GitHub Actions runs on GitHub"), ["github-actions", "github"]);
  assert.deepStrictEqual(keys("Kubernetes on Google Kubernetes Engine"), ["kubernetes", "gcp-gke"]);
  assert.deepStrictEqual(keys("github actions"), ["github-actions"]);
  assert.deepStrictEqual(keys("Gitlab"), ["gitlab"]);
  assert.deepStrictEqual(keys("Digits and GitHubber"), []);
  assert.deepStrictEqual(keys("Node.js app"), ["nodejs"]);
  assert.deepStrictEqual(keys("**Docker** images"), ["docker"]);
});

t("no fuzzy guesses: paths, URLs and partial words do not match", () => {
  assert.deepStrictEqual(keys(".github/workflows/ci.yml"), []);
  assert.deepStrictEqual(keys("pythonic code"), []);
  assert.deepStrictEqual(keys("dockerized"), []);
});

t("exact-case aliases: product names that are ordinary words", () => {
  assert.deepStrictEqual(keys("HashiCorp Vault and Vault agent"), ["vault", "vault"]);
  assert.deepStrictEqual(keys("store it in a vault"), []);
  assert.deepStrictEqual(keys("move the cursor"), []);
  assert.deepStrictEqual(keys("Cursor and Windsurf"), ["cursor", "windsurf"]);
  assert.deepStrictEqual(keys("Microsoft Copilot"), []);
  assert.deepStrictEqual(keys("Microsoft 365 Copilot"), []);
  assert.deepStrictEqual(keys("Security Copilot and Copilot Studio"), []);
  assert.deepStrictEqual(keys("Azure Key Vault or Key Vault", AWS), ["azure-key-vault"]);
  assert.deepStrictEqual(keys("CIDR notation, Gatekeeper, v0 API"), []);
  assert.deepStrictEqual(keys("Copilot Chat in VS Code"), ["github-copilot", "vscode"]);
});

t("cloud-scoped aliases only count in that cloud's lessons", () => {
  assert.deepStrictEqual(keys("IAM roles", AWS), ["aws-iam"]);
  assert.deepStrictEqual(keys("IAM roles", GCP), []);
  assert.deepStrictEqual(keys("Cloud Storage bucket", GCP), ["gcp-cloud-storage"]);
  assert.deepStrictEqual(keys("cloud storage is cheap", GCP), []);
  assert.deepStrictEqual(keys("Lambda", AWS), ["aws-lambda"]);
  assert.deepStrictEqual(keys("Lambda", NONE), []);
  assert.deepStrictEqual(keys("AWS Lambda", NONE), ["aws-lambda"]);
});

t("cloud context: slug, then title, then the cloud the script names most", () => {
  assert.deepStrictEqual([...L.cloudContext({ course_slug: "aws-certified-security-specialty-exam-prep" })], ["aws"]);
  assert.deepStrictEqual([...L.cloudContext({ course_slug: "google-cloud-professional-cloud-devops-engineer-exam-prep" })], ["gcp"]);
  assert.deepStrictEqual([...L.cloudContext({ course_slug: "x", lesson_title: "IAM on Azure" })], ["azure"]);
  assert.deepStrictEqual([...L.cloudContext({ course_slug: "x", lesson_title: "Roles", script: { lines: [{ text: "In AWS, and AWS again; Azure once" }] } })], ["aws"]);
  assert.deepStrictEqual([...L.cloudContext({ course_slug: "x", lesson_title: "Roles", script: { lines: [{ text: "AWS or Azure" }] } })], []);
});

t("bullets: starts with a product, or bolds exactly one; passing mentions get none", () => {
  assert.strictEqual(L.forItem("**CloudTrail**: who called which API", AWS), "aws-cloudtrail");
  assert.strictEqual(L.forItem("Runs on **Linux** runners", NONE), "linux");
  assert.strictEqual(L.forItem("Runs on **Linux, Windows and macOS**", NONE), null);
  assert.strictEqual(L.forItem("Works well with Docker", NONE), null);
  assert.strictEqual(L.forItem("A plain point", NONE), null);
  assert.strictEqual(L.forItem("[icon:prometheus] Metrics", NONE), "prometheus");
  assert.strictEqual(L.forItem("[icon:none] Docker images", NONE), null);
});

t("titles: the only product, else the course's product, else none", () => {
  assert.strictEqual(L.forTitle("Getting started with Terraform", NONE), "terraform");
  assert.strictEqual(L.forTitle("Action types: JavaScript, Docker container and composite", NONE, "github-actions-gh-200-exam-prep"), null);
  assert.strictEqual(L.forTitle("GitHub Actions with Docker", NONE, "github-actions-gh-200-exam-prep"), "github-actions");
  assert.strictEqual(L.forTitle("How the web works", NONE), null);
});

t("diagram labels: explicit marker, else first product; markers never reach the screen", () => {
  assert.strictEqual(L.forLabel("Amazon S3 bucket", AWS), "aws-s3");
  assert.strictEqual(L.forLabel("[icon:kubernetes] Cluster", NONE), "kubernetes");
  assert.strictEqual(L.stripMarks("[icon:kubernetes] Cluster"), "Cluster");
});

function job(scenes, extra = {}) {
  return {
    lesson_id: "00000000-0000-4000-8000-000000000001", course_slug: "_test", course_url: "https://example.com/c",
    lesson_title: "Deploying to Cloud Run", youtube: { title: "t", description: "d", tags: [] },
    script: { lines: scenes.map((s, i) => ({ id: "l" + i, scene: s.id, text: "Narration line " + i })) },
    scene_plan: { scenes }, ...extra,
  };
}
const tl = (raw) => { const j = normalizeJob(raw); const c = {}; j.lines.forEach((l) => (c[l.id] = { dur: 2, words: [] })); return build(j, c); };

t("timeline: logos land on title, bullets, diagram nodes and compare headings; quiz never", () => {
  const r = tl(job([
    { id: "b", template: "bullets", items: ["**Cloud Build**: builds the image", "A plain point"] },
    { id: "d", template: "diagram", items: ["GitHub Actions -> [icon:gcp-artifact-registry] Registry: push", "Registry -> Cloud Run"] },
    { id: "c", template: "compare", items: ["Cloud Run | GKE", "Serverless | Clusters"] },
    { id: "q", template: "quiz", items: ["*Cloud Run", "GKE"] },
  ], { course_slug: "google-cloud-professional-cloud-devops-engineer-exam-prep" }));
  assert.strictEqual(r.introLogo, "gcp-cloud-run");
  const [b, d, c, q] = r.scenes;
  assert.deepStrictEqual(b.unitLogos, ["gcp-cloud-build", null]);
  assert.deepStrictEqual(d.graph.nodes.map((x) => [x.label, x.logo]), [["GitHub Actions", "github-actions"], ["Registry", "gcp-artifact-registry"], ["Cloud Run", "gcp-cloud-run"]]);
  assert.deepStrictEqual(c.columns.map((x) => x.logo), ["gcp-cloud-run", "gcp-gke"]);
  assert(!q.unitLogos && !q.logo);
  assert(!JSON.stringify(r.scenes).includes("[icon:"));
  for (const k of ["gcp-cloud-run", "gcp-cloud-build", "github-actions", "gcp-artifact-registry", "gcp-gke"]) assert(r.logos[k], k);
});

t("scene icon: none turns logos off; a key sets the heading logo; job icon sets the opening card", () => {
  const r = tl(job([{ id: "b", template: "bullets", icon: "none", items: ["Docker images"] }, { id: "e", template: "bullets", title: "Metrics", icon: "prometheus", items: ["x"] }], { icon: "kubernetes" }));
  assert.strictEqual(r.introLogo, "kubernetes");
  assert(!r.scenes[0].unitLogos);
  assert.strictEqual(r.scenes[1].headLogo, "prometheus");
  const r2 = tl(job([{ id: "b", template: "bullets", items: ["x"] }], { icon: "none" }));
  assert.strictEqual(r2.introLogo, null);
});

t("validate-jobs: unknown explicit keys are errors; known ones and none pass", () => {
  const dir = fs.mkdtempSync(path.join(require("os").tmpdir(), "logos-"));
  const f = path.join(dir, "001-00000000-0000-4000-8000-000000000001.json");
  const write = (o) => fs.writeFileSync(f, JSON.stringify(o));
  write(job([{ id: "b", template: "bullets", icon: "prometheus", items: ["[icon:docker] x", "[icon:none] y"] }], { icon: "none" }));
  assert.deepStrictEqual(validateJobFile(f).errors.filter((e) => /icon/.test(e)), []);
  write(job([{ id: "b", template: "bullets", icon: "promethius", items: ["[icon:dockr] x", "[icon: Amazon S3] y", "[icon:aws_s3] z"] }], { icon: "kubernets" }));
  const errs = validateJobFile(f).errors.filter((e) => /icon/.test(e));
  assert.strictEqual(errs.length, 5, errs.join("; "));
  assert.strictEqual(L.stripMarks("[icon: Amazon S3] y"), "y");
  // normalizeJob stays forgiving: unknown keys become warnings and are ignored
  const j = normalizeJob(job([{ id: "b", template: "bullets", icon: "promethius", items: ["x"] }]));
  assert(j.warnings.some((w) => /unknown icon key/.test(w)));
});

console.log(`logos: ${n} tests passed`);
