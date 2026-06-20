const fs = require('fs');
const path = require('path');

const sampleRate = 44100;
const duration = 48;
const totalSamples = sampleRate * duration;
const channels = 1;
const bitsPerSample = 16;
const bytesPerSample = bitsPerSample / 8;
const dataSize = totalSamples * channels * bytesPerSample;
const buffer = Buffer.alloc(44 + dataSize);

function writeString(offset, value) {
  buffer.write(value, offset, value.length, 'ascii');
}

function writeHeader() {
  writeString(0, 'RIFF');
  buffer.writeUInt32LE(36 + dataSize, 4);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(channels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * channels * bytesPerSample, 28);
  buffer.writeUInt16LE(channels * bytesPerSample, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  writeString(36, 'data');
  buffer.writeUInt32LE(dataSize, 40);
}

function sine(freq, t) {
  return Math.sin(Math.PI * 2 * freq * t);
}

function triangle(freq, t) {
  return 2 * Math.abs(2 * ((freq * t) % 1) - 1) - 1;
}

function envelope(t, attack, release, length) {
  if (t < attack) return t / attack;
  if (t > length - release) return Math.max(0, (length - t) / release);
  return 1;
}

function bell(t, start, freq, length) {
  const local = t - start;
  if (local < 0 || local > length) return 0;
  const amp = Math.exp(-local * 2.8) * envelope(local, 0.02, 0.8, length);
  return amp * (sine(freq, local) * 0.62 + sine(freq * 1.505, local) * 0.28);
}

writeHeader();

let noiseSeed = 7;
function noise() {
  noiseSeed = (noiseSeed * 16807) % 2147483647;
  return (noiseSeed / 2147483647) * 2 - 1;
}

for (let i = 0; i < totalSamples; i += 1) {
  const t = i / sampleRate;
  const phrase = t % 16;
  const pulse = Math.pow(Math.max(0, sine(0.5, t)), 4);
  const slowBreath = 0.5 + 0.5 * sine(0.04, t);

  const drone =
    sine(55, t) * 0.24 +
    sine(82.41, t + sine(0.03, t) * 0.01) * 0.11 +
    triangle(110, t) * 0.06;

  const bassHit =
    (phrase < 0.18 ? envelope(phrase, 0.01, 0.12, 0.18) : 0) * sine(41.2, t) * 0.55 +
    (phrase > 7.9 && phrase < 8.16 ? envelope(phrase - 7.9, 0.01, 0.16, 0.26) : 0) * sine(46.25, t) * 0.42;

  const highTension =
    sine(739.99 + sine(0.07, t) * 5, t) * 0.018 +
    sine(987.77 + sine(0.05, t) * 8, t) * 0.012;

  const bells =
    bell(t, Math.floor(t / 8) * 8 + 3.25, 659.25, 2.4) * 0.16 +
    bell(t, Math.floor(t / 8) * 8 + 6.75, 554.37, 2.0) * 0.12;

  const air = noise() * 0.018 * slowBreath;
  const sample = (drone * (0.7 + pulse * 0.25) + bassHit + highTension + bells + air) * 0.62;
  const clamped = Math.max(-1, Math.min(1, sample));
  buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
}

const outPath = path.resolve(__dirname, '..', 'audio', 'suspense_bgm.wav');
fs.writeFileSync(outPath, buffer);
console.log(outPath);
