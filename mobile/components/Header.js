import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Header({ title, onSettingsPress, onHomePress }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        {/* Left Side: Logo & Home Trigger */}
        <TouchableOpacity style={styles.leftContainer} onPress={onHomePress} activeOpacity={0.7}>
          <View style={styles.logoBadge}>
            <Ionicons name="pulse" size={20} color="#fff" />
          </View>
          <Text style={styles.brandTitle}>{title || 'SwasthyaSetu'}</Text>
        </TouchableOpacity>

        {/* Right Side: Settings Cog */}
        <TouchableOpacity style={styles.settingsButton} onPress={onSettingsPress} activeOpacity={0.7}>
          <Ionicons name="cog-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#1b558b', // SwasthyaSetu Theme Color
    paddingTop: Platform.OS === 'android' ? 35 : 0, // Padding for Android Statusbar
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: '#1b558b',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 5,
    borderRadius: 8,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.2,
  },
  settingsButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 10,
  },
});
