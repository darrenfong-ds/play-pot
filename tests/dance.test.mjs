import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("adds dancers as the pot fills, and never the whole crowd", async () => {
  const code = await read("app/dance.ts");
  const max = Number(code.match(/MAX_DANCERS = (\d+)/)[1]);
  const body = code.match(/function dancersFor\(people: number\): number \{([\s\S]*?)\n\}/)[1];
  const dancersFor = new Function("people", "MAX_DANCERS", body);
  assert.deepEqual([0, 1, 5, 6, 11, 12, 20].map((people) => dancersFor(people, max)), [0, 1, 1, 2, 2, 3, 3]);
});

test("gives every dance move a style and the same length as its timer", async () => {
  const [code, css] = await Promise.all([read("app/dance.ts"), read("app/theme-1.css")]);
  assert.equal(css.match(/--dance: (\d+)ms/)[1], code.match(/DANCE_MS = (\d+)/)[1]);
  for (let move = 0; move < Number(code.match(/MOVES = (\d+)/)[1]); move += 1) {
    assert.ok(css.includes(`:where(.theme-1) .dance-${move} {`), `dance-${move}`);
  }
});
