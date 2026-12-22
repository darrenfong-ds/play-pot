import { useSyncExternalStore } from "react";
import { MOTION_KEY } from "./theme-key";

// One choice per phone, for every theme. data-motion="off" on <html> stops the
// CSS (see globals.css); the hooks below stop what JavaScript starts.
const listeners = new Set<() => void>();

function show(still: boolean) {
  if (still) document.documentElement.dataset.motion = "off";
  else delete document.documentElement.dataset.motion;
  listeners.forEach((listener) => listener());
}

export function setStill(still: boolean) {
  show(still);
  try {
    if (still) window.localStorage.setItem(MOTION_KEY, "off");
    else window.localStorage.removeItem(MOTION_KEY);
  } catch {
    // It still changes now; this phone just will not remember it.
  }
}

function subscribe(listener: () => void) {
  // Keeps a second open tab on the same phone in step.
  const follow = (event: StorageEvent) => {
    if (event.key === MOTION_KEY) show(event.newValue === "off");
  };
  listeners.add(listener);
  window.addEventListener("storage", follow);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", follow);
  };
}

/** True when this phone has turned the animations off. */
export function useStill() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.motion === "off",
    () => false,
  );
}
