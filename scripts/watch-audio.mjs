import { spawn } from "node:child_process";
import fs from "node:fs";
import {
  projects,
  digest,
  json,
  exists,
  lock,
  arg,
  visualInputs,
  fingerprint,
} from "./project.mjs";
const release = lock("watcher");
process.on("exit", release);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => process.exit(0));
const state = new Map();
const visuals = process.argv.includes("--visuals");
let busy = false;
function productionBusy() {
  const path = ".reels/production.lock";
  if (!exists(path)) return false;
  try {
    process.kill(Number(fs.readFileSync(path, "utf8")), 0);
    return true;
  } catch (error) {
    return error.code !== "ESRCH";
  }
}
function poll() {
  for (const p of projects()) {
    if (arg("video") && arg("video") !== p.slug) continue;
    if (!exists(p.audio)) {
      state.delete(p.slug);
      continue;
    }
    const { size, mtimeMs, ino } = fs.statSync(p.audio);
    const stamp = [
      size,
      mtimeMs,
      ino,
      ...(visuals
        ? visualInputs(p).map(
            (file) =>
              file +
              ":" +
              (fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0),
          )
        : []),
    ].join("-");
    let item = state.get(p.slug);
    if (item?.stamp !== stamp) {
      state.set(p.slug, { stamp, since: Date.now() });
      console.log(p.slug, "checking for completed copy…");
      continue;
    }
    if (item.done || Date.now() - item.since < 2500 || busy || productionBusy())
      continue;
    const hash = digest(p.audio),
      status = p.out + "/final.json";
    item.done = true;
    if (
      exists(status) &&
      json(status).audioHash === hash &&
      (!visuals || json(status).input === fingerprint(p)) &&
      exists(json(status).file)
    ) {
      console.log(p.slug, "already rendered, skipping");
      continue;
    }
    busy = true;
    console.log(p.slug, "stable audio detected, validating and syncing");
    const child = spawn(
      process.execPath,
      ["scripts/render-video.mjs", "--video", p.slug],
      { stdio: "inherit" },
    );
    child.on("exit", (code) => {
      busy = false;
      if (code !== 0) {
        console.error(
          p.slug,
          "failed. Previous render preserved. Replace audio to retry.",
        );
        if (exists(".reels/production.lock")) item.done = false;
      }
    });
  }
}
console.log(
  "Watching public/videos/*/ for voiceover.mp3 and source.m4a. Ctrl+C stops the watcher.",
);
setInterval(() => {
  try {
    poll();
  } catch (e) {
    console.error(e.message);
  }
}, 600);
