import { describe, expect, it } from 'vitest';

import { createLocalize, resolveLanguage } from './localize';

describe('resolveLanguage', () => {
  it('falls back to English for missing and unknown languages', () => {
    expect(resolveLanguage(undefined)).toBe('en');
    expect(resolveLanguage('xx')).toBe('en');
  });

  it('uses the base language of a regional code', () => {
    expect(resolveLanguage('en-GB')).toBe('en');
  });
});

describe('createLocalize', () => {
  const localize = createLocalize('en');

  it('fills placeholders', () => {
    expect(localize('card.showing', { shown: 8, total: 229 })).toBe('Showing 8 of 229');
  });

  it('leaves unknown placeholders visible', () => {
    expect(localize('card.showing', { shown: 8 })).toBe('Showing 8 of {total}');
  });

  it('returns the key when a string is missing', () => {
    expect(localize('card.does_not_exist')).toBe('card.does_not_exist');
  });
});
