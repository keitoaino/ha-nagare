import { svg } from 'lit';
import type { TemplateResult } from 'lit';

export const iconPaths = {
  down: 'M12 5v14M6 13l6 6 6-6',
  up: 'M12 19V5M6 11l6-6 6 6',
  peers:
    'M16 20v-1a4 4 0 00-4-4H6a4 4 0 00-4 4v1M9 11a3 3 0 100-6 3 3 0 000 6M22 20v-1a4 4 0 00-3-3.9M16 5.1a3 3 0 010 5.8',
  pause: 'M9 6v12M15 6v12',
  play: 'M8 5.5v13l11-6.5z',
  queued: 'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z',
  checking: 'M20 12a8 8 0 11-2.3-5.6M20 4v4h-4',
  error: 'M12 8v5M12 16.5v.01M10.3 4.2L2.7 17.5A2 2 0 004.4 20.5h15.2a2 2 0 001.7-3L13.7 4.2a2 2 0 00-3.4 0z',
  inbox: 'M3 13l3-8h12l3 8M3 13v6h18v-6M3 13h5l1 2h6l1-2h5',
};

export function icon(path: string, size: number, strokeWidth = 1.8): TemplateResult {
  return svg`<svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke-width=${strokeWidth} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${path}></path></svg>`;
}
