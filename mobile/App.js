import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ActivityIndicator, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import WelcomeScreen from './components/WelcomeScreen';
import MainTabScreen from './components/MainTabScreen';
import Header from './components/Header';
import SettingsModal from './components/SettingsModal';

const DEFAULT_SERVER_URL = 'http://localhost:3000';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [settingsVisible, setSettingsVisible] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // 1. Fetch onboarding state
      const hasStarted = await AsyncStorage.getItem('swasthyasetu_started');
      if (hasStarted === 'true') {
        setStarted(true);
      }

      // 2. Fetch server url
      const storedUrl = await AsyncStorage.getItem('swasthyasetu_server_url');
      if (storedUrl) {
        setServerUrl(storedUrl);
      } else {
        await AsyncStorage.setItem('swasthyasetu_server_url', DEFAULT_SERVER_URL);
      }
    } catch (e) {
      console.error('Failed to initialize local settings', e);
    } finally {
      setLoading(false);
    }
  };

  const handleGetStarted = async () => {
    try {
      await AsyncStorage.setItem('swasthyasetu_started', 'true');
      setStarted(true);
    } catch (e) {
      console.error('Failed to save onboarding start state', e);
      setStarted(true); // fall back to launching anyway
    }
  };

  const handleResetOnboarding = async () => {
    try {
      await AsyncStorage.removeItem('swasthyasetu_started');
      setStarted(false);
    } catch (e) {
      console.error('Failed to reset onboarding state', e);
    }
  };

  const handleUrlChange = (newUrl) => {
    setServerUrl(newUrl);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1b558b" />
      </View>
    );
  }

  const content = (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#1b558b" />
      
      {started ? (
        <View style={styles.appContent}>
          <Header
            title="SwasthyaSetu"
            onSettingsPress={() => setSettingsVisible(true)}
            onHomePress={() => {
              // Can hook up dynamic reloads or default state redirects here if required
            }}
          />
          <MainTabScreen serverUrl={serverUrl} />
        </View>
      ) : (
        <WelcomeScreen
          onGetStarted={handleGetStarted}
          serverUrl={serverUrl}
          onChangeServerUrl={handleUrlChange}
        />
      )}

      {/* Shared settings panel */}
      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        onSave={handleUrlChange}
      />
    </View>
  );

  if (Platform.OS === 'web') {
    return (
      <View style={{ flex: 1, backgroundColor: '#1b558b' }}>
        {content}
      </View>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1b558b',
  },
  appContent: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#1b558b',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
