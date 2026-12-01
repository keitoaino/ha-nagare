import { describe, expect, it } from 'vitest';

import { formatEta, formatRate, formatRatio, formatSize } from './format';
import { createLocalize } from './localize';

describe('formatRate', () => {
  it('uses KB/s below one mebibyte per second', () => {
    expect(formatRate(512 * 1024, 'en')).toBe('512 KB/s');
  });

  it('switches to MB/s with one decimal', () => {
    expect(formatRate(9_114 * 1024, 'en')).toBe('8.9 MB/s');
  });

  it("uses the language's decimal separator", () => {
    expect(formatRate(9_114 * 1024, 'de')).toBe('8,9 MB/s');
  });
});

describe('formatSize', () => {
  it('keeps bytes whole', () => {
    expect(formatSize(512, 'en')).toBe('512 B');
  });

  it('picks the largest unit below 1024', () => {
    expect(formatSize(2.3 * 1024 ** 3, 'en')).toBe('2.3 GB');
    expect(formatSize(3.7 * 1024 ** 4, 'en')).toBe('3.7 TB');
  });
});

describe('formatRatio', () => {
  it('always shows two decimals', () => {
    expect(formatRatio(12.4, 'en')).toBe('12.40');
  });
});

describe('formatEta', () => {
  const localize = createLocalize('en');

  it('is empty when Deluge has no estimate', () => {
    expect(formatEta(0, localize)).toBe('');
    expect(formatEta(-1, localize)).toBe('');
  });

  it.each([
    [30, '<1 min'],
    [180, '3 min'],
    [3600, '1 h'],
    [7500, '2 h 5 min'],
    [3 * 86400, '3 d'],
  ])('formats %i seconds as %s', (seconds, expected) => {
    expect(formatEta(seconds, localize)).toBe(expected);
  });
});
