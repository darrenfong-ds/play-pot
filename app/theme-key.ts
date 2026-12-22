// Shared by the server layout and the switch, so both read the same choice.
export const THEME_KEY = "play-pot.theme";

/**
 * The classes each theme puts on <html>. Theme 2 is globals.css alone; Theme 1
 * adds its own sheet, and Themes 3 and 4 build on Theme 1. An unknown or missing
 * choice opens Theme 1.
 */
export const THEME_CLASSES = {
  "1": "theme-1",
  "2": "",
  "3": "theme-1 theme-3",
  "4": "theme-1 theme-4",
} as const;

export type Theme = keyof typeof THEME_CLASSES;

export function asTheme(value: string | null): Theme {
  return value === "2" || value === "3" || value === "4" ? value : "1";
}

/** Runs before the first paint, so no theme flashes another one's colours. */
export const THEME_BOOT = `{let t;try{t=localStorage.getItem("${THEME_KEY}")}catch{}document.documentElement.className=t==="2"?"":t==="3"?"${THEME_CLASSES["3"]}":t==="4"?"${THEME_CLASSES["4"]}":"${THEME_CLASSES["1"]}"}`;

export const MOTION_KEY = "play-pot.motion";

/** Also before the first paint, so nothing moves on a phone that chose stillness. */
export const MOTION_BOOT = `try{if(localStorage.getItem("${MOTION_KEY}")==="off")document.documentElement.dataset.motion="off"}catch{}`;
