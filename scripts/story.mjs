import { read } from "./project.mjs";
const beats = {
  history: [
    "The mystery",
    "Back in time",
    "The discovery",
    "A closer look",
    "What changed",
    "The legacy",
  ],
  comedy: [
    "Meet the cast",
    "The setup",
    "Plot twist",
    "Wait for it",
    "The punchline",
    "The callback",
  ],
  biography: [
    "The first impression",
    "Early days",
    "The turning point",
    "Behind the scenes",
    "The breakthrough",
    "Today",
  ],
  travel: [
    "The destination",
    "Getting there",
    "First stop",
    "Local favourite",
    "Hidden gem",
    "Travel tip",
  ],
  facts: [
    "Did you know?",
    "The clue",
    "The surprise",
    "How it works",
    "The evidence",
    "The takeaway",
  ],
  story: [
    "The opening",
    "The challenge",
    "The twist",
    "The choice",
    "The result",
    "The takeaway",
  ],
};
const endings = {
  comedy: "ऐसी और कॉमेडी के लिए फॉलो कर लो!",
  travel: "अगली यात्रा के लिए इसे सेव कर लो।",
  history: "इतिहास की ऐसी और कहानियों के लिए फॉलो करें।",
  biography: "अगली कहानी किसकी सुनना चाहेंगे? कमेंट में बताइए।",
  facts: "ऐसे और दिलचस्प फैक्ट्स के लिए फॉलो करें।",
  story: "ऐसी और कहानियों के लिए फॉलो करें।",
};
export function story(category, file) {
  if (!Object.hasOwn(beats, category))
    throw Error("Choose tech, " + Object.keys(beats).join(", "));
  const lines = file
    ? read(file)
        .trim()
        .split(/\r?\n\s*\r?\n/)
    : beats[category].map(
        (label) => label + " | यहाँ अपनी कहानी का हिस्सा लिखें।",
      );
  if (!file)
    lines.push(
      (category === "travel"
        ? "SAVE FOR LATER"
        : category === "biography"
          ? "WHO NEXT?"
          : "FOLLOW") +
        " | " +
        endings[category],
    );
  const headings = [];
  const narration = lines.map((line, i) => {
    const sep = line.indexOf("|");
    const text = line
      .slice(sep + 1)
      .trim()
      .replace(/\s+/g, " ");
    const words = text.split(" ");
    if (words.length < 3)
      throw Error("Scene " + (i + 1) + " needs at least three spoken words");
    const cta =
      i === lines.length - 1 &&
      /^comment\s/i.test(text) &&
      /\bPDF\b/i.test(text);
    const follow =
      i === lines.length - 1 && !cta && /फॉलो|फ़ॉलो|\bfollow\b/i.test(text);
    const heading =
      sep < 0
        ? (beats[category][i] ?? "Part " + (i + 1))
        : line.slice(0, sep).trim();
    if (!heading || heading.length > 48)
      throw Error("Use a heading of 1–48 characters");
    headings.push(heading);
    const captionGroups = [];
    for (let j = 0; j < words.length; ) {
      const left = words.length - j,
        n = left <= 5 ? left : left === 6 ? 3 : 4;
      captionGroups.push(words.slice(j, j + n).join(" "));
      j += n;
    }
    const cue = (name, index) => ({ name, index, word: words[index] });
    return {
      id: cta ? "cta" : follow ? "follow" : "part-" + (i + 1),
      text,
      captionGroups,
      events: [
        cue(cta ? "pop" : "click", 0),
        cue(
          cta || follow ? "follow" : "save",
          follow
            ? words.findIndex((w) => /फॉलो|फ़ॉलो|\bfollow\b/i.test(w))
            : Math.floor(words.length * 0.55),
        ),
      ],
    };
  });
  return { headings, narration };
}
