const { DateTime } = require("luxon");
const markdownIt = require("markdown-it");
const markdownItAnchor = require("markdown-it-anchor");
const markdownItTOC = require("markdown-it-toc-done-right");
const markdownItContainer = require("markdown-it-container");
const markdownItFootnote = require("markdown-it-footnote");
const markdownItMermaid = require("markdown-it-mermaid-plugin");
const slugify = require("slugify");
const fs = require("fs");
const path = require("path");

// Vite dev server URL for development mode (used for HMR and proper module loading)
// Vite dev server runs at /assets/ base with root: "src"
// Entry points from rollupOptions.input resolve to /assets/assets/js/{entryName}.js in dev
const isDev = process.env.NODE_ENV !== "production";
// Vite picks an available port starting from 3000 - read from env or default
const viteDevServer = isDev ? (process.env.VITE_DEV_SERVER || "http://localhost:3000") : "";

// Path prefix for GitHub Pages deployment (e.g., /obotal-zone/)
// This comes from ELEVENTY_PATH_PREFIX env var or defaults to "/"
const pathPrefix = process.env.ELEVENTY_PATH_PREFIX || "/";

// Load Vite manifest for production builds (to get hashed filenames)
let viteManifest = {};
if (!isDev) {
  try {
    const manifestPath = path.join(__dirname, "_site", "assets", ".vite", "manifest.json");
    if (fs.existsSync(manifestPath)) {
      viteManifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    }
  } catch (e) {
    console.warn("Could not load Vite manifest:", e.message);
  }
}

function getViteAsset(entryName) {
  // In development, use the Vite dev server with base: "/"
  // Entry points from rollupOptions.input resolve to /assets/js/{entryName}.js in dev
  if (isDev) {
    return `${viteDevServer}/assets/js/${entryName}.js`;
  }
  
  // In production, use the manifest to get the hashed filename
  // Manifest keys use "assets/js/entryName.js" format (relative to project root)
  const entry = viteManifest[`assets/js/${entryName}.js`];
  if (entry && entry.file) {
    return `${pathPrefix}assets/${entry.file}`;
  }
  
  // Fallback
  return `${pathPrefix}assets/js/${entryName}.js`;
}

function getTopicSequence(inputPath) {
  const match = path.basename(inputPath).match(/^(\d+)/);
  return match ? Number(match[1]) : null;
}

