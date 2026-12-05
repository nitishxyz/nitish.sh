// @ts-check
import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import opengraphImages from "astro-opengraph-images";
import sitemap from "@astrojs/sitemap";
import tailwind from "@astrojs/tailwind";
import { defineConfig } from "astro/config";
import { ogFonts, renderOpenGraphImage } from "./og/render.mjs";

export default defineConfig({
  site: "https://nitish.sh",
  output: "static",
  adapter: cloudflare({
    configPath: process.env.SST_WRANGLER_PATH,
    // Optimise images at build time (sharp) so pages are fully static.
    imageService: "compile",
  }),
  vite: {
    plugins: [
      {
        // @astrojs/react's server entry is kept out of the dependency optimiser, and it imports
        // picomatch (CommonJS) through @astrojs/internal-helpers. In `astro dev` the Cloudflare
        // adapter runs pages in workerd, which has no `require`, so pre-bundle that one import.
        name: "lab:react-server-deps",
        configEnvironment(name) {
          if (name !== "ssr" && name !== "prerender") return;
          return {
            optimizeDeps: {
              include: ["@astrojs/react > @astrojs/internal-helpers > picomatch"],
            },
          };
        },
      },
    ],
  },
  integrations: [
    tailwind(),
    react(),
    mdx(),
    sitemap({
      // src/pages/lab: development pages (the miniature sheet), not for search.
      filter: (page) => !page.includes("/lab/"),
      customPages: ["https://nitish.sh/resume.pdf"],
    }),
    opengraphImages({
      options: { width: 1200, height: 630, fonts: ogFonts },
      render: renderOpenGraphImage,
    }),
  ],
});
