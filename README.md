# Reel Forge

Create vertical MP4 videos with animated characters, captions and sound effects using React, TypeScript and Remotion. Start with a script, or ask a coding assistant to build custom scenes from a topic or an Instagram reference.

**Want to see a video first?** Follow [Setup](#setup) and [Render your first video](#render-your-first-video). The example runs locally without an API key, an AI assistant or a recording.

## Setup

Install Git and Node.js 24 with npm. Node.js 22.13 or later on the 22.x line also works.

In **Terminal 1**, clone the repository and start Remotion Studio.

```sh
git clone https://github.com/Gaurav012221842/reel-forge.git
cd reel-forge
npm ci
npm run dev
```

If you already cloned the repository, open its folder and start at `npm ci`. For later sessions, run `npm run dev` from the same folder. If you prefer a ZIP, choose **Code → Download ZIP** on GitHub, extract it and run the two npm commands in the extracted folder.

Open the local URL printed in the terminal. **Welcome** is the expected first screen. The repository contains the creation tools, and each creator starts with an empty project library.

Leave Studio running. Open **Terminal 2** in the same `reel-forge` folder, where you can see `package.json`. Run the remaining commands there.

| What you have | Where to start |
| --- | --- |
| A script or a few paragraphs | [Render your first video](#render-your-first-video) |
| A topic or Instagram link | [Use a coding assistant](#use-a-coding-assistant) |
| A recorded voiceover | [Add your voice](#add-your-voice) |
| Images and audio to arrange in a browser | [Browser editor](web/README.md) |

## Render your first video

**1. Create a script.** Save the following text as `my-script.txt` next to `package.json`. You can also use your own text. Separate scenes with a blank line. Each scene needs at least three spoken words. The optional heading before `|` can have up to 48 characters. Only the words after it become narration.

```text
The switch | आज सुबह मैंने लैपटॉप खोला, एक लाइन लिखी और पता है फिर क्या किया? फोन उठा लिया।

One minute | सोचा बस एक मैसेज देख लूँ। मैसेज से एक रील पर गया, फिर दूसरी पर। वापस लौटा तो स्क्रीन पर अब भी वही एक लाइन थी।

A small test | अगले दिन मैंने एक छोटा सा प्रयोग किया। काम शुरू करने से पहले फोन दूसरे कमरे में रख दिया।

The urge | दो मिनट बाद हाथ फिर उसी जगह गया। इस बार वहाँ सिर्फ एक खाली कप था।

Back to work | फोन लेने के लिए उठना पड़ता। मैंने सोचा, पहले ये वाक्य पूरा कर लेता हूँ। फिर एक और लिखा। देखते ही देखते पहला पैराग्राफ तैयार था।

Your turn | कल सुबह फोन थोड़ा दूर रखकर देखिए। आप सबसे पहले कौन सा काम पूरा करेंगे?
```

**2. Create the project and export a draft.** Run both commands in Terminal 2.

```sh
npm run reel:new -- --slug focus-break --script my-script.txt --actors
npm run reel:draft -- --video focus-break
```

**3. Watch the result.** Select **FocusBreakExplained** in Studio or open the exported file at `out/focus-break/FocusBreakExplained-draft.mp4`. Remotion may download its browser on the first export, so stay connected until the render starts.

The default draft is 55 seconds at 1080 × 1920 and 30 fps. It has animated captions, an illustrated presenter and local sound effects. Caption timing is estimated. To hear narration, [add your own recording](#add-your-voice).

### Make another video

`focus-break` is the video's unique folder name, also called a slug. Replace it in both commands with a new lowercase name such as `my-trip`. Use the same name in the file paths below.

- `reel:new` imports the text once. Reusing a slug preserves the existing project. For revisions, edit `content/focus-break/script.txt` and `content/focus-break/narration.json` together, then rerun `reel:draft`.
- Omit `--actors` for a story layout. You can add your own images as `public/videos/focus-break/scene-1.jpg`, `scene-2.png` and so on. WebP and JPEG work too.
- With a script, the default category is `story`. You can add `--category travel`, or choose `history`, `comedy`, `biography` or `facts`. For a tech starter, run `npm run reel:new -- --slug example-topic` and replace the placeholder writing and scenes.
- To change the draft length, set a positive `draftSeconds` on **every** scene in `narration.json` and rerender. A recording supplies its own timing.
- Add `--brand "@yourhandle"` to `reel:new`, or set a default in the ignored file `reel.local.json` using `{"brand":"@yourhandle"}`. Edit `metadata.json` to change an existing reel.

## Use a coding assistant

Open the cloned folder in VS Code with Codex or another coding assistant that can edit files and run commands. Paste one of these prompts into the assistant's chat. The assistant writes the scenes and runs the project commands.

**From a topic**

> Read README.md. Create a 55-second Hinglish reel explaining how Instagram recommendations work. Start with a relatable example, then explain it using two original animated characters. Write the narration and social copy, add captions and scene transitions, render the draft MP4 and tell me where to find it.

**From an Instagram reference**

> Read README.md. Use [paste Instagram reel URL here] as a reference for pacing and storytelling. Write a fresh script and build original visuals for my audience. If the link is inaccessible, ask me for a transcript or an authorized local video. Render and check the draft MP4.

**From your own script**

> Read README.md and use my-script.txt to create a new reel. Keep my spoken words unchanged. Design the character actions, captions and transitions for each scene. Render the draft and give me its path and the voiceover path.

The CLI imports local text files. Instagram links require an assistant with access to the reference. Never put passwords, login cookies or API keys into the project.

## Add your voice

Create a reel first, then use its slug in place of `focus-break`. Reel Forge does not generate speech.

1. Record the words in `content/focus-break/script.txt`. If you already have a recording, check that it matches the script.
2. Save the complete MP3 as `public/videos/focus-break/voiceover.mp3`. Optional licensed music goes alongside it as `music.mp3`. For an already mixed AAC recording, use `source.m4a` instead. The MP3 takes priority if both exist.
3. Run the final export and check its status.

```sh
npm run reel:render -- --video focus-break
npm run reel:list
```

The renderer checks H.264 video, AAC audio and duration. Find the result at `out/focus-break/FocusBreakExplained-final.mp4`. Previous successful exports are archived in that reel's `history/` folder. With no recording the command produces a draft.

The MP3 workflow keeps the recording at its original speed and adds about a second for the outro. For optional local Hindi word alignment, install `faster-whisper` and `numpy` in a virtual environment at `.voice-cache/align` and place a compatible multilingual model in `.voice-cache/model`. Without these, the console reports estimated phrase timing. Review it manually. A premixed AAC track is copied through unchanged.

## Troubleshooting

| What you see | What to check |
| --- | --- |
| npm cannot find `package.json` | Open a terminal in the cloned or extracted project root. |
| Studio cannot find `./videos/registry` | Run `npm run setup` in the project root. This also handles installs with lifecycle scripts disabled. |
| Studio still shows Welcome | Check `npm run reel:list`. If the list is empty, create your first reel. If your reel is listed, refresh Studio and select its composition. |
| Your edited input text has no effect | `reel:new` preserves existing slugs. Edit the generated script and narration together or import the revised text under a new slug. |
| You get a draft when you expect a final | Check the recording filename and folder with `npm run reel:list`. Run `reel:render` after adding the recording. The `reel:draft` command always skips voiceover. |

## Guide for custom scenes and coding assistants

1. Pick an unused slug, choose a category and run `reel:new`. For a topic, write the actual narration and replace the starter visuals. For a supplied script, preserve the requested wording. Check factual claims and use original or authorized assets.
2. Keep `content/<slug>/script.txt` narration-only. Match its words in `narration.json`. Use caption groups of 3–5 words. Every named event has a zero-based word index within that scene and the exact word. For “Try this now” the event `{"name":"click","index":1,"word":"this"}` marks the second word.
3. Export one React component per scene in the same order from `src/videos/<slug>/index.tsx`. Use frame-driven animation and the shared graphics in `src/components/`. For multiple characters, position separate `Actor` instances using the helpers in `src/components/acting/`. Customize their actions, expressions and camera framing. Never edit the generated `src/videos/registry.ts` by hand.
4. Keep captions readable inside the vertical frame. Use scene-local cues for movement and effects. Update the captions, title, description, hashtags and thumbnail copy under `content/<slug>/`. Match the ending to the script and only offer resources you plan to share.
5. Run `npm run lint`, then render one draft at a time. Check representative frames, caption timing and audio before sharing. Report the MP4 path and the recording path. Keep previous projects, source files and recordings intact. Do not generate speech or publish automatically.

## Other commands

| Command | Purpose |
| --- | --- |
| `npm run reel:sync -- --video focus-break` | Recalculate timing after editing narration or recording. |
| `npm run reel:watch -- --video focus-break --visuals` | Watch local audio and visual inputs and render changes. Stop with Ctrl+C. |
| `npm run setup` | Rebuild the local composition list from existing projects. |
| `npm run lint` | Check TypeScript and ESLint. |
| `npm run test:reels` | Check imports, animation cues, timing and mixing with disposable test data. |
| `npm run web:test` | Build and test the separate browser editor. |

## Share code and keep projects local

Git includes the reusable source, approved tools, configuration, dependency locks and guides. Personal projects under `content/`, `src/videos/`, `public/`, exports, sounds, PDFs, artwork, local settings, credentials, caches and backups stay on your machine. **Back them up separately.** A fresh clone cannot restore them.

Keep episode-specific code under `src/videos/<slug>/`. Shared components go under `src/components/`. If you add a new shared tool or guide, add its exact path to the allowlist in `.gitignore`. Avoid force-adding private files. Review each update before committing.

```sh
git add --dry-run .
git add .
git diff --cached --name-status
git ls-files --cached --ignored --exclude-standard
```

The last command should print nothing. If a private file is already tracked, remove it from the index with `git rm --cached -- path/to/file` and recheck. Ignore rules do not erase earlier commits. Review the staged diff for embedded content and secrets. Use GitHub's source download for sharing. A ZIP of the entire working folder can contain all local projects.

You can create and export videos without pushing anything to GitHub. If you maintain a fork, check `git remote -v` before pushing code updates. Keep Studio bundles and local preview servers private because they can include your media.
