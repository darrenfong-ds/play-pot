import { useEffect, useRef, useState } from "react";

// Theme 2 stands still, then one figure awakens. When the pot reaches its normal
// limit, everyone does, once. This file decides who and when; aura-field.tsx
// moves the flames and globals.css moves the figures.

export const SOLO_MS = 4400;
export const ALL_MS = 5600;
const FIRST_WAIT_MS = 3000;
const REST_MS = 8000;
// Lets the family that filled the pot rise into place first.
const FULL_WAIT_MS = 1100;

export type Awakening = {
  /** One person's key, or "all". */
  who: string;
  /** New for every awakening, so the flames know to start again. */
  turn: number;
  length: number;
};

export function useAwakening(
  people: string[],
  filled: boolean,
  enabled: boolean,
): Awakening | null {
  const [awakening, setAwakening] = useState<Awakening | null>(null);
  const waiting = useRef(people);
  const wasFilled = useRef(filled);
  const awakenAll = useRef<() => void>(() => undefined);

  useEffect(() => {
    waiting.current = people;
  });

  useEffect(() => {
    if (!enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let turn = 0;
    let last = "";
    let running = false;
    let allNext = false;

    const begin = (who: string, length: number) => {
      turn += 1;
      running = true;
      setAwakening({ who, turn, length });
      timer = window.setTimeout(() => {
        running = false;
        setAwakening(null);
        if (allNext) all();
        else timer = window.setTimeout(solo, REST_MS + Math.random() * 3000);
      }, length);
    };
    const all = () => {
      allNext = false;
      begin("all", ALL_MS);
    };
    const solo = () => {
      const others = waiting.current.filter((person) => person !== last);
      const choices = others.length > 0 ? others : waiting.current;
      if (document.hidden || choices.length === 0) {
        timer = window.setTimeout(solo, 2000);
        return;
      }
      last = choices[Math.floor(Math.random() * choices.length)];
      begin(last, SOLO_MS);
    };

    awakenAll.current = () => {
      // Someone in the middle of their own moment finishes it first.
      if (running) {
        allNext = true;
        return;
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(all, FULL_WAIT_MS);
    };
    timer = window.setTimeout(solo, FIRST_WAIT_MS);
    return () => {
      window.clearTimeout(timer);
      awakenAll.current = () => undefined;
      setAwakening(null);
    };
  }, [enabled]);

  // Only the moment of filling counts, not opening the app on a full pot.
  useEffect(() => {
    if (filled && !wasFilled.current) awakenAll.current();
    wasFilled.current = filled;
  }, [filled]);

  return awakening;
}
