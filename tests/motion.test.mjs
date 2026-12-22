import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("animations stop only when the phone itself asks for less motion", async () => {
  const [css, field, dance, awakening, clear, reorder, layout, theme] = await Promise.all(
    [
      "app/globals.css",
      "app/aura-field.tsx",
      "app/dance.ts",
      "app/awakening.ts",
      "app/clear-out.tsx",
      "app/reorder-list.tsx",
      "app/layout.tsx",
      "app/theme.tsx",
    ].map(read),
  );
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\*,/);
  assert.match(field, /if \(calm\.matches\)/);
  for (const code of [dance, awakening, clear, reorder]) assert.match(code, /wantsLessMotion\(\)/);
  // The pause button is gone, so a phone that was left paused must not stay still.
  for (const code of [css, clear, reorder, layout, theme]) {
    assert.doesNotMatch(code, /play-pot\.motion|MOTION_|data-motion|dataset\.motion/);
  }
});
