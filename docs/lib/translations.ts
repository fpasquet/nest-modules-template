import { uiTranslations } from 'fumadocs-ui/i18n';

import en from '@/messages/en.json';

import { i18n } from './i18n';

/**
 * Translation registry handed to the Fumadocs `RootProvider`: the built-in UI
 * strings (search dialog, theme toggle, "On this page"…) extended with the
 * overrides in `messages/`. One entry per language declared in
 * `SUPPORTED_LANGUAGES`.
 */
export const translations = i18n.translations().extend(uiTranslations()).add({
  en,
});
