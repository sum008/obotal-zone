/**
 * Generate notes.json for search functionality
 * This runs after Eleventy build to create a searchable index
 */

const fs = require("node:fs");
const path = require("node:path");
const matter = require("gray-matter");
const {
  NOTES_DIR,
  slugifyNoteName,
  getSubjectSlugFromPath,
  getSubjectLabel,
} = require("./note-utils");

const OUTPUT_FILE = path.join(__dirname, "..", "_site", "notes.json");
const configuredPathPrefix = process.env.ELEVENTY_PATH_PREFIX || "/";
const pathPrefix =
  configuredPathPrefix === "/"
    ? ""
    : `/${configuredPathPrefix.replace(/^\/+|\/+$/g, "")}`;

function extractExcerpt(markdownContent, maxLength = 300) {
  let excerpt = markdownContent
    .replace(/```[\s\S]*?```/g, "") // Code blocks first
    .replace(/^#{1,6}\s+/gm, "") // Headers
    .replace(/\*\*(.*?)\*\*/g, "$1") // Bold
    .replace(/\*(.*?)\*/g, "$1") // Italic
    .replace(/`([^`]+)`/g, "$1") // Inline code
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2") // Piped wikilinks
    .replace(/\[\[(.*?)\]\]/g, "$1") // Wikilinks
    .replace(/!\[.*?\]\(.*?\)/g, "") // Images
    .replace(/\[(.*?)\]\(.*?\)/g, "$1") // Links
    .replace(/^\s*[-*+]\s+/gm, "") // List markers
    .replace(/^\s*\d+\.\s+/gm, "") // Numbered lists
    .replace(/\n+/g, " ") // Newlines to spaces
    .trim();

  if (excerpt.length > maxLength) {
    excerpt = `${excerpt.substring(0, maxLength).trim()}...`;
  }
  return excerpt;
}

function processNotes() {
  if (!fs.existsSync(NOTES_DIR)) {
    console.warn("Notes directory not found:", NOTES_DIR);
    return [];
  }

  const notes = [];

  function walkDir(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walkDir(fullPath);
      } else if (entry.name.endsWith(".md")) {
        try {
          const content = fs.readFileSync(fullPath, "utf8");
          const { data, content: markdownContent } = matter(content);

          const subject = getSubjectSlugFromPath(fullPath);
          const filename = path.basename(fullPath, ".md");
          const slug = slugifyNoteName(filename);
          const url = `${pathPrefix}/notes/${slug}/`;

          const heading = markdownContent.match(/^#\s+(.+)$/m)?.[1]?.trim();
          const title =
            data.topic ||
            data.title ||
            heading ||
            filename.replace(/^\d+[\s-]+/, "").replace(/[-_]+/g, " ");

          const tags = data.tags || [];
          const excerpt = extractExcerpt(markdownContent);

          notes.push({
            title,
            subject,
            subjectLabel: getSubjectLabel(subject),
            tags,
            url,
            excerpt,
            source_url: data.source_url || null,
            source_status: data.source_status || null,
            type: data.type || "study-topic",
          });
        } catch (err) {
          console.error("Error processing:", fullPath, err.message);
        }
      }
    }
  }

  walkDir(NOTES_DIR);
  return notes;
}

function main() {
  console.log("Generating notes.json...");
  const notes = processNotes();
  console.log(`Found ${notes.length} notes`);

  const outputDir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(notes, null, 2));
  console.log("notes.json written to:", OUTPUT_FILE);
}

main();
