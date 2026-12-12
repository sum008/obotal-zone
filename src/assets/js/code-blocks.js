/**
 * Code Block Enhancements
 * Copy button interactions and toast notifications
 */

(function () {
  "use strict";

  function init() {
    setupCopyButtons();
  }

  function setupCopyButtons() {
    document.querySelectorAll(".code-copy-btn").forEach((btn) => {
      if (btn.dataset.boundCopy === "true") return;
      btn.dataset.boundCopy = "true";

      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();

        const wrapper = btn.closest(".code-block-wrapper");
        if (!wrapper) return;

        const codeEl = wrapper.querySelector("code");
        if (!codeEl) return;

        const codeText = codeEl.textContent || codeEl.innerText;

        try {
          await navigator.clipboard.writeText(codeText);
          showCopySuccess(btn);
        } catch (err) {
          console.error("Copy failed:", err);
          showCopyError(btn);
        }
      });
    });
  }

  function showCopySuccess(btn) {
    btn.classList.add("copied");
    btn.setAttribute("aria-label", "Copied!");
    showToast("Code copied to clipboard", "success");

    setTimeout(() => {
      btn.classList.remove("copied");
      btn.setAttribute("aria-label", "Copy code");
    }, 2000);
  }

  function showCopyError(btn) {
    btn.classList.add("error");
    btn.setAttribute("aria-label", "Copy failed");
    showToast("Failed to copy code", "error");

    setTimeout(() => {
      btn.classList.remove("error");
      btn.setAttribute("aria-label", "Copy code");
    }, 2000);
  }

  function showToast(message, type = "success") {
    const existing = document.querySelector(".copy-toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = `copy-toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add("show");
    });

    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.CodeBlocks = {
    reinitialize: init,
  };
})();
