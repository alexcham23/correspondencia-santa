import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SAMPLE_RATE = 22050;
const TEMPO = 116;
const BEAT_SECONDS = 60 / TEMPO;
const BAR_BEATS = 4;
const REFRAIN_REPEATS = 2;
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = resolve(ROOT, "public/audio/musica-navidenya.wav");

const REFRAIN = [
  [64, 1], [64, 1], [64, 2],
  [64, 1], [64, 1], [64, 2],
  [64, 1], [67, 1], [60, 1], [62, 1], [64, 4],
  [65, 1], [65, 1], [65, 1.5], [65, 0.5],
  [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
  [64, 1], [62, 1], [62, 1], [64, 1],
  [62, 2], [67, 2],
];

const REFRAIN_BEATS = REFRAIN.reduce((total, [, duration]) => total + duration, 0);
const DURATION_SECONDS = REFRAIN_BEATS * REFRAIN_REPEATS * BEAT_SECONDS;
const CHORDS = [
  [55, 59, 62],
  [50, 54, 57],
  [52, 55, 59],
  [48, 52, 55],
  [55, 59, 62],
  [50, 54, 57],
  [52, 55, 59],
  [48, 52, 55],
];

const sampleCount = Math.ceil(DURATION_SECONDS * SAMPLE_RATE);
const samples = new Float64Array(sampleCount);

function frequency(midiNote) {
  return 440 * 2 ** ((midiNote - 69) / 12);
}

function addBell(midiNote, beat, velocity = 0.3) {
  const start = beat * BEAT_SECONDS;
  const end = Math.min(DURATION_SECONDS, start + 0.95);
  const firstFrame = Math.floor(start * SAMPLE_RATE);
  const lastFrame = Math.floor(end * SAMPLE_RATE);
  const fundamental = frequency(midiNote);
  const partials = [
    [1, 1, 3.4],
    [2.01, 0.28, 5.2],
    [3.92, 0.12, 7.1],
    [6.65, 0.045, 9.2],
  ];

  for (let frame = firstFrame; frame < lastFrame; frame += 1) {
    const elapsed = frame / SAMPLE_RATE - start;
    const attack = 1 - Math.exp(-elapsed * 85);
    let sound = 0;
    for (const [ratio, weight, decay] of partials) {
      sound +=
        Math.sin(2 * Math.PI * fundamental * ratio * elapsed) *
        weight *
        Math.exp(-elapsed * decay);
    }
    samples[frame] += sound * attack * velocity;
  }
}

function addPad(midiNote, start, duration) {
  const firstFrame = Math.floor(start * SAMPLE_RATE);
  const lastFrame = Math.min(
    sampleCount,
    Math.floor((start + duration) * SAMPLE_RATE)
  );
  const fundamental = frequency(midiNote);

  for (let frame = firstFrame; frame < lastFrame; frame += 1) {
    const elapsed = frame / SAMPLE_RATE - start;
    const remaining = (lastFrame - frame) / SAMPLE_RATE;
    const attack = Math.min(1, elapsed / 0.65);
    const release = Math.min(1, remaining / 0.85);
    const vibrato = 1 + Math.sin(2 * Math.PI * 4.4 * elapsed) * 0.0015;
    samples[frame] +=
      (Math.sin(2 * Math.PI * fundamental * vibrato * elapsed) +
        Math.sin(2 * Math.PI * fundamental * 2 * elapsed) * 0.1) *
      attack *
      release *
      0.022;
  }
}

function addBass(midiNote, beat) {
  const start = beat * BEAT_SECONDS;
  const end = Math.min(DURATION_SECONDS, start + 0.72);
  const firstFrame = Math.floor(start * SAMPLE_RATE);
  const lastFrame = Math.floor(end * SAMPLE_RATE);
  const fundamental = frequency(midiNote);

  for (let frame = firstFrame; frame < lastFrame; frame += 1) {
    const elapsed = frame / SAMPLE_RATE - start;
    const envelope = (1 - Math.exp(-elapsed * 100)) * Math.exp(-elapsed * 4.8);
    const triangle =
      Math.sin(2 * Math.PI * fundamental * elapsed) *
        (8 / (Math.PI * Math.PI)) +
      Math.sin(2 * Math.PI * fundamental * 3 * elapsed) *
        (8 / (9 * Math.PI * Math.PI));
    samples[frame] += triangle * envelope * 0.17;
  }
}

for (let repeat = 0; repeat < REFRAIN_REPEATS; repeat += 1) {
  const offset = repeat * REFRAIN_BEATS;
  let beat = offset;

  REFRAIN.forEach(([note, duration], index) => {
    addBell(note, beat, index % 4 === 0 ? 0.35 : 0.31);
    if (duration >= 1) {
      addBell(88, beat + duration * 0.72, 0.035);
    }
    beat += duration;
  });

  for (let bar = 0; bar < 8; bar += 1) {
    const sleighNotes = [84, 86, 88, 86];
    addBell(
      sleighNotes[bar % sleighNotes.length],
      offset + bar * BAR_BEATS + 2.5,
      0.055
    );
  }
}

CHORDS.forEach((chord, bar) => {
  const start = bar * BAR_BEATS * BEAT_SECONDS;
  const duration = BAR_BEATS * BEAT_SECONDS;
  chord.forEach((note) => addPad(note, start, duration));
  addBass(chord[0] - 12, bar * BAR_BEATS);
  addBass(chord[0] - 12, bar * BAR_BEATS + 2);
});

const echoDelay = Math.floor(SAMPLE_RATE * 0.19);
for (let frame = echoDelay; frame < sampleCount; frame += 1) {
  samples[frame] += samples[frame - echoDelay] * 0.14;
}

let peak = 0;
for (const sample of samples) {
  peak = Math.max(peak, Math.abs(sample));
}
const normalization = peak > 0 ? 0.82 / peak : 1;
const fadeFrames = Math.floor(SAMPLE_RATE * 0.045);
const pcm = Buffer.alloc(sampleCount * 2);
for (let frame = 0; frame < sampleCount; frame += 1) {
  const fade = Math.min(1, (sampleCount - frame) / fadeFrames);
  const normalized = Math.tanh(samples[frame] * normalization) * fade;
  pcm.writeInt16LE(Math.round(normalized * 32767), frame * 2);
}

const wav = Buffer.alloc(44 + pcm.length);
wav.write("RIFF", 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVE", 8);
wav.write("fmt ", 12);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(SAMPLE_RATE, 24);
wav.writeUInt32LE(SAMPLE_RATE * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(pcm.length, 40);
pcm.copy(wav, 44);

await mkdir(dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, wav);
console.log(`Generated ${OUTPUT} (${DURATION_SECONDS.toFixed(1)} seconds)`);
