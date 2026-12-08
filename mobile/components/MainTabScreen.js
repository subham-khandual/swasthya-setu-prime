import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Platform } from 'react-native';
import CustomWebView from './CustomWebView';
import { Ionicons } from '@expo/vector-icons';

const TABS = [
  { name: 'Home', icon: 'home-outline', activeIcon: 'home', route: '/home' },
  { name: 'Donate', icon: 'water-outline', activeIcon: 'water', route: '/blood-donate-receive' },
  { name: 'Sayraa', icon: 'chatbubbles-outline', activeIcon: 'chatbubbles', route: '/sayraa' },
  { name: 'Test', icon: 'beaker-outline', activeIcon: 'beaker', route: '/blood-test' },
  { name: 'Medicine', icon: 'medical-outline', activeIcon: 'medical', route: '/medicine' }
];

export default function MainTabScreen({ serverUrl }) {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (index) => {
    setActiveTab(index);
  };

  return (
    <View style={styles.container}>
      {/* WebView stack keeping all screens mounted to preserve state */}
      <View style={styles.webStack}>
        {TABS.map((tab, idx) => (
          <CustomWebView
            key={tab.route}
            url={`${serverUrl}${tab.route}`}
            active={activeTab === idx}
          />
        ))}
      </View>

      {/* Bottom Navigation Bar */}
      <View style={styles.navBarContainer}>
        <View style={styles.navBar}>
          {TABS.map((tab, idx) => {
            const isActive = activeTab === idx;
            const isCenterTab = idx === 2; // Sayraa Chatbot

            if (isCenterTab) {
              return (
                <View key={tab.name} style={styles.centerTabPlaceholder}>
                  <TouchableOpacity
                    style={[
                      styles.centerTabButton,
                      isActive && styles.centerTabButtonActive
                    ]}
                    onPress={() => handleTabChange(idx)}
                    activeOpacity={0.8}
                  >
                    <Ionicons 
                      name={isActive ? tab.activeIcon : tab.icon} 
                      size={28} 
                      color="#fff" 
                    />
                  </TouchableOpacity>
                </View>
              );
            }

            return (
              <TouchableOpacity
                key={tab.name}
                style={styles.navItem}
                onPress={() => handleTabChange(idx)}
                activeOpacity={0.6}
              >
                <Ionicons
                  name={isActive ? tab.activeIcon : tab.icon}
                  size={22}
                  color={isActive ? '#1b558b' : '#7f8c8d'}
                />
                <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                  {tab.name}
                </Text>
                {isActive && <View style={styles.activeDot} />}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  webStack: {
    flex: 1,
    marginBottom: Platform.OS === 'ios' ? 70 : 64, // Space for navigation bar
  },
  navBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    paddingTop: 8,
    elevation: 8,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 50,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTabPlaceholder: {
    width: 64,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTabButton: {
    position: 'absolute',
    top: -30, // Elevated floating action button
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#9b59b6', // Vibrant purple for Sayraa AI
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    borderWidth: 3,
    borderColor: '#fff',
  },
  centerTabButtonActive: {
    backgroundColor: '#8e44ad',
    transform: [{ scale: 1.05 }],
  },
  navLabel: {
    fontSize: 10,
    color: '#7f8c8d',
    marginTop: 4,
    fontWeight: '500',
  },
  navLabelActive: {
    color: '#1b558b',
    fontWeight: '700',
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#1b558b',
    marginTop: 2,
  },
});
