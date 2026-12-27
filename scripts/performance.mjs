import assert from "node:assert/strict";

// Measure the clean narrator, before compression, music, or sound design.
// One smoothed openness value per video frame. Silence always closes the mouth.
export function speechMotion(audio, frames, fps) {
  const raw = Array.from({ length: frames }, (_, f) => {
    const start = Math.round((f * 44100) / fps);
    const end = Math.min(audio.length / 2, Math.round(((f + 1) * 44100) / fps));
    let sum = 0;
    for (let j = start; j < end; j++)
      sum += (audio.readInt16LE(j * 2) / 32768) ** 2;
    return Math.sqrt(sum / Math.max(1, end - start));
  });
  const sorted = raw.filter((x) => x > 0.003).sort((a, b) => a - b);
  const reference = sorted[Math.floor(0.91 * sorted.length)] ?? 1;
  return raw.map((v, i) =>
    Math.round(
      100 *
        Math.min(
          1,
          Math.max(
            0,
            (0.17 * (raw[i - 1] ?? 0) +
              0.68 * v +
              0.15 * (raw[i + 1] ?? 0) -
              0.004) /
              reference,
          ),
        ),
    ),
  );
}
export function performanceCues(scene, events) {
  const entries = scene.beats ?? [];
  let last = -1;
  return entries.map(({ cue, mood, look = 0, speak = false, tilt = 0 }) => {
    const at = cue === "start" ? 0 : events[cue];
    assert(
      Number.isInteger(at) && at > last,
      scene.id + " has a missing or unordered acting cue " + cue,
    );
    assert(
      [
        "calm",
        "joy",
        "doubt",
        "shock",
        "worry",
        "sleep",
        "annoyed",
        "wink",
        "relief",
      ].includes(mood),
      "Unknown mood " + mood,
    );
    assert(
      Math.abs(look) <= 1 && Math.abs(tilt) <= 25 && typeof speak === "boolean",
      "Invalid performance for " + cue,
    );
    last = at;
    return { at, mood, look, speak, tilt };
  });
}
