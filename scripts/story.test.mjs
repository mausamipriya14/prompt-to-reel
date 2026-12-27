import { after, test } from "node:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { story } from "./story.mjs";

const dir = mkdtempSync(join(tmpdir(), "story-test-"));
after(() => rmSync(dir, { recursive: true, force: true }));
const withCTA = join(dir, "cta.txt");
const ordinary = join(dir, "story.txt");
const opening =
  "First | One two three four five six.\n\nNext | Seven eight nine.\n\n";
writeFileSync(withCTA, opening + "Comment TEST for the PDF.");
writeFileSync(ordinary, opening + "That was it.");

for (const category of [
  "travel",
  "history",
  "comedy",
  "facts",
  "story",
  "biography",
]) {
  for (const file of [undefined, withCTA]) {
    test(category + (file ? " import" : " starter"), () => {
      const { headings, narration } = story(category, file);
      assert.equal(headings.length, narration.length);
      if (file) assert.equal(narration.at(-1).id, "cta");
      else {
        assert.doesNotMatch(narration.at(-1).text, /PDF|\bDM\b/i);
        assert.equal(
          narration.at(-1).id,
          ["travel", "biography"].includes(category) ? "part-7" : "follow",
        );
      }
      for (const scene of narration) {
        assert.equal(scene.captionGroups.join(" "), scene.text);
        assert(!scene.text.includes("|"));
        assert(
          scene.captionGroups.every((line) =>
            [3, 4, 5].includes(line.split(" ").length),
          ),
        );
        for (const e of scene.events)
          assert.equal(scene.text.split(" ")[e.index], e.word);
      }
    });
  }
}
test("ordinary ending stays a story scene", () => {
  const { narration } = story("comedy", ordinary);
  assert.equal(narration.at(-1).id, "part-3");
});
