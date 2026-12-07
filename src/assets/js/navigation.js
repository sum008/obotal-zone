/**
 * Navigation & Mobile Interactions
 * Handles mobile menu, TOC bottom sheet, keyboard shortcuts, swipe navigation
 */

(function() {
  'use strict';

  // State
  let tocSheetOpen = false;
  let shortcutsHelpOpen = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchEndX = 0;
  let touchEndY = 0;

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
    setupSwipeNavigation();
    setupTOCHighlight();
  }

  function cacheElements() {
    tocTrigger = document.querySelector('[data-toc-trigger]');
    tocSheet = document.querySelector('.mobile-toc-sheet');
    tocCloseBtn = document.querySelector('.mobile-toc-close');
    backToTopBtn = document.querySelector('.back-to-top');
    randomNoteBtn = document.querySelector('.random-note-btn');
    readingProgress = document.querySelector('.reading-progress');
  }

  // ---- TOC Bottom Sheet ----
  function setupTOCSheet() {
    // Populate both desktop TOC sidebar and mobile TOC sheet if they exist
    const tocSidebarNav = document.querySelector('.toc-sidebar-nav');
    const mobileTocNav = document.querySelector('.mobile-toc-nav');
    
    // If neither exists, nothing to do
    if (!tocSidebarNav && !mobileTocNav) return;

    const headings = Array.from(document.querySelectorAll('.prose h2, .prose h3'));
    const tocContainers = [];
    if (tocSidebarNav) tocContainers.push(tocSidebarNav);
    if (mobileTocNav) tocContainers.push(mobileTocNav);

    tocContainers.forEach(container => {
      const list = document.createElement('ul');
      list.className = 'toc-list';

      headings.forEach(heading => {
        const item = document.createElement('li');
        item.className = `toc-item toc-level-${heading.tagName.toLowerCase()}`;
        const link = document.createElement('a');
        const title = heading.cloneNode(true);
        title.querySelector('.heading-anchor')?.remove();
        link.className = 'toc-link';
        link.href = `#${heading.id}`;
        link.textContent = title.textContent.trim();
        item.appendChild(link);
        list.appendChild(item);
      });

      container.replaceChildren(list);
    });

    // Setup mobile TOC sheet interactions (only if mobile elements exist)
    if (tocTrigger && tocSheet) {
      tocTrigger.addEventListener('click', openTOCSheet);
      tocCloseBtn?.addEventListener('click', closeTOCSheet);
      tocSheet.querySelectorAll('.mobile-toc-nav a').forEach(link => {
        link.addEventListener('click', closeTOCSheet);
      });

      // Close on overlay click
      tocSheet.addEventListener('click', (e) => {
        if (e.target === tocSheet) closeTOCSheet();
      });

      // Close on Escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && tocSheetOpen) closeTOCSheet();
      });
    }
  }

  function openTOCSheet() {
    tocSheetOpen = true;
    tocSheet.classList.add('open');
    document.body.style.overflow = 'hidden';
    tocTrigger?.setAttribute('aria-expanded', 'true');
  }

  function closeTOCSheet() {
    tocSheetOpen = false;
    tocSheet.classList.remove('open');
    document.body.style.overflow = '';
    tocTrigger?.setAttribute('aria-expanded', 'false');
  }

  // ---- Back to Top ----
  function setupBackToTop() {
    if (!backToTopBtn) return;

    window.addEventListener('scroll', throttle(() => {
      if (window.scrollY > 300) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    }, 100));

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---- Random Note ----
  function setupRandomNote() {
    if (!randomNoteBtn) return;

    randomNoteBtn.addEventListener('click', async () => {
      try {
        const pathPrefix = document.documentElement.dataset.pathPrefix || '/';
        const response = await fetch(`${pathPrefix}notes.json`);
        if (!response.ok) throw new Error('Notes not found');
        const notes = await response.json();
        if (notes.length > 0) {
          const random = notes[Math.floor(Math.random() * notes.length)];
          window.location.href = random.url;
        }
      } catch (err) {
        console.error('Random note failed:', err);
      }
    });
  }

  // ---- Reading Progress ----
  function setupReadingProgress() {
    if (!readingProgress) return;

    window.addEventListener('scroll', throttle(() => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? scrollTop / docHeight : 0;
      readingProgress.style.transform = `scaleX(${Math.min(progress, 1)})`;
    }, 50));
  }

  // ---- Keyboard Shortcuts ----
  function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ignore if typing in input
      if (isInputFocused()) return;

      switch (e.key) {
        case '/':
          e.preventDefault();
          openSearchModal();
          break;
        case 'j':
          navigateNext();
          break;
        case 'k':
          navigatePrev();
          break;
        case 'h':
          goHome();
          break;
        case '?':
          e.preventDefault();
          toggleShortcutsHelp();
          break;
        case 'Escape':
          closeAllModals();
          break;
      }
    });
  }

  function isInputFocused() {
    const active = document.activeElement;
    return active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
  }

  function openSearchModal() {
    const modal = document.querySelector('.search-modal');
    const input = modal?.querySelector('.search-modal-input');
    if (modal && input) {
      // If modal is already open but input not focused, just focus it
      if (modal.classList.contains('open')) {
        input.focus();
        return;
      }
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      
      // Wait for transition to complete before focusing (transition is 200ms)
      // Use setTimeout to ensure the modal is fully visible before focusing
      // Increased to 300ms to account for transform transition on modal content
      setTimeout(() => {
        input.focus();
        // Force focus again on next frame as a fallback
        requestAnimationFrame(() => input.focus());
        // Clear any '/' character that may have been typed during keydown/keypress
        if (input.value === '/') {
          input.value = '';
        }
      }, 300); // Slightly longer than CSS transitions (200ms opacity + 200ms transform)
    }
  }

  function navigateNext() {
    const nextLink = document.querySelector('.nav-link.next');
    if (nextLink) window.location.href = nextLink.href;
  }

  function navigatePrev() {
    const prevLink = document.querySelector('.nav-link.prev');
    if (prevLink) window.location.href = prevLink.href;
  }

  function goHome() {
    window.location.href = document.documentElement.dataset.pathPrefix || '/';
  }

  function toggleShortcutsHelp() {
    const help = document.querySelector('.shortcuts-help');
    if (help) {
      shortcutsHelpOpen = !shortcutsHelpOpen;
      help.classList.toggle('open', shortcutsHelpOpen);
      document.body.style.overflow = shortcutsHelpOpen ? 'hidden' : '';
    }
  }

  function closeAllModals() {
    document.querySelectorAll('.search-modal, .shortcuts-help, .mobile-toc-sheet').forEach(el => {
      el.classList.remove('open');
    });
    document.querySelectorAll('[data-search-trigger]').forEach(trigger => {
      trigger.setAttribute('aria-expanded', 'false');
    });
    document.body.style.overflow = '';
    shortcutsHelpOpen = false;
    tocSheetOpen = false;
    tocTrigger?.setAttribute('aria-expanded', 'false');
  }

  // ---- Swipe Navigation (Mobile) ----
  function setupSwipeNavigation() {
    if (window.innerWidth > 640) return;

    document.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      touchEndY = e.changedTouches[0].screenY;
      handleSwipe();
    }, { passive: true });
  }

  function handleSwipe() {
    const diffX = touchStartX - touchEndX;
    const diffY = touchStartY - touchEndY;
    const threshold = 50;
    // Increased vertical threshold to 150px to better distinguish scroll/zoom from horizontal swipe
    // This prevents accidental navigation when user is zooming or scrolling vertically
    const verticalThreshold = 150; // Allow more vertical movement before canceling horizontal swipe

    // Check if swipe is primarily horizontal (not vertical scroll/zoom)
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > threshold) {
      // Only trigger if vertical movement is not excessive (user is scrolling/zooming)
      if (Math.abs(diffY) < verticalThreshold) {
        if (diffX > 0) {
          // Swipe left -> next
          navigateNext();
        } else {
          // Swipe right -> prev
          navigatePrev();
        }
      }
    }
  }

  // ---- TOC Active Link Highlight ----
  function setupTOCHighlight() {
    // Only target desktop TOC sidebar links, not mobile
    const tocLinks = document.querySelectorAll('.toc-sidebar-nav .toc-link');
    if (tocLinks.length === 0) return;

    const headings = Array.from(document.querySelectorAll('.prose h2, .prose h3')).map(h => ({
      element: h,
      id: h.id,
      offsetTop: h.offsetTop
    }));

    if (headings.length === 0) return;

    window.addEventListener('scroll', throttle(() => {
      const scrollPos = window.scrollY + 100; // Offset for header
      let activeId = null;

      for (let i = headings.length - 1; i >= 0; i--) {
        if (headings[i].offsetTop <= scrollPos) {
          activeId = headings[i].id;
          break;
        }
      }

      tocLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === `#${activeId}`) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }, 50));
  }

  // ---- Utility ----
  function throttle(fn, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose for manual control
  window.Navigation = {
    openTOCSheet,
    closeTOCSheet,
    openSearchModal,
    closeAllModals
  };
})();