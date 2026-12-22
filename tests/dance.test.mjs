import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("moves nobody until someone taps them", async () => {
  const [dance, awakening, pot, aura] = await Promise.all(
    ["app/dance.ts", "app/awakening.ts", "app/pot-scene.tsx", "app/aura-scene.tsx"].map(read),
  );
  // Nothing may start on a timer or when the screen opens: only the tap does.
  for (const code of [dance, awakening]) {
    for (const [effect] of code.matchAll(/useEffect\([\s\S]*?\[enabled\],?\s*\)/g)) {
      assert.doesNotMatch(effect, /setTimeout|setInterval/);
    }
  }
  assert.match(pot, /tappedPerson\(event\);\s*if \(person\) dance\(person\)/);
  assert.match(aura, /tappedPerson\(event\);\s*if \(person\) awaken\(person\)/);
  assert.equal(pot.match(/\bdance\(/g).length, 1);
  assert.equal(aura.match(/\bawaken\(/g).length, 1);
});

test("gives every dance move a style and the same length as its timer", async () => {
  const [code, css] = await Promise.all([read("app/dance.ts"), read("app/theme-1.css")]);
  assert.equal(css.match(/--dance: (\d+)ms/)[1], code.match(/DANCE_MS = (\d+)/)[1]);
  for (let move = 0; move < Number(code.match(/MOVES = (\d+)/)[1]); move += 1) {
    assert.ok(css.includes(`:where(.theme-1) .dance-${move} {`), `dance-${move}`);
  }
});
