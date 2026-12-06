/**
 * Code Block Enhancements
 * Copy button, line numbers, language detection
 */

(function() {
  'use strict';

  function init() {
    setupCopyButtons();
    setupLineNumbers();
    // Prism highlighting is handled via CSS/classes
  }

  function setupCopyButtons() {
    document.querySelectorAll('.code-copy-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();

        const wrapper = btn.closest('.code-block-wrapper');
        if (!wrapper) return;

        const codeEl = wrapper.querySelector('code');
        if (!codeEl) return;

        // Get clean code text (without line numbers)
        const codeText = codeEl.textContent || codeEl.innerText;

        try {
          await navigator.clipboard.writeText(codeText);
          showCopySuccess(btn);
        } catch (err) {
          console.error('Copy failed:', err);
          showCopyError(btn);
        }
      });
    });
  }

  function showCopySuccess(btn) {
    btn.classList.add('copied');
    btn.setAttribute('aria-label', 'Copied!');

    // Show toast
    showToast('Code copied to clipboard', 'success');

    setTimeout(() => {
      btn.classList.remove('copied');
      btn.setAttribute('aria-label', 'Copy code');
    }, 2000);
  }

  function showCopyError(btn) {
    btn.classList.add('error');
    btn.setAttribute('aria-label', 'Copy failed');

    showToast('Failed to copy code', 'error');

    setTimeout(() => {
      btn.classList.remove('error');
      btn.setAttribute('aria-label', 'Copy code');
    }, 2000);
  }

  function showToast(message, type = 'success') {
    // Remove existing toast
    const existing = document.querySelector('.copy-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `copy-toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // Trigger animation
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    // Auto dismiss
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  function setupLineNumbers() {
    // Line numbers are rendered via CSS from markdown-it
    // This adds hover interaction for better visibility
    document.querySelectorAll('.code-block-wrapper').forEach(wrapper => {
      wrapper.addEventListener('mouseenter', () => {
        wrapper.classList.add('show-line-numbers');
      });
      wrapper.addEventListener('mouseleave', () => {
        wrapper.classList.remove('show-line-numbers');
      });
    });
  }

  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-run on dynamic content (e.g., search results)
  const observer = new MutationObserver((mutations) => {
    let shouldInit = false;
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === 1) {
          if (node.matches('.code-block-wrapper') || node.querySelector('.code-block-wrapper')) {
            shouldInit = true;
          }
        }
      });
    });
    if (shouldInit) {
      setTimeout(() => {
        setupCopyButtons();
        setupLineNumbers();
      }, 50);
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });

  window.CodeBlocks = {
    reinitialize: init
  };
})();