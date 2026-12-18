import { LitElement, html, nothing } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';

import { formatEta, formatRate, formatRatio, formatSize, formatTime } from './format';
import { icon, iconPaths } from './icons';
import { createLocalize } from './localize';
import type { Localize } from './localize';
import { cardStyles } from './styles';
import type {
  FilterId,
  HomeAssistant,
  Layout,
  NagareCardConfig,
  NagarePayload,
  SortId,
  Torrent,
  TorrentKind,
} from './types';
import './nagare-card-editor';

const DEFAULTS = {
  layout: 'full' as Layout,
  filter: 'all' as FilterId,
  sort: 'attention' as SortId,
  max_items: 8,
  show_title: true,
  show_speeds: true,
  show_filters: true,
  show_progress: true,
  scrollable: false,
};

const FILTERS: { id: FilterId; kinds: TorrentKind[] }[] = [
  { id: 'all', kinds: ['error', 'downloading', 'checking', 'queued', 'seeding', 'paused'] },
  { id: 'downloading', kinds: ['downloading', 'checking', 'queued'] },
  { id: 'seeding', kinds: ['seeding'] },
  { id: 'paused', kinds: ['paused'] },
  { id: 'error', kinds: ['error'] },
];

const ATTENTION_ORDER: TorrentKind[] = ['error', 'downloading', 'checking', 'queued', 'seeding', 'paused'];

const TINTS: Record<TorrentKind, string> = {
  downloading: 'var(--accent-color)',
  seeding: 'var(--success-color)',
  paused: 'var(--secondary-text-color)',
  queued: 'var(--secondary-text-color)',
  checking: 'var(--secondary-text-color)',
  error: 'var(--error-color)',
};

const KIND_ICONS: Record<TorrentKind, string> = {
  downloading: iconPaths.down,
  seeding: iconPaths.up,
  paused: iconPaths.pause,
  queued: iconPaths.queued,
  checking: iconPaths.checking,
  error: iconPaths.error,
};

const RESUBSCRIBE_DELAY = 5000; // milliseconds

type ResolvedConfig = NagareCardConfig & typeof DEFAULTS;
type Rendered = TemplateResult | typeof nothing;

export class NagareCard extends LitElement {
  static styles = cardStyles;

  static properties = {
    hass: { attribute: false },
    config: { state: true },
    payload: { state: true },
    activeFilter: { state: true },
    pendingIds: { state: true },
    errorMessage: { state: true },
    isRetrying: { state: true },
  };

  hass?: HomeAssistant;
  config!: ResolvedConfig;
  payload?: NagarePayload;
  activeFilter?: FilterId;
  pendingIds = new Set<string>();
  errorMessage?: string;
  isRetrying = false;

  private unsubscribe?: Promise<() => Promise<void>>;
  private subscribedDeviceId?: string;
  private resubscribeTimer?: number;
  private connection?: HomeAssistant['connection'];
  private localizeLanguage?: string;
  private cachedLocalize?: Localize;

  private get language(): string {
    return this.hass?.locale?.language ?? this.hass?.language ?? 'en';
  }

  private get localize(): Localize {
    if (!this.cachedLocalize || this.localizeLanguage !== this.language) {
      this.localizeLanguage = this.language;
      this.cachedLocalize = createLocalize(this.language);
    }
    return this.cachedLocalize;
  }

  private get cardTitle(): string {
    return this.config.title || this.localize('card.default_title');
  }

  static getConfigElement(): HTMLElement {
    return document.createElement('nagare-card-editor');
  }

  static getStubConfig(hass: HomeAssistant): Partial<NagareCardConfig> {
    const entity = Object.values(hass.entities ?? {}).find((entry) => entry.platform === 'nagare' && entry.device_id);
    return { device_id: entity?.device_id };
  }

  setConfig(config: NagareCardConfig): void {
    if (!config) {
      throw new Error('Invalid configuration');
    }
    this.config = { ...DEFAULTS, ...config };
    if (this.subscribedDeviceId !== this.config.device_id) {
      this.activeFilter = undefined;
      this.resubscribe();
    }
  }

  getCardSize(): number {
    if (this.config?.layout === 'summary') {
      return 3;
    }
    return 2 + Math.min(this.config?.max_items ?? DEFAULTS.max_items, this.payload?.torrents?.length ?? 1);
  }

