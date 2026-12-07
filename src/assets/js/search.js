/**
 * Search modal using the generated notes index.
 */

(function() {
  'use strict';

  let searchModal = null;
  let searchInput = null;
  let searchResults = null;
  let searchCloseButton = null;
  let searchIndex = null;
  let debounceTimer = null;

  function init() {
    cacheElements();
    setupEventListeners();
    loadSearchIndex();
  }

  function cacheElements() {
    searchModal = document.querySelector('.search-modal');
    searchInput = document.querySelector('.search-modal-input');
    searchResults = document.querySelector('.search-modal-results');
    searchCloseButton = document.querySelector('.search-modal-close');
  }

  function setupEventListeners() {
    document.querySelectorAll('[data-search-trigger]').forEach(trigger => {
      trigger.addEventListener('click', () => openSearchModal());
    });

    // Note: .header-search-input focus event removed - clicking header search should NOT open modal
    // Modal only opens via / key (navigation.js) or search button click (data-search-trigger)

    if (!searchInput || !searchModal) return;

    // Input handling with debounce
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        performSearch(e.target.value);
      }, 150);
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchModal?.classList.contains('open')) {
        closeSearchModal();
      }
    });

    // Close on overlay click
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal || e.target.classList.contains('search-modal-overlay')) {
        closeSearchModal();
      }
    });
    searchCloseButton?.addEventListener('click', closeSearchModal);

    // Keyboard navigation in results
    searchInput.addEventListener('keydown', (e) => {
      if (!searchResults) return;

      const items = searchResults.querySelectorAll('.search-modal-result');
      const activeIndex = Array.from(items).findIndex(el => el.classList.contains('focused'));

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        focusResult(items, activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        focusResult(items, activeIndex - 1);
      } else if (e.key === 'Enter') {
        const focused = items[activeIndex];
        if (focused) {
          e.preventDefault();
          window.location.href = focused.href;
        }
      }
    });
  }

  async function loadSearchIndex() {
    try {
      const pathPrefix = document.documentElement.dataset.pathPrefix || '/';
      const response = await fetch(`${pathPrefix}notes.json`);
      if (response.ok) {
        searchIndex = await response.json();
      }
    } catch (err) {
      console.debug('Search index not available:', err);
    }
  }

  function performSearch(query) {
    if (!searchResults) return;

    if (!query.trim()) {
      searchResults.innerHTML = '';
      return;
    }

    // Use local search index (Pagefind web components are used on /search/ page)
    if (searchIndex) {
      searchLocalIndex(query);
    }
  }

  function searchLocalIndex(query) {
    if (!searchIndex) return;

    const terms = query.toLowerCase().split(/\s+/).filter(t => t.length > 1);
    const scored = searchIndex.map(note => {
      let score = 0;
      const searchable = `${note.title} ${note.subject} ${(note.tags || []).join(' ')} ${note.excerpt || ''}`.toLowerCase();

      terms.forEach(term => {
        // Title match (highest weight)
        if (note.title.toLowerCase().includes(term)) score += 10;
        // Subject match
        if (note.subject.toLowerCase().includes(term)) score += 5;
        // Tag match
        if ((note.tags || []).some(t => t.toLowerCase().includes(term))) score += 5;
        // Excerpt/body match
        if (searchable.includes(term)) score += 1;
      });

      return { ...note, score };
    }).filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    renderResults(scored);
  }

  function renderResults(results) {
    if (!searchResults) return;

    if (results.length === 0) {
      searchResults.innerHTML = `
        <div class="search-modal-empty">
          <p>No results found for "<strong>${escapeHtml(searchInput.value)}</strong>"</p>
          <p class="empty-state-desc">Try different keywords or check spelling</p>
        </div>
      `;
      return;
    }

    searchResults.innerHTML = results.map(renderResultItem).join('');

    // Add click handlers
    searchResults.querySelectorAll('.search-modal-result').forEach(el => {
      el.addEventListener('click', () => {
        window.location.href = el.dataset.href;
      });
    });
  }

  function renderResultItem(result) {
    const subjectColor = getSubjectColor(result.subject);
    const tags = (result.tags || []).slice(0, 3).map(tag =>
      `<span class="tag-chip">${escapeHtml(formatTag(tag))}</span>`
    ).join('');

    const excerpt = result.excerpt
      ? highlightTerms(result.excerpt, searchInput.value)
      : '';

    return `
      <a href="${escapeHtml(result.url)}" class="search-modal-result" data-href="${escapeHtml(result.url)}">
        <div class="search-modal-result-title">${highlightTerms(result.title, searchInput.value)}</div>
        <div class="search-modal-result-meta">
          <span class="tag-chip" style="background: ${subjectColor}20; color: ${subjectColor}; border-color: ${subjectColor}40;">
            ${escapeHtml(result.subjectLabel || result.subject)}
          </span>
          ${tags}
        </div>
        ${excerpt ? `<div class="search-modal-result-excerpt">${excerpt}</div>` : ''}
      </a>
    `;
  }

  function highlightTerms(text, query) {
    if (!query.trim()) return escapeHtml(text);
    const terms = query.toLowerCase().split(/\s+/).filter(t => t.length > 1);
    let highlighted = escapeHtml(text);
    terms.forEach(term => {
      const regex = new RegExp(`(${escapeRegExp(term)})`, 'gi');
      highlighted = highlighted.replace(regex, '<mark>$1</mark>');
    });
    return highlighted;
  }

  function getSubjectColor(subject) {
    const key = subject.replace(/^\d+-/, '').replace(/-and-/g, '-');
    const colors = {
      'apache-spark-pyspark': '#FF6B35',
      'data-modeling-warehousing': '#4ECDC4',
      'data-platforms-ecosystem': '#6C5CE7',
      'generative-ai': '#FFD93D',
      'sql-databases': '#00B894',
      'streaming-event-processing': '#E17055',
      'python-dsa': '#74B9FF',
      'etl-data-engineering': '#FD79A8',
      'devops-orchestration': '#00CEC9',
      'game-dev-physics': '#A29BFE',
      'other-topics': '#B2BEC3',
      'study-plan': '#D63031'
    };
    return colors[key] || '#00D4AA';
  }

  function formatTag(tag) {
    return tag.split('/').pop().replace(/^\d+-/, '').replace(/[-_]+/g, ' ');
  }

  function openSearchModal() {
    if (searchModal && searchInput) {
      // If modal is already open but input not focused, just focus it
      if (searchModal.classList.contains('open')) {
        searchInput.focus();
        return;
      }
      searchModal.classList.add('open');
      document.querySelectorAll('[data-search-trigger]').forEach(trigger => {
        trigger.setAttribute('aria-expanded', 'true');
      });
      document.body.style.overflow = 'hidden';
      
      // Wait for transition to complete before focusing (transition is 200ms)
      // Use setTimeout to ensure the modal is fully visible before focusing
      // Increased to 300ms to account for transform transition on modal content
      setTimeout(() => {
        searchInput.focus();
        // Force focus again on next frame as a fallback
        requestAnimationFrame(() => searchInput.focus());
        // Clear any '/' character that may have been typed during keydown/keypress
        if (searchInput.value === '/') {
          searchInput.value = '';
        }
      }, 300); // Slightly longer than CSS transitions (200ms opacity + 200ms transform)
    }
  }

  function closeSearchModal() {
    if (searchModal) {
      searchModal.classList.remove('open');
      document.querySelectorAll('[data-search-trigger]').forEach(trigger => {
        trigger.setAttribute('aria-expanded', 'false');
      });
      document.body.style.overflow = '';
      if (searchInput) searchInput.value = '';
      if (searchResults) searchResults.innerHTML = '';
    }
  }

  function focusResult(items, index) {
    items.forEach((el, i) => {
      el.classList.toggle('focused', i === index);
    });
    if (items[index]) {
      items[index].scrollIntoView({ block: 'nearest' });
    }
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose
  window.Search = {
    open: openSearchModal,
    close: closeSearchModal
  };
})();