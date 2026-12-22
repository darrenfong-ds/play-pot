import { useEffect, useRef, useState } from "react";
import { wantsLessMotion } from "./tapped";

// Theme 1's characters stand still until someone taps one, and then that one
// dances. The moves themselves are in theme-1.css. A tapped sea creature in Theme 4
// does a trick for just as long, from theme-4.css.

/** Must match --dance in theme-1.css, so a dance is never cut short. */
export const DANCE_MS = 4800;
export const MOVES = 4;

/** The people dancing now, each with their move, and a way to start one. */
export function useDancers(enabled: boolean) {
  const [dancers, setDancers] = useState<Record<string, number>>({});
  const timers = useRef(new Map<string, number>());
  const lastMove = useRef(-1);

  useEffect(() => {
    const running = timers.current;
    return () => {
      running.forEach((timer) => window.clearTimeout(timer));
      running.clear();
      setDancers({});
    };
  }, [enabled]);

  const dance = (person: string) => {
    if (!enabled || timers.current.has(person) || wantsLessMotion()) return;
    const moves = [...Array(MOVES).keys()].filter((move) => move !== lastMove.current);
    const move = moves[Math.floor(Math.random() * moves.length)];
    lastMove.current = move;
    setDancers((now) => ({ ...now, [person]: move }));
    timers.current.set(person, window.setTimeout(() => {
      timers.current.delete(person);
      setDancers((now) => Object.fromEntries(Object.entries(now).filter(([key]) => key !== person)));
    }, DANCE_MS));
  };

  return { dancers, dance };
}
