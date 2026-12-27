import { build, context } from "esbuild";
import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
} from "node:fs";
const prefix = existsSync("web/app.jsx") ? "web/" : "";
const serve = process.argv.includes("--serve");
const samples = prefix + "samples.local.json";
const artwork = prefix + "art/pizzeria.png";
const hasArtwork = serve && existsSync(artwork);
const deps = existsSync("node_modules/mediabunny")
  ? "node_modules/"
  : "../node_modules/";
mkdirSync("dist", { recursive: true });
if (hasArtwork) {
  mkdirSync("dist/art", { recursive: true });
  copyFileSync(artwork, "dist/art/pizzeria.png");
}
copyFileSync(prefix + "ai.js", "dist/ai.js");
copyFileSync(prefix + "index.html", "dist/index.html");
const notices = [
  "React and React DOM https://github.com/facebook/react",
  "Mediabunny https://github.com/Vanilagy/mediabunny",
  "AAC fallback uses FFmpeg. Source and rebuild instructions https://github.com/Vanilagy/mediabunny/tree/main/packages/aac-encoder",
  "Optional browser model https://huggingface.co/onnx-community/Qwen2.5-1.5B-Instruct",
  "Transformers.js https://github.com/huggingface/transformers.js",
  ...[
    "react/LICENSE",
    "react-dom/LICENSE",
    "mediabunny/LICENSE",
    "@mediabunny/aac-encoder/LICENSE",
    "@mediabunny/aac-encoder/licenses/ffmpeg/COPYING.LGPLv2.1",
    "@mediabunny/aac-encoder/README.md",
  ].map((path) => path + "\n" + readFileSync(deps + path, "utf8")),
];
writeFileSync("dist/notices.txt", notices.join("\n\n"));
const config = {
  entryPoints: [prefix + "app.jsx"],
  bundle: true,
  outdir: "dist",
  format: "esm",
  splitting: true,
  minify: true,
  loader: { ".txt": "text" },
  define: {
    "process.env.NODE_ENV": '"production"',
    __REEL_SAMPLES__:
      serve && existsSync(samples) ? readFileSync(samples, "utf8") : "[]",
    __REEL_ARTWORK__: String(hasArtwork),
  },
};
if (serve) {
  const ctx = await context(config);
  await ctx.watch();
  const { port } = await ctx.serve({
    host: "127.0.0.1",
    port: 4173,
    servedir: "dist",
  });
  (await import("./artist.mjs")).startArtist();
  console.log("Reel Studio → http://127.0.0.1:" + port);
} else await build(config);
