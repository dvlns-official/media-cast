import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { useRemoteMediaClient } from 'react-native-google-cast';
import { Ionicons } from '@expo/vector-icons';
import { MediaItem, SourceConfig } from '../types';
import { getAdapterFor } from '../services/sources';
import { resolvePlexParentId } from '../services/plex';

interface Props {
  sources: SourceConfig[];
}

export default function LibraryTab({ sources }: Props) {
  const remoteMediaClient = useRemoteMediaClient();
  const [activeSourceId, setActiveSourceId] = useState<string | null>(sources[0]?.id ?? null);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stack, setStack] = useState<{ id?: string; label: string }[]>([
    { id: undefined, label: 'Library' },
  ]);

  const activeSource = sources.find((s) => s.id === activeSourceId) ?? null;
  const currentFolder = stack[stack.length - 1];

  const load = useCallback(
    async (source: SourceConfig | null, parentId?: string) => {
      if (!source) return;
      setLoading(true);
      setError(null);
      try {
        const adapter = getAdapterFor(source);
        const resolvedParentId =
          source.kind === 'plex' && parentId ? resolvePlexParentId(parentId) : parentId;
        const result = await adapter.listItems(source, resolvedParentId);
        setItems(result);
      } catch (e: any) {
        setError(e?.message ?? 'Failed to reach server');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    load(activeSource, currentFolder.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSourceId, currentFolder.id]);

  const switchSource = (sourceId: string) => {
    setActiveSourceId(sourceId);
    setStack([{ id: undefined, label: 'Library' }]);
  };

  const openItem = (item: MediaItem) => {
    if (item.type === 'folder' || item.type === 'series') {
      setStack((prev) => [...prev, { id: item.id, label: item.title }]);
      return;
    }
    castItem(item);
  };

  const castItem = async (item: MediaItem) => {
    if (!activeSource) return;
    if (!remoteMediaClient) {
      Alert.alert('Not Connected', 'Tap the Cast icon and select your TV first.');
      return;
    }
    try {
      const adapter = getAdapterFor(activeSource);
      const streamUrl = adapter.getStreamUrl(activeSource, item);
      await remoteMediaClient.loadMedia({
        mediaInfo: {
          contentUrl: streamUrl,
          contentType: 'video/mp4',
          streamType: 'buffered',
          metadata: {
            type: 'movie',
            title: item.title,
            images: item.thumbUrl ? [{ url: item.thumbUrl }] : undefined,
          },
        },
        autoplay: true,
      });
    } catch (e: any) {
      Alert.alert('Cast Error', e?.message ?? 'Could not start playback.');
    }
  };

  const goBack = () => {
    if (stack.length > 1) setStack((prev) => prev.slice(0, -1));
  };

  if (sources.length === 0) {
    return (
      <View style={styles.center}>
        <Ionicons name="server-outline" size={40} color="#475569" />
        <Text style={styles.emptyText}>
          Add a Jellyfin or Plex server in the Settings tab first.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {sources.length > 1 && (
        <View style={styles.sourceSwitcher}>
          {sources.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.sourceChip, s.id === activeSourceId && styles.sourceChipActive]}
              onPress={() => switchSource(s.id)}
            >
              <Ionicons
                name={s.kind === 'plex' ? 'logo-plex' : 'film-outline'}
                size={14}
                color={s.id === activeSourceId ? '#0f172a' : '#cbd5e1'}
              />
              <Text style={[styles.sourceChipText, s.id === activeSourceId && styles.sourceChipTextActive]}>
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.header}>
        {stack.length > 1 && (
          <TouchableOpacity onPress={goBack} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color="#e2e8f0" />
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>{currentFolder.label}</Text>
      </View>

      {loading && <ActivityIndicator color="#38bdf8" style={{ marginTop: 30 }} />}
      {error && <Text style={styles.errorText}>{error}</Text>}

      {!loading && !error && (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 12 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.row} onPress={() => openItem(item)}>
              {item.thumbUrl ? (
                <Image source={{ uri: item.thumbUrl }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumb, styles.thumbPlaceholder]}>
                  <Ionicons name="folder-outline" size={20} color="#64748b" />
                </View>
              )}
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.rowTitle}>{item.title}</Text>
                <Text style={styles.rowMeta}>
                  {item.type}
                  {item.year ? ` · ${item.year}` : ''}
                </Text>
              </View>
              <Ionicons
                name={item.type === 'folder' || item.type === 'series' ? 'chevron-forward' : 'play-circle'}
                size={24}
                color="#38bdf8"
              />
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  sourceSwitcher: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 4,
    backgroundColor: '#0f172a',
  },
  sourceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  sourceChipActive: { backgroundColor: '#38bdf8', borderColor: '#38bdf8' },
  sourceChipText: { color: '#cbd5e1', fontSize: 12, fontWeight: '600' },
  sourceChipTextActive: { color: '#0f172a' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#1e293b',
    gap: 10,
  },
  backBtn: { padding: 2 },
  headerTitle: { color: '#f8fafc', fontSize: 16, fontWeight: '700' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  emptyText: { color: '#94a3b8', fontSize: 14, textAlign: 'center', marginTop: 12 },
  errorText: { color: '#f87171', padding: 20, textAlign: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  thumb: { width: 50, height: 70, borderRadius: 6, backgroundColor: '#334155' },
  thumbPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  rowTitle: { color: '#f8fafc', fontSize: 14, fontWeight: '600' },
  rowMeta: { color: '#94a3b8', fontSize: 12, marginTop: 4 },
});
