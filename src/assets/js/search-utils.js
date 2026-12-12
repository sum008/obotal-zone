/**
 * Shared search index loader, scoring, and safe HTML highlighting utilities.
 */

const SUBJECT_COLORS = {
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
  "game-development-physics": "#A29BFE",
  "other-topics": "#B2BEC3",
  "study-plan": "#D63031",
  home: "#00D4AA",
  reference: "#94A3B8",
};

let notesIndexPromise = null;

export function loadNotesIndex() {
  if (Array.isArray(window.__notesIndex)) {
    return Promise.resolve(window.__notesIndex);
  }
  if (!notesIndexPromise) {
    const pathPrefix = document.documentElement.dataset.pathPrefix || "/";
    notesIndexPromise = fetch(`${pathPrefix}notes.json`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        window.__notesIndex = Array.isArray(data) ? data : [];
        return window.__notesIndex;
      })
      .catch(() => {
        notesIndexPromise = null;
        return [];
      });
  }
  return notesIndexPromise;
}

export function getSubjectColor(subject) {
  const key = String(subject || "")
    .replace(/^\d+-/, "")
    .replace(/-and-/g, "-");
  return SUBJECT_COLORS[key] || "#00D4AA";
}

export function formatTag(tag) {
  return String(tag || "")
    .split("/")
    .pop()
    .replace(/^\d+-/, "")
    .replace(/[-_]+/g, " ");
}

export function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text || "");
  return div.innerHTML;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getQueryTerms(query) {
  const trimmed = String(query || "")
    .trim()
    .toLowerCase();
  if (!trimmed) return [];
  const multiChar = trimmed.split(/\s+/).filter((t) => t.length > 1);
  return multiChar.length > 0 ? multiChar : [trimmed];
}

/**
 * Safely highlight search terms in plain text without corrupting HTML entities or nested tags.
 */
export function highlightTerms(text, query) {
  const raw = String(text || "");
  const terms = getQueryTerms(query);
  if (terms.length === 0) return escapeHtml(raw);

  const uniqueTerms = Array.from(new Set(terms)).sort(
    (a, b) => b.length - a.length,
  );
  const pattern = new RegExp(
    `(${uniqueTerms.map(escapeRegExp).join("|")})`,
    "gi",
  );

  let result = "";
  let lastIndex = 0;
  let match;
  while ((match = pattern.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      result += escapeHtml(raw.slice(lastIndex, match.index));
    }
    result += `<mark>${escapeHtml(match[0])}</mark>`;
    lastIndex = pattern.lastIndex;
    if (match[0].length === 0) break;
  }
  if (lastIndex < raw.length) {
    result += escapeHtml(raw.slice(lastIndex));
  }
  return result;
}

export function searchNotes(notes, query, options = {}) {
  const { subjectFilter = "all", limit = 10 } = options;
  const terms = getQueryTerms(query);
  if (!Array.isArray(notes) || terms.length === 0) return [];

  return notes
    .filter((note) => subjectFilter === "all" || note.subject === subjectFilter)
    .map((note) => {
      let score = 0;
      const titleLower = (note.title || "").toLowerCase();
      const subjectLower =
        `${note.subject || ""} ${note.subjectLabel || ""}`.toLowerCase();
      const tagsLower = (note.tags || []).map((t) => t.toLowerCase());
      const excerptLower = (note.excerpt || "").toLowerCase();

      for (const term of terms) {
        if (titleLower.includes(term)) score += 10;
        if (subjectLower.includes(term)) score += 5;
        if (tagsLower.some((t) => t.includes(term))) score += 5;
        if (excerptLower.includes(term)) score += 1;
      }

      return { ...note, score };
    })
    .filter((note) => note.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function renderResultMarkup(note, query, itemClass = "search-result") {
  const subjectColor = getSubjectColor(note.subject);
  const tags = (note.tags || [])
    .slice(0, 3)
    .map((tag) => `<span class="tag-chip">${escapeHtml(formatTag(tag))}</span>`)
    .join("");

  const excerpt = note.excerpt ? highlightTerms(note.excerpt, query) : "";

  return `
    <a href="${escapeHtml(note.url)}" class="${itemClass}">
      <div class="${itemClass}-title">${highlightTerms(note.title, query)}</div>
      <div class="${itemClass}-meta">
        <span class="tag-chip" style="background: ${subjectColor}20; color: ${subjectColor}; border-color: ${subjectColor}40;">
          ${escapeHtml(note.subjectLabel || note.subject)}
        </span>
        ${tags}
      </div>
      ${excerpt ? `<div class="${itemClass}-excerpt">${excerpt}</div>` : ""}
    </a>
  `;
}