  getGridOptions(): Record<string, unknown> {
    return this.config?.layout === 'summary'
      ? { columns: 6, min_columns: 6, rows: 'auto' }
      : { columns: 12, min_columns: 6, rows: 'auto' };
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.resubscribe();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.dropSubscription();
    this.connection?.removeEventListener('ready', this.resubscribe);
    this.connection = undefined;
  }

  private get visibleRows(): number {
    return Math.max(1, Number(this.config.max_items) || DEFAULTS.max_items);
  }

  protected updated(changed: PropertyValues): void {
    if (changed.has('hass') && !this.unsubscribe && this.resubscribeTimer === undefined) {
      this.resubscribe();
    }
    this.fitScrollHeight();
  }

  // Rows differ in height by layout and options, so the scroll area is sized from a
  // rendered row rather than a fixed pixel value.
  private fitScrollHeight(): void {
    const container = this.renderRoot.querySelector<HTMLElement>('.rows.is-scrollable');
    const rows = container?.querySelectorAll<HTMLElement>('.row, .compact-row');
    if (!container || !rows?.length) {
      return;
    }
    // Every row after the first carries a 1px divider, so it is measured separately.
    const firstHeight = rows[0].getBoundingClientRect().height;
    const otherHeight = rows[1]?.getBoundingClientRect().height ?? firstHeight;
    const height = `${Math.ceil(firstHeight + otherHeight * (this.visibleRows - 1))}px`;
    if (container.style.maxHeight !== height) {
      container.style.maxHeight = height;
    }
  }

  private dropSubscription(): void {
    window.clearTimeout(this.resubscribeTimer);
    this.resubscribeTimer = undefined;
    this.unsubscribe?.then((unsubscribe) => unsubscribe()).catch(() => undefined);
    this.unsubscribe = undefined;
    this.subscribedDeviceId = undefined;
  }

  // An arrow function, so it can be added and removed as a connection listener.
  private resubscribe = (): void => {
    const previousDeviceId = this.subscribedDeviceId;
    this.dropSubscription();
    const deviceId = this.config?.device_id;
    if (!this.hass || !deviceId || !this.isConnected) {
      return;
    }
    // Reconnecting to the same server keeps what is on screen until new data arrives.
    if (previousDeviceId !== deviceId) {
      this.payload = undefined;
      this.errorMessage = undefined;
    }
    if (!this.connection) {
      this.connection = this.hass.connection;
      this.connection.addEventListener('ready', this.resubscribe);
    }
    this.subscribedDeviceId = deviceId;
    const subscription = this.hass.connection.subscribeMessage<NagarePayload>(
      (payload) => {
        this.payload = payload;
        this.errorMessage = undefined;
        this.pendingIds = new Set();
      },
      { type: 'nagare/subscribe', device_id: deviceId },
      // Home Assistant accepts connections before Nagare has started, when its own
      // resubscribe would fail for good; the "ready" listener and the timer retry instead.
      { resubscribe: false },
    );
    this.unsubscribe = subscription;
    subscription.catch((error: { code?: unknown }) => {
      if (this.unsubscribe !== subscription) {
        return;
      }
      this.unsubscribe = undefined;
      if (error?.code === 'device_not_found') {
        this.errorMessage = 'alert.not_found_detail';
      }
      this.resubscribeTimer = window.setTimeout(this.resubscribe, RESUBSCRIBE_DELAY);
    });
  };

  private async retry(): Promise<void> {
    if (!this.hass || !this.config.device_id) {
      return;
    }
    this.isRetrying = true;
    try {
      await this.hass.callWS({ type: 'nagare/refresh', device_id: this.config.device_id });
    } finally {
      this.isRetrying = false;
    }
  }

  private async toggleTorrent(torrent: Torrent): Promise<void> {
    if (!this.hass || !this.config.device_id) {
      return;
    }
    this.pendingIds = new Set(this.pendingIds).add(torrent.id);
    try {
      await this.hass.callService('nagare', torrent.kind === 'paused' ? 'resume' : 'pause', {
        device_id: this.config.device_id,
        torrent_ids: [torrent.id],
      });
    } catch (error) {
      const pending = new Set(this.pendingIds);
      pending.delete(torrent.id);
      this.pendingIds = pending;
      console.error('Nagare: could not change torrent', error);
    }
  }

