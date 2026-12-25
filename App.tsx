import React, { useState } from 'react';
import { SafeAreaView, View, TouchableOpacity, Text, StyleSheet, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CastButton } from 'react-native-google-cast';
import JellyfinTab from './src/components/JellyfinTab';
import LocalMediaTab from './src/components/LocalMediaTab';
import SettingsTab from './src/components/SettingsTab';
import { JellyfinServerConfig } from './src/types';

type Tab = 'jellyfin' | 'local' | 'settings';

export default function App() {
  const [tab, setTab] = useState<Tab>('jellyfin');
  const [config, setConfig] = useState<JellyfinServerConfig | null>(null);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#1e293b" />

      <View style={styles.topBar}>
        <Text style={styles.appTitle}>MediaCast</Text>
        <CastButton style={styles.castButton} />
      </View>

      <View style={styles.content}>
        {tab === 'jellyfin' && <JellyfinTab config={config} />}
        {tab === 'local' && <LocalMediaTab />}
        {tab === 'settings' && <SettingsTab config={config} onSave={setConfig} />}
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => setTab('jellyfin')}>
          <Ionicons name="film-outline" size={22} color={tab === 'jellyfin' ? '#38bdf8' : '#64748b'} />
          <Text style={[styles.tabLabel, tab === 'jellyfin' && styles.tabLabelActive]}>Jellyfin</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => setTab('local')}>
          <Ionicons name="phone-portrait-outline" size={22} color={tab === 'local' ? '#38bdf8' : '#64748b'} />
          <Text style={[styles.tabLabel, tab === 'local' && styles.tabLabelActive]}>Local Media</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => setTab('settings')}>
          <Ionicons name="settings-outline" size={22} color={tab === 'settings' ? '#38bdf8' : '#64748b'} />
          <Text style={[styles.tabLabel, tab === 'settings' && styles.tabLabelActive]}>Settings</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0f172a' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1e293b',
  },
  appTitle: { color: '#f8fafc', fontSize: 18, fontWeight: '700' },
  castButton: { width: 26, height: 26, tintColor: '#38bdf8' },
  content: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingVertical: 10,
  },
  tabItem: { flex: 1, alignItems: 'center', gap: 4 },
  tabLabel: { fontSize: 12, color: '#64748b', fontWeight: '500' },
  tabLabelActive: { color: '#38bdf8', fontWeight: '700' },
});
