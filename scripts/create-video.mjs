import { story } from "./story.mjs";
import fs from "node:fs";
import {
  paths,
  projects,
  arg,
  exists,
  json,
  write,
  registry,
  localSettings,
  lock,
} from "./project.mjs";
import { sync } from "./sync-audio.mjs";
const release = lock("production");
try {
  const p = paths(arg("slug"));
  if (exists(p.meta)) {
    console.log("Already exists. Preserving all files:", p.slug);
    registry();
  } else {
    const title =
        arg("title") ||
        p.slug
          .split("-")
          .map((w) => w[0].toUpperCase() + w.slice(1))
          .join(" "),
      id =
        p.slug
          .split("-")
          .map((w) => w[0].toUpperCase() + w.slice(1))
          .join("") + "Explained";
    if (projects().some((q) => json(q.meta).id === id))
      throw Error("Composition name in use");
    for (const dir of [p.dir, p.src, p.media, p.out])
      fs.mkdirSync(dir, { recursive: true });
    const put = (name, data) => {
      if (exists(name)) throw Error("Existing file: " + name);
      write(name, data);
    };
    const category = arg("category") || (arg("script") ? "story" : "tech");
    const actors = process.argv.includes("--actors");
    if (actors && category === "tech")
      throw Error("Use --actors with --script or a story category");
    const topic = (arg("keyword") || p.slug).toUpperCase();
    if (category === "tech" && arg("script"))
      throw Error("Use --category story for a custom script");
    const custom = category === "tech" ? null : story(category, arg("script"));
    const script =
      custom?.narration ??
      [
        ["hook", "एक request भेजते ही|अंदर क्या होता है?"],
        ["problem", "Traffic अचानक बढ़ जाए,|तो मुश्किल कहाँ आती है?"],
        ["solution", "यहीं काम आता है|ये नया तरीका।"],
        ["flow", "पहले data का रास्ता|समझते हैं एक example से।"],
        ["result", "अब दूसरी request को|ध्यान से देखिए।"],
        ["benefit", "इससे क्या बदला,|और कब इस्तेमाल करें?"],
        ["follow", "ऐसे और टेक वीडियो|के लिए फॉलो करें।"],
      ].map(([id, line]) => ({
        id,
        text: line.replaceAll("|", " "),
        captionGroups: line.split("|"),
        events: [
          {
            name: id === "follow" ? "pop" : "click",
            index: 0,
            word: line.split(" ")[0],
          },
        ],
      }));
    if (actors) {
      for (const [i, scene] of script.entries()) {
        if (!scene.id.startsWith("part-")) continue;
        scene.beats = [
          {
            cue: "start",
            mood: i % 2 ? "doubt" : "calm",
            speak: true,
            look: 0,
            tilt: -3,
          },
          {
            cue: "save",
            mood: ["shock", "joy", "worry", "wink"][i % 4],
            speak: true,
            look: i % 2 ? 0 : 0.55,
            tilt: 5,
          },
        ];
      }
    }
    put(p.dir + "/narration.json", script);
    put(p.dir + "/script.txt", script.map((s) => s.text).join("\n\n") + "\n");
    for (const name of [
      "instagram-caption",
      "facebook-caption",
      "youtube-title",
      "youtube-description",
      "hashtags",
      "thumbnail-text",
      "caption",
    ])
      put(
        p.dir + "/" + name + ".txt",
        name === "hashtags"
          ? "#" + id + (custom ? " #" + category + "\n" : " #SystemDesign\n")
          : name === "youtube-title"
            ? custom
              ? title + "\n"
              : "How " + title + " Works\n"
            : name === "thumbnail-text"
              ? title + "\n"
              : title +
                "\n" +
                (script.at(-1).id === "cta" ||
                script.at(-1).id === "follow" ||
                (custom && !arg("script"))
                  ? script.at(-1).text + "\n"
                  : ""),
      );
    put(
      p.src + "/index.tsx",
      custom
        ? `${script.some((s) => s.id.startsWith("part-")) ? (actors ? 'import {Presenter as StoryScene} from "../../components/acting/Presenter";' : 'import {StoryScene} from "../../components/StoryScene";') : ""}\n${script.some((s) => !s.id.startsWith("part-")) ? 'import * as Cards from "../../components";' : ""}\nexport default [${script.map((s) => (s.id === "cta" ? "Cards.CTA" : s.id === "follow" ? "Cards.FollowCTA" : "StoryScene")).join(",")}];\n`
        : `import { Starter, FollowCTA } from "../../components";\nexport default [Starter,Starter,Starter,Starter,Starter,Starter,FollowCTA];\n`,
    );
    put(p.meta, {
      slug: p.slug,
      id,
      title,
      keyword: topic,
      category,
      cinematic: actors || undefined,
      headings: custom?.headings,
      stage: arg("script") ? "draft" : "scaffold",
      brand: arg("brand") ?? localSettings().brand ?? "",
    });
    sync(p, { draft: true });
    sync(p);
    registry();
    console.log(
      "Scaffold ready:",
      p.slug,
      "— author topic-specific content before posting.",
    );
  }
} finally {
  release();
}
