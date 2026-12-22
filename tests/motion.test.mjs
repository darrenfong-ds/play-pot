import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("opens still only on a phone that turned the animations off", async () => {
  const keys = await read("app/theme-key.ts");
  const key = keys.match(/MOTION_KEY = "([^"]+)"/)[1];
  const boot = keys.match(/MOTION_BOOT = `([^`]+)`/)[1].replace("${MOTION_KEY}", key);
  const openWith = (stored) => {
    const documentElement = { dataset: {} };
    const getItem = (name) => {
      if (stored instanceof Error) throw stored;
      return name === key ? stored : null;
    };
    vm.runInNewContext(boot, { localStorage: { getItem }, document: { documentElement } });
    return documentElement.dataset.motion;
  };
  assert.equal(openWith("off"), "off");
  assert.equal(openWith(null), undefined);
  assert.equal(openWith(new Error("storage blocked")), undefined);
});

test("stops the dances, the awakenings and the flames as well as the CSS", async () => {
  const [pot, aura, field, css] = await Promise.all(
    ["app/pot-scene.tsx", "app/aura-scene.tsx", "app/aura-field.tsx", "app/globals.css"].map(read),
  );
  assert.match(pot, /!flowers && !still/);
  assert.match(aura, /useAwakening\(!still\)/);
  assert.match(aura, /still=\{still\}/);
  assert.match(field, /calm\.matches \|\| stillRef\.current/);
  assert.match(css, /\[data-motion="off"\] \*,/);
});
