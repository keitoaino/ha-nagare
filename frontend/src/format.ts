import type { Localize } from './localize';

const KIBIBYTE = 1024;

function decimal(value: number, language: string, fractionDigits: number): string {
  return new Intl.NumberFormat(language, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatRate(bytesPerSecond: number, language: string): string {
  const kibibytes = bytesPerSecond / KIBIBYTE;
  return kibibytes >= KIBIBYTE
    ? `${decimal(kibibytes / KIBIBYTE, language, 1)} MB/s`
    : `${decimal(kibibytes, language, 0)} KB/s`;
}

export function formatSize(bytes: number, language: string): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  let value = bytes;
  let unitIndex = 0;
  while (value >= KIBIBYTE && unitIndex < units.length - 1) {
    value /= KIBIBYTE;
    unitIndex += 1;
  }
  return `${decimal(value, language, unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

export function formatRatio(ratio: number, language: string): string {
  return decimal(ratio, language, 2);
}

export function formatEta(seconds: number, localize: Localize): string {
  if (seconds <= 0) {
    return '';
  }
  if (seconds < 60) {
    return localize('eta.under_minute');
  }
  if (seconds < 3600) {
    return localize('eta.minutes', { minutes: Math.round(seconds / 60) });
  }
  if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.round((seconds % 3600) / 60);
    return minutes ? localize('eta.hours_minutes', { hours, minutes }) : localize('eta.hours', { hours });
  }
  return localize('eta.days', { days: Math.round(seconds / 86400) });
}

export function formatTime(isoTime: string, language: string): string {
  return new Intl.DateTimeFormat(language, { hour: '2-digit', minute: '2-digit' }).format(new Date(isoTime));
}
