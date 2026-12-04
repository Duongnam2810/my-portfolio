"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/src/lib/theme";

function isDark() {
  return document.documentElement.dataset.theme === "dark";
}

function subscribe(onChange: () => void) {
  const root = document.documentElement;
  const observer = new MutationObserver(onChange);
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  function restoreTheme() {
    try {
      root.dataset.theme = localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
    } catch {
      // Keep the current theme when browser storage is unavailable.
    }
  }

  function handleStorage(event: StorageEvent) {
    if (event.key === THEME_STORAGE_KEY || event.key === null) restoreTheme();
  }

  window.addEventListener("storage", handleStorage);
  window.addEventListener("pageshow", restoreTheme);
  return () => {
    observer.disconnect();
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("pageshow", restoreTheme);
  };
}

function toggleTheme() {
  const theme = isDark() ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The switch still works for the current page.
  }
}

export default function ThemeToggle({ label, lightHint, darkHint }: {
  label: string;
  lightHint: string;
  darkHint: string;
}) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  return (
    <button type="button" className="mgn-theme-toggle" aria-label={label} aria-pressed={dark}
      title={dark ? lightHint : darkHint} onClick={toggleTheme}>
      <svg className="mgn-theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.6 14.2A8.8 8.8 0 0 1 9.8 3.4 8.8 8.8 0 1 0 20.6 14.2Z" />
      </svg>
      <svg className="mgn-theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path strokeLinecap="round" d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" />
      </svg>
    </button>
  );
}
