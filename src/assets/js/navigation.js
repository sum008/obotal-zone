/**
 * Navigation & Mobile Interactions
 * Handles mobile menu, TOC bottom sheet, keyboard shortcuts, and guarded swipe navigation
 */

import { loadNotesIndex } from "./search-utils.js";

(function () {
  "use strict";

  // State
  let tocSheetOpen = false;
  let shortcutsHelpOpen = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;
  let touchStartScrollX = 0;
  let isMultiTouch = false;
  let touchIgnored = false;

  // Elements
  let tocTrigger = null;
  let tocSheet = null;
  let tocCloseBtn = null;
  let backToTopBtn = null;
  let randomNoteBtn = null;
  let readingProgress = null;

  function init() {
    cacheElements();
    setupTOCSheet();
    setupBackToTop();
    setupRandomNote();
    setupReadingProgress();
    setupKeyboardShortcuts();
    setupShortcutsHelpModal();
    setupSwipeNavigation();
    setupTOCHighlight();
  }

  function cacheElements() {
    tocTrigger = document.querySelector("[data-toc-trigger]");
    tocSheet = document.querySelector(".mobile-toc-sheet");
    tocCloseBtn = document.querySelector(".mobile-toc-close");
    backToTopBtn = document.querySelector(".back-to-top");
    randomNoteBtn = document.querySelector(".random-note-btn");
    readingProgress = document.querySelector(".reading-progress");
  }

  // ---- TOC Bottom Sheet & Sidebar ----
  function setupTOCSheet() {
    const tocSidebarNav = document.querySelector(".toc-sidebar-nav");
    const mobileTocNav = document.querySelector(".mobile-toc-nav");
    if (!tocSidebarNav && !mobileTocNav) return;

    const headings = Array.from(
      document.querySelectorAll(".prose h2, .prose h3"),
    );
    if (headings.length === 0) {
      const tocSidebar = document.querySelector(".toc-sidebar");
      if (tocSidebar) tocSidebar.style.display = "none";
      return;
    }

    const tocContainers = [];
    if (tocSidebarNav) tocContainers.push(tocSidebarNav);
    if (mobileTocNav) tocContainers.push(mobileTocNav);

    tocContainers.forEach((container) => {
      const list = document.createElement("ul");
      list.className = "toc-list";

      headings.forEach((heading) => {
        const item = document.createElement("li");
        item.className = `toc-item toc-level-${heading.tagName.toLowerCase()}`;
        const link = document.createElement("a");
        const title = heading.cloneNode(true);
        title.querySelector(".heading-anchor")?.remove();
        link.className = "toc-link";
        link.href = `#${heading.id}`;
        link.textContent = title.textContent
          .replace(/\\\((.*?)\\\)/g, "$1")
          .trim();
        item.appendChild(link);
        list.appendChild(item);
      });

      container.replaceChildren(list);
    });

    if (tocTrigger && tocSheet) {
      tocTrigger.addEventListener("click", openTOCSheet);
      tocCloseBtn?.addEventListener("click", closeTOCSheet);
      tocSheet.querySelectorAll(".mobile-toc-nav a").forEach((link) => {
        link.addEventListener("click", closeTOCSheet);
      });

      tocSheet.addEventListener("click", (e) => {
        if (e.target === tocSheet) closeTOCSheet();
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && tocSheetOpen) closeTOCSheet();
      });
    }
  }

  function openTOCSheet() {
    if (!tocSheet) return;
    tocSheetOpen = true;
    tocSheet.classList.add("open");
    document.body.style.overflow = "hidden";
    tocTrigger?.setAttribute("aria-expanded", "true");
  }

  function closeTOCSheet() {
    if (!tocSheet) return;
    tocSheetOpen = false;
    tocSheet.classList.remove("open");
    document.body.style.overflow = "";
    tocTrigger?.setAttribute("aria-expanded", "false");
  }

  // ---- Back to Top ----
  function setupBackToTop() {
    if (!backToTopBtn) return;

    window.addEventListener(
      "scroll",
      throttle(() => {
        if (window.scrollY > 300) {
          backToTopBtn.classList.add("visible");
        } else {
          backToTopBtn.classList.remove("visible");
        }
      }, 100),
      { passive: true },
    );

    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ---- Random Note ----
  function setupRandomNote() {
    if (!randomNoteBtn) return;

    randomNoteBtn.addEventListener("click", async () => {
      try {
        const notes = await loadNotesIndex();
        if (notes.length > 0) {
          const currentPath = window.location.pathname;
          const candidates = notes.filter((n) => n.url !== currentPath);
          const pool = candidates.length > 0 ? candidates : notes;
          const random = pool[Math.floor(Math.random() * pool.length)];
          window.location.href = random.url;
        }
      } catch (err) {
        console.error("Random note failed:", err);
      }
    });
  }

  // ---- Reading Progress ----
  function setupReadingProgress() {
    if (!readingProgress) return;

    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
      readingProgress.style.transform = `scaleX(${progress})`;
      readingProgress.setAttribute(
        "aria-valuenow",
        String(Math.round(progress * 100)),
      );
    };

    window.addEventListener("scroll", throttle(updateProgress, 50), {
      passive: true,
    });
    updateProgress();
  }

  // ---- Keyboard Shortcuts ----
  function setupKeyboardShortcuts() {
    document.addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isInputFocused()) return;

      switch (e.key) {
        case "/":
          e.preventDefault();
          openSearchModal();
          break;
        case "j":
          navigateNext();
          break;
        case "k":
          navigatePrev();
          break;
        case "h":
          goHome();
          break;
        case "?":
          e.preventDefault();
          toggleShortcutsHelp();
          break;
        case "Escape":
          closeAllModals();
          break;
      }
    });
  }

  function setupShortcutsHelpModal() {
    document.addEventListener("click", (e) => {
      const help = document.querySelector(".shortcuts-help");
      if (!help || !shortcutsHelpOpen) return;
      if (
        e.target === help ||
        e.target.classList.contains("shortcuts-help-overlay")
      ) {
        closeAllModals();
      }
    });
  }

  function isInputFocused() {
    const active = document.activeElement;
    return (
      active &&
      (active.tagName === "INPUT" ||
        active.tagName === "TEXTAREA" ||
        active.tagName === "SELECT" ||
        active.isContentEditable)
    );
  }

  function openSearchModal() {
    if (window.Search?.open) {
      window.Search.open();
      return;
    }
    const modal = document.querySelector(".search-modal");
    const input = modal?.querySelector(".search-modal-input");
    if (modal && input) {
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => input.focus());
    }
  }

  function navigateNext() {
    const nextLink = document.querySelector(".nav-link.next");
    if (nextLink) window.location.href = nextLink.href;
  }

  function navigatePrev() {
    const prevLink = document.querySelector(".nav-link.prev");
    if (prevLink) window.location.href = prevLink.href;
  }

  function goHome() {
    window.location.href = document.documentElement.dataset.pathPrefix || "/";
  }

  function toggleShortcutsHelp() {
    const help = document.querySelector(".shortcuts-help");
    if (help) {
      shortcutsHelpOpen = !shortcutsHelpOpen;
      help.classList.toggle("open", shortcutsHelpOpen);
      document.body.style.overflow = shortcutsHelpOpen ? "hidden" : "";
    }
  }

  function closeAllModals() {
    if (window.Search?.close) {
      window.Search.close();
    }
    document
      .querySelectorAll(".search-modal, .shortcuts-help, .mobile-toc-sheet")
      .forEach((el) => {
        el.classList.remove("open");
      });
    document.querySelectorAll("[data-search-trigger]").forEach((trigger) => {
      trigger.setAttribute("aria-expanded", "false");
    });
    document.body.style.overflow = "";
    shortcutsHelpOpen = false;
    tocSheetOpen = false;
    tocTrigger?.setAttribute("aria-expanded", "false");
  }

  // ---- Swipe Navigation (Mobile, strictly guarded against scroll & zoom) ----
  function isZoomedIn() {
    if (window.visualViewport && window.visualViewport.scale > 1.05) {
      return true;
    }
    return false;
  }

  function isInsideHorizontallyScrollable(target) {
    if (!target || typeof target.closest !== "function") return false;
    if (
      target.closest(
        "pre, code, table, .mermaid, .code-block-wrapper, .katex-display, input, textarea, select",
      )
    ) {
      return true;
    }
    let el = target;
    while (el && el !== document.documentElement) {
      if (el.scrollWidth > el.clientWidth + 2) {
        const overflowX = window.getComputedStyle(el).overflowX;
        if (overflowX === "auto" || overflowX === "scroll") {
          return true;
        }
      }
      el = el.parentElement;
    }
    return false;
  }

  function isAnyModalOpen() {
    return Boolean(
      document.querySelector(
        ".search-modal.open, .shortcuts-help.open, .mobile-toc-sheet.open",
      ),
    );
  }

  function setupSwipeNavigation() {
    document.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length > 1) {
          isMultiTouch = true;
          touchIgnored = true;
          return;
        }
        if (window.innerWidth > 768 || isZoomedIn() || isAnyModalOpen()) {
          touchIgnored = true;
          return;
        }
        if (isInsideHorizontallyScrollable(e.target)) {
          touchIgnored = true;
          return;
        }

        isMultiTouch = false;
        touchIgnored = false;
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
        touchStartTime = Date.now();
        touchStartScrollX = window.scrollX;
      },
      { passive: true },
    );

    document.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length > 1) {
          isMultiTouch = true;
          touchIgnored = true;
        }
      },
      { passive: true },
    );

    document.addEventListener(
      "touchend",
      (e) => {
        if (e.touches.length > 0) {
          isMultiTouch = true;
          return;
        }
        if (touchIgnored || isMultiTouch || isZoomedIn() || isAnyModalOpen()) {
          isMultiTouch = false;
          touchIgnored = false;
          return;
        }

        const selection = window.getSelection()?.toString().trim();
        if (selection && selection.length > 0) return;

        // If the viewport itself scrolled horizontally during the touch, never navigate
        if (Math.abs(window.scrollX - touchStartScrollX) > 2) return;

        const elapsed = Date.now() - touchStartTime;
        if (elapsed > 450) return;

        const touchEndX = e.changedTouches[0].screenX;
        const touchEndY = e.changedTouches[0].screenY;
        handleSwipe(touchEndX, touchEndY);
      },
      { passive: true },
    );

    document.addEventListener(
      "touchcancel",
      () => {
        isMultiTouch = false;
        touchIgnored = true;
      },
      { passive: true },
    );
  }

  function handleSwipe(touchEndX, touchEndY) {
    const diffX = touchStartX - touchEndX;
    const diffY = touchStartY - touchEndY;
    const threshold = Math.max(100, Math.round(window.innerWidth * 0.28));
    const maxVertical = 50;

    if (
      Math.abs(diffX) >= threshold &&
      Math.abs(diffY) <= maxVertical &&
      Math.abs(diffX) > Math.abs(diffY) * 2.5
    ) {
      if (diffX > 0) {
        navigateNext();
      } else {
        navigatePrev();
      }
    }
  }

  // ---- TOC Active Link Highlight ----
  function setupTOCHighlight() {
    const tocLinks = document.querySelectorAll(".toc-sidebar-nav .toc-link");
    if (tocLinks.length === 0) return;

    const headings = Array.from(
      document.querySelectorAll(".prose h2, .prose h3"),
    ).filter((h) => h.id);
    if (headings.length === 0) return;

    const updateActive = () => {
      const scrollPos = window.scrollY + 110;
      let activeId = headings[0].id;

      for (let i = headings.length - 1; i >= 0; i--) {
        const top = headings[i].getBoundingClientRect().top + window.scrollY;
        if (top <= scrollPos) {
          activeId = headings[i].id;
          break;
        }
      }

      tocLinks.forEach((link) => {
        link.classList.toggle(
          "active",
          link.getAttribute("href") === `#${activeId}`,
        );
      });
    };

    window.addEventListener("scroll", throttle(updateActive, 50), {
      passive: true,
    });
    updateActive();
  }

  // ---- Utility ----
  function throttle(fn, limit) {
    let inThrottle;
    return function (...args) {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.Navigation = {
    openTOCSheet,
    closeTOCSheet,
    openSearchModal,
    closeAllModals,
  };
})();
