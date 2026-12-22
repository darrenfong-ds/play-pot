import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("opens in Theme 4 on a phone that chose it", async () => {
  const keys = await read("app/theme-key.ts");
  const themeClass = (theme) => keys.match(new RegExp(`"${theme}": "([^"]*)"`))[1];
  const documentElement = { className: "" };
  const boot = keys
    .match(/THEME_BOOT = `([^`]+)`/)[1]
    .replace(/\$\{THEME_CLASSES\["(\d)"\]\}/g, (_, theme) => themeClass(theme));
  vm.runInNewContext(boot, { localStorage: { getItem: () => "4" }, document: { documentElement } });
  assert.equal(documentElement.className, "theme-1 theme-4");
  assert.match(keys, /value === "4"/);
});

test("keeps every theme-4 rule inside it", async () => {
  const css = (await read("app/theme-4.css"))
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, "");
  const selectors = [...css.matchAll(/([^{}]+)\{/g)].flatMap(([, list]) => list.split(",\n"));
  assert.ok(selectors.length > 50);
  for (const selector of selectors) assert.ok(selector.includes(":where(.theme-4)"), selector);
});

test("colours every sea creature's family", async () => {
  const [life, css] = await Promise.all(["app/sea-life.tsx", "app/theme-4.css"].map(read));
  const tones = Number(life.match(/TONES = (\d+)/)[1]);
  const kinds = life.match(/CREATURES = \[([^\]]+)\]/)[1].split(",").length;
  assert.equal(kinds, Number(life.match(/KINDS = (\d+)/)[1]));
  assert.equal(css.match(/\.sea-tone-\d \{/g).length, tones);
});

test("gives the monsters a dark colour for every family too", async () => {
  const [life, css] = await Promise.all(["app/sea-life.tsx", "app/theme-4.css"].map(read));
  const tones = Number(life.match(/TONES = (\d+)/)[1]);
  assert.equal(css.match(/\.sea-dark-\d \{/g).length, tones);
  const creatures = life.match(/CREATURES = \[([^\]]+)\]/)[1].split(",").map((name) => name.trim());
  assert.equal(new Set(creatures).size, creatures.length);
  for (const name of life.match(/MONSTERS[^=]*= \[([^\]]+)\]/)[1].split(",")) {
    assert.ok(creatures.includes(name.trim()), name);
  }
});
