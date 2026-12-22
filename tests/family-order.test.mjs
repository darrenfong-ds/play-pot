import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async (path) =>
  (await readFile(new URL(`../${path}`, import.meta.url), "utf8")).replaceAll("\r\n", "\n");
const rows = (ids) => ids.split("").map((id) => ({ id }));
const shown = (list) => list.map(({ id }) => id).join("");

test("dragged rows keep their place and new families still arrive at the top", async () => {
  const { arrangeFamilies } = await import(new URL("../app/family-order.ts", import.meta.url));
  // Usual order: newest first.
  assert.equal(shown(arrangeFamilies(rows("dcba"), [])), "dcba");
  assert.equal(shown(arrangeFamilies(rows("dcba"), ["a", "d", "c", "b"])), "adcb");
  // Two more come in; both go above, newest first.
  assert.equal(shown(arrangeFamilies(rows("fedcba"), ["a", "d", "c", "b"])), "feadcb");
  // One leaves, and an undone check-out returns to where it was dragged.
  assert.equal(shown(arrangeFamilies(rows("dba"), ["a", "d", "c", "b"])), "adb");
  assert.equal(shown(arrangeFamilies(rows("dcba"), ["a", "d", "c", "b"])), "adcb");
  // After a reset nobody in the saved order is left. No one is ever lost or doubled.
  assert.equal(shown(arrangeFamilies(rows("zyx"), ["a", "d"])), "zyx");
  for (const order of [["c"], ["b", "e"], ["a", "gone", "e"]]) {
    const list = shown(arrangeFamilies(rows("edcba"), order));
    assert.equal([...list].sort().join(""), "abcde");
  }
});

test("reordering is only a view and editing is one panel with one Save", async () => {
  const [order, list, app, sheet, css] = await Promise.all(
    ["app/family-order.ts", "app/reorder-list.tsx", "app/play-pot-app.tsx", "app/edit-sheet.tsx", "app/globals.css"].map(read),
  );
  // It never touches the shift record, and check-out stays a plain tap.
  assert.doesNotMatch(order + list, /device-state|commitState/);
  assert.match(list, /target\.closest\("\.out-button"\)/);

  const panel = app.slice(app.indexOf("<EditSheet\n"), app.indexOf("</EditSheet>"));
  const steps = ['label="Adults"', 'label="Children"', "Time limit</span>", "Description <span>", "Save changes"];
  const places = steps.map((step) => panel.indexOf(step));
  assert.ok(places.every((place, index) => place > (places[index - 1] ?? 0)), places.join());
  assert.doesNotMatch(panel, /Out|familyBreakdown/);
  assert.match(sheet, /aria-modal="true"/);

  // The "over 15" question has to open on top of the panel.
  const level = (rule) => Number(css.match(new RegExp(`\\n${rule} \\{[^}]*?z-index: (\\d+);`))[1]);
  assert.ok(level("\\.confirm-overlay\\.edit-overlay") < level("\\.confirm-overlay"));
});
