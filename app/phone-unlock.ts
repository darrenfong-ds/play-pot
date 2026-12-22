// Remembers that the server accepted the staff PIN on this phone, so a bad
// signal cannot hide families already saved here. The server still decides
// access whenever it can be reached.
export const PHONE_UNLOCK_KEY = "play-pot.unlocked-until.v1";
// Matches how long the server keeps a staff session.
export const PHONE_UNLOCK_MILLISECONDS = 30 * 24 * 60 * 60_000;
export const UNLOCK_CHECK_MILLISECONDS = 4_000;

export function phoneUnlockExpiry(now = Date.now()) {
  return String(now + PHONE_UNLOCK_MILLISECONDS);
}

export function phoneUnlockIsValid(raw: string | null, now = Date.now()) {
  if (raw === null || !/^\d+$/.test(raw)) return false;
  const expiresAt = Number(raw);
  return expiresAt > now && expiresAt <= now + PHONE_UNLOCK_MILLISECONDS;
}
