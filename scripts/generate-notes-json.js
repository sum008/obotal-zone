/**
 * Generate notes.json for search functionality
 * This runs after Eleventy build to create a searchable index
 */

const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const NOTES_DIR = path.join(__dirname, '..', 'src', 'notes');
const OUTPUT_FILE = path.join(__dirname, '..', '_site', 'notes.json');
const configuredPathPrefix = process.env.ELEVENTY_PATH_PREFIX || '/';
const pathPrefix = configuredPathPrefix === '/'
  ? ''
  : `/${configuredPathPrefix.replace(/^\/+|\/+$/g, '')}`;

function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[*+~.()'"!:@]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function getSubjectFromPath(filePath) {
  const relativePath = path.relative(NOTES_DIR, filePath);
  const subjectFolder = relativePath.split(path.sep)[0];
  return subjectFolder.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function getSubjectLabel(subject) {
  const key = subject.replace(/^\d+-/, '').replace(/-and-/g, '-');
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
  return labels[key] || key.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function extractExcerpt(content, maxLength = 300) {
  // Remove frontmatter if present
  const { content: cleanContent } = matter(content);
  // Remove markdown syntax for cleaner excerpt
  let excerpt = cleanContent
    .replace(/^#{1,6}\s+/gm, '') // Headers
    .replace(/\*\*(.*?)\*\*/g, '$1') // Bold
    .replace(/\*(.*?)\*/g, '$1') // Italic
    .replace(/`([^`]+)`/g, '$1') // Inline code
    .replace(/```[\s\S]*?```/g, '') // Code blocks
    .replace(/\[\[(.*?)\]\]/g, '$1') // Wikilinks
    .replace(/!\[.*?\]\(.*?\)/g, '') // Images
    .replace(/\[.*?\]\(.*?\)/g, '$1') // Links
    .replace(/^\s*[-*+]\s+/gm, '') // List markers
    .replace(/^\s*\d+\.\s+/gm, '') // Numbered lists
    .replace(/\n+/g, ' ') // Newlines to spaces
    .trim();

  if (excerpt.length > maxLength) {
    excerpt = excerpt.substring(0, maxLength).trim() + '...';
  }
  return excerpt;
}

function processNotes() {
  if (!fs.existsSync(NOTES_DIR)) {
    console.warn('Notes directory not found:', NOTES_DIR);
    return [];
  }

  const notes = [];

  function walkDir(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walkDir(fullPath);
      } else if (entry.name.endsWith('.md')) {
        try {
          const content = fs.readFileSync(fullPath, 'utf8');
          const { data, content: markdownContent } = matter(content);

          const subject = getSubjectFromPath(fullPath);
          const filename = path.basename(fullPath, '.md');
          const slug = filename.replace(/^\d+-/, '');
          const url = `${pathPrefix}/notes/${slug}/`;

          // Get title from frontmatter or filename
          const heading = markdownContent.match(/^#\s+(.+)$/m)?.[1]?.trim();
          const title = data.topic || data.title || heading || filename.replace(/^\d+-/, '').replace(/[-_]+/g, ' ');

          // Tags from frontmatter
          const tags = data.tags || [];

          // Excerpt from content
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
            type: data.type || 'study-topic'
          });
        } catch (err) {
          console.error('Error processing:', fullPath, err.message);
        }
      }
    }
  }

  walkDir(NOTES_DIR);
  return notes;
}

function main() {
  console.log('Generating notes.json...');
  const notes = processNotes();
  console.log(`Found ${notes.length} notes`);

  // Ensure output directory exists
  const outputDir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(notes, null, 2));
  console.log('notes.json written to:', OUTPUT_FILE);
}

main();