// Small network helpers shared by the runners. Logs are public on this repository, so error text is
// always passed through clean(): known secrets removed, URLs replaced, shortened.

// short, secret-free error text for logs, the LMS and result files
function clean(msg, secrets = []) {
  let s = String(msg || "error");
  for (const x of secrets) if (x) s = s.split(x).join("[redacted]");
  s = s.replace(/https?:\/\/\S+/g, "[url]").replace(/sig=[^&\s]+/gi, "sig=[redacted]").replace(/\s+/g, " ").trim();
  return s.slice(0, 300);
}

// registers values with the Actions log masker (no-op outside Actions)
function mask(...values) {
  if (!process.env.GITHUB_ACTIONS) return;
  for (const v of values) if (typeof v === "string" && v.length >= 4) console.log(`::add-mask::${v}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// fetch with retries on network errors, timeouts, 408, 429 and 5xx (exponential backoff).
// Resolves with the Response for any other status (the caller decides what a 4xx means);
// throws an Error with .status (last HTTP status, if any) when the retries run out.
async function request(url, opts = {}, { tries = 4, timeoutMs = 60000, what = "request", baseDelayMs = 2000 } = {}) {
  let last;
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(timeoutMs) });
      const retryable = res.status >= 500 || res.status === 408 || res.status === 429;
      if (!retryable) return res;
      last = Object.assign(new Error(`${what} failed: HTTP ${res.status}`), { status: res.status });
    } catch (e) {
      last = new Error(`${what} failed: ${e.name === "TimeoutError" ? "timeout" : e.name || "network error"}`);
    }
    if (i < tries) await sleep(baseDelayMs * 2 ** (i - 1));
  }
  throw last;
}

// reads a response body as JSON; {} when it is empty or not JSON
async function json(res) {
  try { return JSON.parse(await res.text()); } catch { return {}; }
}

module.exports = { clean, mask, request, json, sleep };