  private filterCount(filter: (typeof FILTERS)[number]): number {
    const counts = this.payload?.counts;
    if (!counts) {
      return 0;
    }
    return filter.id === 'all' ? counts.all : filter.kinds.reduce((sum, kind) => sum + (counts[kind] ?? 0), 0);
  }

  private sortTorrents(torrents: Torrent[]): Torrent[] {
    const sorted = [...torrents];
    switch (this.config.sort) {
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'progress':
        return sorted.sort((a, b) => b.progress - a.progress);
      case 'added':
        return sorted.sort((a, b) => b.added - a.added);
      default:
        return sorted.sort((a, b) => ATTENTION_ORDER.indexOf(a.kind) - ATTENTION_ORDER.indexOf(b.kind));
    }
  }

  private queueLabel(torrent: Torrent): string {
    // Deluge's queue is zero-based and -1 when the torrent is not queued.
    return torrent.queue >= 0
      ? this.localize('row.queue_position', { position: torrent.queue + 1 })
      : this.localize('row.queued');
  }

  private torrentDetail(torrent: Torrent): string {
    const localize = this.localize;
    const language = this.language;
    const size = formatSize(torrent.size, language);
    const percent = new Intl.NumberFormat(language, { style: 'percent' }).format(torrent.progress / 100);
    switch (torrent.kind) {
      case 'downloading': {
        const parts = [
          localize('row.done_of_size', { done: formatSize(torrent.done, language), size }),
          `↓ ${formatRate(torrent.download_rate, language)}`,
        ];
        const eta = formatEta(torrent.eta, localize);
        if (eta) {
          parts.push(localize('row.time_left', { eta }));
        }
        parts.push(localize('row.seeds', { count: torrent.seeds }));
        return parts.join(' · ');
      }
      case 'seeding':
        return [
          size,
          `↑ ${formatRate(torrent.upload_rate, language)}`,
          localize('row.ratio', { ratio: formatRatio(torrent.ratio, language) }),
          localize('row.uploaded', { size: formatSize(torrent.uploaded, language) }),
        ].join(' · ');
      case 'queued':
        return [size, percent, this.queueLabel(torrent)].join(' · ');
      case 'checking':
        return [size, percent, localize('row.checking')].join(' · ');
      case 'paused':
        return [size, percent, localize('row.paused')].join(' · ');
      default:
        return [size, torrent.message || localize('row.error')].join(' · ');
    }
  }

  private torrentMeta(torrent: Torrent): string {
    switch (torrent.kind) {
      case 'downloading':
        return `↓ ${formatRate(torrent.download_rate, this.language)}`;
      case 'seeding':
        return this.localize('row.ratio', { ratio: formatRatio(torrent.ratio, this.language) });
      case 'queued':
        return this.queueLabel(torrent);
      default:
        return this.localize(`row.${torrent.kind}`);
    }
  }

  protected render(): Rendered {
    if (!this.config) {
      return nothing;
    }
    if (!this.config.device_id) {
      return this.renderAlert(this.localize('alert.no_server_title'), this.localize('alert.no_server_detail'), false);
    }
    if (this.errorMessage) {
      return this.renderAlert(this.localize('alert.not_found_title'), this.localize(this.errorMessage), false);
    }
    return this.config.layout === 'summary' ? this.renderSummary() : this.renderList();
  }

  private renderAlert(title: string, detail: string, canRetry: boolean, isInsideCard = false): TemplateResult {
    const alert = html`
      <div class="alert" role="alert">
        ${icon(iconPaths.error, 20)}
        <div class="alert-text">
          <div class="alert-title">${title}</div>
          <div class="alert-detail secondary">${detail}</div>
        </div>
        ${canRetry
          ? html`<button class="retry" ?disabled=${this.isRetrying} @click=${this.retry}>
              ${this.localize('alert.retry')}
            </button>`
          : nothing}
      </div>
    `;
    return isInsideCard ? alert : html`<ha-card>${alert}</ha-card>`;
  }

  private unavailableDetail(payload: NagarePayload): string {
    if (!payload.last_update) {
      return payload.host;
    }
    const time = formatTime(payload.last_update, this.language);
    return `${this.localize('alert.last_update', { time })} · ${payload.host}`;
  }

