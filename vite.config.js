import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ mode }) => {
  const isProduction = mode === 'production';
  // Use ELEVENTY_PATH_PREFIX env var for GitHub Pages deployment (e.g., "/obotal-zone/")
  const pathPrefix = process.env.ELEVENTY_PATH_PREFIX || "";
  const base = isProduction ? `${pathPrefix}assets/` : "/";
  
  return {
    root: "src",
    base,
    publicDir: "../public",
    define: {
      // Expose environment flag to client code
      __VITE_DEV_SERVER__: !isProduction
    },
    build: {
      outDir: "../_site/assets",
      emptyOutDir: false,
      manifest: true,
      rollupOptions: {
        input: {
          main: resolve(projectRoot, "src/assets/js/main.js"),
          search: resolve(projectRoot, "src/assets/js/search.js"),
          navigation: resolve(projectRoot, "src/assets/js/navigation.js"),
          theme: resolve(projectRoot, "src/assets/js/theme.js"),
          katex: resolve(projectRoot, "src/assets/js/katex-init.js"),
          codeBlocks: resolve(projectRoot, "src/assets/js/code-blocks.js")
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
  };
});