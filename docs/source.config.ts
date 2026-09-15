import { defineConfig, defineDocs, frontmatterSchema } from 'fumadocs-mdx/config';
import lastModified from 'fumadocs-mdx/plugins/last-modified';
import { z } from 'zod';

import { DOCS_CONTENT_DIR } from './lib/constants';

export const docs = defineDocs({
  dir: DOCS_CONTENT_DIR,
  docs: {
    // `title`/`description` drive the sidebar label, the page <h1> and the
    // on-page lede (UX). The optional `seo` object overrides only the
    // `<title>`, meta description and Open Graph tags (search), so the
    // human-facing content and the search snippet can be tuned independently.
    schema: frontmatterSchema.extend({
      seo: z
        .object({
          title: z.string().optional(),
          description: z.string().optional(),
        })
        .optional(),
    }),
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
});

export default defineConfig({
  // Git-based last modified dates, surfaced as `page.data.lastModified` (sitemap
  // <lastmod>, JSON-LD dateModified). On Vercel set VERCEL_DEEP_CLONE=true so the
  // full git history is available at build time.
  plugins: [lastModified()],
});