module.exports = function(eleventyConfig) {
  // ============================================
  // PASSTHROUGH COPY
  // ============================================
  eleventyConfig.addPassthroughCopy("src/assets/fonts");
  eleventyConfig.addPassthroughCopy("src/assets/css");
  // Do NOT passthrough src/assets/js - Vite builds to _site/assets/js
  eleventyConfig.addPassthroughCopy("CNAME");

  // ============================================
  // WATCH TARGETS
  // ============================================
  eleventyConfig.addWatchTarget("src/assets/css/");
  // Do NOT watch src/assets/js - Vite handles its own build and dev server

  // ============================================
  // GLOBAL DATA
  // ============================================
  eleventyConfig.addGlobalData("viteDevServer", viteDevServer);
  
  // Add Vite asset helper as a filter (for use in templates)
  eleventyConfig.addFilter("viteAsset", getViteAsset);

  // ============================================
  // SHORTCODES
  // ============================================
  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  eleventyConfig.addShortcode("readingTime", (content) => {
    const wordsPerMinute = 200;
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return `${minutes} min read`;
  });

  // ============================================
  // FILTERS
  // ============================================
  eleventyConfig.addFilter("readableDate", (dateObj) => {
    return DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat("dd MMM yyyy");
  });

  eleventyConfig.addFilter("slugify", (str) => {
    return slugify(str, { lower: true, strict: true, remove: /[*+~.()'"!:@]/g });
  });

  eleventyConfig.addFilter("subjectColor", (subject) => {
    const colors = {
      "apache-spark-pyspark": "#FF6B35",
      "data-modeling-warehousing": "#4ECDC4",
      "data-platforms-ecosystem": "#6C5CE7",
      "generative-ai": "#FFD93D",
      "sql-databases": "#00B894",
      "streaming-event-processing": "#E17055",
      "python-dsa": "#74B9FF",
      "etl-data-engineering": "#FD79A8",
      "devops-orchestration": "#00CEC9",
      "game-dev-physics": "#A29BFE",
      "other-topics": "#B2BEC3",
      "study-plan": "#D63031"
    };
    const key = subject.replace(/^\d+-/, "").replace(/-and-/g, "-");
    return colors[key] || "#00D4AA";
  });

  eleventyConfig.addFilter("subjectLabel", (subject) => {
    const labels = {
      "apache-spark-pyspark": "Apache Spark & PySpark",
      "data-modeling-warehousing": "Data Modeling & Warehousing",
      "data-platforms-ecosystem": "Data Platforms & Ecosystem",
      "generative-ai": "Generative AI",
      "sql-databases": "SQL & Databases",
      "streaming-event-processing": "Streaming & Event Processing",
      "python-dsa": "Python & DSA",
      "etl-data-engineering": "ETL & Data Engineering",
      "devops-orchestration": "DevOps & Orchestration",
      "game-dev-physics": "Game Dev & Physics",
      "other-topics": "Other Topics",
      "study-plan": "Study Plan",
      "home": "Home",
      "game-development-physics": "Game Development & Physics"
    };
    const key = subject.replace(/^\d+-/, "").replace(/-and-/g, "-");
    return labels[key] || key.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  });

  eleventyConfig.addFilter("tagLabel", (tag) => {
    return tag.split("/").pop().replace(/-/g, " ");
  });

  eleventyConfig.addFilter("limit", (arr, n) => {
    return arr.slice(0, n);
  });

  eleventyConfig.addFilter("where", (arr, key, value) => {
    return arr.filter(item => item.data[key] === value);
  });

  eleventyConfig.addFilter("groupBy", (arr, key) => {
    return arr.reduce((groups, item) => {
      const value = item.data[key];
      if (!groups[value]) groups[value] = [];
      groups[value].push(item);
      return groups;
    }, {});
  });

  eleventyConfig.addFilter("stripFirstH1", (content) => {
    return content.replace(/^\s*<h1\b[^>]*>[\s\S]*?<\/h1>\s*/i, "");
  });

  eleventyConfig.addFilter("noteNeighbors", (notes, inputPath, subject) => {
    const subjectNotes = notes.filter(note => note.data.subject === subject);
    const currentIndex = subjectNotes.findIndex(note => path.resolve(note.inputPath) === path.resolve(inputPath));
    if (currentIndex < 0) return { previous: null, next: null };
    const getNeighbor = note => note ? {
      url: note.data.url,
      title: note.data.topic || note.data.title
        || path.basename(note.inputPath, ".md").replace(/^\d+-/, "").replace(/[-_]+/g, " ")
    } : null;

    return {
      previous: getNeighbor(subjectNotes[currentIndex - 1]),
      next: getNeighbor(subjectNotes[currentIndex + 1])
    };
  });

  // ============================================
  // COLLECTIONS
  // ============================================

  function prepareNote(item) {
    const relativePath = path.relative("src/notes", item.inputPath);
    const subjectFolder = relativePath.split(path.sep)[0];
    const subjectSlug = subjectFolder.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const filename = path.basename(item.inputPath, ".md");
    const slug = filename.replace(/^\d+-/, "");

    item.data.subject = subjectSlug;
    item.data.subjectLabel = eleventyConfig.getFilter("subjectLabel")(subjectSlug);
    item.data.subjectColor = eleventyConfig.getFilter("subjectColor")(subjectSlug);
    item.data.sequence = getTopicSequence(item.inputPath);
    item.data.slug = slug;
    item.data.url = `${pathPrefix}notes/${slug}/`;
    return item;
  }

  function compareNotes(a, b) {
    if (a.data.subject !== b.data.subject) {
      return a.data.subject.localeCompare(b.data.subject);
    }
    if (a.data.sequence !== b.data.sequence) {
      if (a.data.sequence === null) return 1;
      if (b.data.sequence === null) return -1;
      return a.data.sequence - b.data.sequence;
    }
    return path.basename(a.inputPath).localeCompare(path.basename(b.inputPath), undefined, { sensitivity: "base" });
  }

  function getOrderedNotes(collectionApi) {
    return collectionApi.getFilteredByGlob("src/notes/**/*.md").map(prepareNote).sort(compareNotes);
  }

  // All notes from src/notes (symlinked to Obsidian vault)
  eleventyConfig.addCollection("notes", function(collectionApi) {
    return getOrderedNotes(collectionApi);
  });

  // Latest numbered topics, in reverse sequence order for the home page.
  eleventyConfig.addCollection("latestNotes", function(collectionApi) {
    return collectionApi.getFilteredByGlob("src/notes/**/*.md").map(prepareNote)
      .filter(note => note.data.sequence !== null)
      .sort((a, b) => b.data.sequence - a.data.sequence
        || a.data.subject.localeCompare(b.data.subject)
        || path.basename(a.inputPath).localeCompare(path.basename(b.inputPath), undefined, { sensitivity: "base" }))
      .slice(0, 5);
    });

  // Subjects collection (derived from notes)
  eleventyConfig.addCollection("subjects", function(collectionApi) {
    const notes = getOrderedNotes(collectionApi);
    const subjects = {};

    notes.forEach(note => {
      const subject = note.data.subject;
      if (!subjects[subject]) {
        subjects[subject] = {
          slug: subject,
          label: note.data.subjectLabel,
          color: note.data.subjectColor,
          count: 0,
          notes: []
        };
      }
      subjects[subject].count++;
      subjects[subject].notes.push(note);
    });

    return Object.values(subjects).sort((a, b) => b.count - a.count);
  });

  // Tags collection
  eleventyConfig.addCollection("tags", function(collectionApi) {
    const notes = collectionApi.getAll().filter(item => item.data.tags);
    const tags = {};

    notes.forEach(note => {
      (note.data.tags || []).forEach(tag => {
        if (!tags[tag]) {
          tags[tag] = { slug: tag, label: eleventyConfig.getFilter("tagLabel")(tag), count: 0, notes: [] };
        }
        tags[tag].count++;
        tags[tag].notes.push(note);
      });
    });

    return Object.values(tags).sort((a, b) => b.count - a.count);
  });

  // ============================================
  // MARKDOWN LIBRARY
  // ============================================
  const mdLib = markdownIt({
    html: true,
    breaks: true,
    linkify: true,
    typographer: true
  });

  // Custom inline rule for Obsidian-style wikilinks [[Topic Name]] and [[Target|Display Text]]
  // Must be added before other inline rules to intercept [[...]] syntax
  // Matches the slug generation in prepareNote(): preserves underscores, removes leading number prefix
  mdLib.inline.ruler.before("link", "wikilink", function wikilink(state, silent) {
    const start = state.pos;
    const max = state.posMax;

    // Must start with [[
    if (start + 2 > max || state.src.charCodeAt(start) !== 0x5B /* [ */ || state.src.charCodeAt(start + 1) !== 0x5B /* [ */) {
      return false;
    }

    // Find closing ]]
    let end = start + 2;
    while (end + 1 < max) {
      if (state.src.charCodeAt(end) === 0x5D /* ] */ && state.src.charCodeAt(end + 1) === 0x5D /* ] */) {
        break;
      }
      end++;
    }

    if (end + 1 >= max) {
      return false; // No closing ]]
    }

    const wikilinkText = state.src.slice(start + 2, end).trim();
    if (!wikilinkText) {
      return false; // Empty wikilink
    }

    if (!silent) {
      // Parse wikilink: [[target#anchor|display text]] or [[target|display text]] or [[target]]
      // Split by | first to get display text
      const parts = wikilinkText.split('|');
      const targetPart = parts[0]; // target#anchor or target
      const displayText = parts.length > 1 ? parts[1] : targetPart; // display text or full target if no pipe
      
      // Split target by # to get anchor
      const targetParts = targetPart.split('#');
      const target = targetParts[0]; // target page
      const anchor = targetParts.length > 1 ? '#' + targetParts[1] : ''; // #anchor
      
      // Match prepareNote() slug logic: slugify with lowercase, strict, remove special chars
      // This ensures wikilinks in tables work the same as note URLs
      const slug = slugify(target.trim(), { lower: true, strict: true, remove: /[*+~.()'"!:@]/g });
      const url = `${pathPrefix}notes/${slug}/${anchor}`;
      
      const token = state.push("link_open", "a", 1);
      token.attrs = [["href", url], ["class", "wikilink"], ["data-wikilink", "true"], ["data-wikilink-text", wikilinkText]];
      
      const textToken = state.push("text", "", 0);
      textToken.content = displayText;
      
      state.push("link_close", "a", -1);
    }

    state.pos = end + 2;
    return true;
  });

  mdLib
    .use(markdownItAnchor, {
      permalink: markdownItAnchor.permalink.ariaHidden({
        class: "heading-anchor",
        symbol: "#",
        placement: "before",
        level: [1, 2, 3, 4]
      }),
      slugify: (s) => slugify(s, { lower: true, strict: true, remove: /[*+~.()'"!:@]/g })
    })
    .use(markdownItTOC, {
      containerClass: "table-of-contents",
      listClass: "toc-list",
      itemClass: "toc-item",
      linkClass: "toc-link",
      level: [2, 3]
    })
    .use(markdownItContainer, "note", {
      validate: (params) => params.trim().match(/^note$/i),
      render: (tokens, idx) => {
        if (tokens[idx].nesting === 1) {
          return '<div class="admonition note"><div class="admonition-title">📝 Note</div><div class="admonition-content">';
        } else {
          return '</div></div>';
        }
      }
    })
    .use(markdownItContainer, "tip", {
      validate: (params) => params.trim().match(/^tip$/i),
      render: (tokens, idx) => {
        if (tokens[idx].nesting === 1) {
          return '<div class="admonition tip"><div class="admonition-title">💡 Tip</div><div class="admonition-content">';
        } else {
          return '</div></div>';
        }
      }
    })
    .use(markdownItContainer, "warning", {
      validate: (params) => params.trim().match(/^warning$/i),
      render: (tokens, idx) => {
        if (tokens[idx].nesting === 1) {
          return '<div class="admonition warning"><div class="admonition-title">⚠️ Warning</div><div class="admonition-content">';
        } else {
          return '</div></div>';
        }
      }
    })
    .use(markdownItContainer, "danger", {
      validate: (params) => params.trim().match(/^danger$/i),
      render: (tokens, idx) => {
        if (tokens[idx].nesting === 1) {
          return '<div class="admonition danger"><div class="admonition-title">🚨 Danger</div><div class="admonition-content">';
        } else {
          return '</div></div>';
        }
      }
    })
    .use(markdownItFootnote)
    .use(markdownItMermaid);

  // Custom fence renderer for Mermaid
  const defaultFence = mdLib.renderer.rules.fence || function(tokens, idx, options, env, self) {
    return self.renderToken(tokens, idx, options);
  };

  mdLib.renderer.rules.fence = function(tokens, idx, options, env, self) {
    const token = tokens[idx];
    const info = token.info.trim();

    if (info === "mermaid") {
      return `<div class="mermaid">${mdLib.utils.escapeHtml(token.content)}</div>`;
    }

    return defaultFence(tokens, idx, options, env, self);
  };

  // Custom code block rendering with line numbers and copy button
  const defaultCodeBlock = mdLib.renderer.rules.fence;
  mdLib.renderer.rules.fence = function(tokens, idx, options, env, self) {
    const token = tokens[idx];
    const info = token.info.trim();
    const lang = info.split(/\s+/)[0];

    if (lang && lang !== "mermaid") {
      const code = token.content;
      const escapedCode = mdLib.utils.escapeHtml(code);

      return `
        <div class="code-block-wrapper">
          <div class="code-block-header">
            <span class="code-lang">${lang}</span>
            <button class="code-copy-btn" aria-label="Copy code" title="Copy to clipboard">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </div>
          <pre class="language-${lang}"><code class="language-${lang}">${escapedCode}</code></pre>
        </div>
      `;
    }

    return defaultCodeBlock(tokens, idx, options, env, self);
  };

  eleventyConfig.setLibrary("md", mdLib);

  // ============================================
  // TEMPLATE ENGINES
  // ============================================
  eleventyConfig.setTemplateFormats(["njk", "md", "html"]);

  // ============================================
  // BUILD EVENTS
  // ============================================
  eleventyConfig.on("eleventy.after", async ({ dir }) => {
    const { close, createIndex } = await import("pagefind");

    try {
      const { errors, index } = await createIndex({
        forceLanguage: "en",
        excludeSelectors: [".skip-search", "nav", "footer", ".code-block-wrapper", ".admonition"],
        verbose: true
      });

      if (errors.length) {
        throw new Error(`Pagefind failed to create an index: ${errors.join("; ")}`);
      }
      if (!index) {
        throw new Error("Pagefind did not return an index.");
      }

      const indexingResult = await index.addDirectory({
        path: dir.output,
        glob: "**/*.html"
      });
      if (indexingResult.errors.length) {
        throw new Error(`Pagefind failed to index the site: ${indexingResult.errors.join("; ")}`);
      }

      const outputResult = await index.writeFiles({
        outputPath: path.join(dir.output, "_pagefind")
      });
      if (outputResult.errors.length) {
        throw new Error(`Pagefind failed to write the index: ${outputResult.errors.join("; ")}`);
      }
    } finally {
      await close();
    }
  });

  // ============================================
  // DATA FILES
  // ============================================
  eleventyConfig.addDataExtension("json", (contents) => JSON.parse(contents));

  // Disable liveReload to prevent reload client injection in production
  eleventyConfig.setServerOptions({
    liveReload: false
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      layouts: "_layouts",
      data: "_data"
    },
    pathPrefix: process.env.ELEVENTY_PATH_PREFIX || "/",
    templateFormats: ["njk", "md", "html"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: false
  };
};