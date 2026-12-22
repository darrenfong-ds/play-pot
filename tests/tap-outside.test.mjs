import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("a tap outside any confirmation means No, and only once the box is armed", async () => {
  const [app, dialog] = await Promise.all(
    ["app/play-pot-app.tsx", "app/confirm-dialog.tsx"].map((path) =>
      readFile(new URL(`../${path}`, import.meta.url), "utf8"),
    ),
  );
  // Only the area around the box, never the box itself.
  assert.match(dialog, /if \(event\.target === event\.currentTarget\) onDismiss\(\);/);
  const boxes = app.match(/<ConfirmDialog\b/g).length;
  assert.equal(app.match(/onDismiss=\{handleConfirmationNo\}/g).length, boxes);
  // A double tap on Out must not close the box it has just opened.
  assert.match(app, /function handleConfirmationNo\(\) \{\s*if \(!confirmationIsArmed\(\)\) return;/);
});
