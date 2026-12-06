const path = require("node:path");

module.exports = {
  eleventyComputed: {
    permalink: (data) => {
      const filename = path.basename(data.page.inputPath, ".md");
      const slug = filename.replace(/^\d+-/, "");
      return `/notes/${slug}/index.html`;
    }
  }
};
