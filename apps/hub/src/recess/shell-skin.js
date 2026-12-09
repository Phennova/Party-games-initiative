/**
 * Shell selection for the authenticated Forge interface.
 *
 * Recess is the default shell (ADR-0008). The Figma shell stays reachable through an explicit
 * `?shell=figma` query until its removal milestone, so the two can be compared and the legacy
 * regression suite keeps a path to run against.
 */
export const SHELL_SKINS = Object.freeze(["recess", "figma"]);
export const DEFAULT_SHELL_SKIN = "recess";

export function resolveShellSkin(search = "") {
  const requested = new URLSearchParams(search).get("shell");
  return SHELL_SKINS.includes(requested) ? requested : DEFAULT_SHELL_SKIN;
}

/** Recess is designed light-first; the Figma shell keeps its original dark default. */
export function defaultThemeForSkin(skin) {
  return skin === "recess" ? "light" : "dark";
}

/** A stored preference always wins over the skin default; unknown values are ignored. */
export function resolveInitialTheme(storedTheme, skin) {
  return storedTheme === "light" || storedTheme === "dark" ? storedTheme : defaultThemeForSkin(skin);
}
