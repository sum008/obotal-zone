/**
 * KaTeX Math Rendering
 * Handles client-side auto-render of math formulas using KaTeX safely inside .prose
 */

import "katex/dist/katex.min.css";
import katex from "katex";
import renderMathInElement from "katex/dist/contrib/auto-render.mjs";

window.katex = katex;

let katexInitialized = false;

export function init() {
  if (katexInitialized) return;
  renderMath();
  katexInitialized = true;
}

function cleanLineBreaksInMath(proseRoot) {
  // Only inspect leaf text-bearing blocks, never wrapper divs like .prose or .code-block-wrapper
  const blocks = proseRoot.querySelectorAll("p, li, td, th, blockquote");
  blocks.forEach((el) => {
    if (
      el.closest(".mermaid, .code-block-wrapper, .katex, pre") ||
      el.querySelector(".mermaid, .code-block-wrapper, pre, code")
    ) {
      return;
    }

    const original = el.innerHTML;
    if (!original.includes("<br") && !original.includes("\n")) return;
    if (
      !original.includes("$") &&
      !original.includes("\\(") &&
      !original.includes("\\[")
    )
      return;

    let updated = original.replace(
      /\$\$([\s\S]*?)\$\$/g,
      (_, content) =>
        `$$${content.replace(/<br\s*\/?>/gi, " ").replace(/\s+/g, " ")}$$`,
    );
    updated = updated.replace(
      /\\\(([\s\S]*?)\\\)/g,
      (_, content) =>
        `\\(${content.replace(/<br\s*\/?>/gi, " ").replace(/\s+/g, " ")}\\)`,
    );
    updated = updated.replace(
      /\\\[([\s\S]*?)\\\]/g,
      (_, content) =>
        `\\[${content.replace(/<br\s*\/?>/gi, " ").replace(/\s+/g, " ")}\\]`,
    );

    if (updated !== original) {
      el.innerHTML = updated;
    }
  });
}

function renderMath() {
  try {
    const proseContainers = document.querySelectorAll(".prose");
    if (proseContainers.length === 0) return;

    proseContainers.forEach((prose) => {
      cleanLineBreaksInMath(prose);
      renderMathInElement(prose, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true },
        ],
        throwOnError: false,
        strict: false,
        trust: false,
        macros: {
          "\\RR": "\\mathbb{R}",
          "\\CC": "\\mathbb{C}",
          "\\ZZ": "\\mathbb{Z}",
          "\\NN": "\\mathbb{N}",
          "\\QQ": "\\mathbb{Q}",
        },
        ignoredTags: [
          "script",
          "noscript",
          "style",
          "textarea",
          "pre",
          "code",
          "option",
        ],
        ignoredClasses: ["mermaid", "code-block-wrapper", "katex"],
      });
    });
  } catch (err) {
    console.error("KaTeX render error:", err);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

window.KatexRenderer = {
  render: renderMath,
};

export { renderMath };
