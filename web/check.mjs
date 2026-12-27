import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
// Exercise the example picker with test input, even on a code-only checkout.
const fixture = ["Server", "Book", "Chat", "Shopping", "Trip", "Follow"]
  .map((name) => name + " " + "test ".repeat(16).trim())
  .join("\n\n");
const result = await build({
  entryPoints: [new URL("./script.js", import.meta.url).pathname],
  bundle: true,
  format: "esm",
  define: { __REEL_SAMPLES__: JSON.stringify([["Test", "Example", fixture]]) },
  write: false,
});
const { samples, draft } = await import(
  "data:text/javascript;base64," +
    Buffer.from(result.outputFiles[0].contents).toString("base64")
);
const { timeline } = await import("./render.js");
test("examples are narration only and carry no resource promises", async () => {
  for (const [, prompt] of samples) {
    const [script, label] = await draft(prompt, "Explainer", "auto");
    assert.equal(label, "Example script");
    assert.doesNotMatch(script, /PDF|\bDM\b/);
    assert(script.split(/\s+/).length > 90);
  }
});
test("custom outline is labelled and includes its topic", async () => {
  const [script, label] = await draft("Bihar", "Explainer", "manual");
  assert.match(script, /Bihar/);
  assert.match(label, /outline/);
});
test("scenes retain words and preserve the full recording", () => {
  const wave = new Float32Array(48000 * 20);
  wave.fill(0.42, 48000, 48000 * 8);
  wave.fill(0.25, 48000 * 10);
  const script = samples[0][2];
  const scenes = timeline(script, { duration: 20, getChannelData: () => wave });
  assert.equal(scenes.at(-1).end, 20);
  assert.deepEqual(
    scenes.flatMap((x) => x.words),
    script.trim().split(/\s+/),
  );
  assert(
    scenes.every(
      (s, i) => s.start < s.end && (!i || s.start === scenes[i - 1].end),
    ),
  );
});
test("production page only references browser assets", () => {
  const html = readFileSync("dist/index.html", "utf8");
  assert.match(html, /app.js/);
  assert.doesNotMatch(html, /voiceover|\.env|content\//);
});
test("examples have distinct scenes, and manual choices override them", () => {
  const clip = {
    duration: 55,
    getChannelData: () => new Float32Array(2640000),
  };
  for (const [, , script] of samples) {
    const scenes = timeline(script, clip);
    assert(new Set(scenes.map((s) => s.kind)).size >= 5);
    const changed = timeline(script, clip, { 1: "trip" });
    assert.equal(changed[1].kind, "trip");
    assert.equal(changed[1].override, true);
    assert.equal(changed[0].kind, scenes[0].kind);
  }
});
const { groupScenes, draw } = await import("./render.js");
const { loadSet, atmosphereFor } = await import("./storyboard.js");
test("artwork is sliced from six whole cells with the seventh shot returning home", async () => {
  const bounds = [];
  const oldImage = globalThis.Image,
    oldDoc = globalThis.document;
  try {
    globalThis.Image = class {
      naturalWidth = 1254;
      naturalHeight = 1254;
      async decode() {}
    };
    globalThis.document = {
      createElement() {
        return {
          getContext: () => ({
            drawImage(...args) {
              if (args.length === 9) bounds.push(args.slice(1, 5));
            },
          }),
          toDataURL: () => "thumb",
        };
      },
    };
    const set = await loadSet();
    assert.equal(set.length, 7);
    bounds.forEach(([x, y, w, h], i) => {
      const l = (i % 3) * 418,
        top = Math.floor((i % 6) / 3) * 627;
      assert(x >= l && x + w <= l + 418 && y >= top && y + h <= top + 627);
    });
  } finally {
    globalThis.document = oldDoc;
    globalThis.Image = oldImage;
  }
});
test("new topics never default to a render of duplicate text", () => {
  const script =
    "बादलों से घिरे पहाड़ों पर सुबह की रोशनी आई।\n\nThe blue lake came into view.";
  const clip = { duration: 8, getChannelData: () => new Float32Array(384000) };
  const scenes = timeline(script, clip);
  assert.equal(groupScenes(script).length, 2);
  assert(scenes.every((s) => s.unillustrated));
  assert.equal(atmosphereFor("An electric train in the snow"), "snow");
  const calls = [];
  const ctx = new Proxy(
    { canvas: { width: 1080 } },
    {
      get: (t, k) =>
        t[k] ??
        ((...args) => {
          calls.push(k);
          return { addColorStop() {} };
        }),
    },
  );
  const images = [{ canvas: { width: 1024, height: 1024 }, motion: "rain" }];
  draw(ctx, 1, scenes, images, "Electric", false);
  assert(calls.includes("drawImage"));
  assert(!calls.includes("fillText"));
});