  private renderList(): TemplateResult {
    const payload = this.payload;
    const isAvailable = payload?.available === true;
    const activeFilter =
      FILTERS.find((filter) => filter.id === (this.activeFilter ?? this.config.filter)) ?? FILTERS[0];
    const matching = this.sortTorrents(
      (payload?.torrents ?? []).filter((torrent) => activeFilter.kinds.includes(torrent.kind)),
    );
    const isScrollable = this.config.scrollable === true;
    const shown = isScrollable ? matching : matching.slice(0, this.visibleRows);
    const total = Math.max(this.filterCount(activeFilter), matching.length);

    return html`
      <ha-card>
        ${this.config.show_title ? html`<div class="header"><div class="title">${this.cardTitle}</div></div>` : nothing}
        ${!payload
          ? html`<div class="empty secondary"><div class="empty-detail">${this.localize('card.connecting')}</div></div>`
          : !isAvailable
            ? this.renderAlert(this.localize('alert.unavailable_title'), this.unavailableDetail(payload), true, true)
            : html`
                ${this.config.show_filters ? this.renderChips(activeFilter.id) : nothing}
                ${shown.length === 0
                  ? this.renderEmpty(activeFilter.id)
                  : html`<div class="rows ${isScrollable ? 'is-scrollable' : ''}">
                      ${this.config.layout === 'compact' ? this.renderCompactRows(shown) : this.renderFullRows(shown)}
                    </div>`}
                <div class="footer secondary numeric">
                  <span>
                    ${total > shown.length
                      ? this.localize('card.showing', { shown: shown.length, total })
                      : this.localize(total === 1 ? 'card.count_one' : 'card.count', { count: total })}
                  </span>
                  ${this.config.show_speeds ? this.renderSpeeds() : nothing}
                </div>
              `}
      </ha-card>
    `;
  }

  private renderSpeeds(): TemplateResult {
    const down = formatRate(this.payload?.download_rate ?? 0, this.language);
    const up = formatRate(this.payload?.upload_rate ?? 0, this.language);
    const connections = this.payload?.connections;
    return html`
      <div class="speeds numeric">
        <span><span class="speed-down">${icon(iconPaths.down, 12, 2.4)}</span>${down}</span>
        <span><span class="speed-up">${icon(iconPaths.up, 12, 2.4)}</span>${up}</span>
        ${typeof connections === 'number'
          ? html`<span
              title=${this.localize('card.connections', { count: connections })}
              aria-label=${this.localize('card.connections', { count: connections })}
              ><span class="connections" aria-hidden="true">${icon(iconPaths.peers, 12, 2)}</span>${connections}</span
            >`
          : nothing}
      </div>
    `;
  }

  private renderChips(activeId: FilterId): TemplateResult {
    return html`
      <div class="chips" role="group" aria-label=${this.localize('card.filter_group')}>
        ${FILTERS.filter(
          // "All" and the selected filter stay, so the selection is never hidden.
          (filter) => filter.id === 'all' || filter.id === activeId || this.filterCount(filter) > 0,
        ).map(
          (filter) => html`
            <button
              class="chip"
              aria-pressed=${filter.id === activeId ? 'true' : 'false'}
              @click=${() => this.pickFilter(filter.id)}
            >
              ${this.localize(`filter.${filter.id}`)} <span class="count numeric">${this.filterCount(filter)}</span>
            </button>
          `,
        )}
      </div>
    `;
  }

  private pickFilter(filterId: FilterId): void {
    this.activeFilter = filterId;
    this.renderRoot.querySelector('.rows')?.scrollTo({ top: 0 });
  }

  private renderEmpty(filterId: FilterId): TemplateResult {
    return html`
      <div class="empty">
        ${icon(iconPaths.inbox, 28, 1.6)}
        <div class="empty-title">${this.localize('empty.title')}</div>
        <div class="empty-detail secondary">${this.localize(filterId === 'all' ? 'empty.all' : 'empty.filtered')}</div>
      </div>
    `;
  }

