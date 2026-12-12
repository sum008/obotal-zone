/**
 * Search modal, desktop header search dropdown, and dedicated /search/ page.
 */

import {
  escapeHtml,
  loadNotesIndex,
  renderResultMarkup,
  searchNotes,
} from "./search-utils.js";

(function () {
  "use strict";

  let searchModal = null;
  let searchInput = null;
  let searchResults = null;
  let searchCloseButton = null;
  let searchIndex = null;
  let modalDebounceTimer = null;

  function init() {
    cacheElements();
    setupModalListeners();
    setupHeaderSearch();
    setupSearchPage();
    loadNotesIndex().then((data) => {
      searchIndex = data;
    });
  }

  function cacheElements() {
    searchModal = document.querySelector(".search-modal");
    searchInput = document.querySelector(".search-modal-input");
    searchResults = document.querySelector(".search-modal-results");
    searchCloseButton = document.querySelector(".search-modal-close");
  }

  function setupModalListeners() {
    document.querySelectorAll("[data-search-trigger]").forEach((trigger) => {
      trigger.addEventListener("click", () => openSearchModal());
    });

    if (!searchInput || !searchModal) return;

    searchInput.addEventListener("input", (e) => {
      clearTimeout(modalDebounceTimer);
      modalDebounceTimer = setTimeout(() => {
        performModalSearch(e.target.value);
      }, 100);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && searchModal.classList.contains("open")) {
        closeSearchModal();
      }
    });

    searchModal.addEventListener("click", (e) => {
      if (
        e.target === searchModal ||
        e.target.classList.contains("search-modal-overlay")
      ) {
        closeSearchModal();
      }
    });

    searchCloseButton?.addEventListener("click", closeSearchModal);

    bindArrowNavigation(
      searchInput,
      () => searchResults,
      ".search-modal-result",
      () => {
        closeSearchModal();
      },
    );
  }

  function setupHeaderSearch() {
    const container = document.querySelector(".header-search");
    const input = document.querySelector(".header-search-input");
    if (!container || !input) return;

    const dropdown = document.createElement("div");
    dropdown.className = "header-search-dropdown";
    dropdown.setAttribute("role", "listbox");
    dropdown.setAttribute("aria-label", "Quick search results");
    container.appendChild(dropdown);

    let timer = null;

    function hideDropdown() {
      dropdown.classList.remove("open");
      dropdown.innerHTML = "";
    }

    async function runHeaderSearch(query) {
      const trimmed = query.trim();
      if (!trimmed) {
        hideDropdown();
        return;
      }

      const index = searchIndex || (await loadNotesIndex());
      searchIndex = index;
      const matches = searchNotes(index, trimmed, { limit: 6 });

      if (matches.length === 0) {
        dropdown.innerHTML = `<div class="header-search-empty">No results for "${escapeHtml(trimmed)}"</div>`;
      } else {
        const pathPrefix = document.documentElement.dataset.pathPrefix || "/";
        const itemsHtml = matches
          .map(
            (note) => `
              <a href="${escapeHtml(note.url)}" class="header-search-item" role="option">
                <span class="header-search-item-title">${escapeHtml(note.title)}</span>
                <span class="header-search-item-subject">${escapeHtml(note.subjectLabel || note.subject)}</span>
              </a>
            `,
          )
          .join("");
        dropdown.innerHTML = `${itemsHtml}<a href="${escapeHtml(`${pathPrefix}search/?q=${encodeURIComponent(trimmed)}`)}" class="header-search-all">View all results in Search →</a>`;
      }
      dropdown.classList.add("open");
    }

    input.addEventListener("input", (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => runHeaderSearch(e.target.value), 100);
    });

    input.addEventListener("focus", () => {
      if (input.value.trim()) {
        runHeaderSearch(input.value);
      }
    });

    input.addEventListener("keydown", (e) => {
      const items = dropdown.querySelectorAll(
        ".header-search-item, .header-search-all",
      );
      const activeIndex = Array.from(items).findIndex((el) =>
        el.classList.contains("focused"),
      );

      if (e.key === "ArrowDown" && items.length > 0) {
        e.preventDefault();
        focusItem(
          items,
          activeIndex < 0 ? 0 : (activeIndex + 1) % items.length,
        );
      } else if (e.key === "ArrowUp" && items.length > 0) {
        e.preventDefault();
        focusItem(items, activeIndex <= 0 ? items.length - 1 : activeIndex - 1);
      } else if (e.key === "Enter") {
        const focused = items[activeIndex];
        if (focused) {
          e.preventDefault();
          window.location.href = focused.href;
        } else if (input.value.trim()) {
          e.preventDefault();
          const pathPrefix = document.documentElement.dataset.pathPrefix || "/";
          window.location.href = `${pathPrefix}search/?q=${encodeURIComponent(input.value.trim())}`;
        }
      } else if (e.key === "Escape") {
        hideDropdown();
        input.blur();
      }
    });

    document.addEventListener("click", (e) => {
      if (!container.contains(e.target)) {
        hideDropdown();
      }
    });
  }

  function setupSearchPage() {
    const input = document.getElementById("search-input");
    const results = document.getElementById("search-results");
    if (!input || !results) return;

    const filters = document.querySelectorAll(".search-filter");
    let currentFilter = "all";
    let debounceTimer = null;
    let pageNotesIndex = null;

    const initialQuery =
      new URLSearchParams(window.location.search).get("q") || "";
    if (initialQuery) {
      input.value = initialQuery;
    }

    function renderEmptyPrompt() {
      results.innerHTML = `
        <div class="search-empty">
          <svg class="empty-state-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="M21 21l-4.35-4.35"></path>
          </svg>
          <p class="empty-state-title">Start searching...</p>
          <p class="empty-state-desc">Type above to find notes by title, content, tags, or subject</p>
        </div>
      `;
    }

    async function performPageSearch(query) {
      if (!query.trim()) {
        renderEmptyPrompt();
        return;
      }

      if (!pageNotesIndex) {
        pageNotesIndex = searchIndex || (await loadNotesIndex());
        searchIndex = pageNotesIndex;
      }

      const scored = searchNotes(pageNotesIndex, query, {
        subjectFilter: currentFilter,
        limit: 25,
      });

      if (scored.length === 0) {
        results.innerHTML = `
          <div class="search-empty">
            <svg class="empty-state-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="M21 21l-4.35-4.35"></path>
            </svg>
            <p class="empty-state-title">No results for "<strong>${escapeHtml(query)}</strong>"</p>
            <p class="empty-state-desc">Try different keywords or adjust filters</p>
          </div>
        `;
        return;
      }

      results.innerHTML = scored
        .map((note) => renderResultMarkup(note, query, "search-result"))
        .join("");
    }

    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        filters.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");
        currentFilter = btn.dataset.filter || "all";
        if (input.value.trim()) {
          performPageSearch(input.value);
        }
      });
    });

    input.addEventListener("input", (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => performPageSearch(e.target.value), 100);
    });

    bindArrowNavigation(
      input,
      () => results,
      ".search-result",
      () => {
        input.value = "";
        performPageSearch("");
      },
    );

    loadNotesIndex().then((data) => {
      pageNotesIndex = data;
      searchIndex = data;
      if (input.value.trim()) {
        performPageSearch(input.value);
      }
    });

    input.focus();
  }

  function bindArrowNavigation(inputEl, getContainer, itemSelector, onEscape) {
    inputEl.addEventListener("keydown", (e) => {
      const container = getContainer();
      if (!container) return;

      const items = container.querySelectorAll(itemSelector);
      const activeIndex = Array.from(items).findIndex((el) =>
        el.classList.contains("focused"),
      );

      if (e.key === "ArrowDown" && items.length > 0) {
        e.preventDefault();
        focusItem(
          items,
          activeIndex < 0 ? 0 : (activeIndex + 1) % items.length,
        );
      } else if (e.key === "ArrowUp" && items.length > 0) {
        e.preventDefault();
        focusItem(items, activeIndex <= 0 ? items.length - 1 : activeIndex - 1);
      } else if (e.key === "Enter") {
        const focused = items[activeIndex] || items[0];
        if (focused) {
          e.preventDefault();
          window.location.href = focused.href;
        }
      } else if (e.key === "Escape") {
        onEscape?.();
      }
    });
  }

  async function performModalSearch(query) {
    if (!searchResults) return;

    if (!query.trim()) {
      searchResults.innerHTML = "";
      return;
    }

    if (!searchIndex) {
      searchIndex = await loadNotesIndex();
    }

    const scored = searchNotes(searchIndex, query, { limit: 10 });
    if (scored.length === 0) {
      searchResults.innerHTML = `
        <div class="search-modal-empty">
          <p>No results found for "<strong>${escapeHtml(query)}</strong>"</p>
          <p class="empty-state-desc">Try different keywords or check spelling</p>
        </div>
      `;
      return;
    }

    searchResults.innerHTML = scored
      .map((note) => renderResultMarkup(note, query, "search-modal-result"))
      .join("");
  }

  function openSearchModal(initialQuery = "") {
    if (!searchModal || !searchInput) return;

    if (!searchModal.classList.contains("open")) {
      searchModal.classList.add("open");
      document.querySelectorAll("[data-search-trigger]").forEach((trigger) => {
        trigger.setAttribute("aria-expanded", "true");
      });
      document.body.style.overflow = "hidden";
    }

    if (initialQuery) {
      searchInput.value = initialQuery;
      performModalSearch(initialQuery);
    }

    requestAnimationFrame(() => {
      searchInput.focus();
      if (searchInput.value === "/") {
        searchInput.value = "";
      }
    });
  }

  function closeSearchModal() {
    if (!searchModal) return;
    searchModal.classList.remove("open");
    document.querySelectorAll("[data-search-trigger]").forEach((trigger) => {
      trigger.setAttribute("aria-expanded", "false");
    });
    document.body.style.overflow = "";
    if (searchInput) searchInput.value = "";
    if (searchResults) searchResults.innerHTML = "";
  }

  function focusItem(items, index) {
    items.forEach((el, i) => el.classList.toggle("focused", i === index));
    if (items[index]) {
      items[index].scrollIntoView({ block: "nearest" });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.Search = {
    open: openSearchModal,
    close: closeSearchModal,
  };
})();
