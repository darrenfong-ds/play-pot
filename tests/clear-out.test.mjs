import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async (path) =>
  (await readFile(new URL(`../${path}`, import.meta.url), "utf8")).replaceAll("\r\n", "\n");

test("plays the Reset animation only after the empty record is saved", async () => {
  const app = await read("app/play-pot-app.tsx");
  assert.equal(app.match(/playClearOut\(\)/g)?.length, 1);
  const reset = app.slice(app.indexOf("function handleResetAll()"));
  assert.match(reset, /^[\s\S]*?commitState\([\s\S]*?if \(saved\) \{[^}]*?playClearOut\(\);/);
});

test("the Reset animation never blocks a tap and stays off when animations are off", async () => {
  const [code, css] = await Promise.all(["app/clear-out.tsx", "app/clear-out.css"].map(read));
  const play = code.slice(code.indexOf("export function playClearOut()"));
  assert.match(play, /dataset\.motion === "off" \|\| wantsLessMotion\(\)\) return;/);
  assert.match(play, /layer\.inert = true;/);
  assert.match(play, /window\.setTimeout\(\(\) => layer\.remove\(\)/);
  const layer = css.match(/\n\.clear-out \{([^}]*)\}/)[1];
  assert.match(layer, /pointer-events: none;/);
  // Below the entry dock (40), so the next family can be entered at once.
  assert.ok(Number(layer.match(/z-index: (\d+);/)[1]) < 40);

  // Every theme has its own.
  for (const name of ["tumble", "shatter", "blowAway", "devour"]) {
    assert.match(play, new RegExp(`\\b${name}\\b`));
  }
});

test("the Darren theme deals a card before the glass breaks, and the login page is signed", async () => {
  const [code, app, theme] = await Promise.all(
    ["app/clear-out.tsx", "app/play-pot-app.tsx", "app/theme.tsx"].map(read),
  );
  const shatter = code.slice(code.indexOf("function shatter("), code.indexOf("function blowAway("));
  assert.match(shatter, /const lands = WINDUP \+ FLIGHT;/);
  assert.match(shatter, /throwCard\(layer, glass, blow, CRACKED\);/);
  assert.match(shatter, /return lands \+ CRACKED/);
  assert.match(theme, /"2": "Darren"/);
  const login = app.slice(app.indexOf('<main className="guest-screen">'));
  assert.match(login.slice(0, login.indexOf("</main>")), /made by darren :D \(your friendly magician\)/);
});
