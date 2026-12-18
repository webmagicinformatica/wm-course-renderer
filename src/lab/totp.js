// RFC 6238 time-based one-time codes (SHA-1, 6 digits, 30 s), as Microsoft and other authenticator apps use.
// The secret is the base32 "secret key" shown under "Can't scan image?" when the app is registered.
const crypto = require("crypto");

function base32(secret) {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const s = String(secret || "").toUpperCase().replace(/[\s=-]/g, "");
  if (!s || /[^A-Z2-7]/.test(s)) throw new Error("TOTP secret is not base32");
  let bits = 0, val = 0;
  const out = [];
  for (const c of s) {
    val = (val << 5) | abc.indexOf(c);
    bits += 5;
    if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(out);
}

function totp(secret, nowMs = Date.now(), step = 30, digits = 6) {
  const key = base32(secret);
  const ctr = Buffer.alloc(8);
  ctr.writeBigUInt64BE(BigInt(Math.floor(nowMs / 1000 / step)));
  const h = crypto.createHmac("sha1", key).update(ctr).digest();
  const o = h[h.length - 1] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 10 ** digits).padStart(digits, "0");
}

// seconds left in the current 30 s window (wait for a fresh code when few remain)
const secondsLeft = (nowMs = Date.now(), step = 30) => step - (Math.floor(nowMs / 1000) % step);

module.exports = { totp, base32, secondsLeft };
