import { defineConfig } from "vite";

export default defineConfig({
  root: "src",
  publicDir: "../public",
  build: {
    outDir: "../_site/assets",
    emptyOutDir: false,
    manifest: true,
    rollupOptions: {
      input: {
        main: "assets/js/main.js",
        search: "assets/js/search.js",
        navigation: "assets/js/navigation.js",
        theme: "assets/js/theme.js",
        mermaid: "assets/js/mermaid-init.js",
        codeBlocks: "assets/js/code-blocks.js"
      },
      output: {
        entryFileNames: "js/[name].[hash].js",
        chunkFileNames: "js/[name].[hash].js",
        assetFileNames: (assetInfo) => {
          if (assetInfo.name.endsWith(".css")) {
            return "css/[name].[hash][extname]";
          }
          if (assetInfo.name.match(/\.(woff2?|ttf|eot)$/)) {
            return "fonts/[name].[hash][extname]";
          }
          return "[name].[hash][extname]";
        }
      }
    },
    minify: "esbuild",
    cssMinify: true
  },
  server: {
    port: 3000,
    open: true
  },
  css: {
    postcss: "./postcss.config.js"
  }
});