import { MediaSourceAdapter, SourceConfig, SourceKind } from '../types';
import { jellyfinAdapter } from './jellyfin';
import { plexAdapter } from './plex';

const adapters: Record<SourceKind, MediaSourceAdapter> = {
  jellyfin: jellyfinAdapter,
  plex: plexAdapter,
};

export function getAdapter(kind: SourceKind): MediaSourceAdapter {
  return adapters[kind];
}

export function getAdapterFor(config: SourceConfig): MediaSourceAdapter {
  return adapters[config.kind];
}
