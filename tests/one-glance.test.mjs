import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async (path) =>
  (await readFile(new URL(`../${path}`, import.meta.url), "utf8")).replaceAll("\r\n", "\n");
const REM = 16;

test("fits every family on one screen up to the normal 15 people", async () => {
  const [css, core] = await Promise.all(["app/globals.css", "app/play-pot-local.ts"].map(read));
  const shell = css.match(/\n\.app-shell \{([^}]*)\}/)[1];
  const numbers = (name) =>
    shell.match(new RegExp(`${name}: ([^;]+);`))[1].match(/[\d.]+(?=rem)/g).map(Number);
  const taken = numbers("--free")[0];
  const [slimHead] = numbers("--head");
  const [slimGap] = numbers("--gap");
  const [slimCard] = numbers("--card");

  // The smallest family is one adult and one child.
  const capacity = Number(core.match(/\bCAPACITY = (\d+)/)[1]);
  const families = Math.floor(capacity / 2);
  const needed = (slimHead + taken + families * slimCard + (families - 1) * slimGap) * REM;
  assert.ok(needed <= 640, `${families} families need ${needed}px of a 640px screen`);

  // What the dock and the heading line really take, or the list would hide behind them.
  const stack = css.match(/\n\.content-stack \{([^}]*)\}/)[1];
  const [top, , bottom] = stack.match(/padding: ([\d.]+)rem ([\d.]+)rem calc\(([\d.]+)rem/).slice(1).map(Number);
  assert.ok(top + bottom + 2.25 + 0.3 + 0.45 <= taken + 0.001);
});

test("tells the layout how many families are inside", async () => {
  const client = await read("app/play-pot-app.tsx");
  assert.match(client, /"--families": Math\.max\(1, activeFamilies\.length\)/);
});
