import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async (path) =>
  (await readFile(new URL(`../${path}`, import.meta.url), "utf8")).replaceAll("\r\n", "\n");

test("each row draws every adult and child, with children smaller", async () => {
  const [theme, app, css] = await Promise.all(
    ["app/theme.tsx", "app/play-pot-app.tsx", "app/globals.css"].map(read),
  );
  const group = theme.slice(theme.indexOf("export function FamilyGroup("), theme.indexOf("export function FamilyArt("));
  assert.match(group, /length: family\.adults \}, \(\) => "adult"/);
  assert.match(group, /length: family\.children \}, \(\) => "child"/);
  // Nobody is left out, and the words beside the drawing still say it to screen readers.
  assert.doesNotMatch(group, /slice\(/);
  assert.match(group, /aria-hidden="true"/);
  assert.match(app, /<FamilyGroup family=\{family\} \/>/);
  const child = css.match(/\n\.member-child \{\s*--size: calc\(var\(--who\) \* ([\d.]+)\);/);
  assert.ok(Number(child[1]) < 0.8);
});
