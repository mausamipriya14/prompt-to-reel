# Reelroom

A portrait video editor with an on-device Mac scene generator and a separate browser renderer. For scripted imports and custom React animation, see the [Remotion guide](../README.md).

## Create a reel on this Mac

1. Start with `npm run web:dev` from the parent workspace. For the standalone source package, run `npm ci` and `npm run dev` from its own directory. Use Node 22 or 24 and Chrome. Open **http://127.0.0.1:4173**. On first launch the native helper compiles locally. Wait for the on-device art service to be ready.
2. Enter your topic and generate a script, or paste your narration. Auto can use an available local model. Without one, edit the outline before recording. Review the wording and facts before recording. A blank line separates scenes. Long paragraphs split into smaller shots. A single block is split about every 14 words.
3. In **Storyboard**, select a shot and optionally describe what to show in English. Otherwise the local director interprets the narration. Choose 3D illustration, illustration or sketch. Click **Generate images** to fill missing shots. Use **Redraw** to replace one image or **Upload image** to use your own artwork. Keep the Mac drawing window in front. Cancel stops the queue, but the current native request may still finish.
4. Preview and scrub through the reel. Each shot can have its own weather or ambient movement. Choose a manual illustration in the preview to override the image, or Auto to return to the artwork. Switch off **Captions** for an unobstructed frame. The preview is silent.
5. Copy the script for manual recording or ElevenLabs and add the matching audio. Audio can also be loaded before creating the storyboard. Select **Generate video** and download the MP4 before refreshing. A completed shot stays in this tab if another shot needs a retry. Editing a scene's narration invalidates its generated art.

## Local service and limitations

The Mac helper uses Apple Intelligence, Foundation Models and Image Playground. It requires macOS 26 on Apple Silicon, Command Line Tools with Swift and the on-device models enabled and available. The helper is a local app built into .reels on first use. It accepts only the editor's loopback origin on port 4173, uses port 4174 and stores temporary image jobs in a private temporary directory. No paid API or speech generator is used. Audio and uploaded pictures stay in the tab. Image Playground has model and content limits. If a Hindi passage is not understood, keep your script and enter an English visual description for that shot. Characters may differ from shot to shot.

Bring your own images. The editor adds camera moves, light, rain, drifting particles or birds. The renderer does not synthesize video frames of actors performing actions. A source image is cropped to fill a vertical frame, so keep the subject near center. Timings are estimated from audio pauses and script word lengths. Use MP3 or WAV up to 30 MB, 1–120 seconds, and JPEG, PNG or WebP up to 12 MB each. Export is H.264/AAC at 1080 × 1920 and 30 fps, with half a second of outro.

WebGPU mode downloads a roughly 1.22 GB Qwen model on first use. Ollama mode needs qwen2.5:3b running locally. Both modes only affect script writing. Outline mode is a writing aid.

## Tests and distribution

Run `npm run web:test` at the project root to build and test the editor, or `npm test` from this folder after installing its dependencies. For a static build use `npm run web:build` at the project root. A hosted editor needs uploaded images or built-in illustrations. Native generation runs on a compatible Mac.

Local examples are optional. To use them with `web:dev`, create `web/samples.local.json` as an array of rows in the form `["Name", "Prompt", "Narration"]`. This file and `web/art/` stay out of Git. Build from a fresh checkout before distributing a static site. Your working directory and past builds can contain private media.
