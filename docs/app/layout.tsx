import 'fumadocs-ui/style.css';

import './global.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { Geist, Geist_Mono } from 'next/font/google';

import {
  DEFAULT_LANGUAGE,
  GOOGLE_SITE_VERIFICATION,
  ORGANIZATION_NAME,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  TWITTER_HANDLE,
} from '@/lib/constants';

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  // Makes every relative URL in the metadata (canonical, Open Graph, OG image)
  // resolve against the deployed site instead of localhost.
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} - ${SITE_TAGLINE}`,
    template: `${SITE_NAME} - %s`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  creator: ORGANIZATION_NAME,
  publisher: ORGANIZATION_NAME,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
  },
  ...(TWITTER_HANDLE && {
    twitter: {
      card: 'summary_large_image',
      site: TWITTER_HANDLE,
      creator: TWITTER_HANDLE,
      description: SITE_DESCRIPTION,
    },
  }),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  ...(GOOGLE_SITE_VERIFICATION && {
    verification: { google: GOOGLE_SITE_VERIFICATION },
  }),
};

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0b0f' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      className={`${geistSans.variable} ${geistMono.variable}`}
      lang={DEFAULT_LANGUAGE}
      suppressHydrationWarning
    >
      {/* The single Fumadocs RootProvider lives in app/[lang]/layout.tsx with the
          i18n config. Nesting a second one here duplicates the next-themes /
          search providers, so the root layout only renders html/body. */}
      <body>{children}</body>
    </html>
  );
}
