import { useState, useEffect } from "react";

/* Drop-in replacement for useState that reads from localStorage on first
   render and writes to it on every change. Used wherever a piece of state
   needs to survive a hard refresh (tasks, pomodoro stats, sort order...). */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* localStorage unavailable (private mode, quota, etc.) — fail silently */
    }
  }, [key, value]);

  return [value, setValue];
}
