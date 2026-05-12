import type { ReactNode } from 'react';

import { defineI18nUI } from 'fumadocs-ui/i18n';
import { RootProvider } from 'fumadocs-ui/provider/next';

import { i18n } from '@/lib/i18n';
import en from '@/messages/en.json';
import fr from '@/messages/fr.json';

const { provider } = defineI18nUI(i18n, {
  en,
  fr,
});

export function generateStaticParams() {
  return i18n.languages.map((lang) => ({ lang }));
}

export default async function LangLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  return (
    <RootProvider i18n={provider(lang)} search={{ enabled: false }}>
      {children}
    </RootProvider>
  );
}
