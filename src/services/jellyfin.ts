import { JellyfinServerConfig, MediaItem, MediaSourceAdapter, SourceConfig } from '../types';

/**
 * Jellyfin adapter — talks only to a server you configure yourself via its
 * own API key. No site scraping, no third-party content discovery.
 */

function asJellyfin(config: SourceConfig): JellyfinServerConfig {
  if (config.kind !== 'jellyfin') throw new Error('Not a Jellyfin config');
  return config;
}

function mapType(itemType: string): MediaItem['type'] {
  if (itemType === 'Series') return 'series';
  if (itemType === 'Episode') return 'episode';
  if (itemType === 'Movie') return 'movie';
  return 'folder';
}

async function listItems(rawConfig: SourceConfig, parentId?: string): Promise<MediaItem[]> {
  const config = asJellyfin(rawConfig);
  const params = new URLSearchParams({
    Recursive: parentId ? 'false' : 'true',
    IncludeItemTypes: 'Movie,Series,Episode,Folder',
    SortBy: 'SortName',
    ...(parentId ? { ParentId: parentId } : {}),
  });

  const url = `${config.baseUrl}/Users/${config.userId}/Items?${params.toString()}`;
  const res = await fetch(url, { headers: { 'X-Emby-Token': config.apiKey } });
  if (!res.ok) {
    throw new Error(`Jellyfin request failed: ${res.status} ${res.statusText}`);
  }
  const data = await res.json();
  const items: any[] = data.Items ?? [];

  return items.map((item) => ({
    id: item.Id,
    sourceId: config.id,
    title: item.Name,
    type: mapType(item.Type),
    year: item.ProductionYear,
    thumbUrl: `${config.baseUrl}/Items/${item.Id}/Images/Primary?api_key=${config.apiKey}`,
    streamUrl:
      item.Type === 'Movie' || item.Type === 'Episode'
        ? `${config.baseUrl}/Videos/${item.Id}/stream?Static=true&api_key=${config.apiKey}`
        : undefined,
  }));
}

function getThumbUrl(rawConfig: SourceConfig, item: MediaItem): string | undefined {
  return item.thumbUrl;
}

function getStreamUrl(rawConfig: SourceConfig, item: MediaItem): string {
  if (!item.streamUrl) throw new Error('Item is not playable');
  return item.streamUrl;
}

export const jellyfinAdapter: MediaSourceAdapter = {
  kind: 'jellyfin',
  listItems,
  getThumbUrl,
  getStreamUrl,
};
