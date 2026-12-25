import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useRemoteMediaClient } from 'react-native-google-cast';
import { Ionicons } from '@expo/vector-icons';
import { CastableFile } from '../types';

export default function LocalMediaTab() {
  const remoteMediaClient = useRemoteMediaClient();
  const [selectedFile, setSelectedFile] = useState<CastableFile | null>(null);

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['video/*', 'audio/*', 'image/*'],
      copyToCacheDirectory: true,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    setSelectedFile({
      name: asset.name,
      uri: asset.uri,
      mimeType: asset.mimeType || 'video/mp4',
    });
  };

  const castLocalFile = async () => {
    if (!selectedFile) return;
    if (!remoteMediaClient) {
      Alert.alert('Not Connected', 'Tap the Cast icon and select your TV first.');
      return;
    }
    // Google Cast needs a URL the TV can fetch — a bare phone-local file:// URI
    // won't work. The practical path for this app is casting from your own
    // Jellyfin server (see the Jellyfin tab), which already serves files over
    // HTTP on your LAN/Tailscale. True "cast an arbitrary phone file" would
    // need a small local HTTP server on the phone serving selectedFile.uri —
    // worth a follow-up if you want that specific flow.
    Alert.alert(
      'Not yet wired up',
      `Selected "${selectedFile.name}". Direct phone-file casting needs a local HTTP server on the phone to serve it — not implemented yet. For now, add files to your Jellyfin library and cast from the Jellyfin tab.`
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Local Media</Text>
      </View>

      <TouchableOpacity style={styles.pickCard} onPress={pickFile}>
        <Ionicons name="folder-open-outline" size={40} color="#38bdf8" />
        <Text style={styles.pickText}>Pick Video, Audio, or Photo</Text>
      </TouchableOpacity>

      {selectedFile && (
        <View style={styles.fileCard}>
          <Text style={styles.fileName}>{selectedFile.name}</Text>
          <Text style={styles.fileMeta}>{selectedFile.mimeType}</Text>
          <TouchableOpacity style={styles.castBtn} onPress={castLocalFile}>
            <Ionicons name="cast" size={18} color="#fff" />
            <Text style={styles.castBtnText}>Send to TV</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  header: { marginBottom: 20 },
  title: { color: '#f8fafc', fontSize: 20, fontWeight: '700' },
  pickCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    borderStyle: 'dashed',
  },
  pickText: { color: '#e2e8f0', fontSize: 15, fontWeight: '600', marginTop: 12 },
  fileCard: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 16,
    marginTop: 20,
  },
  fileName: { color: '#f8fafc', fontSize: 15, fontWeight: '600' },
  fileMeta: { color: '#94a3b8', fontSize: 12, marginTop: 4, marginBottom: 14 },
  castBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0284c7',
    paddingVertical: 12,
    borderRadius: 10,
  },
  castBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});
