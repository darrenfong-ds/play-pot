import { useEffect, useRef, useState } from "react";

// Theme 1's characters take turns to dance. Only who dances, and which move, is
// decided here; the moves themselves are in theme-1.css.

/** Must match --dance in theme-1.css, so a dance is never cut short. */
export const DANCE_MS = 4800;
export const MOVES = 4;
const MAX_DANCERS = 3;

/** One dancer in a small group, two in a medium one, three in a full pot. */
export function dancersFor(people: number): number {
  if (people === 0) return 0;
  return people <= 5 ? 1 : people <= 11 ? 2 : MAX_DANCERS;
}

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

/** The people dancing now, each with their move. */
export function useDancers(people: string[], enabled: boolean): Record<string, number> {
  const [dancers, setDancers] = useState<Record<string, number>>({});
  const waiting = useRef(people);

  useEffect(() => {
    waiting.current = people;
  });

  useEffect(() => {
    if (!enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers: number[] = [];
    const dancing = new Set<string>();
    let lastPerson = "";
    let lastMove = -1;

    // Each place on the dance floor runs its own clock, so turns overlap loosely.
    const turn = (place: number) => {
      const after = (wait: number, next: () => void) => {
        timers[place] = window.setTimeout(next, wait);
      };
      const free = waiting.current.filter((person) => !dancing.has(person));
      const rested = free.filter((person) => person !== lastPerson);
      const person = pick(rested.length > 0 ? rested : free);
      if (document.hidden || !person || place >= dancersFor(waiting.current.length)) {
        after(1500, () => turn(place));
        return;
      }
      const move = pick([...Array(MOVES).keys()].filter((option) => option !== lastMove));
      lastPerson = person;
      lastMove = move;
      dancing.add(person);
      setDancers((now) => ({ ...now, [person]: move }));
      after(DANCE_MS, () => {
        dancing.delete(person);
        setDancers((now) => Object.fromEntries(Object.entries(now).filter(([key]) => key !== person)));
        after(700 + Math.random() * 1100, () => turn(place));
      });
    };

    for (let place = 0; place < MAX_DANCERS; place += 1) {
      timers[place] = window.setTimeout(() => turn(place), 1200 + place * 1700);
    }
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      setDancers({});
    };
  }, [enabled]);

  return dancers;
}
