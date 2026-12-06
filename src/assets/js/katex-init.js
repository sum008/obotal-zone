/**
 * KaTeX Math Rendering
 * Handles client-side auto-render of math formulas using KaTeX
 */

import 'katex/dist/katex.min.css';
import katex from 'katex';
import renderMathInElement from 'katex/dist/contrib/auto-render.mjs';

console.log('[KaTeX] Module loading, katex:', typeof katex);

// Expose katex globally for backward compatibility
window.katex = katex;

let katexInitialized = false;

export function init() {
  if (katexInitialized) return;

  // DOM is already ready when this is called from main.js
  renderMath();

  // Re-render on theme change
  window.addEventListener('themechange', () => {
    renderMath();
  });

  katexInitialized = true;
}

function renderMath() {
  try {
    // Pre-process: remove <br> tags and newlines inside math delimiters (from markdown rendering)
    // Exclude .mermaid elements AND their ancestors to avoid destroying their rendered SVG content
    const elements = document.querySelectorAll('p, li, td, th, blockquote, div:not(.mermaid)');
    elements.forEach(el => {
      // Skip if this element is a .mermaid, contains .mermaid, or is inside a .mermaid
      if (
        el.matches('.mermaid') ||
        el.closest('.mermaid') ||
        el.querySelector('.mermaid')
      ) {
        return;
      }
      
      let html = el.innerHTML;
      // Fix display math: $$...<br>...<br>...$$ -> $$...$$ (also handle newlines)
      html = html.replace(/\$\$([\s\S]*?)\$\$/g, (match, content) => '$$' + content.replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ') + '$$');
      // Fix inline math: $...<br>...$ -> $...$ (also handle newlines)
      html = html.replace(/\$([\s\S]*?)\$/g, (match, content) => '$' + content.replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ') + '$');
      // Fix \( ... <br> ... \) 
      html = html.replace(/\\\(([\s\S]*?)\\\)/g, (match, content) => '\\(' + content.replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ') + '\\)');
      // Fix \[ ... <br> ... \]
      html = html.replace(/\\\[([\s\S]*?)\\\]/g, (match, content) => '\\[' + content.replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ') + '\\]');
      // Only assign innerHTML if it actually changed to avoid unnecessary DOM destruction
      if (html !== el.innerHTML) {
        el.innerHTML = html;
      }
    });

    renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true }
      ],
      throwOnError: false,
      strict: false,
      trust: true,
      macros: {
        '\\RR': '\\mathbb{R}',
        '\\CC': '\\mathbb{C}',
        '\\ZZ': '\\mathbb{Z}',
        '\\NN': '\\mathbb{N}',
        '\\QQ': '\\mathbb{Q}'
      },
      // CRITICAL: Ignore .mermaid elements and their descendants to prevent innerHTML replacement destroying Mermaid SVGs
      ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
      ignoredClasses: ['mermaid']
    });
  } catch (err) {
    console.error('KaTeX render error:', err);
  }
}

// Observe for dynamically added math elements
const observer = new MutationObserver((mutations) => {
  let shouldRender = false;
  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => {
      if (node.nodeType === 1) { // Element node
        const text = node.textContent || '';
        if (text.includes('$') || text.includes('\\(') || text.includes('\\[')) {
          shouldRender = true;
        }
      }
    });
  });
  if (shouldRender) {
    setTimeout(renderMath, 100);
  }
});

observer.observe(document.body, { childList: true, subtree: true });

// Initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Expose
window.KatexRenderer = {
  render: renderMath
};

export { renderMath };