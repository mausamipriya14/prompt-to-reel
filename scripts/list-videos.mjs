import { projects, json, exists, digest, fingerprint } from "./project.mjs";
console.table(
  projects().map((p) => {
    const t = json(p.timeline),
      voice = digest(p.audio),
      current = t.master === voice;
    const status = (v) =>
      exists(p.out + "/" + v + ".json") &&
      exists(json(p.out + "/" + v + ".json").file);
    const last = status("final") ? json(p.out + "/final.json") : null;
    return {
      slug: p.slug,
      composition: json(p.meta).id,
      audio: voice ? (p.audio.endsWith(".m4a") ? "AAC" : "MP3") : "missing",
      seconds: current
        ? t.duration / t.fps
        : voice
          ? "sync needed"
          : json(p.draft).duration / 30,
      timing: current ? t.provider : "pending",
      draft: status("draft") ? "ready" : "—",
      final: !last
        ? "—"
        : last.audioHash !== voice
          ? "previous"
          : !last.tracksVisuals
            ? "legacy export"
            : last.input === fingerprint(p)
              ? "ready"
              : "re-render needed",
    };
  }),
);
