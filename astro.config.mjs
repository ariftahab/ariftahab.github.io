import { defineConfig } from "astro/config";

import sitemap from "@astrojs/sitemap";

// Cloudflare Workers at ariftahab.dev; English at the root, Turkish under /tr/.
export default defineConfig({
  site: "https://ariftahab.dev",
  base: "/",
  integrations: [sitemap()],
});