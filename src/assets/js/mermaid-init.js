/**
 * Mermaid Diagram Initialization
 * Handles dark theme rendering and responsive behavior
 */

import mermaid from 'mermaid';

// Expose mermaid globally for backward compatibility
window.mermaid = mermaid;

let mermaidInitialized = false;

// Detect environment: viteDevServer is set in development, empty string in production
// __VITE_DEV_SERVER__ is injected by Vite define config
const isDev = typeof __VITE_DEV_SERVER__ !== 'undefined' && __VITE_DEV_SERVER__ !== false;

// Expose initialization function globally so inline script can call it after morphdom
window.initMermaidDiagrams = function() {
  console.log('[Mermaid] initMermaidDiagrams() called from inline script');
  if (typeof window.mermaid === 'undefined') {
    setTimeout(initMermaid, 50);
  } else {
    initMermaid();
  }
};

export function init() {
  // In production, inline script handles initialization - skip auto-init
  if (!isDev) {
    console.log('[Mermaid] Production mode: skipping auto-init (inline script handles it)');
    return;
  }
  
  // Wait for mermaid to be available on window (in case of race condition with bundle loading)
  if (typeof window.mermaid === 'undefined') {
    // Small delay to let the mermaid bundle finish loading
    setTimeout(initMermaid, 50);
  } else {
    initMermaid();
  }
}

function initMermaid() {
  if (mermaidInitialized) return;

  // Use the globally available mermaid (set by the bundle)
  const mermaidLib = window.mermaid;
  if (!mermaidLib) {
    console.error('Mermaid not available on window');
    return;
  }

  mermaidLib.initialize({
    startOnLoad: false,
    theme: 'dark',
    themeVariables: {
      primaryColor: '#00D4AA',
      primaryTextColor: '#E8EDF2',
      primaryBorderColor: '#00D4AA',
      lineColor: '#7A8A9A',
      secondaryColor: '#1A2330',
      tertiaryColor: '#111820',
      background: '#0A0E14',
      mainBkg: '#0A0E14',
      secondBkg: '#111820',
      tertiaryBkg: '#1A2330',
      textColor: '#E8EDF2',
      nodeTextColor: '#E8EDF2',
      edgeLabelBackground: '#1A2330',
      clusterBkg: '#111820',
      clusterBorder: '#1E2A3A',
      defaultLinkColor: '#7A8A9A',
      titleColor: '#E8EDF2',
      edgeLabelColor: '#7A8A9A',
      nodeBorder: '#00D4AA',
      nodeFill: '#1A2330',
      fontFamily: '"IBM Plex Sans", system-ui, sans-serif',
      fontSize: '14px',
      labelFontSize: '12px'
    },
    securityLevel: 'loose',
    fontFamily: '"IBM Plex Sans", system-ui, sans-serif',
    flowchart: {
      useMaxWidth: true,
      htmlLabels: true,
      curve: 'basis'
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
      bottomMarginAdj: 1
    },
    gantt: {
      useMaxWidth: true
    }
  });

  // Render all mermaid elements
  renderMermaid();

  // Re-render on theme change
  window.addEventListener('themechange', ({ detail }) => {
    mermaidLib.initialize({
      theme: detail.theme === 'dark' ? 'dark' : 'base',
      themeVariables: detail.theme === 'dark' ? getDarkThemeVars() : getLightThemeVars()
    });
    renderMermaid();
  });

  // Clear rendered IDs on re-initialization (morphdom replacement)
  renderedMermaidIds.clear();
  mermaidInitialized = true;
}

function getDarkThemeVars() {
  return {
    primaryColor: '#00D4AA',
    primaryTextColor: '#E8EDF2',
    primaryBorderColor: '#00D4AA',
    lineColor: '#7A8A9A',
    secondaryColor: '#1A2330',
    tertiaryColor: '#111820',
    background: '#0A0E14',
    mainBkg: '#0A0E14',
    secondBkg: '#111820',
    tertiaryBkg: '#1A2330',
    textColor: '#E8EDF2',
    nodeTextColor: '#E8EDF2',
    edgeLabelBackground: '#1A2330',
    clusterBkg: '#111820',
    clusterBorder: '#1E2A3A',
    defaultLinkColor: '#7A8A9A',
    titleColor: '#E8EDF2',
    edgeLabelColor: '#7A8A9A',
    nodeBorder: '#00D4AA',
    nodeFill: '#1A2330',
    fontFamily: '"IBM Plex Sans", system-ui, sans-serif',
    fontSize: '14px',
    labelFontSize: '12px'
  };
}

