import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

const keys = await read("app/theme-key.ts");
const constant = (name) => keys.match(new RegExp(`${name} = "([^"]+)"`))[1];

const themeClass = (theme) => keys.match(new RegExp(`"${theme}": "([^"]*)"`))[1];

function openWith(stored) {
  const documentElement = { className: "" };
  const boot = keys
    .match(/THEME_BOOT = `([^`]+)`/)[1]
    .replace("${THEME_KEY}", constant("THEME_KEY"))
    .replace(/\$\{THEME_CLASSES\["(\d)"\]\}/g, (_, theme) => themeClass(theme));
  vm.runInNewContext(boot, {
    localStorage: {
      getItem: (key) => {
        if (stored instanceof Error) throw stored;
        return key === "play-pot.theme" ? stored : null;
      },
    },
    document: { documentElement },
  });
  return documentElement.className;
}

test("opens in the theme this phone chose, and in Theme 1 otherwise", () => {
  assert.equal(openWith("1"), "theme-1");
  assert.equal(openWith("2"), "");
  assert.equal(openWith("3"), "theme-1 theme-3");
  assert.equal(openWith(null), "theme-1");
  assert.equal(openWith("unknown"), "theme-1");
  assert.equal(openWith(new Error("storage blocked")), "theme-1");
});

for (const theme of ["theme-1", "theme-3"]) test(`keeps every ${theme} rule inside it`, async () => {
  const css = (await read(`app/${theme}.css`))
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, "")
    .replace(/@font-face\s*\{[^}]*\}/g, "")
    .replace(/@media[^{]+\{/g, "");
  const selectors = [...css.matchAll(/([^{}]+)\{/g)].flatMap(([, list]) => list.split(",\n"));
  assert.ok(selectors.length > 50);
  for (const selector of selectors) assert.ok(selector.includes(`:where(.${theme})`), selector);
});

test("offers the themes on the staff and owner screens", async () => {
  for (const path of ["app/play-pot-app.tsx", "app/admin/admin-live-view.tsx"]) {
    assert.equal((await read(path)).match(/<ThemeSwitch \/>/g)?.length, 2);
  }
});

test("sizes full-height screens to fit with the phone's address bar showing", async () => {
  for (const path of ["app/globals.css", "app/theme-1.css", "app/theme-3.css"]) {
    const css = await read(path);
    for (const [rule] of css.matchAll(/min-height: (?:calc\()?100vh[^;]*;\s*[^;}]*/g)) {
      assert.match(rule, /;\s*min-height: (?:calc\()?100svh/, path);
    }
  }
});
