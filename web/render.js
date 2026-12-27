import { cinema, subtitle } from "./cinema.js";
import { illustrate, plan } from "./motion.js";
import {
  AudioBufferSource,
  CanvasSource,
  Output,
  Mp4OutputFormat,
  BufferTarget,
  canEncodeAudio,
  canEncodeVideo,
} from "mediabunny";
const palettes = {
  Electric: ["#100d2c", "#6f41ee", "#cdfb78"],
  Sunset: ["#2b101e", "#ff6042", "#ffde89"],
  Ocean: ["#061a24", "#04788a", "#93ffeb"],
};
export async function decode(file) {
  if (!file || file.size > 30e6)
    throw Error("Choose an audio file under 30 MB.");
  const ctx = new OfflineAudioContext(2, 1, 48000);
  const clip = await ctx.decodeAudioData(await file.arrayBuffer());
  if (clip.duration < 1 || clip.duration > 120)
    throw Error("Use a recording between 1 and 120 seconds.");
  return clip;
}
export function groupScenes(script) {
  const paragraphs = script
    .trim()
    .split(/\n+/)
    .filter((x) => x.trim());
  const groups = [];
  for (const line of paragraphs) {
    const words = line.trim().split(/\s+/);
    const count = Math.ceil(words.length / (paragraphs.length > 1 ? 32 : 14));
    for (let j = 0; j < count; j++)
      groups.push(
        words.slice(
          Math.floor((words.length * j) / count),
          Math.floor((words.length * (j + 1)) / count),
        ),
      );
  }
  return groups;
}
export function timeline(script, clip, choices) {
  const groups = groupScenes(script);
  const words = groups.flat(),
    wave = clip.getChannelData(0),
    energy = [];
  for (let i = 0; i < wave.length; i += 960) {
    let v = 0;
    for (let j = i; j < Math.min(i + 960, wave.length); j += 6)
      v += wave[j] * wave[j];
    energy.push(Math.sqrt(v / 160));
  }
  const threshold = Math.max(0.001, Math.max(...energy) * 0.035),
    activity = [];
  let total = 0;
  for (const v of energy) {
    total += v > threshold ? 1 : 0.08;
    activity.push(total);
  }
  const weights = words.map((w) => Math.sqrt(Math.min(15, w.length) + 2)),
    sum = weights.reduce((a, b) => a + b, 0);
  let x = 0,
    y = 0,
    idx = 0;
  const times = weights.map((w) => {
    while (x < activity.length - 1 && activity[x] < (total * y) / sum) x++;
    y += w;
    return x * 0.02;
  });
  const designs = plan(script, groups, choices);
  return groups.map((words, i) => {
    const start = times[idx],
      marks = times.slice(idx, idx + words.length);
    idx += words.length;
    return {
      ...designs[i],
      words,
      marks,
      start,
      end: times[idx] ?? clip.duration,
      i,
    };
  });
}
export function draw(ctx, t, scenes, images, theme, captions = true) {
  const s = scenes.find((x) => t < x.end) ?? scenes.at(-1),
    [bg, accent, hot] = palettes[theme],
    a = t - s.start,
    p = Math.min(1, a / Math.max(0.01, s.end - s.start)),
    enter = 1 - Math.exp(-10 * a) * Math.cos(12 * a);
  const w = ctx.canvas.width;
  ctx.save();
  ctx.scale(w / 1080, w / 1080);
  const pic = !s.override && images[s.i];
  if (pic) cinema(ctx, s, pic, t);
  else {
    const glow = ctx.createRadialGradient(500, 820, 0, 500, 820, 990);
    glow.addColorStop(0, accent);
    glow.addColorStop(1, bg);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.save();
    ctx.translate(520, 850 + 16 * Math.sin(t * 2));
    const scale = 1.07 + 0.12 * enter;
    ctx.scale(scale, scale);
    if (!s.unillustrated || s.override) illustrate(ctx, s, t, p, hot, accent);
    ctx.restore();
  }
  if (captions) subtitle(ctx, s, t, hot);
  ctx.restore();
}
let registered = false;
export async function render({
  script,
  clip,
  images,
  theme,
  fx,
  progress,
  signal,
  choices,
  captions = true,
}) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!(await canEncodeVideo("avc", { width: 1080, height: 1920 })))
    throw Error(
      "H.264 encoding unavailable. Try desktop Chrome with hardware acceleration enabled.",
    );
  if (!registered && !(await canEncodeAudio("aac"))) {
    (await import("@mediabunny/aac-encoder")).registerAacEncoder();
    registered = true;
  }
  const out = new Output({
    format: new Mp4OutputFormat({ fastStart: "in-memory" }),
    target: new BufferTarget(),
  });
  const v = new CanvasSource(canvas, { codec: "avc", bitrate: 5400000 }),
    au = new AudioBufferSource({ codec: "aac", bitrate: 160000 });
  out.addVideoTrack(v, { frameRate: 30 });
  out.addAudioTrack(au);
  const scenes = timeline(script, clip, choices),
    frames = Math.ceil(clip.duration * 30) + 15;
  if (scenes.some((s) => !s.override && !images[s.i] && s.unillustrated))
    throw Error("Add artwork or select a scene illustration before exporting.");
  const buffer = new AudioBuffer({
    length: frames * 1600,
    sampleRate: 48000,
    numberOfChannels: 2,
  });
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    data.set(clip.getChannelData(Math.min(ch, clip.numberOfChannels - 1)));
    if (fx)
      for (const scene of scenes)
        for (let j = 0; j < 7200; j++) {
          const idx = Math.floor(scene.start * 48000) + j;
          data[idx] = Math.min(
            1,
            Math.max(
              -1,
              data[idx] +
                0.045 *
                  Math.sin((Math.PI * j) / 7200) ** 2 *
                  Math.sin(0.04 * j + 0.000004 * j * j),
            ),
          );
        }
  }
  await out.start();
  try {
    await au.add(buffer);
    au.close();
    for (let f = 0; f < frames; f++) {
      signal.throwIfAborted();
      draw(ctx, f / 30, scenes, images, theme, captions);
      await v.add(f / 30, 1 / 30);
      if (f % 6 === 0) {
        progress(Math.floor((100 * f) / frames));
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    v.close();
    await out.finalize();
    return new Blob([out.target.buffer], { type: "video/mp4" });
  } catch (e) {
    await out.cancel().catch(() => {});
    throw e;
  }
}
