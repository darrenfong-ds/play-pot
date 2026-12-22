import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import test from "node:test";

async function readSource(path) {
  return readFile(new URL(`../${path}`, import.meta.url), "utf8");
}

function cssRule(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `missing CSS rule ${selector}`);
  return match[1];
}

function toPixels(value) {
  const match = value.match(/^([\d.]+)(rem|px)$/);
  assert.ok(match, `unsupported CSS length ${value}`);
  return Number(match[1]) * (match[2] === "rem" ? 16 : 1);
}

test("keeps ENTER off until staff set the adult and child counts", async () => {
  const client = await readSource("app/play-pot-app.tsx");
  assert.match(client, /\[customAdults, setCustomAdults\] = useState\(0\)/);
  assert.match(client, /\[customChildren, setCustomChildren\] = useState\(0\)/);
  // Both an entry and a full reset return the counts to 0.
  assert.equal(client.match(/setCustomAdults\(0\)/g)?.length, 2);
  assert.equal(client.match(/setCustomChildren\(0\)/g)?.length, 2);
  assert.match(client, /countReady = customAdults >= 1 && customChildren >= 1/);
  assert.match(client, /disabled=\{busy \|\| entryLocked \|\| !countReady \|\|/);
});

test("alerts once when a family becomes due, and again only if its time is extended", async () => {
  const core = await import(new URL("../app/play-pot-local.ts", import.meta.url));
  const start = Date.parse("2026-08-08T02:00:00.000Z");
  const minute = 60_000;
  const state = core.addLocalFamily(
    core.createInitialState(start, "due-alert-shift"),
    { adults: 1, children: 1, visual: "" },
    "due-family",
    start,
  );
  assert.deepEqual(core.dueAlertKeys(state, start + 15 * minute - 1), []);
  const [firstKey] = core.dueAlertKeys(state, start + 15 * minute);
  assert.ok(firstKey);
  assert.deepEqual(core.dueAlertKeys(state, start + 40 * minute), [firstKey]);
  assert.deepEqual(core.dueAlertKeys(state, start + 40 * minute, () => true), []);

  const extended = core.editLocalFamily(
    state,
    "due-family",
    { adults: 1, children: 1, visual: "", timeLimitMinutes: 20 },
    start + 16 * minute,
  );
  assert.deepEqual(core.dueAlertKeys(extended, start + 19 * minute), []);
  assert.notEqual(core.dueAlertKeys(extended, start + 20 * minute)[0], firstKey);

  const out = core.markLocalFamilyOut(state, "due-family", start + 16 * minute);
  assert.deepEqual(core.dueAlertKeys(out, start + 16 * minute), []);

  const client = await readSource("app/play-pot-app.tsx");
  assert.match(client, /navigator\.vibrate\(DUE_VIBRATION\)/);
});

test("keeps earlier-day families out of NEXT DUE and shows long overdue times in hours", async () => {
  const core = await import(new URL("../app/play-pot-local.ts", import.meta.url));
  const time = await import(new URL("../app/time-format.ts", import.meta.url));
  // 23:00 on 7 Aug and 10:00 on 8 Aug, Singapore time.
  const yesterday = Date.parse("2026-08-07T15:00:00.000Z");
  const today = Date.parse("2026-08-08T02:00:00.000Z");
  let state = core.addLocalFamily(
    core.createInitialState(yesterday, "next-due-shift"),
    { adults: 1, children: 1, visual: "grey hoodie" },
    "forgotten-family",
    yesterday,
  );
  state = core.addLocalFamily(
    state,
    { adults: 2, children: 1, visual: "blue stroller" },
    "today-family",
    today,
  );
  const now = today + 20 * 60_000;
  const earlierDay = (family) => time.isFromEarlierDay(family.enteredAt, now);

  assert.equal(core.nextDueLocalFamily(state).id, "forgotten-family");
  assert.equal(core.nextDueLocalFamily(state, earlierDay).id, "today-family");
  assert.equal(core.insideFamilies(state).length, 2);
  assert.equal(core.currentPax(state), 5);

  const onlyForgotten = core.markLocalFamilyOut(state, "today-family", now);
  assert.equal(core.nextDueLocalFamily(onlyForgotten, earlierDay), null);

  assert.equal(time.formatMinutesOver(1), "+1 MIN OVER");
  assert.equal(time.formatMinutesOver(60), "+60 MIN OVER");
  assert.equal(time.formatMinutesOver(61), "+1 HR OVER");
  assert.equal(time.formatMinutesOver(1545), "+25 HR OVER");

  const client = await readSource("app/play-pot-app.tsx");
  assert.match(
    client,
    /nextDueLocalFamily\(state, \(family\) =>\s*isFromEarlierDay\(family\.enteredAt, now\),?\s*\)/,
  );
  assert.match(client, /label: formatMinutesOver\(minutesOver\)/);
  assert.match(client, /className="stale-entry-flag"/);
});

test("ignores taps on every confirmation for 400 ms after it opens", async () => {
  const guard = await import(new URL("../app/confirmation-guard.ts", import.meta.url));
  assert.equal(guard.CONFIRMATION_ARM_MILLISECONDS, 400);
  assert.equal(guard.confirmationArmed(1_000, 1_000), false);
  assert.equal(guard.confirmationArmed(1_000, 1_399), false);
  assert.equal(guard.confirmationArmed(1_000, 1_400), true);

  const client = await readSource("app/play-pot-app.tsx");
  const count = (pattern) => client.match(pattern)?.length ?? 0;
  const yesButtons = count(/className="confirm-yes"/g);
  const noButtons = count(/className="confirm-no"/g);
  assert.ok(yesButtons >= 6);
  assert.equal(count(/if \(!claimConfirmation\(\)\) return;/g), yesButtons);
  assert.equal(noButtons, yesButtons);
  assert.equal(count(/onClick=\{handleConfirmationNo\}/g), noButtons);
  assert.equal(count(/onClick=\{cancelOpenConfirmation\}/g), 0);
  assert.match(
    client,
    /useLayoutEffect\(\(\) => \{\s*confirmationOpenedAtRef\.current = performance\.now\(\);/,
  );
  assert.match(
    client,
    /function claimConfirmation\(\) \{\s*if \(confirmationHandledRef\.current \|\| !confirmationIsArmed\(\)\) return false;/,
  );
});

test("asks NO / YES before starting fresh on this phone", async () => {
  const client = await readSource("app/play-pot-app.tsx");
  const recovery = client.slice(
    client.indexOf("if (recoveryRequired) {"),
    client.indexOf("if (!state) {"),
  );
  assert.doesNotMatch(client, /onClick=\{handleStartFresh\}/);
  assert.equal(client.match(/handleStartFresh\(\);/g)?.length, 1);
  assert.match(recovery, /setConfirmStartFresh\(true\)/);
  assert.match(
    recovery,
    /if \(!claimConfirmation\(\)\) return;\s*setConfirmStartFresh\(false\);\s*confirmationReturnFocusRef\.current = null;\s*handleStartFresh\(\);/,
  );
  assert.match(
    recovery,
    /confirm-start-fresh-title[\s\S]*?className="confirm-actions"[\s\S]*?>\s*No\s*<\/[\s\S]*?>\s*Yes, start fresh\s*</,
  );
  // Escape, NO, and the dialog lifecycle all know about this confirmation.
  assert.equal(client.match(/setConfirmStartFresh\(false\);/g)?.length, 3);
  assert.equal(client.match(/\n\s*confirmStartFresh,\n/g)?.length, 2);
  assert.match(client, /!editCandidate &&\s*!confirmStartFresh/);
});

test("shows the blocked entry button at full opacity with readable contrast", async () => {
  const [client, css] = await Promise.all([
    readSource("app/play-pot-app.tsx"),
    readSource("app/globals.css"),
  ]);
  assert.match(cssRule(css, ".commit-family-button:disabled"), /opacity: 1;/);
  assert.doesNotMatch(css, /opacity: 0\.72/);
  assert.match(client, /!fits \? "commit-overflow" : ""/);
  assert.match(client, /!fits && !canFlex \? "commit-blocked" : ""/);
  assert.match(client, /Only \$\{Math\.max\(0, FLEX_CAPACITY - paxInside\)\} more/);

  const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5].map((index) => {
      const channel = parseInt(hex.slice(index, index + 2), 16) / 255;
      return channel <= 0.03928
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  // Blocked entry is red with white text.
  const coralFill = css.match(/--coral-fill: (#[0-9a-f]{6});/i)[1];
  assert.match(cssRule(css, ".commit-blocked"), /background: var\(--coral-fill\);/);
  const contrast = 1.05 / (luminance(coralFill) + 0.05);
  assert.ok(contrast >= 4.5, `white on ${coralFill} is ${contrast.toFixed(2)}:1`);

  // Entry above 15 (with its second confirmation) is amber with dark text.
  const amber = css.match(/--amber: (#[0-9a-f]{6});/i)[1];
  const ink = css.match(/--ink: (#[0-9a-f]{6});/i)[1];
  assert.match(cssRule(css, ".commit-overflow"), /background: var\(--amber\);\s*color: var\(--ink\);/);
  const amberContrast = (luminance(amber) + 0.05) / (luminance(ink) + 0.05);
  assert.ok(amberContrast >= 4.5, `${ink} on ${amber} is ${amberContrast.toFixed(2)}:1`);
});

test("keeps a card the same height when its time runs out", async () => {
  const css = await readSource("app/globals.css");
  assert.match(cssRule(css, ".family-pax"), /display: block;/);
  const edge = (rule) => Number(rule.match(/border: (\d+)px/)[1]);
  const card = cssRule(css, ".family-card");
  const due = cssRule(css, ".family-card-due");
  assert.match(card, /padding: 0\.5rem;/);
  assert.equal(edge(due) - edge(card), Number(due.match(/padding: calc\(0\.5rem - (\d+)px\);/)[1]));
});

test("allows pinch zoom", async () => {
  const layout = await readSource("app/layout.tsx");
  assert.doesNotMatch(layout, /maximumScale|minimumScale|userScalable/);

  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  const html = await response.text();
  const viewport = html.match(/<meta name="viewport" content="([^"]*)"/)?.[1];
  assert.equal(viewport, "width=device-width, initial-scale=1");
  assert.doesNotMatch(html, /maximum-scale|user-scalable=no/);
});

test("has no auth that trusts client-supplied oai-* headers", async () => {
  await assert.rejects(access(new URL("../app/chatgpt-auth.ts", import.meta.url)));
  for (const directory of ["app", "worker"]) {
    const files = await readdir(new URL(`../${directory}`, import.meta.url), {
      recursive: true,
    });
    for (const file of files.filter((name) => /\.(tsx?|mjs|js)$/.test(name))) {
      const source = await readSource(`${directory}/${file.replaceAll("\\", "/")}`);
      assert.doesNotMatch(source, /chatgpt-auth|oai-authenticated/i, `${directory}/${file}`);
    }
  }
});

test("keeps the OUT UNDO notice up and clear of the last OUT button", async () => {
  const [client, css] = await Promise.all([
    readSource("app/play-pot-app.tsx"),
    readSource("app/globals.css"),
  ]);
  assert.match(
    client,
    /undo: saved \? \{ id: liveFamily\.id \} : undefined,\s*\}\);/,
  );
  assert.match(client, /notice\.durationMs \?\?\s*\(notice\.undo\s*\?\s*UNDO_MILLISECONDS/);

  // At the bottom of the page, the reserved space must exceed the notice
  // plus room for one wrapped line of notice text.
  const stack = cssRule(css, ".content-stack");
  const toast = cssRule(css, ".toast");
  const reserved = toPixels(
    stack.match(/padding:[^;]*calc\(([\d.]+(?:rem|px)) \+ env\(safe-area-inset-bottom\)\)/)[1],
  );
  const toastOffset = toPixels(
    toast.match(/bottom: calc\(([\d.]+(?:rem|px)) \+ env\(safe-area-inset-bottom\)\)/)[1],
  );
  const toastHeight = toPixels(toast.match(/min-height: ([\d.]+(?:rem|px));/)[1]);
  const wrappedLine = 20;
  assert.ok(
    reserved >= toastOffset + toastHeight + wrappedLine,
    `bottom space ${reserved}px must be at least ${toastOffset + toastHeight + wrappedLine}px`,
  );
});
