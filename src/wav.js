// Minimal PCM WAV reader/writer (16-bit little-endian), enough to lay narration clips on one track.
const fs = require("fs");

function parse(buf) {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") throw new Error("not a WAV file");
  let off = 12, fmt = null, data = null;
  while (off + 8 <= buf.length) {
    const id = buf.toString("ascii", off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    const body = off + 8;
    if (id === "fmt ") fmt = { format: buf.readUInt16LE(body), channels: buf.readUInt16LE(body + 2), rate: buf.readUInt32LE(body + 4), bits: buf.readUInt16LE(body + 14) };
    if (id === "data") { data = buf.subarray(body, Math.min(buf.length, body + size)); break; }
    off = body + size + (size % 2);
  }
  if (!fmt || !data) throw new Error("WAV without fmt/data");
  return { ...fmt, data };
}

function wavInfo(file) {
  const w = parse(fs.readFileSync(file));
  const frames = w.data.length / (w.channels * (w.bits / 8));
  return { rate: w.rate, channels: w.channels, bits: w.bits, duration: frames / w.rate };
}

// mono 16-bit samples as Int16Array
function readMono16(file) {
  const w = parse(fs.readFileSync(file));
  if (w.format !== 1 || w.bits !== 16) throw new Error("narration clip must be 16-bit PCM");
  const n = w.data.length / 2 / w.channels;
  const out = new Int16Array(n);
  for (let i = 0; i < n; i++) out[i] = w.data.readInt16LE(i * 2 * w.channels);
  return { rate: w.rate, samples: out };
}

function writeMono16(file, rate, samples) {
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) data.writeInt16LE(samples[i], i * 2);
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8);
  h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write("data", 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

module.exports = { wavInfo, readMono16, writeMono16 };
