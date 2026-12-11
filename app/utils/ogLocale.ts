/**
 * OpenGraph locale names use the language_TERRITORY format.
 * @see https://ogp.me/#optional
 */
const OG_LOCALES: Record<string, string> = {
  en: 'en_US',
  ru: 'ru_RU',
  ka: 'ka_GE',
};

export function ogLocaleFor(locale: string): string {
  return OG_LOCALES[locale] ?? 'en_US';
}
