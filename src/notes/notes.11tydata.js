const fs = require("node:fs");
const path = require("node:path");
const { slugifyNoteName, getSubjectSlugFromPath } = require("../../scripts/note-utils");

module.exports = {
  layout: "note.njk",
  eleventyComputed: {
    subject: (data) => getSubjectSlugFromPath(data.page.inputPath),
    hasToc: (data) => {
      const raw = fs.readFileSync(data.page.inputPath, "utf8");
      const withoutCode = raw.replace(/```[\s\S]*?```/g, "");
      return /^#{2,3}\s+/m.test(withoutCode);
    },
    topic: (data) => {
      const filename = path.basename(data.page.inputPath, ".md");
      const markdown = fs.readFileSync(data.page.inputPath, "utf8");
      const heading = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim();
      return (
        data.topic ||
        data.title ||
        heading ||
        filename.replace(/^\d+[\s-]+/, "").replace(/[-_]+/g, " ")
      );
    },
    permalink: (data) => {
      const filename = path.basename(data.page.inputPath, ".md");
      const slug = slugifyNoteName(filename);
      return `/notes/${slug}/index.html`;
    }
  }
};
