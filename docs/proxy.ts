import { createI18nMiddleware } from 'fumadocs-core/i18n/middleware';

import { i18n } from '@/lib/i18n';

export default createI18nMiddleware(i18n);

export const config = {
  // Skip the API routes (search), Next internals, the OG image routes and any
  // path with a file extension (llms.txt, sitemap.xml, robots.txt, assets…):
  // none of them need the locale rewrite, and matching them broke the static
  // `llms.mdx` and `og` routes.
  matcher: ['/((?!api|_next|og/|opengraph-image|.*\\..*).*)'],
};
