const { DateTime } = require("luxon");
const markdownIt = require("markdown-it");
const markdownItAnchor = require("markdown-it-anchor");
const markdownItTOC = require("markdown-it-toc-done-right");
const markdownItContainer = require("markdown-it-container");
const markdownItFootnote = require("markdown-it-footnote");
const markdownItMermaid = require("markdown-it-mermaid-plugin");
const Prism = require("prismjs");
const loadLanguages = require("prismjs/components/index.js");
const fs = require("node:fs");
const path = require("node:path");
const {
  slugifyText,
  slugifyNoteName,
  getSubjectSlugFromPath,
  normalizeSubjectKey,
  getSubjectColor,
  getSubjectLabel,
  getTopicSequence,
  buildNotesIndexMap,
} = require("./scripts/note-utils");

// Preload Prism languages for build-time syntax highlighting
loadLanguages([
  "python",
  "sql",
  "bash",
  "json",
  "yaml",
  "docker",
  "javascript",
  "typescript",
  "scala",
  "java",
  "ini",
  "toml",
  "diff",
  "markdown",
]);

const PRISM_ALIASES = {
  py: "python",
  pyspark: "python",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  yml: "yaml",
  js: "javascript",
  ts: "typescript",
  dockerfile: "docker",
  md: "markdown",
  text: "plaintext",
  txt: "plaintext",
};

const SUBJECT_ICONS = {
  "apache-spark-pyspark":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><path d='M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'/></svg>",
  "data-modeling-warehousing":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><rect x='2' y='3' width='8' height='8' rx='1'/><rect x='14' y='3' width='8' height='8' rx='1'/><rect x='2' y='13' width='8' height='8' rx='1'/><rect x='14' y='13' width='8' height='8' rx='1'/></svg>",
  "data-platforms-ecosystem":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><circle cx='12' cy='12' r='10'/><path d='M12 6v6l4 2'/></svg>",
  "generative-ai":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><path d='M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5'/><path d='M12 14v4M9 17h6'/></svg>",
  "sql-databases":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><rect x='2' y='3' width='20' height='14' rx='2'/><path d='M8 21h8M12 17v4'/></svg>",
  "streaming-event-processing":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><path d='M4 12c0-4.4 3.6-8 8-8s8 3.6 8 8'/><path d='M12 4v8'/><path d='M8 12h8'/></svg>",
  "python-dsa":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><path d='M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5'/><path d='M8 14h8M12 11v6'/></svg>",
  "etl-data-engineering":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><path d='M3 3h18v18H3z'/><path d='M12 8v8M8 12h8'/></svg>",
  "devops-orchestration":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><circle cx='12' cy='12' r='3'/><path d='M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42'/></svg>",
  "game-dev-physics":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><circle cx='12' cy='12' r='10'/><path d='M12 8v8M8 12h8'/></svg>",
  "game-development-physics":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><circle cx='12' cy='12' r='10'/><path d='M12 8v8M8 12h8'/></svg>",
  "other-topics":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><circle cx='12' cy='12' r='10'/><path d='M12 16v-4M12 8h.01'/></svg>",
  "study-plan":
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><rect x='3' y='4' width='18' height='18' rx='2' ry='2'/><path d='M16 2v4M8 2v4M3 10h18'/></svg>",
  home: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><path d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/><polyline points='9 22 9 12 15 12 15 22'/></svg>",
  reference:
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.5'><path d='M4 19.5A2.5 2.5 0 0 1 6.5 17H20'/><path d='M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'/></svg>",
};

const isDev = process.env.NODE_ENV !== "production";
const viteDevServer = isDev
  ? process.env.VITE_DEV_SERVER || "http://localhost:3000"
  : "";
const pathPrefix = process.env.ELEVENTY_PATH_PREFIX || "/";

let viteManifest = {};
if (!isDev) {
  try {
    const manifestPath = path.join(
      __dirname,
      "_site",
      "assets",
      ".vite",
      "manifest.json",
    );
    if (fs.existsSync(manifestPath)) {
      viteManifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    }
  } catch (e) {
    console.warn("Could not load Vite manifest:", e.message);
  }
}

