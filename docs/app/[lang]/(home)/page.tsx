import { redirect } from 'next/navigation';

import { DOCS_BASE_PATH } from '@/lib/constants';
import { i18n } from '@/lib/i18n';

// The template ships no landing page: the site root sends visitors straight to
// the docs. `hideLocale: 'default-locale'` means the default language has no
// prefix, so only the other locales keep theirs.
export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  redirect(lang === i18n.defaultLanguage ? DOCS_BASE_PATH : `/${lang}${DOCS_BASE_PATH}`);
}