function getLightThemeVars() {
  return {
    primaryColor: '#00A68A',
    primaryTextColor: '#0F172A',
    primaryBorderColor: '#00A68A',
    lineColor: '#64748B',
    secondaryColor: '#F1F5F9',
    tertiaryColor: '#FFFFFF',
    background: '#F8FAFC',
    mainBkg: '#F8FAFC',
    secondBkg: '#FFFFFF',
    tertiaryBkg: '#F1F5F9',
    textColor: '#0F172A',
    nodeTextColor: '#0F172A',
    edgeLabelBackground: '#F1F5F9',
    clusterBkg: '#FFFFFF',
    clusterBorder: '#E2E8F0',
    defaultLinkColor: '#64748B',
    titleColor: '#0F172A',
    edgeLabelColor: '#64748B',
    nodeBorder: '#00A68A',
    nodeFill: '#F1F5F9',
    fontFamily: '"IBM Plex Sans", system-ui, sans-serif',
    fontSize: '14px',
    labelFontSize: '12px'
  };
}

function renderMermaid() {
  console.log('[Mermaid] renderMermaid() called');
  const elements = document.querySelectorAll('.mermaid');
  console.log('[Mermaid] Found', elements.length, 'mermaid elements');
  const mermaidLib = window.mermaid;
  if (!mermaidLib) {
    console.error('Mermaid not available for rendering');
    return;
  }
  
  elements.forEach((el, index) => {
    console.log('[Mermaid] Processing element', index, 'id:', el.id);
    // Check if element already has a rendered SVG (morphdom preserves data-mermaid-rendered but replaces innerHTML)
    const hasSvg = el.querySelector('svg');
    if (hasSvg) {
      console.log('[Mermaid] Element', index, 'already has SVG, skipping');
      return;
    }

    try {
      // Generate unique ID if not present
      if (!el.id) {
        el.id = `mermaid-${index}-${Date.now()}`;
      }

      console.log('[Mermaid] Rendering element', index, 'with ID', el.id);
      // Track this ID as one we rendered
      renderedMermaidIds.add(el.id);
      mermaidLib.render(el.id, el.textContent).then(({ svg }) => {
        console.log('[Mermaid] Render success for element', index);
        el.innerHTML = svg;
        el.dataset.mermaidRendered = 'true';
        el.removeAttribute('data-processed');

        // Make SVG responsive - fix invalid height="auto"
        const svgEl = el.querySelector('svg');
        if (svgEl) {
          svgEl.setAttribute('width', '100%');
          svgEl.removeAttribute('height'); // Remove height entirely, let CSS handle it
          svgEl.style.maxWidth = '100%';
          svgEl.style.height = 'auto';
        }
      }).catch(err => {
        console.error('[Mermaid] Render error for element', index, ':', err);
        el.innerHTML = `<div class="mermaid-error">Failed to render diagram: ${err.message}</div>`;
        el.classList.add('mermaid-error-container');
      });
    } catch (err) {
      console.error('[Mermaid] Init error for element', index, ':', err);
    }
  });
}

// Re-render mermaid after Eleventy dev server morphdom updates
// The dev server's morphdom replaces the DOM with unrendered HTML, stripping mermaid SVGs
// We detect this by watching for mermaid elements being added/removed
let morphdomObserver = null;
let isMorphdomProcessing = false;

// Track mermaid elements we've rendered to distinguish our own rendering from morphdom
const renderedMermaidIds = new Set();

