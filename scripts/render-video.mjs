import fs from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  paths,
  arg,
  main,
  json,
  exists,
  write,
  ff,
  probe,
  digest,
  lock,
  fingerprint,
} from "./project.mjs";
import { sync } from "./sync-audio.mjs";
export function verify(file, t) {
  const { streams, format } = probe(file),
    video = streams.find((s) => s.codec_type === "video"),
    audio = streams.find((s) => s.codec_type === "audio");
  assert(
    video?.width === 1080 &&
      video.height === 1920 &&
      video.codec_name === "h264" &&
      video.r_frame_rate === "30/1" &&
      Number(video.nb_frames) === t.duration,
    "Invalid video",
  );
  assert(
    audio?.codec_name === "aac" &&
      [video, audio, format].every(
        (s) =>
          Math.abs(Number(s.duration) - t.duration / 30) <
          (s === audio && t.soundtrack?.endsWith("/source.m4a")
            ? 1 / 30 + 0.001
            : 0.025),
      ),
    "Invalid audio or duration",
  );
  console.log(
    "Verified",
    video.nb_frames,
    "frames, H.264 + AAC,",
    format.duration,
    "seconds",
  );
}
export function render(p, { draft = false } = {}) {
  const release = lock("production");
  try {
    const initial = fingerprint(p),
      { id } = json(p.meta);
    const t = sync(p, { draft });
    const version = draft || !t.master ? "draft" : "final";
    const to = p.out + "/" + id + "-" + version + ".mp4";
    const temp = ".reels/" + p.slug + "-" + process.pid;
    fs.mkdirSync(p.out, { recursive: true });
    console.log("Rendering", id, version, "→", to);
    execFileSync(
      "node_modules/.bin/remotion",
      [
        "render",
        id,
        temp + ".video.mp4",
        "--props=" + JSON.stringify({ draft }),
        "--muted",
        "--overwrite",
        "--log=error",
      ],
      { stdio: "inherit" },
    );
    ff(
      "-i",
      resolve(temp + ".video.mp4"),
      "-i",
      resolve("public/" + t.soundtrack),
      "-map",
      "0:v",
      "-map",
      "1:a",
      "-c:v",
      "copy",
      "-c:a",
      ...(t.soundtrack.endsWith("/source.m4a")
        ? ["copy"]
        : [
            "aac",
            "-ac",
            "2",
            "-b:a",
            "256k",
            "-ar",
            "48000",
            "-t",
            String(t.duration / 30),
          ]),
      "-movflags",
      "+faststart",
      resolve(temp + ".mp4"),
    );
    verify(temp + ".mp4", t);
    assert.equal(
      fingerprint(p),
      initial,
      "Inputs changed during render. Existing output preserved.",
    );
    if (exists(to)) {
      fs.mkdirSync(p.out + "/history", { recursive: true });
      fs.copyFileSync(
        to,
        p.out + "/history/" + version + "-" + Date.now() + ".mp4",
        fs.constants.COPYFILE_EXCL,
      );
    }
    fs.renameSync(temp + ".mp4", to);
    fs.unlinkSync(temp + ".video.mp4");
    write(p.out + "/" + version + ".json", {
      file: to,
      duration: t.duration,
      provider: t.provider,
      input: initial,
      tracksVisuals: true,
      audioHash: t.master,
      sha256: digest(to),
    });
    console.log("Saved", to);
  } finally {
    release();
  }
}
if (main(import.meta.url)) {
  try {
    render(paths(arg("video")), { draft: process.argv.includes("--draft") });
  } catch (error) {
    console.error("Render stopped:", error.message);
    process.exitCode = 1;
  }
}
