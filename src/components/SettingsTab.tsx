import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SourceConfig, SourceKind } from '../types';

interface Props {
  sources: SourceConfig[];
  onChange: (sources: SourceConfig[]) => void;
}

export default function SettingsTab({ sources, onChange }: Props) {
  const [kind, setKind] = useState<SourceKind>('jellyfin');
  const [label, setLabel] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [apiKey, setApiKey] = useState(''); // Jellyfin
  const [userId, setUserId] = useState(''); // Jellyfin
  const [token, setToken] = useState(''); // Plex

  const resetForm = () => {
    setLabel('');
    setBaseUrl('');
    setApiKey('');
    setUserId('');
    setToken('');
  };

  const addSource = () => {
    if (!label.trim() || !baseUrl.trim()) {
      Alert.alert('Missing info', 'Label and server URL are required.');
      return;
    }
    const id = `${kind}-${Date.now()}`;

    if (kind === 'jellyfin') {
      if (!apiKey.trim() || !userId.trim()) {
        Alert.alert('Missing info', 'Jellyfin needs an API key and user Id.');
        return;
      }
      onChange([
        ...sources,
        { kind: 'jellyfin', id, label: label.trim(), baseUrl: baseUrl.trim(), apiKey: apiKey.trim(), userId: userId.trim() },
      ]);
    } else {
      if (!token.trim()) {
        Alert.alert('Missing info', 'Plex needs an X-Plex-Token.');
        return;
      }
      onChange([
        ...sources,
        { kind: 'plex', id, label: label.trim(), baseUrl: baseUrl.trim(), token: token.trim() },
      ]);
    }
    resetForm();
  };

  const removeSource = (id: string) => {
    onChange(sources.filter((s) => s.id !== id));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.title}>Your Servers</Text>

      {sources.length > 0 && (
        <View style={{ marginBottom: 24 }}>
          {sources.map((s) => (
            <View key={s.id} style={styles.sourceCard}>
              <Ionicons name={s.kind === 'plex' ? 'logo-plex' : 'film-outline'} size={20} color="#38bdf8" />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.sourceLabel}>{s.label}</Text>
                <Text style={styles.sourceMeta}>
                  {s.kind === 'plex' ? 'Plex' : 'Jellyfin'} · {s.baseUrl}
                </Text>
              </View>
              <TouchableOpacity onPress={() => removeSource(s.id)}>
                <Ionicons name="trash-outline" size={18} color="#f87171" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <Text style={styles.title}>Add a Server</Text>

      <View style={styles.kindSwitcher}>
        <TouchableOpacity
          style={[styles.kindBtn, kind === 'jellyfin' && styles.kindBtnActive]}
          onPress={() => setKind('jellyfin')}
        >
          <Text style={[styles.kindBtnText, kind === 'jellyfin' && styles.kindBtnTextActive]}>Jellyfin</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.kindBtn, kind === 'plex' && styles.kindBtnActive]}
          onPress={() => setKind('plex')}
        >
          <Text style={[styles.kindBtnText, kind === 'plex' && styles.kindBtnTextActive]}>Plex</Text>
        </TouchableOpacity>
      </View>

      {kind === 'jellyfin' ? (
        <Text style={styles.help}>
          On your Jellyfin dashboard: Settings → API Keys → create a new key.
          Find your User Id under Settings → Users → (your user) — the page
          URL contains userId=...
        </Text>
      ) : (
        <Text style={styles.help}>
          Your X-Plex-Token is tied to your own Plex account/server. Plex's
          support docs cover "Finding an authentication token / X-Plex-Token"
          for your account — use that, logged into your own server.
        </Text>
      )}

      <Text style={styles.label}>Label</Text>
      <TextInput
        style={styles.input}
        value={label}
        onChangeText={setLabel}
        placeholder={kind === 'plex' ? 'e.g. Home Plex' : 'e.g. Optiplex Jellyfin'}
        placeholderTextColor="#64748b"
      />

      <Text style={styles.label}>Server URL</Text>
      <TextInput
        style={styles.input}
        value={baseUrl}
        onChangeText={setBaseUrl}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder={kind === 'plex' ? 'http://192.168.1.50:32400' : 'http://192.168.1.50:8096'}
        placeholderTextColor="#64748b"
      />

      {kind === 'jellyfin' ? (
        <>
          <Text style={styles.label}>API Key</Text>
          <TextInput
            style={styles.input}
            value={apiKey}
            onChangeText={setApiKey}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
            placeholder="Paste API key"
            placeholderTextColor="#64748b"
          />
          <Text style={styles.label}>User Id</Text>
          <TextInput
            style={styles.input}
            value={userId}
            onChangeText={setUserId}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Your Jellyfin user id"
            placeholderTextColor="#64748b"
          />
        </>
      ) : (
        <>
          <Text style={styles.label}>X-Plex-Token</Text>
          <TextInput
            style={styles.input}
            value={token}
            onChangeText={setToken}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
            placeholder="Paste Plex token"
            placeholderTextColor="#64748b"
          />
        </>
      )}

      <TouchableOpacity style={styles.saveBtn} onPress={addSource}>
        <Text style={styles.saveBtnText}>Add Server</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  title: { color: '#f8fafc', fontSize: 18, fontWeight: '700', marginBottom: 12 },
  help: { color: '#94a3b8', fontSize: 12, marginBottom: 16, lineHeight: 18 },
  label: { color: '#cbd5e1', fontSize: 13, fontWeight: '600', marginTop: 14, marginBottom: 6 },
  input: {
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  kindSwitcher: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  kindBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  kindBtnActive: { backgroundColor: '#38bdf8', borderColor: '#38bdf8' },
  kindBtnText: { color: '#cbd5e1', fontWeight: '600', fontSize: 13 },
  kindBtnTextActive: { color: '#0f172a' },
  saveBtn: {
    backgroundColor: '#0284c7',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 26,
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  sourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  sourceLabel: { color: '#f8fafc', fontSize: 14, fontWeight: '600' },
  sourceMeta: { color: '#94a3b8', fontSize: 11, marginTop: 2 },
});
