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
import { JellyfinServerConfig, JellyfinItem } from '../types';
import { fetchLibraryItems, getStreamUrl, getImageUrl } from '../services/jellyfin';

interface Props {
  config: JellyfinServerConfig | null;
}

export default function JellyfinTab({ config }: Props) {
  const remoteMediaClient = useRemoteMediaClient();
  const [items, setItems] = useState<JellyfinItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stack, setStack] = useState<{ id?: string; label: string }[]>([
    { id: undefined, label: 'Library' },
  ]);

  const currentFolder = stack[stack.length - 1];

  const load = useCallback(
    async (parentId?: string) => {
      if (!config) return;
      setLoading(true);
      setError(null);
      try {
        const result = await fetchLibraryItems(config, parentId);
        setItems(result);
      } catch (e: any) {
        setError(e?.message ?? 'Failed to reach Jellyfin server');
      } finally {
        setLoading(false);
      }
    },
    [config]
  );

  useEffect(() => {
    load(currentFolder.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentFolder.id, config]);

  const openItem = (item: JellyfinItem) => {
    if (item.Type === 'Folder' || item.Type === 'Series') {
      setStack((prev) => [...prev, { id: item.Id, label: item.Name }]);
      return;
    }
    castItem(item);
  };

  const castItem = async (item: JellyfinItem) => {
    if (!config) return;
    if (!remoteMediaClient) {
      Alert.alert('Not Connected', 'Tap the Cast icon and select your TV first.');
      return;
    }
    try {
      await remoteMediaClient.loadMedia({
        mediaInfo: {
          contentUrl: getStreamUrl(config, item.Id),
          contentType: 'video/mp4',
          streamType: 'buffered',
          metadata: {
            type: 'movie',
            title: item.Name,
            images: [{ url: getImageUrl(config, item.Id) }],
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

  if (!config) {
    return (
      <View style={styles.center}>
        <Ionicons name="server-outline" size={40} color="#475569" />
        <Text style={styles.emptyText}>
          Set up your Jellyfin server in the Settings tab first.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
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
          keyExtractor={(item) => item.Id}
          contentContainerStyle={{ padding: 12 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.row} onPress={() => openItem(item)}>
              <Image
                source={{ uri: getImageUrl(config, item.Id) }}
                style={styles.thumb}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.rowTitle}>{item.Name}</Text>
                <Text style={styles.rowMeta}>
                  {item.Type}
                  {item.ProductionYear ? ` · ${item.ProductionYear}` : ''}
                </Text>
              </View>
              <Ionicons
                name={item.Type === 'Folder' || item.Type === 'Series' ? 'chevron-forward' : 'play-circle'}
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
  rowTitle: { color: '#f8fafc', fontSize: 14, fontWeight: '600' },
  rowMeta: { color: '#94a3b8', fontSize: 12, marginTop: 4 },
});
