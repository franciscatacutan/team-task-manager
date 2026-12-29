import { useEffect, useSyncExternalStore } from "react";

type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "team-task-manager.theme";

const PREFERENCE_CHANGED = "team-task-manager:theme-changed";

// Keep a stable snapshot for all consumers when the browser rejects a write.
let temporary: { theme: ThemePreference } | undefined;

function getPreference() {
  if (temporary) return temporary;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isThemePreference(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    temporary = undefined;
    onChange();
  }

  window.addEventListener(PREFERENCE_CHANGED, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(PREFERENCE_CHANGED, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function setTheme(theme: ThemePreference) {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
    temporary = undefined;
  } catch {
    temporary = { theme };
  }
  window.dispatchEvent(new Event(PREFERENCE_CHANGED));
  return !temporary;
}

export function useThemePreference() {
  const snapshot = useSyncExternalStore(subscribe, getPreference);
  const isTemporary = typeof snapshot === "object";
  const theme = isTemporary ? snapshot.theme : snapshot;

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    const applyTheme = () => {
      root.classList.toggle(
        "dark",
        theme === "dark" || (theme === "system" && media?.matches === true),
      );
    };

    applyTheme();
    if (theme !== "system") return;

    media?.addEventListener?.("change", applyTheme);
    return () => media?.removeEventListener?.("change", applyTheme);
  }, [theme]);

  return { theme, setTheme, isTemporary };
}

function isThemePreference(value: string | null): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}
