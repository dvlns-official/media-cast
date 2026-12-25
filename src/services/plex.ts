import { PlexServerConfig, MediaItem, MediaSourceAdapter, SourceConfig } from '../types';

/**
 * Plex adapter — talks only to a Plex Media Server you own/administer,
 * authenticated with your own X-Plex-Token. No third-party content
 * discovery.
 */

function asPlex(config: SourceConfig): PlexServerConfig {
  if (config.kind !== 'plex') throw new Error('Not a Plex config');
  return config;
}

function mapType(plexType: string): MediaItem['type'] {
  if (plexType === 'show') return 'series';
  if (plexType === 'episode') return 'episode';
  if (plexType === 'movie') return 'movie';
  return 'folder';
}

/**
 * Without a parentId, lists the server's top-level library sections
 * (Movies, TV Shows, ...) as browsable folders. With a parentId, lists
 * that section/directory's contents.
 */
async function listItems(rawConfig: SourceConfig, parentId?: string): Promise<MediaItem[]> {
  const config = asPlex(rawConfig);
  const path = parentId ? `/library/metadata/${parentId}/children` : '/library/sections';

  const url = `${config.baseUrl}${path}?X-Plex-Token=${config.token}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`Plex request failed: ${res.status} ${res.statusText}`);
  }
  const data = await res.json();

  if (!parentId) {
    const sections: any[] = data.MediaContainer?.Directory ?? [];
    return sections.map((section) => ({
      id: `section:${section.key}`,
      sourceId: config.id,
      title: section.title,
      type: 'folder' as const,
    }));
  }

  const container = data.MediaContainer;
  const entries: any[] = container?.Metadata ?? [];

  return entries.map((entry) => {
    const type = mapType(entry.type);
    const isPlayable = type === 'movie' || type === 'episode';
    const partKey = entry.Media?.[0]?.Part?.[0]?.key;

    return {
      id: entry.ratingKey,
      sourceId: config.id,
      title: entry.title,
      type,
      year: entry.year,
      thumbUrl: entry.thumb ? `${config.baseUrl}${entry.thumb}?X-Plex-Token=${config.token}` : undefined,
      streamUrl:
        isPlayable && partKey
          ? `${config.baseUrl}${partKey}?X-Plex-Token=${config.token}`
          : undefined,
    };
  });
}

/**
 * Resolves a library-section "folder" (id like "section:2") to the real
 * Plex key for fetching its children, since /library/sections entries use
 * a different key shape than /library/metadata directories.
 */
export function resolvePlexParentId(id: string): string {
  return id.startsWith('section:') ? id.replace('section:', '') : id;
}

function getThumbUrl(rawConfig: SourceConfig, item: MediaItem): string | undefined {
  return item.thumbUrl;
}

function getStreamUrl(rawConfig: SourceConfig, item: MediaItem): string {
  if (!item.streamUrl) throw new Error('Item is not playable');
  return item.streamUrl;
}

export const plexAdapter: MediaSourceAdapter = {
  kind: 'plex',
  listItems,
  getThumbUrl,
  getStreamUrl,
};