  private renderFullRows(torrents: Torrent[]): TemplateResult {
    return html`
      <div>
        ${torrents.map((torrent) => {
          const isPaused = torrent.kind === 'paused';
          const isPending = this.pendingIds.has(torrent.id);
          const fill = torrent.kind === 'seeding' || torrent.kind === 'error' ? 100 : Math.round(torrent.progress);
          return html`
            <div class="row ${torrent.kind === 'error' ? 'is-error' : ''}">
              <div class="row-disc" style="stroke:${TINTS[torrent.kind]}">${icon(KIND_ICONS[torrent.kind], 16)}</div>
              <div class="row-body">
                <div class="row-name" title=${torrent.name}>${torrent.name}</div>
                ${this.config.show_progress
                  ? html`<div
                      class="progress"
                      role="progressbar"
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-valuenow=${fill}
                    >
                      <div class="progress-fill" style="width:${fill}%; background:${TINTS[torrent.kind]}"></div>
                    </div>`
                  : nothing}
                <div class="row-detail secondary numeric">${this.torrentDetail(torrent)}</div>
              </div>
              <button
                class="icon-button"
                aria-label=${this.localize(isPaused ? 'row.resume' : 'row.pause', { name: torrent.name })}
                ?disabled=${isPending}
                @click=${() => this.toggleTorrent(torrent)}
              >
                ${icon(isPaused ? iconPaths.play : iconPaths.pause, 16, 2)}
              </button>
            </div>
          `;
        })}
      </div>
    `;
  }

  private renderCompactRows(torrents: Torrent[]): TemplateResult {
    return html`
      <div class="compact-list">
        ${torrents.map(
          (torrent) => html`
            <div
              class="compact-row ${torrent.kind === 'error' ? 'is-error' : ''}"
              style="stroke:${TINTS[torrent.kind]}"
            >
              ${icon(KIND_ICONS[torrent.kind], 16)}
              <div class="compact-name" title=${torrent.name}>${torrent.name}</div>
              <div class="compact-meta secondary numeric">${this.torrentMeta(torrent)}</div>
            </div>
          `,
        )}
      </div>
    `;
  }

  private renderSummary(): TemplateResult {
    const payload = this.payload;
    const isAvailable = payload?.available === true;
    const counts = payload?.counts;
    const speedLine = !payload
      ? this.localize('card.connecting')
      : isAvailable
        ? `↓ ${formatRate(payload.download_rate ?? 0, this.language)} · ↑ ${formatRate(payload.upload_rate ?? 0, this.language)}`
        : this.localize('alert.unavailable');
    const stats = [
      { label: this.localize('summary.downloading'), value: counts?.downloading ?? 0, tint: 'var(--accent-color)' },
      { label: this.localize('summary.seeding'), value: counts?.seeding ?? 0, tint: 'var(--success-color)' },
      {
        label: this.localize('summary.waiting'),
        value: (counts?.paused ?? 0) + (counts?.queued ?? 0) + (counts?.checking ?? 0),
        tint: 'var(--secondary-text-color)',
      },
      { label: this.localize('summary.errors'), value: counts?.error ?? 0, tint: 'var(--error-color)' },
    ].filter((stat) => stat.value > 0);
    return html`
      <ha-card>
        <div class="summary">
          <div class="summary-head">
            <div class="summary-disc">${icon(iconPaths.down, 20)}</div>
            <div>
              ${this.config.show_title ? html`<div class="summary-title">${this.cardTitle}</div>` : nothing}
              <div class="summary-line secondary numeric">${speedLine}</div>
            </div>
          </div>
          ${isAvailable && stats.length > 0
            ? html`<div class="stats">
                ${stats.map(
                  (stat) => html`
                    <div class="stat">
                      <div class="stat-value numeric">${stat.value}</div>
                      <div class="stat-label secondary">
                        <span class="dot" style="background:${stat.tint}"></span>${stat.label}
                      </div>
                    </div>
                  `,
                )}
              </div>`
            : nothing}
        </div>
      </ha-card>
    `;
  }
}

if (!customElements.get('nagare-card')) {
  customElements.define('nagare-card', NagareCard);
}

declare global {
  interface Window {
    customCards?: { type: string; name: string; description: string; preview?: boolean; documentationURL?: string }[];
  }
}

window.customCards = window.customCards ?? [];
if (!window.customCards.some((card) => card.type === 'nagare-card')) {
  window.customCards.push({
    type: 'nagare-card',
    name: 'Nagare',
    description: createLocalize(navigator.language)('card.description'),
    preview: true,
    documentationURL: 'https://github.com/keitoaino/ha-nagare',
  });
}
