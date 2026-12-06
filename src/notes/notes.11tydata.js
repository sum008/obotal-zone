const fs = require("node:fs");
const path = require("node:path");

module.exports = {
  layout: "note.njk",
  eleventyComputed: {
    subject: (data) => {
      const relativePath = path.relative("src/notes", data.page.inputPath);
      const subjectFolder = relativePath.split(path.sep)[0];
      return subjectFolder.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    },
    hasToc: (data) => /^#{2,3}\s+/m.test(fs.readFileSync(data.page.inputPath, "utf8")),
    topic: (data) => {
      const filename = path.basename(data.page.inputPath, ".md");
      const markdown = fs.readFileSync(data.page.inputPath, "utf8");
      const heading = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim();
      return data.title || heading || filename.replace(/^\d+-/, "").replace(/[-_]+/g, " ");
    },
    permalink: (data) => {
      const filename = path.basename(data.page.inputPath, ".md");
      const slug = filename.replace(/^\d+-/, "");
      return `/notes/${slug}/index.html`;
    }
  }
};