function getViteAsset(entryName) {
  if (isDev) {
    return `${viteDevServer}/assets/js/${entryName}.js`;
  }

  const entry = viteManifest[`assets/js/${entryName}.js`];
  if (entry && entry.file) {
    return `${pathPrefix}assets/${entry.file}`;
  }

  return `${pathPrefix}assets/js/${entryName}.js`;
}

function getViteCssAssets(entryName) {
  if (isDev) return [];

  const collected = new Set();
  const visited = new Set();

  function visit(key) {
    if (!key || visited.has(key)) return;
    visited.add(key);

    const entry = viteManifest[key];
    if (!entry) return;

    if (Array.isArray(entry.css)) {
      for (const cssFile of entry.css) {
        collected.add(`${pathPrefix}assets/${cssFile}`);
      }
    }

    if (Array.isArray(entry.imports)) {
      for (const imp of entry.imports) {
        visit(imp);
      }
    }
  }

  visit(`assets/js/${entryName}.js`);
  return Array.from(collected);
}

module.exports = function (eleventyConfig) {
  // ============================================
  // PASSTHROUGH COPY
  // ============================================
  eleventyConfig.addPassthroughCopy("src/assets/fonts");
  if (isDev) {
    eleventyConfig.addPassthroughCopy("src/assets/css");
  }
  eleventyConfig.addPassthroughCopy("CNAME");

  // ============================================
  // WATCH TARGETS
  // ============================================
  eleventyConfig.addWatchTarget("src/assets/css/");

  // ============================================
  // GLOBAL DATA
  // ============================================
  eleventyConfig.addGlobalData("viteDevServer", viteDevServer);
  eleventyConfig.addGlobalData("isDev", isDev);

  eleventyConfig.addFilter("viteAsset", getViteAsset);
  eleventyConfig.addFilter("viteCss", getViteCssAssets);

  // ============================================
  // SHORTCODES
  // ============================================
  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  eleventyConfig.addShortcode("readingTime", (content) => {
    const plainText = String(content || "").replace(/<[^>]*>/g, " ");
    const words = plainText.trim().split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return `${minutes} min read`;
  });

  // ============================================
  // FILTERS
  // ============================================
  eleventyConfig.addFilter("readableDate", (dateObj) => {
    return DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat(
      "dd MMM yyyy",
    );
  });

  eleventyConfig.addFilter("slugify", (str) => slugifyText(str));

  eleventyConfig.addFilter("subjectColor", (subject) =>
    getSubjectColor(subject),
  );

  eleventyConfig.addFilter("subjectLabel", (subject) =>
    getSubjectLabel(subject),
  );

  eleventyConfig.addFilter("subjectIcon", (subject) => {
    const key = normalizeSubjectKey(subject);
    return SUBJECT_ICONS[key] || SUBJECT_ICONS["other-topics"];
  });

  eleventyConfig.addFilter("tagLabel", (tag) => {
    return String(tag || "")
      .split("/")
      .pop()
      .replace(/^\d+-/, "")
      .replace(/-/g, " ");
  });

  eleventyConfig.addFilter("limit", (arr, n) => arr.slice(0, n));

  eleventyConfig.addFilter("where", (arr, key, value) => {
    return arr.filter((item) => item.data[key] === value);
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
    return String(content || "").replace(
      /^\s*<h1\b[^>]*>[\s\S]*?<\/h1>\s*/i,
      "",
    );
  });

  eleventyConfig.addFilter("noteNeighbors", (notes, inputPath, subject) => {
    const subjectNotes = notes.filter((note) => note.data.subject === subject);
    const currentIndex = subjectNotes.findIndex(
      (note) => path.resolve(note.inputPath) === path.resolve(inputPath),
    );
    if (currentIndex < 0) return { previous: null, next: null };

    const getNeighbor = (note) =>
      note
        ? {
            url: note.data.url,
            title:
              note.data.topic ||
              note.data.title ||
              path
                .basename(note.inputPath, ".md")
                .replace(/^\d+[\s-]+/, "")
                .replace(/[-_]+/g, " "),
          }
        : null;

    return {
      previous: getNeighbor(subjectNotes[currentIndex - 1]),
      next: getNeighbor(subjectNotes[currentIndex + 1]),
    };
  });

  // ============================================
  // COLLECTIONS
  // ============================================
  function prepareNote(item) {
    const subjectSlug = getSubjectSlugFromPath(item.inputPath);
    const filename = path.basename(item.inputPath, ".md");
    const slug = slugifyNoteName(filename);

    item.data.subject = subjectSlug;
    item.data.subjectLabel = getSubjectLabel(subjectSlug);
    item.data.subjectColor = getSubjectColor(subjectSlug);
    item.data.sequence = getTopicSequence(item.inputPath);
    item.data.slug = slug;
    item.data.url = `/notes/${slug}/`;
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
    return path
      .basename(a.inputPath)
      .localeCompare(path.basename(b.inputPath), undefined, {
        sensitivity: "base",
      });
  }

  function getOrderedNotes(collectionApi) {
    return collectionApi
      .getFilteredByGlob("src/notes/**/*.md")
      .map(prepareNote)
      .sort(compareNotes);
  }

  eleventyConfig.addCollection("notes", (collectionApi) =>
    getOrderedNotes(collectionApi),
  );

  // Latest 6 numbered topics in reverse sequence order (balanced 2x3 / 3x2 grid)
  eleventyConfig.addCollection("latestNotes", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("src/notes/**/*.md")
      .map(prepareNote)
      .filter((note) => note.data.sequence !== null)
      .sort(
        (a, b) =>
          b.data.sequence - a.data.sequence ||
          a.data.subject.localeCompare(b.data.subject) ||
          path
            .basename(a.inputPath)
            .localeCompare(path.basename(b.inputPath), undefined, {
              sensitivity: "base",
            }),
      )
      .slice(0, 6);
  });

  eleventyConfig.addCollection("subjects", (collectionApi) => {
    const notes = getOrderedNotes(collectionApi);
    const subjects = {};

    notes.forEach((note) => {
      const subject = note.data.subject;
      if (!subjects[subject]) {
        subjects[subject] = {
          slug: subject,
          label: note.data.subjectLabel,
          color: note.data.subjectColor,
          count: 0,
          notes: [],
        };
      }
      subjects[subject].count++;
      subjects[subject].notes.push(note);
    });

    return Object.values(subjects).sort((a, b) => b.count - a.count);
  });

  eleventyConfig.addCollection("tags", (collectionApi) => {
    const notes = collectionApi.getAll().filter((item) => item.data.tags);
    const tags = {};

    notes.forEach((note) => {
      (note.data.tags || []).forEach((tag) => {
        if (!tags[tag]) {
          tags[tag] = {
            slug: tag,
            label: eleventyConfig.getFilter("tagLabel")(tag),
            count: 0,
            notes: [],
          };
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
  const notesIndexMap = buildNotesIndexMap();

  const mdLib = markdownIt({
    html: true,
    breaks: true,
    linkify: true,
    typographer: true,
  });

  // Custom inline rule for Obsidian-style wikilinks [[Topic Name]] and [[Target#Anchor|Display]]
  mdLib.inline.ruler.before(
    "link",
    "wikilink",
    function wikilink(state, silent) {
      const start = state.pos;
      const max = state.posMax;

      if (
        start + 2 > max ||
        state.src.charCodeAt(start) !== 0x5b ||
        state.src.charCodeAt(start + 1) !== 0x5b
      ) {
        return false;
      }

      let end = start + 2;
      while (end + 1 < max) {
        const ch = state.src.charCodeAt(end);
        // Reject newlines or nested '[' (prevents false positives on nested arrays like [[a], [b]])
        if (ch === 0x0a || ch === 0x5b) {
          return false;
        }
        if (ch === 0x5d && state.src.charCodeAt(end + 1) === 0x5d) {
          break;
        }
        end++;
      }

      if (end + 1 >= max) {
        return false;
      }

      const wikilinkText = state.src.slice(start + 2, end).trim();
      if (!wikilinkText) {
        return false;
      }

      if (!silent) {
        const parts = wikilinkText.split("|");
        const targetPart = parts[0].trim();
        const displayText = (
          parts.length > 1 ? parts.slice(1).join("|") : targetPart
        ).trim();

        const hashIndex = targetPart.indexOf("#");
        const rawTarget = (
          hashIndex >= 0 ? targetPart.slice(0, hashIndex) : targetPart
        ).trim();
        const rawAnchor =
          hashIndex >= 0 ? targetPart.slice(hashIndex + 1).trim() : "";

        const resolvedSlug = slugifyNoteName(rawTarget);
        const resolvedNote = notesIndexMap.get(resolvedSlug);

        if (resolvedNote) {
          const anchorSlug = rawAnchor ? `#${slugifyText(rawAnchor)}` : "";
          const url = `${pathPrefix}notes/${resolvedNote.slug}/${anchorSlug}`;

          const token = state.push("link_open", "a", 1);
          token.attrs = [
            ["href", url],
            ["class", "wikilink"],
            ["data-subject", resolvedNote.subjectKey],
            ["data-wikilink", "true"],
          ];

          const textToken = state.push("text", "", 0);
          textToken.content = displayText;

          state.push("link_close", "a", -1);
        } else {
          const openToken = state.push("html_inline", "", 0);
          openToken.content =
            '<span class="wikilink wikilink-missing" title="Referenced file is not included in web export">';
          const textToken = state.push("text", "", 0);
          textToken.content = displayText;
          const closeToken = state.push("html_inline", "", 0);
          closeToken.content = "</span>";
        }
      }

      state.pos = end + 2;
      return true;
    },
  );

  // Protect LaTeX math delimiters (\(...\), \[...\], $$...$$) from markdown-it escape/emphasis mangling
  mdLib.inline.ruler.before(
    "escape",
    "math_protect",
    function mathProtect(state, silent) {
      const start = state.pos;
      const max = state.posMax;
      const src = state.src;

      let closeDelim = null;
      let openLen = 0;

      if (src.startsWith("\\(", start)) {
        openLen = 2;
        closeDelim = "\\)";
      } else if (src.startsWith("\\[", start)) {
        openLen = 2;
        closeDelim = "\\]";
      } else if (
        src.startsWith("$$", start) &&
        src.charCodeAt(start + 2) !== 0x24
      ) {
        openLen = 2;
        closeDelim = "$$";
      } else {
        return false;
      }

      const closeIdx = src.indexOf(closeDelim, start + openLen);
      if (closeIdx === -1 || closeIdx > max - closeDelim.length) {
        return false;
      }

      const inner = src.slice(start + openLen, closeIdx);
      if (!inner.trim()) {
        return false;
      }

      if (closeDelim === "\\)" && inner.includes("\n\n")) {
        return false;
      }

      if (!silent) {
        const token = state.push("text", "", 0);
        token.content = src.slice(start, closeIdx + closeDelim.length);
      }

      state.pos = closeIdx + closeDelim.length;
      return true;
    },
  );

  mdLib
    .use(markdownItAnchor, {
      permalink: markdownItAnchor.permalink.ariaHidden({
        class: "heading-anchor",
        symbol: "#",
        placement: "after",
        level: [1, 2, 3, 4],
      }),
      slugify: (s) => slugifyText(s),
    })
    .use(markdownItTOC, {
      containerClass: "table-of-contents",
      listClass: "toc-list",
      itemClass: "toc-item",
      linkClass: "toc-link",
      level: [2, 3],
    })
    .use(markdownItContainer, "note", {
      validate: (params) => params.trim().match(/^note$/i),
      render: (tokens, idx) =>
        tokens[idx].nesting === 1
          ? '<div class="admonition note"><div class="admonition-title">📝 Note</div><div class="admonition-content">'
          : "</div></div>",
    })
    .use(markdownItContainer, "tip", {
      validate: (params) => params.trim().match(/^tip$/i),
      render: (tokens, idx) =>
        tokens[idx].nesting === 1
          ? '<div class="admonition tip"><div class="admonition-title">💡 Tip</div><div class="admonition-content">'
          : "</div></div>",
    })
    .use(markdownItContainer, "warning", {
      validate: (params) => params.trim().match(/^warning$/i),
      render: (tokens, idx) =>
        tokens[idx].nesting === 1
          ? '<div class="admonition warning"><div class="admonition-title">⚠️ Warning</div><div class="admonition-content">'
          : "</div></div>",
    })
    .use(markdownItContainer, "danger", {
      validate: (params) => params.trim().match(/^danger$/i),
      render: (tokens, idx) =>
        tokens[idx].nesting === 1
          ? '<div class="admonition danger"><div class="admonition-title">🚨 Danger</div><div class="admonition-content">'
          : "</div></div>",
    })
    .use(markdownItFootnote)
    .use(markdownItMermaid);

  mdLib.renderer.rules.fence = function (tokens, idx) {
    const token = tokens[idx];
    const info = token.info.trim();
    const rawLang = info.split(/\s+/)[0] || "";
    const langLower = rawLang.toLowerCase();

    if (langLower === "mermaid") {
      return `<div class="mermaid">${mdLib.utils.escapeHtml(token.content)}</div>`;
    }

    const prismLang = PRISM_ALIASES[langLower] || langLower;
    const grammar = prismLang ? Prism.languages[prismLang] : null;
    const codeHtml = grammar
      ? Prism.highlight(token.content, grammar, prismLang)
      : mdLib.utils.escapeHtml(token.content);

    const displayLang = rawLang || "text";
    const langClass = prismLang
      ? `language-${mdLib.utils.escapeHtml(prismLang)}`
      : "language-plaintext";

    return `
      <div class="code-block-wrapper">
        <div class="code-block-header">
          <span class="code-lang">${mdLib.utils.escapeHtml(displayLang)}</span>
          <button type="button" class="code-copy-btn" aria-label="Copy code" title="Copy to clipboard">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
          </button>
        </div>
        <pre class="${langClass}"><code class="${langClass}">${codeHtml}</code></pre>
      </div>
    `;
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
        excludeSelectors: [
          ".skip-search",
          "nav",
          "footer",
          ".code-block-wrapper",
          ".admonition",
        ],
        verbose: false,
      });

      if (errors.length) {
        throw new Error(
          `Pagefind failed to create an index: ${errors.join("; ")}`,
        );
      }
      if (!index) {
        throw new Error("Pagefind did not return an index.");
      }

      const indexingResult = await index.addDirectory({
        path: dir.output,
        glob: "**/*.html",
      });
      if (indexingResult.errors.length) {
        throw new Error(
          `Pagefind failed to index the site: ${indexingResult.errors.join("; ")}`,
        );
      }

      const outputResult = await index.writeFiles({
        outputPath: path.join(dir.output, "_pagefind"),
      });
      if (outputResult.errors.length) {
        throw new Error(
          `Pagefind failed to write the index: ${outputResult.errors.join("; ")}`,
        );
      }
    } finally {
      await close();
    }
  });

  // ============================================
  // DATA FILES
  // ============================================
  eleventyConfig.addDataExtension("json", (contents) => JSON.parse(contents));

  eleventyConfig.setServerOptions({
    liveReload: false,
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      layouts: "_layouts",
      data: "_data",
    },
    pathPrefix: process.env.ELEVENTY_PATH_PREFIX || "/",
    templateFormats: ["njk", "md", "html"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: false,
  };
};
