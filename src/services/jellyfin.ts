import { JellyfinServerConfig, JellyfinItem } from '../types';

/**
 * Minimal Jellyfin REST client — only talks to a server you configure yourself.
 * No site scraping, no third-party content discovery. Auth is via an API key
 * you generate in Jellyfin's own dashboard (Settings > API Keys).
 */

function authHeader(apiKey: string) {
  return {
    'X-Emby-Token': apiKey,
  };
}

export async function fetchLibraryItems(
  config: JellyfinServerConfig,
  parentId?: string
): Promise<JellyfinItem[]> {
  const params = new URLSearchParams({
    Recursive: parentId ? 'false' : 'true',
    IncludeItemTypes: 'Movie,Series,Episode,Folder',
    SortBy: 'SortName',
    ...(parentId ? { ParentId: parentId } : {}),
  });

  const url = `${config.baseUrl}/Users/${config.userId}/Items?${params.toString()}`;

  const res = await fetch(url, { headers: authHeader(config.apiKey) });
  if (!res.ok) {
    throw new Error(`Jellyfin request failed: ${res.status} ${res.statusText}`);
  }
  const data = await res.json();
  return data.Items ?? [];
}

export function getStreamUrl(config: JellyfinServerConfig, itemId: string): string {
  // Direct-play stream URL for casting. Jellyfin will remux/transcode
  // server-side as needed based on the container/codec.
  const params = new URLSearchParams({
    Static: 'true',
    api_key: config.apiKey,
  });
  return `${config.baseUrl}/Videos/${itemId}/stream?${params.toString()}`;
}

export function getImageUrl(config: JellyfinServerConfig, itemId: string): string {
  return `${config.baseUrl}/Items/${itemId}/Images/Primary`;
}
