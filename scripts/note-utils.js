const fs = require("node:fs");
const path = require("node:path");
const slugify = require("slugify");

const NOTES_DIR = path.join(__dirname, "..", "src", "notes");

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

const SUBJECT_LABELS = {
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
  "game-development-physics": "Game Development & Physics",
  "other-topics": "Other Topics",
  "study-plan": "Study Plan",
  home: "Home",
  reference: "Reference",
};

function slugifyText(str) {
  return slugify(String(str || "").trim(), {
    lower: true,
    strict: true,
    remove: /[*+~.()'"!:@]/g,
  });
}

function slugifyNoteName(name) {
  const cleaned = String(name || "")
    .trim()
    .replace(/\.md$/i, "")
    .replace(/^\d+[\s-]+/, "")
    .replace(/_/g, "-");
  return slugifyText(cleaned);
}

function getSubjectSlugFromPath(inputPath) {
  const relativePath = path.relative(NOTES_DIR, path.resolve(inputPath));
  const subjectFolder = relativePath.split(path.sep)[0];
  return subjectFolder.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function normalizeSubjectKey(subject) {
  return String(subject || "")
    .replace(/^\d+-/, "")
    .replace(/-and-/g, "-");
}

function getSubjectColor(subject) {
  const key = normalizeSubjectKey(subject);
  return SUBJECT_COLORS[key] || "#00D4AA";
}

function getSubjectLabel(subject) {
  const key = normalizeSubjectKey(subject);
  return (
    SUBJECT_LABELS[key] ||
    key
      .split("-")
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  );
}

function getTopicSequence(inputPath) {
  const match = path.basename(inputPath).match(/^(\d+)/);
  return match ? Number(match[1]) : null;
}

function buildNotesIndexMap(notesDir = NOTES_DIR) {
  const index = new Map();
  if (!fs.existsSync(notesDir)) return index;

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.name.endsWith(".md")) {
        const baseName = path.basename(fullPath, ".md");
        const slug = slugifyNoteName(baseName);
        const subjectSlug = getSubjectSlugFromPath(fullPath);
        const subjectKey = normalizeSubjectKey(subjectSlug);
        index.set(slug, {
          slug,
          subjectSlug,
          subjectKey,
          filePath: fullPath,
        });
      }
    }
  }

  walk(notesDir);
  return index;
}

module.exports = {
  NOTES_DIR,
  slugifyText,
  slugifyNoteName,
  getSubjectSlugFromPath,
  normalizeSubjectKey,
  getSubjectColor,
  getSubjectLabel,
  getTopicSequence,
  buildNotesIndexMap,
};
