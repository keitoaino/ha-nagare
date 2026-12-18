export type Layout = 'full' | 'compact' | 'summary';
export type FilterId = 'all' | 'downloading' | 'seeding' | 'paused' | 'error';
export type SortId = 'attention' | 'name' | 'progress' | 'added';
export type TorrentKind = 'error' | 'downloading' | 'checking' | 'queued' | 'seeding' | 'paused';

export interface NagareCardConfig {
  type: string;
  device_id?: string;
  title?: string;
  layout?: Layout;
  filter?: FilterId;
  sort?: SortId;
  max_items?: number;
  show_title?: boolean;
  show_speeds?: boolean;
  show_filters?: boolean;
  show_progress?: boolean;
  scrollable?: boolean;
}

export interface Torrent {
  id: string;
  name: string;
  kind: TorrentKind;
  progress: number;
  size: number;
  done: number;
  download_rate: number;
  upload_rate: number;
  eta: number;
  seeds: number;
  ratio: number;
  uploaded: number;
  queue: number;
  message: string;
  added: number;
}

export interface NagarePayload {
  available: boolean;
  host: string;
  last_update: string | null;
  download_rate?: number;
  upload_rate?: number;
  connections?: number | null;
  counts?: Record<TorrentKind | 'all', number>;
  torrents?: Torrent[];
}

export interface HassEntityRegistryDisplayEntry {
  entity_id: string;
  device_id?: string;
  platform?: string;
}

export interface HomeAssistant {
  connection: {
    subscribeMessage<T>(
      callback: (message: T) => void,
      message: Record<string, unknown>,
      options?: { resubscribe?: boolean },
    ): Promise<() => Promise<void>>;
    addEventListener(event: 'ready', callback: () => void): void;
    removeEventListener(event: 'ready', callback: () => void): void;
  };
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  callWS<T>(message: Record<string, unknown>): Promise<T>;
  entities: Record<string, HassEntityRegistryDisplayEntry>;
  locale: { language: string };
  language: string;
}
