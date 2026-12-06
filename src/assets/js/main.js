/**
 * Main Entry Point
 * Initializes all components and handles global events
 */

// Import all modules (Vite will bundle these)
import './theme.js';
import './navigation.js';
import './search.js';
import './mermaid-init.js';
import './code-blocks.js';

// Global initialization
(function() {
  'use strict';

  function init() {
    // Register service worker for offline support (Phase 3)
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {
          // SW registration failed, continue without offline support
        });
      });
    }

    // Add keyboard shortcut help modal to page
    injectShortcutsHelp();

    // Preload random note index
    preloadNotesIndex();

    // Add reading progress bar
    injectReadingProgress();

    // Add back to top button
    injectBackToTop();

    // Add random note button
    injectRandomNoteButton();
  }

  function injectShortcutsHelp() {
    if (document.querySelector('.shortcuts-help')) return;

    const help = document.createElement('div');
    help.className = 'shortcuts-help';
    help.innerHTML = `
      <div class="shortcuts-help-overlay"></div>
      <div class="shortcuts-help-content">
        <h2 class="shortcuts-help-title">Keyboard Shortcuts</h2>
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
    document.body.appendChild(help);
  }

  function injectReadingProgress() {
    if (document.querySelector('.reading-progress')) return;

    const progress = document.createElement('div');
    progress.className = 'reading-progress';
    progress.setAttribute('role', 'progressbar');
    progress.setAttribute('aria-label', 'Reading progress');
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', '100');
    document.body.appendChild(progress);
  }

  function injectBackToTop() {
    if (document.querySelector('.back-to-top')) return;

    const btn = document.createElement('button');
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M18 15l-6-6-6 6"></path>
      </svg>
    `;
    document.body.appendChild(btn);
  }

  function injectRandomNoteButton() {
    if (document.querySelector('.random-note-btn')) return;

    const btn = document.createElement('button');
    btn.className = 'random-note-btn';
    btn.setAttribute('aria-label', 'Random note');
    btn.title = 'Random note (surprise me!)';
    btn.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
      </svg>
    `;
    document.body.appendChild(btn);
  }

  async function preloadNotesIndex() {
    try {
      const pathPrefix = document.documentElement.dataset.pathPrefix || '/';
      const response = await fetch(`${pathPrefix}notes.json`);
      if (response.ok) {
        // Cache for random note feature
        window.__notesIndex = await response.json();
      }
    } catch (err) {
      // Index not available yet, will load on demand
    }
  }

  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();