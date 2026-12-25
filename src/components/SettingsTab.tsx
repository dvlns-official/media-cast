import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { JellyfinServerConfig } from '../types';

interface Props {
  config: JellyfinServerConfig | null;
  onSave: (config: JellyfinServerConfig) => void;
}

export default function SettingsTab({ config, onSave }: Props) {
  const [baseUrl, setBaseUrl] = useState(config?.baseUrl ?? 'http://192.168.1.50:8096');
  const [apiKey, setApiKey] = useState(config?.apiKey ?? '');
  const [userId, setUserId] = useState(config?.userId ?? '');

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.title}>Jellyfin Server</Text>
      <Text style={styles.help}>
        On your Jellyfin dashboard: Settings → API Keys → create a new key.
        Find your User Id under Settings → Users → (your user) → the URL
        contains userId=...
      </Text>

      <Text style={styles.label}>Server URL</Text>
      <TextInput
        style={styles.input}
        value={baseUrl}
        onChangeText={setBaseUrl}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="http://192.168.1.50:8096 or Tailscale hostname"
        placeholderTextColor="#64748b"
      />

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

      <TouchableOpacity
        style={styles.saveBtn}
        onPress={() => onSave({ baseUrl: baseUrl.trim(), apiKey: apiKey.trim(), userId: userId.trim() })}
      >
        <Text style={styles.saveBtnText}>Save</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  title: { color: '#f8fafc', fontSize: 20, fontWeight: '700', marginBottom: 8 },
  help: { color: '#94a3b8', fontSize: 12, marginBottom: 20, lineHeight: 18 },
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
  saveBtn: {
    backgroundColor: '#0284c7',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 26,
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
