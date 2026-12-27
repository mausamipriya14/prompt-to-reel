// Local only. Do not expose the native application as a network service.
import { createServer } from "node:http";
import { spawn, execFileSync } from "node:child_process";
import {
  existsSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const port = 4174;
const sources = fileURLToPath(new URL(".", import.meta.url));
function compile() {
  const swift = join(sources, "Artist.swift"),
    plist = join(sources, "Artist.plist");
  const key = createHash("sha256")
    .update(readFileSync(swift))
    .update(readFileSync(plist))
    .digest("hex")
    .slice(0, 12);
  const root = resolve(".reels", "apple-" + key),
    app = join(root, "Reelroom.app"),
    cli = join(app, "Contents/MacOS/artist");
  if (!existsSync(join(root, "ready"))) {
    mkdirSync(join(app, "Contents/MacOS"), { recursive: true });
    copyFileSync(plist, join(app, "Contents/Info.plist"));
    execFileSync("/usr/bin/swiftc", [swift, "-o", cli], { timeout: 180000 });
    execFileSync("/usr/bin/codesign", ["--force", "--sign", "-", app]);
    writeFileSync(join(root, "ready"), "ok");
  }
  return { app, cli };
}
function call(bin, args, input) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { timeout: 150000 });
    let result = "",
      err = "";
    child.stdout.on("data", (x) => (result += x));
    child.stderr.on("data", (x) => (err += x));
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0
        ? resolve(result.trim())
        : reject(Error(err.slice(-300) || "Model timed out")),
    );
    child.stdin.on("error", () => {});
    child.stdin.end(input);
  });
}
async function create({ app, cli }, request) {
  const data = JSON.stringify(request);
  if (request.operation !== "paint")
    return Buffer.from(await call(cli, [], data));
  const dir = mkdtempSync(join(tmpdir(), "reelroom-art-"));
  try {
    const file = join(dir, "request.json"),
      img = join(dir, "art.png"),
      log = join(dir, "error.txt");
    writeFileSync(file, data, { mode: 0o600 });
    await call("/usr/bin/open", [
      "-n",
      "-W",
      "--stdin",
      file,
      "--stdout",
      img,
      "--stderr",
      log,
      app,
    ]);
    if (
      !existsSync(img) ||
      !readFileSync(img).subarray(1, 4).equals(Buffer.from("PNG"))
    ) {
      const error = existsSync(log) ? readFileSync(log, "utf8") : "";
      if (error.includes("backgroundCreationForbidden"))
        throw Error(
          "Keep the Reelroom drawing window in front until the image finishes.",
        );
      throw Error(
        "Image Playground could not draw this shot. Try a shorter description in English, or supply an image.",
      );
    }
    return readFileSync(img);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
export function startArtist() {
  if (process.platform !== "darwin" || process.arch !== "arm64") return;
  let tools;
  try {
    tools = compile();
  } catch {
    console.warn(
      "Apple image service unavailable. Check macOS 26 and Swift tools.",
    );
    return;
  }
  let busy = false;
  const server = createServer(async (req, res) => {
    const origin = req.headers.origin;
    if (
      req.headers.host !== "127.0.0.1:" + port ||
      origin !== "http://127.0.0.1:4173"
    ) {
      res.writeHead(403);
      return res.end();
    }
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Cache-Control", "no-store");
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      return res.end();
    }
    if (req.method === "GET" && req.url === "/ready")
      return res.end("reelroom-mac");
    if (
      req.method !== "POST" ||
      req.url !== "/scene" ||
      req.headers["content-type"] !== "application/json"
    ) {
      res.writeHead(400);
      return res.end();
    }
    if (busy) {
      res.writeHead(409);
      return res.end("Wait for the current Mac image to finish.");
    }
    busy = true;
    try {
      let raw = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 8000) throw Error("Prompt too long");
      }
      const { operation, prompt, style } = JSON.parse(raw);
      if (
        !["script", "direct", "paint"].includes(operation) ||
        typeof prompt !== "string" ||
        !prompt.trim() ||
        prompt.length > 4000
      )
        throw Error("Invalid request");
      const output = await create(tools, {
        operation,
        prompt,
        style: style === "print" || style === "ink" ? style : "clay",
      });
      res.setHeader(
        "Content-Type",
        operation === "paint" ? "image/png" : "text/plain; charset=utf-8",
      );
      res.end(output);
    } catch (e) {
      res.writeHead(422);
      res.end(e.message.slice(0, 300));
    } finally {
      busy = false;
    }
  });
  server.requestTimeout = 10000;
  server.on("error", (e) =>
    console.warn(
      e.code === "EADDRINUSE" ? "Local art port already in use." : e.message,
    ),
  );
  server.listen(port, "127.0.0.1", () =>
    console.log("Reelroom on-device art service ready on port 4174"),
  );
  return server;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) startArtist();
