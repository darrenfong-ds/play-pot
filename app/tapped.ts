import type { MouseEvent } from "react";

// A full pot leaves each person only a finger's width, and they overlap. So the
// tap goes to whoever stands nearest, not to whichever drawing is on top.
const REACH_PX = 28;

/** The data-person nearest to a tap on the scene, if anyone is near enough. */
export function tappedPerson(event: MouseEvent<HTMLElement>): string | undefined {
  let nearest: string | undefined;
  let best = Infinity;
  for (const figure of event.currentTarget.querySelectorAll<HTMLElement>("[data-person]")) {
    const box = figure.getBoundingClientRect();
    const away = Math.abs(event.clientX - (box.left + box.width / 2));
    if (away < best && away <= Math.max(REACH_PX, box.width / 2) && event.clientY >= box.top) {
      best = away;
      nearest = figure.dataset.person;
    }
  }
  return nearest;
}

export function wantsLessMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
