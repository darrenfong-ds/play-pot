import { useEffect, useRef, useState } from "react";
import { wantsLessMotion } from "./tapped";

// Theme 2's figures stand still until someone taps one, and then that one
// awakens. aura-field.tsx moves the flames and globals.css moves the figures.

export const AWAKENING_MS = 4400;

export type Awakening = {
  person: string;
  /** New for every awakening, so the flames know to start again. */
  turn: number;
};

/** One awakening at a time. A tap during one is kept, and goes next. */
export function useAwakening(enabled: boolean) {
  const [awakening, setAwakening] = useState<Awakening | null>(null);
  const timer = useRef(0);
  const turn = useRef(0);
  const next = useRef<string | null>(null);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      timer.current = 0;
      next.current = null;
      setAwakening(null);
    },
    [enabled],
  );

  const begin = (person: string) => {
    turn.current += 1;
    setAwakening({ person, turn: turn.current });
    timer.current = window.setTimeout(() => {
      timer.current = 0;
      const waiting = next.current;
      next.current = null;
      if (waiting) begin(waiting);
      else setAwakening(null);
    }, AWAKENING_MS);
  };

  const awaken = (person: string) => {
    if (!enabled || wantsLessMotion()) return;
    if (!timer.current) begin(person);
    else if (person !== awakening?.person) next.current = person;
  };

  return { awakening, awaken };
}
