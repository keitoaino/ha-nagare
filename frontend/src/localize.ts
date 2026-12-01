/// <reference types="vite/client" />

type TranslationTree = { [key: string]: string | TranslationTree };
export type Placeholders = Record<string, string | number>;
export type Localize = (key: string, placeholders?: Placeholders) => string;

const TRANSLATIONS: Record<string, TranslationTree> = Object.fromEntries(
  Object.entries(
    import.meta.glob<TranslationTree>('./translations/*.json', { eager: true, import: 'default' }),
  ).map(([path, tree]) => [path.slice('./translations/'.length, -'.json'.length), tree]),
);

// Browser and Home Assistant codes that name a language we ship under another code.
const ALIASES: Record<string, string> = {
  zh: 'zh-Hans',
  'zh-CN': 'zh-Hans',
  'zh-SG': 'zh-Hans',
  'zh-TW': 'zh-Hant',
  'zh-HK': 'zh-Hant',
  'zh-MO': 'zh-Hant',
  no: 'nb',
  nn: 'nb',
};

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

// Exact code first ("pt-BR"), then an alias, then the base language ("de-CH" → "de"), then English.
export function resolveLanguage(language: string | undefined): string {
  if (!language) {
    return 'en';
  }
  const base = language.split('-')[0];
  const candidates = [language, ALIASES[language], base, ALIASES[base]];
  return candidates.find((code) => code && TRANSLATIONS[code]) ?? 'en';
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
