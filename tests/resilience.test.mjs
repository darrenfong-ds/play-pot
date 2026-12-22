import assert from "node:assert/strict";
import test from "node:test";

const load = (path) => import(new URL(`../app/${path}`, import.meta.url));
const request = (address) =>
  new Request("http://localhost/api/guest", {
    method: "POST",
    headers: address ? { "cf-connecting-ip": address } : {},
  });

test("trusts an earlier unlock for 30 days and rejects anything else", async () => {
  const unlock = await load("phone-unlock.ts");
  const session = await load("guest-session-core.ts");
  assert.equal(unlock.PHONE_UNLOCK_MILLISECONDS, session.GUEST_SESSION_SECONDS * 1_000);
  const now = Date.parse("2026-12-22T02:00:00.000Z");
  const day = 24 * 60 * 60_000;
  const saved = unlock.phoneUnlockExpiry(now);
  assert.equal(unlock.phoneUnlockIsValid(saved, now), true);
  assert.equal(unlock.phoneUnlockIsValid(saved, now + 30 * day - 1), true);
  assert.equal(unlock.phoneUnlockIsValid(saved, now + 30 * day), false);
  assert.equal(unlock.phoneUnlockIsValid(null, now), false);
  assert.equal(unlock.phoneUnlockIsValid("yes", now), false);
  assert.equal(unlock.phoneUnlockIsValid(String(now + 31 * day), now), false);
});

test("limits each network address separately", async () => {
  const { isRateLimited, tooManyRequests } = await load("rate-limit.ts");
  const counts = new Map();
  const limiter = {
    async limit({ key }) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
      return { success: counts.get(key) <= 2 };
    },
  };
  assert.equal(await isRateLimited(limiter, request("192.0.2.1"), "pin"), false);
  assert.equal(await isRateLimited(limiter, request("192.0.2.1"), "pin"), false);
  assert.equal(await isRateLimited(limiter, request("192.0.2.1"), "pin"), true);
  assert.equal(await isRateLimited(limiter, request("192.0.2.2"), "pin"), false);
  assert.equal(await isRateLimited(limiter, request("192.0.2.1"), "admin"), false);

  const response = tooManyRequests("Wait.");
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("retry-after"), "60");
});

test("a missing or failing limiter never stops a shift", async () => {
  const { isRateLimited } = await load("rate-limit.ts");
  assert.equal(await isRateLimited(undefined, request("192.0.2.1"), "pin"), false);
  const broken = { limit: async () => { throw new Error("down"); } };
  assert.equal(await isRateLimited(broken, request("192.0.2.1"), "pin"), false);
});
