/**
 * Mermaid Diagram Initialization
 * Handles dark theme rendering and responsive behavior
 */

(function() {
  'use strict';

  let mermaidInitialized = false;

  function init() {
    if (typeof mermaid === 'undefined') {
      // Mermaid not loaded yet, wait for it
      document.addEventListener('mermaid-loaded', initMermaid);
      return;
    }
    initMermaid();
  }

  function initMermaid() {
    if (mermaidInitialized) return;

    mermaid.initialize({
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
      mermaid.initialize({
        ...mermaid.getConfig(),
        theme: detail.theme === 'dark' ? 'dark' : 'base',
        themeVariables: detail.theme === 'dark' ? getDarkThemeVars() : getLightThemeVars()
      });
      renderMermaid();
    });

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
    const elements = document.querySelectorAll('.mermaid');
    elements.forEach((el, index) => {
      if (el.dataset.mermaidRendered) return;

      try {
        // Generate unique ID if not present
        if (!el.id) {
          el.id = `mermaid-${index}-${Date.now()}`;
        }

        mermaid.render(el.id, el.textContent).then(({ svg }) => {
          el.innerHTML = svg;
          el.dataset.mermaidRendered = 'true';
          el.removeAttribute('data-processed');

          // Make SVG responsive
          const svgEl = el.querySelector('svg');
          if (svgEl) {
            svgEl.setAttribute('width', '100%');
            svgEl.setAttribute('height', 'auto');
            svgEl.style.maxWidth = '100%';
          }
        }).catch(err => {
          console.error('Mermaid render error:', err);
          el.innerHTML = `<div class="mermaid-error">Failed to render diagram: ${err.message}</div>`;
          el.classList.add('mermaid-error-container');
        });
      } catch (err) {
        console.error('Mermaid init error:', err);
      }
    });
  }

  // Observe for dynamically added mermaid elements
  const observer = new MutationObserver((mutations) => {
    let shouldRender = false;
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === 1) { // Element node
          if (node.matches('.mermaid') || node.querySelector('.mermaid')) {
            shouldRender = true;
          }
        }
      });
    });
    if (shouldRender) {
      setTimeout(renderMermaid, 100);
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
  window.MermaidRenderer = {
    render: renderMermaid,
    reinitialize: () => {
      mermaidInitialized = false;
      initMermaid();
    }
  };
})();