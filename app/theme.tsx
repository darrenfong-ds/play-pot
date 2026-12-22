"use client";

import { useEffect, useSyncExternalStore } from "react";
import { AuraScene, FamilyMark, FamilyStand } from "./aura-scene";
import { FamilyFace, FamilyPeek, PotScene } from "./pot-scene";
import { THEME_CLASS, THEME_KEY } from "./theme-key";

// Theme 1 is the big blue pot, Theme 2 the aura. The choice belongs to this
// phone. A class on <html> carries it, set before the first paint in layout.tsx.
type Theme = "1" | "2";

const BROWSER_BAR: Record<Theme, string> = { "1": "#121b45", "2": "#07050e" };
const listeners = new Set<() => void>();

function currentTheme(): Theme {
  return document.documentElement.classList.contains(THEME_CLASS) ? "1" : "2";
}

function show(theme: Theme) {
  document.documentElement.classList.toggle(THEME_CLASS, theme === "1");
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
    if (event.key === THEME_KEY) show(event.newValue === "1" ? "1" : "2");
  };
  listeners.add(listener);
  window.addEventListener("storage", follow);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", follow);
  };
}

function useTheme() {
  return useSyncExternalStore<Theme>(subscribe, currentTheme, () => "2");
}

export function ThemeSwitch() {
  const theme = useTheme();
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", BROWSER_BAR[theme]);
  }, [theme]);

  return (
    <div className="theme-switch" role="group" aria-label="Theme">
      {(["1", "2"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={theme === option}
          onClick={() => choose(option)}
        >
          Theme {option}
        </button>
      ))}
    </div>
  );
}

export type SceneFamily = Parameters<typeof AuraScene>[0]["families"][number];

export function Scene(props: Parameters<typeof AuraScene>[0]) {
  return useTheme() === "1" ? (
    <PotScene families={props.families} pax={props.pax} normal={props.normal} />
  ) : (
    <AuraScene {...props} />
  );
}

/** One small figure, so a card can be matched to its people in the scene. */
export function FamilyBadge({ familyNumber }: { familyNumber: number }) {
  return useTheme() === "1" ? (
    <FamilyFace familyNumber={familyNumber} />
  ) : (
    <FamilyMark familyNumber={familyNumber} />
  );
}

/** The family shown above a confirmation sheet. */
export function FamilyArt({ family }: { family: SceneFamily }) {
  return useTheme() === "1" ? <FamilyPeek family={family} /> : <FamilyStand family={family} />;
}
