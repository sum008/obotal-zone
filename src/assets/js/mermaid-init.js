/**
 * Mermaid Diagram Initialization
 * Handles dark/light theme rendering, re-rendering on theme toggle, and responsive sizing
 */

import mermaid from "mermaid";

window.mermaid = mermaid;

// Disable Mermaid's automatic startOnLoad immediately before DOMContentLoaded fires
mermaid.initialize({ startOnLoad: false });

let mermaidInitialized = false;
let renderCounter = 0;

const isDev =
  typeof __VITE_DEV_SERVER__ !== "undefined" && __VITE_DEV_SERVER__ !== false;

function getCurrentTheme() {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  return window.matchMedia?.("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function getMermaidConfig(theme) {
  const isDark = theme === "dark";
  return {
    startOnLoad: false,
    theme: isDark ? "dark" : "base",
    themeVariables: isDark ? getDarkThemeVars() : getLightThemeVars(),
    securityLevel: "loose",
    fontFamily: '"IBM Plex Sans", system-ui, sans-serif',
    flowchart: {
      useMaxWidth: true,
      htmlLabels: true,
      curve: "basis",
    },
    sequence: {
      useMaxWidth: true,
      diagramMarginX: 50,
      diagramMarginY: 10,
      actorMargin: 50,
      width: 150,
      height: 65,
      boxMargin: 10,
      boxTextMargin: 5,
      noteMargin: 10,
      messageMargin: 35,
      mirrorActors: true,
      bottomMarginAdj: 1,
    },
    gantt: {
      useMaxWidth: true,
    },
  };
}

function captureSources() {
  document.querySelectorAll(".mermaid").forEach((el) => {
    if (!el.dataset.mermaidSource && !el.querySelector("svg")) {
      const text = el.textContent.trim();
      if (text) {
        el.dataset.mermaidSource = text;
      }
    }
  });
}

window.initMermaidDiagrams = function () {
  initMermaid();
};

export function init() {
  initMermaid();
}

function initMermaid() {
  captureSources();

  if (mermaidInitialized) return;
  mermaidInitialized = true;

  mermaid.initialize(getMermaidConfig(getCurrentTheme()));
  renderMermaid(false);

  window.addEventListener("themechange", ({ detail }) => {
    const nextTheme = detail?.theme || getCurrentTheme();
    mermaid.initialize(getMermaidConfig(nextTheme));
    renderMermaid(true);
  });
}

function getDarkThemeVars() {
  return {
    primaryColor: "#00D4AA",
    primaryTextColor: "#E8EDF2",
    primaryBorderColor: "#00D4AA",
    lineColor: "#7A8A9A",
    secondaryColor: "#1A2330",
    tertiaryColor: "#111820",
    background: "#0A0E14",
    mainBkg: "#0A0E14",
    secondBkg: "#111820",
    tertiaryBkg: "#1A2330",
    textColor: "#E8EDF2",
    nodeTextColor: "#E8EDF2",
    edgeLabelBackground: "#1A2330",
    clusterBkg: "#111820",
    clusterBorder: "#1E2A3A",
    defaultLinkColor: "#7A8A9A",
    titleColor: "#E8EDF2",
    edgeLabelColor: "#7A8A9A",
    nodeBorder: "#00D4AA",
    nodeFill: "#1A2330",
    fontFamily: '"IBM Plex Sans", system-ui, sans-serif',
    fontSize: "14px",
    labelFontSize: "12px",
  };
}

function getLightThemeVars() {
  return {
    primaryColor: "#008970",
    primaryTextColor: "#0F172A",
    primaryBorderColor: "#008970",
    lineColor: "#64748B",
    secondaryColor: "#F1F5F9",
    tertiaryColor: "#FFFFFF",
    background: "#F8FAFC",
    mainBkg: "#F8FAFC",
    secondBkg: "#FFFFFF",
    tertiaryBkg: "#F1F5F9",
    textColor: "#0F172A",
    nodeTextColor: "#0F172A",
    edgeLabelBackground: "#F1F5F9",
    clusterBkg: "#FFFFFF",
    clusterBorder: "#E2E8F0",
    defaultLinkColor: "#64748B",
    titleColor: "#0F172A",
    edgeLabelColor: "#64748B",
    nodeBorder: "#008970",
    nodeFill: "#F1F5F9",
    fontFamily: '"IBM Plex Sans", system-ui, sans-serif',
    fontSize: "14px",
    labelFontSize: "12px",
  };
}

function renderMermaid(forceRerender = false) {
  captureSources();
  const elements = document.querySelectorAll(".mermaid");
  if (elements.length === 0) return;

  elements.forEach((el, index) => {
    if (!forceRerender && el.querySelector("svg")) {
      return;
    }

    const source = el.dataset.mermaidSource;
    if (!source) return;

    const renderId = `mermaid-${index}-${++renderCounter}`;
    renderedMermaidIds.add(el.id || renderId);

    mermaid
      .render(renderId, source)
      .then(({ svg }) => {
        el.innerHTML = svg;
        el.dataset.mermaidRendered = "true";
        el.classList.remove("mermaid-error-container");

        const svgEl = el.querySelector("svg");
        if (svgEl) {
          svgEl.removeAttribute("height");
          svgEl.style.maxWidth = "100%";
          svgEl.style.height = "auto";
        }
      })
      .catch((err) => {
        el.innerHTML = `<div class="mermaid-error">Failed to render diagram: ${err.message}</div>`;
        el.classList.add("mermaid-error-container");
      });
  });
}

let morphdomObserver = null;
let isMorphdomProcessing = false;
const renderedMermaidIds = new Set();

function setupMorphdomObserver() {
  if (morphdomObserver) return;

  morphdomObserver = new MutationObserver((mutations) => {
    if (isMorphdomProcessing) return;

    let sawMermaidSourceRemoved = false;
    let sawNewMermaidAdded = false;

    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) {
          if (
            node.matches(".mermaid") &&
            !node.querySelector("svg") &&
            node.textContent?.trim()
          ) {
            sawNewMermaidAdded = true;
          }
          node.querySelectorAll?.(".mermaid").forEach((el) => {
            if (!el.querySelector("svg") && el.textContent?.trim()) {
              sawNewMermaidAdded = true;
            }
          });
        }
      });
      mutation.removedNodes.forEach((node) => {
        if (node.nodeType === 1) {
          if (node.matches(".mermaid") && !renderedMermaidIds.has(node.id)) {
            sawMermaidSourceRemoved = true;
          }
          node.querySelectorAll?.(".mermaid").forEach((el) => {
            if (!renderedMermaidIds.has(el.id)) {
              sawMermaidSourceRemoved = true;
            }
          });
        }
      });
    });

    if (sawMermaidSourceRemoved && sawNewMermaidAdded) {
      isMorphdomProcessing = true;
      setTimeout(() => {
        mermaidInitialized = false;
        initMermaid();
        isMorphdomProcessing = false;
      }, 150);
    }
  });

  morphdomObserver.observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    if (isDev) setTimeout(init, 200);
    else init();
  });
} else if (isDev) {
  setTimeout(init, 200);
} else {
  init();
}

if (isDev) {
  setupMorphdomObserver();
}

window.MermaidRenderer = {
  render: () => renderMermaid(true),
  reinitialize: () => {
    mermaidInitialized = false;
    initMermaid();
  },
};
