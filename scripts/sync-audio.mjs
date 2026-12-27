import {
  arg,
  paths,
  main,
  read,
  json,
  write,
  hash,
  digest,
  exists,
  ff,
  probe,
  lock,
  fingerprint,
} from "./project.mjs";
import { performanceCues, speechMotion } from "./performance.mjs";
import { pcm, mixAudio } from "./mix.mjs";
import fs from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const fps = 30,
  frame = (t) => Math.round(t * fps),
  split = (t) => t.trim().split(/\s+/);

// Optional storyboard pacing. With a recording, the audio always owns the clock.
export function planDraft(scenes) {
  if (!scenes.some((s) => s.draftSeconds != null || s.pauseAfter != null))
    return null;
  let seconds = 0;
  const words = [];
  for (const { id, text, draftSeconds, pauseAfter = 0 } of scenes) {
    assert(
      Number.isFinite(draftSeconds) &&
        Number.isFinite(pauseAfter) &&
        pauseAfter >= 0 &&
        draftSeconds > pauseAfter,
      "Set draftSeconds and an optional shorter pauseAfter for " + id,
    );
    const tokens = split(text);
    const weights = tokens.map(
      (word) =>
        0.7 +
        Math.min(10, word.length) * 0.065 +
        (/[।?!,]$/.test(word) ? 0.42 : 0),
    );
    const unit = (draftSeconds - pauseAfter) / weights.reduce((a, b) => a + b);
    let fromSec = seconds;
    tokens.forEach((text, i) => {
      const toSec = fromSec + unit * weights[i];
      assert(frame(toSec) > frame(fromSec), "Draft is too short for " + id);
      words.push({ text, fromSec, toSec });
      fromSec = toSec;
    });
    seconds += draftSeconds;
  }
  return { seconds, words };
}
export function validateAudio(path) {
  const codec = path.endsWith(".m4a") ? "aac" : "mp3";
  let info;
  try {
    info = probe(path);
  } catch {
    throw Error(
      "Invalid audio. Wait for the copy to finish, then replace " + path,
    );
  }
  assert(
    info.streams.some(
      (s) => s.codec_type === "audio" && s.codec_name === codec,
    ),
    "Expected audio codec " + codec,
  );
  const audio = pcm(path);
  assert(audio.length >= 88200, "Recording is shorter than one second");
  let peak = 0;
  for (let i = 0; i < audio.length; i += 2)
    peak = Math.max(peak, Math.abs(audio.readInt16LE(i)));
  assert(peak > 64, "Silent or unreadable audio");
  return audio;
}
function aligned(p, master, script, base, seconds) {
  const key = hash(master + read(script) + digest("scripts/local-align.py")),
    cached = ".reels/" + key + ".json";
  if (exists(cached)) return json(cached);
  const reviewed = p.dir + "/alignment.json";
  if (exists(reviewed)) {
    const data = json(reviewed);
    if (
      data.sha256 === master &&
      data.words.map((w) => w.text).join(" ") === split(read(script)).join(" ")
    )
      return data.words;
  }
  const python = ".voice-cache/align/bin/python";
  if (!exists(python) || !exists(".voice-cache/model/model.bin")) return null;
  try {
    console.log("Aligning locally with Whisper…");
    ff(
      "-i",
      resolve(p.audio),
      "-ar",
      "16000",
      "-ac",
      "1",
      resolve(base + ".wav"),
    );
    execFileSync(
      python,
      ["scripts/local-align.py", base + ".wav", script, base + ".json"],
      { timeout: 180000, stdio: ["ignore", "ignore", "pipe"] },
    );
    const words = json(base + ".json");
    assert(
      words.every(
        (w, i) =>
          w.fromSec >= 0 &&
          w.toSec <= seconds + 0.03 &&
          frame(w.toSec) > frame(w.fromSec) &&
          (!i || w.fromSec >= words[i - 1].toSec),
      ),
      "Unreliable word boundaries",
    );
    write(cached, words);
    return words;
  } catch (e) {
    console.warn(
      "Local alignment unavailable:",
      String(e.stderr || e.message)
        .trim()
        .split("\n")
        .at(-1),
    );
    return null;
  }
}
export function sync(p, { draft = false, force = false } = {}) {
  const has = !draft && exists(p.audio),
    file = draft ? p.draft : p.timeline;
  const signature = hash(
    JSON.stringify([
      draft ? "draft" : fingerprint(p),
      digest(p.dir + "/narration.json"),
      digest(p.dir + "/script.txt"),
      digest(p.media + "/music.mp3"),
      digest("scripts/mix.mjs"),
      digest("scripts/performance.mjs"),
      digest("scripts/sync-audio.mjs"),
      digest("scripts/local-align.py"),
      digest(p.dir + "/alignment.json"),
      digest(p.dir + "/recorded-script.txt"),
      digest(p.dir + "/recorded-narration.json"),
    ]),
  );
  const premixed = has && p.audio.endsWith("/source.m4a");
  const soundtrack = premixed
    ? p.audio.slice("public/".length)
    : "videos/" + p.slug + "/" + (has ? "mix" : "draft") + ".wav";
  if (
    !force &&
    exists(file) &&
    json(file).signature === signature &&
    exists("public/" + soundtrack)
  ) {
    const t = json(file);
    console.log(p.slug, "cached", t.provider, t.duration / fps, "s");
    return t;
  }
  const master = has ? digest(p.audio) : null;
  const original =
    has &&
    exists(p.dir + "/alignment.json") &&
    json(p.dir + "/alignment.json").sha256 === master &&
    exists(p.dir + "/recorded-script.txt") &&
    exists(p.dir + "/recorded-narration.json");
  const script = p.dir + (original ? "/recorded-script.txt" : "/script.txt");
  const narration = json(
    p.dir + (original ? "/recorded-narration.json" : "/narration.json"),
  );
  const words = split(read(script));
  assert.equal(
    narration.map((s) => s.text).join(" "),
    words.join(" "),
    "script.txt / narration.json mismatch",
  );
  fs.mkdirSync(".reels", { recursive: true });
  const base = ".reels/" + p.slug + "-sync";
  let audio = has ? validateAudio(p.audio) : Buffer.alloc(0);
  const sourceSeconds = audio.length / 88200;
  const cuts =
    original && !premixed
      ? (json(p.dir + "/alignment.json").silences ?? [])
      : [];
  const retime = (t) =>
    t - cuts.reduce((sum, [a, b]) => sum + Math.max(0, Math.min(b, t) - a), 0);
  for (const [a, b] of [...cuts].reverse()) {
    const left = Math.round(a * 44100) * 2,
      right = Math.round(b * 44100) * 2;
    assert(left > 500 && right > left && right + 500 < audio.length);
    let peak = 0;
    for (let i = left; i < right; i += 2)
      peak = Math.max(peak, Math.abs(audio.readInt16LE(i)));
    assert(peak < 1000, "Unexpected speech in pause");
    for (let i = 0; i < 220; i++)
      for (const j of [left - 2 * i - 2, right + 2 * i])
        audio.writeInt16LE(Math.round((audio.readInt16LE(j) * i) / 220), j);
    audio = Buffer.concat([audio.subarray(0, left), audio.subarray(right)]);
  }
  const plan = has ? null : planDraft(narration);
  const seconds = premixed
    ? Number(probe(p.audio).format.duration)
    : has
      ? audio.length / 88200
      : (plan?.seconds ?? 55);
  const duration = premixed
    ? Math.ceil(seconds * fps)
    : has
      ? Math.max(Math.ceil(seconds * fps), Math.round(seconds + 1) * fps)
      : frame(seconds);
  const stamps = has
    ? aligned(p, master, script, base, sourceSeconds)?.map((w) => ({
        ...w,
        fromSec: retime(w.fromSec),
        toSec: retime(w.toSec),
      }))
    : null;
  const provider = stamps
    ? "local-whisper"
    : has
      ? "estimated-phrases"
      : "estimated-draft";
  console.log(
    p.slug,
    provider,
    seconds.toFixed(3) + "s → " + duration / fps + "s",
  );
  if (has && !stamps)
    console.warn(
      "Estimated phrase timing. Check that recording matches script before publishing.",
    );
  const timing = stamps ?? plan?.words;
  const captions = [],
    scenes = [];
  let cursor = 0;
  const at = (i) =>
    i === words.length
      ? frame(seconds)
      : timing
        ? frame(timing[i].fromSec)
        : frame((i / words.length) * seconds);
  for (const [i, s] of narration.entries()) {
    const start = i ? at(cursor) : 0,
      events = {};
    assert.equal(s.captionGroups.join(" "), s.text);
    for (const e of s.events) {
      assert.equal(
        words[cursor + e.index],
        e.word,
        "Check " + s.id + " / " + e.name,
      );
      assert(!Object.hasOwn(events, e.name), "Duplicate event " + e.name);
      events[e.name] = at(cursor + e.index) - start;
    }
    for (const line of s.captionGroups) {
      const n = split(line).length;
      assert(n >= 3 && n <= 5, "Use 3–5 words: " + line);
      const part = timing?.slice(cursor, cursor + n) ?? [];
      const from = part[0]?.fromSec ?? at(cursor) / fps,
        to = part.at(-1)?.toSec ?? at(cursor + n) / fps;
      captions.push({
        id: s.id,
        text: line,
        from,
        to,
        start: frame(from),
        end: frame(to),
        words: part.map((w) => ({
          text: w.text,
          start: frame(w.fromSec),
          end: frame(w.toSec),
        })),
      });
      cursor += n;
    }
    const end = cursor === words.length ? duration : at(cursor);
    assert(
      end > start &&
        Object.values(events).every((v) => v >= 0 && v < end - start),
      "Invalid scene " + s.id,
    );
    scenes.push({
      id: s.id,
      start,
      end,
      events,
      ...(s.beats ? { beats: performanceCues(s, events) } : {}),
      keywords: s.events.map((e) => e.word),
    });
  }
  assert(
    captions.every(
      (c, i) =>
        c.end > c.start &&
        (!i || captions[i - 1].end <= c.start) &&
        c.end <= duration,
    ),
    "Check caption timing",
  );
  const timeline = {
    slug: p.slug,
    provider,
    master,
    signature,
    soundtrack,
    seconds,
    duration,
    fps,
    scenes,
    captions,
  };
  if (has && narration.some((s) => s.beats)) {
    const mouth = speechMotion(audio, duration, fps);
    for (const scene of scenes) {
      if (scene.beats?.some((b) => b.speak))
        scene.mouth = mouth.slice(scene.start, scene.end);
    }
  }
  if (!premixed)
    mixAudio(
      timeline,
      audio,
      p.media + "/music.mp3",
      base + ".output.wav",
      base,
    );
  if (has) assert.equal(digest(p.audio), master, "Audio changed while syncing");
  if (!premixed) fs.renameSync(base + ".output.wav", "public/" + soundtrack);
  write(file, timeline);
  if (!has && !draft) write(p.draft, timeline);
  if (draft && !exists(p.audio)) write(p.timeline, timeline);
  return timeline;
}
if (main(import.meta.url)) {
  const release = lock("production");
  try {
    sync(paths(arg("video")), { force: true });
  } finally {
    release();
  }
}
