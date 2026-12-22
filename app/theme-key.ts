// Shared by the server layout and the switch, so both read the same choice.
export const THEME_KEY = "play-pot.theme";
export const THEME_CLASS = "theme-1";

/** Runs before the first paint, so Theme 1 never flashes dark on opening. */
export const THEME_BOOT = `try{if(localStorage.getItem("${THEME_KEY}")==="1")document.documentElement.classList.add("${THEME_CLASS}")}catch{}`;
