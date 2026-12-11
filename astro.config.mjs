import { defineConfig } from "astro/config";

import sitemap from "@astrojs/sitemap";

// GitHub Pages with the custom domain in public/CNAME; the site is served from the root.
export default defineConfig({
  site: "https://ariftahab.dev",
  base: "/",
  integrations: [sitemap()],
});