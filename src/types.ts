export type SourceKind = 'jellyfin' | 'plex';

export interface JellyfinServerConfig {
  kind: 'jellyfin';
  id: string;
  label: string;
  baseUrl: string; // e.g. http://192.168.1.50:8096 or Tailscale hostname
  apiKey: string;
  userId: string;
}

export interface PlexServerConfig {
  kind: 'plex';
  id: string;
  label: string;
  baseUrl: string; // e.g. http://192.168.1.50:32400 or Tailscale hostname
  token: string; // X-Plex-Token
}

export type SourceConfig = JellyfinServerConfig | PlexServerConfig;

/** A single browsable/castable entry, normalized across sources. */
export interface MediaItem {
  id: string;
  sourceId: string;
  title: string;
  type: 'folder' | 'movie' | 'series' | 'episode';
  year?: number;
  thumbUrl?: string;
  /** Present only for playable items (movie/episode). */
  streamUrl?: string;
}

export interface CastableFile {
  name: string;
  uri: string;
  mimeType: string;
}

/**
 * Contract every media source (Jellyfin, Plex, ...) implements. The UI only
 * ever talks to this interface, so adding a new source is "write an adapter",
 * not "change the app".
 */
export interface MediaSourceAdapter {
  kind: SourceKind;
  listItems(config: SourceConfig, parentId?: string): Promise<MediaItem[]>;
  getThumbUrl(config: SourceConfig, item: MediaItem): string | undefined;
  getStreamUrl(config: SourceConfig, item: MediaItem): string;
}
