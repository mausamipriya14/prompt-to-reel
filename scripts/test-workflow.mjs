// Run the real CLI against isolated, disposable content. Never touch a user's media.
import fs from "node:fs";
import { performanceCues, speechMotion } from "./performance.mjs";
import { planDraft } from "./sync-audio.mjs";
import { fingerprint, paths } from "./project.mjs";
import { resolve } from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
import { ff, json, digest, exists } from "./project.mjs";
const tmp = fs.mkdtempSync("/tmp/reel-fixture-");
console.log("Fixture", tmp);
for (const name of [
  "package.json",
  "remotion.config.ts",
  "tsconfig.json",
  "src/Root.tsx",
  "src/index.ts",
  "src/components",
  "scripts",
]) {
  fs.cpSync(name, tmp + "/" + name, { recursive: true });
}
fs.symlinkSync(resolve("node_modules"), tmp + "/node_modules");
process.chdir(tmp);
const run = (...args) =>
  execFileSync("npm", ["run", ...args], { stdio: "inherit" });
run("setup");
assert(exists("src/videos/registry.ts"));
assert.deepEqual(fs.readdirSync("content"), []);
fs.writeFileSync(
  "presenter.txt",
  "A QUESTION | क्या आपको पता है?\n\nTHE ANSWER | हाँ बिल्कुल सही जवाब।",
);
run(
  "reel:new",
  "--",
  "--slug",
  "acting-test",
  "--actors",
  "--brand",
  "@test",
  "--script",
  "presenter.txt",
);
const acting = json("content/acting-test/draft.json");
assert.equal(acting.scenes[0].beats[1].at, acting.scenes[0].events.save);
assert.equal(json("content/acting-test/metadata.json").cinematic, true);
assert.equal(json("content/acting-test/metadata.json").brand, "@test");
assert(
  fs
    .readFileSync("src/videos/acting-test/index.tsx", "utf8")
    .includes("Presenter"),
);
console.log("PASS presenter script import");
run("reel:new", "--", "--slug", "watch-test");
const file = "public/videos/watch-test/voiceover.mp3",
  timeline = "content/watch-test/timeline.json";
const output = "out/watch-test/WatchTestExplained-final.mp4";
const synth = (length) =>
  ff(
    "-f",
    "lavfi",
    "-i",
    "sine=frequency=440:sample_rate=44100",
    "-t",
    String(length),
    "-c:a",
    "libmp3lame",
    "-b:a",
    "128k",
    resolve(file),
  );
assert.equal(json(timeline).duration, 1650);
const lines = json("content/watch-test/narration.json");
assert.equal(planDraft(lines), null);
assert.throws(() =>
  planDraft([{ text: "too short", draftSeconds: 1, pauseAfter: 1 }]),
);
lines.forEach((line, i) => {
  line.draftSeconds = 10;
  line.pauseAfter = i === 0 ? 2 : 0;
});
fs.writeFileSync("content/watch-test/narration.json", JSON.stringify(lines));
run("reel:sync", "--", "--video", "watch-test");
const paced = json(timeline);
assert.equal(paced.duration, lines.length * 300);
assert.equal(paced.scenes[1].start, 300);
assert.equal(
  paced.captions.filter((c) => c.id === lines[0].id).at(-1).end,
  240,
);
assert(paced.captions.every((c) => c.words.length));
console.log("PASS custom timing and thinking pause");
const fixture = paths("watch-test"),
  before = fingerprint(fixture);
fs.appendFileSync(fixture.src + "/index.tsx", "\n// illustration change\n");
assert.notEqual(before, fingerprint(fixture));
const voice = Buffer.alloc(1470 * 2 * 6);
for (let i = 2 * 1470; i < 3 * 1470; i++) voice.writeInt16LE(4300, 2 * i);
const motion = speechMotion(voice, 6, 30);
assert.equal(motion[0], 0);
assert.equal(motion.at(-1), 0);
assert(motion[2] > motion[1]);
const beat = {
  id: "demo",
  beats: [{ cue: "answer", mood: "joy", speak: true }],
};
assert.equal(performanceCues(beat, { answer: 56 })[0].at, 56);
assert.throws(() => performanceCues(beat, {}));
console.log("PASS animation changes, voice motion, and acting cues");
for (const seconds of [43, 48, 55, 60, 65]) {
  synth(seconds);
  run("reel:sync", "--", "--video", "watch-test");
  const t = json(timeline);
  assert.equal(t.duration, (seconds + 1) * 30);
  assert.equal(t.provider, "estimated-phrases");
  assert(t.captions.every((c) => !c.words.length));
  console.log("PASS duration", seconds);
}
if (process.argv.includes("--watch")) {
  fs.renameSync(file, file + ".old");
  let log = "";
  const watcher = spawn("npm", ["run", "reel:watch", "--", "--visuals"], {
    detached: true,
  });
  for (const s of [watcher.stdout, watcher.stderr])
    s.on("data", (b) => {
      log += b;
      process.stdout.write(b);
    });
  const until = async (fn) => {
    for (let i = 0; i < 200; i++) {
      if (fn()) return;
      await wait(600);
    }
    throw Error("Timed out waiting for watcher");
  };
  try {
    await until(() => log.includes("Watching"));
    synth(6);
    for (let i = 0; i < 3; i++) {
      await wait(250);
      fs.utimesSync(file, new Date(), new Date());
    }
    await until(() => exists(output) && log.includes("Saved"));
    const first = digest(output);
    fs.utimesSync(file, new Date(), new Date());
    await until(() => log.includes("already rendered"));
    fs.writeFileSync(file, "not audio");
    await until(() => log.includes("Previous render preserved"));
    assert.equal(digest(output), first);
    synth(8);
    await until(() => log.split("Saved out/").length === 3);
    assert.equal(json(timeline).duration, 270);
    assert.equal(fs.readdirSync("out/watch-test/history").length, 1);
    assert.equal(
      digest(
        "out/watch-test/history/" + fs.readdirSync("out/watch-test/history")[0],
      ),
      first,
    );
    console.log(
      "PASS debounce, duplicate, invalid replacement, archived final and second export",
    );
    const key = json("out/watch-test/final.json").input;
    fs.appendFileSync(
      fixture.src + "/index.tsx",
      "\n// change with identical MP3\n",
    );
    await until(() => log.split("Saved out/").length === 4);
    assert.notEqual(json("out/watch-test/final.json").input, key);
    assert.equal(fs.readdirSync("out/watch-test/history").length, 2);
    console.log("PASS --visuals rebuild with the same audio");
  } finally {
    process.kill(-watcher.pid, "SIGTERM");
  }
}
