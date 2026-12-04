export const THEME_STORAGE_KEY = "portfolio-theme";

// Apply the saved mode before React or the first paint.
export const THEME_BOOTSTRAP = `try {
  if (localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)}) === "dark") {
    document.documentElement.dataset.theme = "dark";
  }
} catch {}`;