function setupMorphdomObserver() {
  if (morphdomObserver) return;
  
  morphdomObserver = new MutationObserver((mutations) => {
    if (isMorphdomProcessing) return;
    
    let hasMermaidChanges = false;
    let sawMermaidSourceRemoved = false;
    let sawNewMermaidAdded = false;
    
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === 1) { // Element node
          // Check if a mermaid element was added (or a parent with mermaid)
          if (node.matches('.mermaid')) {
            // New mermaid source element added (likely by morphdom)
            if (!node.querySelector('svg') && node.textContent && node.textContent.trim().length > 0) {
              sawNewMermaidAdded = true;
              console.log('[Mermaid] Morphdom observer: new mermaid source element added', node.id);
            }
          }
          // Also check descendants
          const mermaidDescendants = node.querySelectorAll?.('.mermaid');
          if (mermaidDescendants) {
            mermaidDescendants.forEach(el => {
              if (!el.querySelector('svg') && el.textContent && el.textContent.trim().length > 0) {
                sawNewMermaidAdded = true;
                console.log('[Mermaid] Morphdom observer: new mermaid source element added (descendant)', el.id);
              }
            });
          }
        }
      });
      mutation.removedNodes.forEach(node => {
        if (node.nodeType === 1) {
          // Check if a mermaid element was removed
          if (node.matches('.mermaid')) {
            const hadSvg = node.querySelector('svg');
            const hadRenderedAttr = node.dataset.mermaidRendered === 'true';
            const ourRenderedId = node.id && renderedMermaidIds.has(node.id);
            
            // If we rendered this element (has our ID or data-mermaid-rendered), 
            // and it had an SVG, this is likely mermaid's own rendering replacing the element
            if ((hadSvg || hadRenderedAttr || ourRenderedId) && !hadRenderedAttr) {
              console.log('[Mermaid] Morphdom observer: our rendered element removed (mermaid self-replace), ignoring', node.id);
              return; // Don't count as morphdom change
            }
            
            // If it had source text but no SVG, this could be mermaid's initial render
            if (!hadSvg && node.textContent && node.textContent.trim().length > 0) {
              // Check if we just rendered this ID
              if (node.id && renderedMermaidIds.has(node.id)) {
                console.log('[Mermaid] Morphdom observer: our rendered source element removed (mermaid self-replace), ignoring', node.id);
                return;
              }
            }
            
            sawMermaidSourceRemoved = true;
            console.log('[Mermaid] Morphdom observer: mermaid element removed (possible morphdom)', node.id, { hadSvg, hadRenderedAttr, ourRenderedId });
          }
          // Also check descendants
          const mermaidDescendants = node.querySelectorAll?.('.mermaid');
          if (mermaidDescendants) {
            mermaidDescendants.forEach(el => {
              const hadSvg = el.querySelector('svg');
              const hadRenderedAttr = el.dataset.mermaidRendered === 'true';
              const ourRenderedId = el.id && renderedMermaidIds.has(el.id);
              
              if ((hadSvg || hadRenderedAttr || ourRenderedId) && !hadRenderedAttr) {
                console.log('[Mermaid] Morphdom observer: our rendered element removed (descendant, mermaid self-replace), ignoring', el.id);
                return;
              }
              
              sawMermaidSourceRemoved = true;
              console.log('[Mermaid] Morphdom observer: mermaid element removed (descendant, possible morphdom)', el.id, { hadSvg, hadRenderedAttr, ourRenderedId });
            });
          }
        }
      });
    });
    
    // Only re-render if we see BOTH a mermaid source removed AND a new mermaid source added
    // This pattern indicates morphdom replaced the page content
    // Mermaid's own rendering: removes source -> adds rendered (not a source)
    // Morphdom: removes rendered -> adds new source
    if (sawMermaidSourceRemoved && sawNewMermaidAdded) {
      hasMermaidChanges = true;
    }
    
    if (hasMermaidChanges) {
      console.log('[Mermaid] Morphdom observer: detected morphdom page replacement, scheduling re-render');
      // Small delay to let morphdom finish, then re-render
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

console.log('[Mermaid] Module loaded');
console.log('[Mermaid] Initial mermaid elements in DOM:', document.querySelectorAll('.mermaid').length);
console.log('[Mermaid] Environment:', isDev ? 'development' : 'production');

// Normal initialization - delay slightly in development to let morphdom settle
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    if (isDev) {
      // In dev, morphdom may still be working - delay initialization
      setTimeout(init, 200);
    } else {
      init();
    }
  });
} else {
  if (isDev) {
    setTimeout(init, 200);
  } else {
    init();
  }
}

// Only set up morphdom observer in development (for Eleventy dev server reload-client)
if (isDev) {
  // Set up observer BEFORE any rendering, so it catches morphdom from the start
  setupMorphdomObserver();
} else {
  console.log('[Mermaid] Production mode: observers disabled');
}

// Expose
window.MermaidRenderer = {
  render: renderMermaid,
  reinitialize: () => {
    mermaidInitialized = false;
    initMermaid();
  }
};