export const SITE_NAME = 'NestJS Packages';
export const SITE_TAGLINE = 'Reusable NestJS packages';
export const SITE_DESCRIPTION =
  'Documentation for reusable NestJS packages and the example application.';

export const GITHUB_OWNER = 'your-org';
export const GITHUB_REPOSITORY = 'your-repo';
export const GITHUB_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPOSITORY}`;

/**
 * Public base URL of the deployed documentation site — used for canonical URLs,
 * the sitemap, robots.txt and the Open Graph/JSON-LD metadata. Set
 * NEXT_PUBLIC_SITE_URL at build time (Vercel project env var) to the real domain.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? `https://${GITHUB_REPOSITORY}.example.com`
).replace(/\/$/, '');

/** Organization credited as author/publisher in the JSON-LD graph. */
export const ORGANIZATION_NAME = 'your-org';
export const ORGANIZATION_URL = `https://github.com/${GITHUB_OWNER}`;

/** Optional: `@handle` used for Twitter/X cards. Leave empty to omit the tags. */
export const TWITTER_HANDLE: string = '';

/** Optional: value of the `google-site-verification` meta tag. */
export const GOOGLE_SITE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? '';

export const DOCS_BASE_PATH = '/docs';
export const DOCS_CONTENT_DIR = 'content/docs';

/**
 * The site ships a single language, but keeps the whole i18n plumbing (the
 * `[lang]` segment, the `<page>.en.mdx` suffix, `messages/en.json`). Adding a
 * language is therefore additive and touches no route: declare it here, add
 * `messages/<lang>.json`, and translate pages one `<page>.<lang>.mdx` at a
 * time — pages without a translation keep serving the default language.
 */
export const DEFAULT_LANGUAGE = 'en';
export const SUPPORTED_LANGUAGES = ['en'] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
