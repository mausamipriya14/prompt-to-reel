import { mkdirSync } from "node:fs";
import { lock, registry } from "./project.mjs";

// A checkout has no episodes, generated registry or media directories.
const release = lock("production");
try {
  for (const dir of ["content", "public/videos", "public/sounds"])
    mkdirSync(dir, { recursive: true });
  registry();
} finally {
  release();
}
