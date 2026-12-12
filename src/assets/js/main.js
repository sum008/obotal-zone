/**
 * Main Entry Point
 * Initializes all components and handles global events
 */

import "./theme.js";
import "./navigation.js";
import "./search.js";
import "./mermaid-init.js";
import "./code-blocks.js";
import { init as initKatex } from "./katex-init.js";
import { loadNotesIndex } from "./search-utils.js";

(function () {
  "use strict";

  function init() {
    initKatex();
    injectShortcutsHelp();
    loadNotesIndex();
  }

  function injectShortcutsHelp() {
    if (document.querySelector(".shortcuts-help")) return;

    const help = document.createElement("div");
    help.className = "shortcuts-help";
    help.setAttribute("role", "dialog");
    help.setAttribute("aria-label", "Keyboard shortcuts");
    help.setAttribute("aria-modal", "true");
    help.innerHTML = `
      <div class="shortcuts-help-overlay"></div>
      <div class="shortcuts-help-content">
        <div class="shortcuts-help-header">
          <h2 class="shortcuts-help-title">Keyboard Shortcuts</h2>
          <button type="button" class="shortcuts-help-close" aria-label="Close keyboard shortcuts">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        <div class="shortcuts-help-grid">
          <div class="shortcuts-help-item">
            <kbd class="shortcuts-help-key">/</kbd>
            <span class="shortcuts-help-desc">Open search</span>
          </div>
          <div class="shortcuts-help-item">
            <kbd class="shortcuts-help-key">j</kbd>
            <span class="shortcuts-help-desc">Next note</span>
          </div>
          <div class="shortcuts-help-item">
            <kbd class="shortcuts-help-key">k</kbd>
            <span class="shortcuts-help-desc">Previous note</span>
          </div>
          <div class="shortcuts-help-item">
            <kbd class="shortcuts-help-key">h</kbd>
            <span class="shortcuts-help-desc">Go home</span>
          </div>
          <div class="shortcuts-help-item">
            <kbd class="shortcuts-help-key">t</kbd>
            <span class="shortcuts-help-desc">Toggle theme</span>
          </div>
          <div class="shortcuts-help-item">
            <kbd class="shortcuts-help-key">?</kbd>
            <span class="shortcuts-help-desc">Show this help</span>
          </div>
          <div class="shortcuts-help-item">
            <kbd class="shortcuts-help-key">Esc</kbd>
            <span class="shortcuts-help-desc">Close modals</span>
          </div>
        </div>
      </div>
    `;
    help
      .querySelector(".shortcuts-help-close")
      ?.addEventListener("click", () => {
        window.Navigation?.closeAllModals();
      });
    document.body.appendChild(help);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
