/**
 * Theme Management
 * Handles dark/light mode with system preference detection and localStorage persistence
 */

(function () {
  "use strict";

  const THEME_KEY = "obotal-theme";
  const DARK_CLASS = "dark";
  const LIGHT_CLASS = "light";

  // Theme toggle button
  let themeToggle = null;
  const html = document.documentElement;

  function init() {
    themeToggle = document.querySelector(".theme-toggle");
    if (!themeToggle) return;

    // Apply saved theme or detect system preference
    applyTheme(getInitialTheme());

    // Listen for toggle clicks
    themeToggle.addEventListener("click", toggleTheme);

    // Listen for system theme changes
    if (window.matchMedia) {
      window
        .matchMedia("(prefers-color-scheme: dark)")
        .addEventListener("change", (e) => {
          // Only auto-switch if user hasn't explicitly chosen
          if (!localStorage.getItem(THEME_KEY)) {
            applyTheme(e.matches ? DARK_CLASS : LIGHT_CLASS);
          }
        });
    }

    // Keyboard shortcut: 't' key toggles theme
    document.addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "t" && !isInputFocused()) {
        e.preventDefault();
        toggleTheme();
      }
    });
  }

  function getInitialTheme() {
    // Check localStorage first
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved;

    // Check system preference
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return DARK_CLASS;
    }

    // Default to dark (as per requirements)
    return DARK_CLASS;
  }

  function applyTheme(theme) {
    html.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);

    // Update toggle button aria-label
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === DARK_CLASS ? "Switch to light mode" : "Switch to dark mode",
      );
    }

    // Dispatch custom event for other components
    window.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
  }

  function toggleTheme() {
    const current = html.getAttribute("data-theme") || DARK_CLASS;
    const next = current === DARK_CLASS ? LIGHT_CLASS : DARK_CLASS;
    applyTheme(next);
  }

  function isInputFocused() {
    const active = document.activeElement;
    return (
      active &&
      (active.tagName === "INPUT" ||
        active.tagName === "TEXTAREA" ||
        active.isContentEditable)
    );
  }

  // Initialize when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Expose for manual control
  window.ThemeManager = {
    getTheme: () => html.getAttribute("data-theme") || DARK_CLASS,
    setTheme: applyTheme,
    toggle: toggleTheme,
  };
})();
