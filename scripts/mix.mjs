import { ff, tools } from "./project.mjs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import assert from "node:assert/strict";
const rate = 44100,
  fps = 30;
export const pcm = (file, filter = "anull") => {
  const buf = ff(
    "-i",
    resolve(file),
    "-af",
    filter,
    "-ar",
    String(rate),
    "-ac",
    "1",
    "-f",
    "wav",
    "-",
  );
  return buf.subarray(buf.indexOf("data") + 8);
};
function wav(samples, path) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write("RIFF");
  buf.writeUInt32LE(buf.length - 8, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(buf.length - 44, 40);
  samples.forEach((x, i) =>
    buf.writeInt16LE(
      Math.round(Math.max(-0.98, Math.min(0.98, x)) * 32767),
      44 + i * 2,
    ),
  );
  fs.writeFileSync(path, buf);
}
function meter(file) {
  const scan = spawnSync(
    "./ffmpeg",
    [
      "-hide_banner",
      "-i",
      resolve(file),
      "-vn",
      "-af",
      "loudnorm=I=-14:TP=-1.5:print_format=json",
      "-ar",
      "44100",
      "-f",
      "wav",
      "-",
    ],
    { cwd: tools, stdio: ["ignore", "ignore", "pipe"], encoding: "utf8" },
  );
  assert.equal(scan.status, 0, scan.stderr);
  const values = JSON.parse(scan.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
  console.log("Measured mix", values.input_i, "LUFS,", values.input_tp, "dBTP");
  return values;
}

export function mixAudio(
  { duration, captions, scenes },
  audio,
  musicPath,
  output,
  base,
) {
  const mix = new Float32Array(duration * (rate / fps));
  let envelope = 0;
  for (let i = 0; i < audio.length / 2; i++) {
    const x = audio.readInt16LE(i * 2) / 32768;
    envelope +=
      (Math.abs(x) - envelope) * (Math.abs(x) > envelope ? 0.006 : 0.00024);
    mix[i] = x * Math.min(1, (0.062 / Math.max(0.001, envelope)) ** 0.55);
  }
  // Presence lift and short, taped-off room reflections on the spoken title.
  const title = scenes.find((s) => s.events.kafka !== undefined);
  if (title) {
    const start =
      ((title.start + (title.events.apache ?? title.events.kafka)) * rate) /
      fps;
    const stop =
      ((title.start + title.events.kafka) * rate) / fps +
      Math.round(0.46 * rate);
    let low = 0;
    for (let i = Math.max(0, start - 2400); i < stop + 2500; i++) {
      const wet = Math.max(
        0,
        Math.min(1, (i - start + 2400) / 2400, (stop + 2500 - i) / 2500),
      );
      low += 0.16 * (mix[i] - low);
      mix[i] += wet * (0.19 * mix[i] + 0.13 * (mix[i] - low));
    }
    for (let i = stop; i >= start; i--)
      for (const [lag, g] of [
        [1700, 0.073],
        [2890, 0.048],
        [4870, 0.032],
        [7440, 0.019],
      ])
        mix[i + lag] += mix[i] * g;
  }
  // Smoothly duck a looping instrumental bed, with a short attack before speech.
  if (fs.existsSync(musicPath)) {
    const music = pcm(musicPath);
    assert(music.length);
    let j = 0;
    mix.forEach((_, i) => {
      const t = i / rate;
      while (j < captions.length - 1 && t > captions[j].to) j++;
      const dist = Math.max(
        0,
        Math.min(captions[j].from - t, t - (captions[j - 1]?.to ?? -1)),
      );
      mix[i] +=
        (music.readInt16LE(2 * (i % (music.length / 2))) / 32768) *
        (0.045 + 0.09 * Math.min(1, dist / 0.18)) *
        Math.min(1, (mix.length - i) / rate / 0.4);
    });
  }
  let seed = 53;
  function tone(at, hz, end, len, gain, noise = false) {
    let phase = 0,
      low = 0;
    for (let k = 0; k < rate * len; k++) {
      const t = k / (rate * len),
        i = Math.round((at * rate) / fps) + k;
      if (i >= mix.length) break;
      if (i < 0) continue;
      phase += (2 * Math.PI * (hz + (end - hz) * t)) / rate;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      low = 0.88 * low + 0.12 * (seed / 2147483648 - 1);
      mix[i] +=
        0.25 *
        gain *
        Math.sin(Math.PI * t) ** 2 *
        (noise ? low : Math.sin(phase));
    }
  }
  for (const s of scenes) {
    if (s.start) tone(s.start - 4, 0, 0, 0.29, 0.105, true);
    for (const [name, f] of Object.entries(s.events)) {
      const at = s.start + f;
      if (name === "paper") {
        for (let j = 0; j < 7; j++) {
          tone(at + j, 860 - j * 32, 240, 0.028, 0.047);
          tone(at + j, 0, 0, 0.052, 0.1, true);
        }
      } else if (name === "oven") {
        [780, 1170, 1560].forEach((h, i) =>
          tone(at, h, h, 0.38, 0.048 / (i + 1)),
        );
        tone(at, 0, 0, 0.48, 0.055, true);
      } else if (name === "buzz") {
        [0, 5].forEach((k) => {
          tone(at + k, 128, 96, 0.107, 0.106);
          tone(at + k, 265, 220, 0.095, 0.046);
        });
      } else if (name === "crunch") {
        [0, 1, 3, 5].forEach((k, i) =>
          tone(at + k, 0, 0, 0.049, 0.21 - i * 0.037, true),
        );
      } else if (name === "stamp") {
        tone(at, 122, 48, 0.18, 0.13);
        tone(at, 0, 0, 0.09, 0.2, true);
      } else if (name === "whoosh") {
        tone(at - 5, 0, 0, 0.34, 0.19, true);
        tone(at - 3, 160, 64, 0.24, 0.075);
      } else if (name === "boing") {
        [0, 2, 4, 6, 8].forEach((d, j) =>
          tone(
            at + d,
            j % 2 ? 580 : 180,
            j % 2 ? 195 : 590,
            0.085,
            0.092 - j * 0.012,
          ),
        );
      } else if (name === "wah") {
        [0, 6, 12].forEach((d, j) =>
          tone(at + d, 395 - j * 72, 322 - j * 72, 0.19, 0.09),
        );
      } else if (name === "cash") {
        tone(at, 0, 0, 0.09, 0.22, true);
        [1180, 1580, 2120].forEach((h, j) =>
          tone(at + 2 + j, h, h, 0.31, 0.04),
        );
      } else if (name === "cut") {
        tone(at, 980, 65, 0.29, 0.11);
        tone(at, 0, 0, 0.18, 0.18, true);
      } else if (name === "apache") tone(at - 8, 0, 0, 0.29, 0.155, true);
      else if (name === "kafka" && s === title) {
        if (s.events.apache === undefined)
          tone(at - 8, 0, 0, 0.29, 0.155, true);
        tone(at, 154, 74, 0.24, 0.086);
        tone(at + 12, 554, 554, 0.35, 0.047);
        tone(at + 15, 831, 831, 0.35, 0.028);
      } else if (["miss", "down", "fail"].includes(name))
        tone(at, 420, 210, 0.21, 0.065);
      else if (["hit", "success", "resume", "delivered"].includes(name)) {
        tone(at, 660, 660, 0.12, 0.055);
        tone(at + 3, 988, 988, 0.2, 0.052);
      } else if (["slow", "fast"].includes(name))
        for (let j = 0; j < 5; j++)
          tone(at + j * 3, 760 + j * 80, 940 + j * 80, 0.04, 0.028);
      else if (["pop", "save", "follow"].includes(name))
        tone(at, 340, 840, 0.105, 0.066);
      else if (["click", "request", "order", "producer"].includes(name))
        tone(at, 1900, 450, 0.036, 0.08);
      else if (
        [
          "transfer",
          "query",
          "store",
          "return",
          "redis",
          "partition",
          "read",
          "kafka",
          "publish",
          "offset",
          "event",
        ].includes(name)
      )
        tone(at, 340, 890, 0.14, 0.037);
    }
  }

  if (!audio.length) {
    // Avoid boosting sound effects to dialogue loudness in a voiceless draft.
    wav(
      Float32Array.from(mix, (v) => v * 6.8),
      base + ".ready.wav",
    );
    fs.renameSync(base + ".ready.wav", output);
    return;
  }
  wav(mix, base + ".mix.wav");
  ff(
    "-i",
    resolve(base + ".mix.wav"),
    "-af",
    "loudnorm=I=-13:TP=-1.8:LRA=7",
    "-ar",
    "44100",
    resolve(base + ".ready.wav"),
  );
  const levels = meter(base + ".ready.wav");
  const gain = 10 ** (Math.min(1.2, -14 - Number(levels.input_i)) / 20);
  const raw = pcm(base + ".ready.wav");
  // Soft knee above -4 dBFS keeps short transients below the AAC ceiling.
  const final = Float32Array.from(mix, (_, i) => {
    const v = (raw.readInt16LE(i * 2) / 32768) * gain,
      amp = Math.abs(v);
    return amp < 0.63
      ? v
      : Math.sign(v) * (0.63 + 0.17 * Math.tanh((amp - 0.63) / 0.17));
  });
  wav(final, base + ".ready.wav");
  meter(base + ".ready.wav");
  fs.renameSync(base + ".ready.wav", output);
}
