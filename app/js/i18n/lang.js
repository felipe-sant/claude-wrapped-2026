// The interface language: 'ru' or 'en'. Set once at boot (main.js), read by the
// formatters (core/format.js) and the dictionaries (i18n/index.js). Kept apart from
// both so they can import it without importing each other.
export const LANGS = ['ru', 'en', 'pt'];

let lang = 'ru';

export const setLang = (l) => { lang = LANGS.includes(l) ? l : 'ru'; };
export const getLang = () => lang;

/** 'ru' when a locale tag ("ru-RU", "ru") is Russian, otherwise 'en'. */
export const langOfLocale = (locale) => (/^ru\b/i.test(String(locale || '')) ? 'ru' : /^pt\b/i.test(String(locale || '')) ? 'pt' : 'en');
