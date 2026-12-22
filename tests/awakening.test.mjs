import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("lights each awakening in its family's own colour", async () => {
  const [scene, css] = await Promise.all([read("app/aura-scene.tsx"), read("app/globals.css")]);
  const rims = scene.match(/const RIMS = \[([^\]]+)\]/)[1].match(/#[0-9a-f]{6}/g);
  assert.equal(rims.length, 5);
  rims.forEach((rim, index) => {
    assert.equal(css.match(new RegExp(`\\.shade-${index} \\{\\s*--rim: (#[0-9a-f]{6})`))[1], rim);
  });
});

test("awakens nobody on a phone that asks for less motion", async () => {
  const [code, tapped] = await Promise.all([read("app/awakening.ts"), read("app/tapped.ts")]);
  assert.match(tapped, /prefers-reduced-motion: reduce/);
  assert.match(code, /if \(!enabled \|\| wantsLessMotion\(\)\) return;/);
});
