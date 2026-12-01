import de from './translations/de.json';
import en from './translations/en.json';

type TranslationTree = { [key: string]: string | TranslationTree };
export type Placeholders = Record<string, string | number>;
export type Localize = (key: string, placeholders?: Placeholders) => string;

const TRANSLATIONS: Record<string, TranslationTree> = { en, de };

function lookup(tree: TranslationTree | undefined, key: string): string | undefined {
  let node: string | TranslationTree | undefined = tree;
  for (const part of key.split('.')) {
    if (node === undefined || typeof node === 'string') {
      return undefined;
    }
    node = node[part];
  }
  return typeof node === 'string' ? node : undefined;
}

// Home Assistant language codes can carry a region ("de-CH", "pt-BR"); fall back to
// the base language, then English.
export function resolveLanguage(language: string | undefined): string {
  if (language && TRANSLATIONS[language]) {
    return language;
  }
  const base = language?.split('-')[0];
  return base && TRANSLATIONS[base] ? base : 'en';
}

export function createLocalize(language: string | undefined): Localize {
  const translations = TRANSLATIONS[resolveLanguage(language)];
  return (key, placeholders) => {
    const template = lookup(translations, key) ?? lookup(TRANSLATIONS.en, key) ?? key;
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      placeholders && name in placeholders ? String(placeholders[name]) : match,
    );
  };
}
