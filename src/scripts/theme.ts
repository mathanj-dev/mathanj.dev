/**
 * Theme toggle behaviour. The theme follows the OS ("system") until the
 * visitor picks one; the choice is stored in localStorage under "theme".
 * BaseLayout's inline <head> snippet applies a stored choice before first
 * paint; this module only handles changes after load.
 */
export type ThemeMode = "system" | "light" | "dark";

const STORAGE_KEY = "theme";
const ORDER: readonly ThemeMode[] = ["system", "light", "dark"];
const LABELS: Record<ThemeMode, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

export function readMode(): ThemeMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

export function nextMode(mode: ThemeMode): ThemeMode {
  return ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length] ?? "system";
}

function applyMode(mode: ThemeMode): void {
  const root = document.documentElement;
  if (mode === "system") delete root.dataset.theme;
  else root.dataset.theme = mode;

  for (const button of document.querySelectorAll<HTMLButtonElement>(
    "[data-theme-toggle]",
  )) {
    const next = nextMode(mode);
    button.dataset.mode = mode;
    button.setAttribute(
      "aria-label",
      `Colour theme: ${LABELS[mode]}. Switch to ${LABELS[next]}.`,
    );
    button.title = `Theme: ${LABELS[mode]}`;
  }
}

function saveMode(mode: ThemeMode): void {
  try {
    if (mode === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Storage blocked: the choice lasts for this page view only.
  }
}

export function initThemeToggle(): void {
  applyMode(readMode());

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!target.closest("[data-theme-toggle]")) return;
    const mode = nextMode(readModeFromDom());
    saveMode(mode);
    applyMode(mode);
  });

  // Keep other open tabs in step with a change made here.
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === null) applyMode(readMode());
  });
}

/** The mode on screen, which can differ from storage if storage is blocked. */
function readModeFromDom(): ThemeMode {
  const theme = document.documentElement.dataset.theme;
  return theme === "light" || theme === "dark" ? theme : "system";
}
