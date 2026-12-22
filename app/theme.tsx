"use client";

import { useEffect, useSyncExternalStore } from "react";
import { AuraScene, FamilyStand, Silhouette } from "./aura-scene";
import { setStill, useStill } from "./motion";
import { FamilyPeek, Person, PotScene, type Cast } from "./pot-scene";
import { asTheme, THEME_CLASSES, THEME_KEY, type Theme } from "./theme-key";

// Theme 1 is the big blue pot, Theme 2 the aura, Theme 3 the Peranakan flowers,
// Theme 4 the aquarium. The choice belongs to this phone. Classes on <html> carry it, set before the
// first paint in layout.tsx.
// The order of the buttons. The numbers are saved on phones, so they never change.
const THEMES: Theme[] = ["1", "3", "4", "2"];
const NAMES: Record<Theme, string> = { "1": "Jolly", "2": "Darren", "3": "Breezy", "4": "Bubbly" };
// Theme 2 has a scene of its own; the others share the pot and change who is in it.
const CASTS: Record<Theme, Cast> = { "1": "people", "2": "people", "3": "flowers", "4": "sea" };

const BROWSER_BAR: Record<Theme, string> = {
  "1": "#121b45",
  "2": "#07050e",
  "3": "#4a1730",
  "4": "#0b2c47",
};
const listeners = new Set<() => void>();

function currentTheme(): Theme {
  const classes = document.documentElement.classList;
  if (classes.contains("theme-4")) return "4";
  return classes.contains("theme-3") ? "3" : classes.contains("theme-1") ? "1" : "2";
}

function show(theme: Theme) {
  document.documentElement.className = THEME_CLASSES[theme];
  listeners.forEach((listener) => listener());
}

function choose(theme: Theme) {
  show(theme);
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // The theme still changes now; this phone just will not remember it.
  }
}

function subscribe(listener: () => void) {
  // Keeps a second open tab on the same phone in step.
  const follow = (event: StorageEvent) => {
    if (event.key === THEME_KEY) show(asTheme(event.newValue));
  };
  listeners.add(listener);
  window.addEventListener("storage", follow);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", follow);
  };
}

function useTheme() {
  return useSyncExternalStore<Theme>(subscribe, currentTheme, () => "1");
}

/** Two bars to stop the animations, a triangle to start them again. */
function MotionButton() {
  const still = useStill();
  const label = still ? "Turn animations on" : "Turn animations off";
  return (
    <button
      type="button"
      className="motion-button"
      aria-label={label}
      title={label}
      onClick={() => setStill(!still)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={still ? "M8 5.5v13l10.5-6.5Z" : "M8.5 6v12M15.5 6v12"} />
      </svg>
    </button>
  );
}

export function ThemeSwitch() {
  const theme = useTheme();
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", BROWSER_BAR[theme]);
  }, [theme]);

  return (
    <div className="theme-switch" role="group" aria-label="Theme and animations">
      {THEMES.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={theme === option}
          onClick={() => choose(option)}
        >
          {NAMES[option]}
        </button>
      ))}
      <MotionButton />
    </div>
  );
}

export type SceneFamily = Parameters<typeof AuraScene>[0]["families"][number];

export function Scene(props: Parameters<typeof AuraScene>[0]) {
  const theme = useTheme();
  return theme === "2" ? (
    <AuraScene {...props} />
  ) : (
    <PotScene
      families={props.families}
      pax={props.pax}
      normal={props.normal}
      cast={CASTS[theme]}
    />
  );
}

/** Everyone in the family, adults taller than children, so a card can be matched to the scene. */
export function FamilyGroup({ family }: { family: SceneFamily }) {
  const theme = useTheme();
  const people = [
    ...Array.from({ length: family.adults }, () => "adult"),
    ...Array.from({ length: family.children }, () => "child"),
  ];
  return (
    <span className="family-group" aria-hidden="true">
      {people.map((kind, index) => (
        <span key={index} className={`member member-${kind}`}>
          {theme === "2" ? (
            <Silhouette familyNumber={family.familyNumber} />
          ) : (
            <Person familyNumber={family.familyNumber} cast={CASTS[theme]} />
          )}
        </span>
      ))}
    </span>
  );
}

/** The family shown above a confirmation sheet. */
export function FamilyArt({ family }: { family: SceneFamily }) {
  const theme = useTheme();
  return theme === "2" ? (
    <FamilyStand family={family} />
  ) : (
    <FamilyPeek family={family} cast={CASTS[theme]} />
  );
}
