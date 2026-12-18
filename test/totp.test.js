// RFC 6238 appendix B vectors (SHA-1, secret "12345678901234567890"), truncated to 6 digits.
const assert = require("assert");
const { totp } = require("../src/lab/totp");
const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"; // base32 of 12345678901234567890
for (const [t, code] of [[59, "287082"], [1111111109, "081804"], [1111111111, "050471"], [1234567890, "005924"], [2000000000, "279037"]]) {
  assert.strictEqual(totp(secret, t * 1000), code, `t=${t}`);
}
assert.strictEqual(totp("gezd gnbv gy3t qojq gezd gnbv gy3t qojq", 59000), "287082"); // spaces and lower case
assert.throws(() => totp("not base32!"));
console.log("totp ok");
