import { useCallback, useEffect, useState } from "react";

import type { Lang } from "@/lib/api";

export type Preferences = {
  defaultLanguage: Lang;
  autoSpeak: boolean;
  voiceRate: number;
};

const PREFS_KEY = "souty_prefs";
const PREFS_EVENT = "souty:prefs";

export const DEFAULT_PREFERENCES: Preferences = {
  defaultLanguage: "derja",
  autoSpeak: true,
  voiceRate: 1,
};

export function readPreferences(): Preferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) } : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function writePreferences(prefs: Preferences) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Storage can be blocked (private mode) — preferences just won't persist.
  }
  window.dispatchEvent(new Event(PREFS_EVENT));
}

export function usePreferences() {
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFERENCES);

  useEffect(() => {
    const sync = () => setPrefs(readPreferences());
    sync();
    window.addEventListener(PREFS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PREFS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const update = useCallback((patch: Partial<Preferences>) => {
    writePreferences({ ...readPreferences(), ...patch });
  }, []);

  return [prefs, update] as const;
}
