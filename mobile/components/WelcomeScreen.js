import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import SettingsModal from './SettingsModal';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    title: 'Emergency Ambulance SOS',
    desc: 'Instant GPS-triggered ambulance routing and nearby hospital alerts when seconds matter.',
    icon: 'medical',
    gradient: ['#e74c3c', '#c0392b'],
  },
  {
    title: 'Smart Blood Matching',
    desc: 'Find matching blood donors and request emergency donations dynamically in real-time.',
    icon: 'water',
    gradient: ['#d81b60', '#ad1457'],
  },
  {
    title: 'Sayraa AI Chatbot',
    desc: 'Get instant, conversational medical assistance, symptom diagnosis, and health guidance.',
    icon: 'chatbubbles',
    gradient: ['#9b59b6', '#8e44ad'],
  },
  {
    title: 'Medicine Store & Reminders',
    desc: 'Purchase medicines from local pharmacies and establish pill schedules with smart reminders.',
    icon: 'medical',
    gradient: ['#1abc9c', '#16a085'],
  },
];

export default function WelcomeScreen({ onGetStarted, serverUrl, onChangeServerUrl }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [settingsVisible, setSettingsVisible] = useState(false);

  const nextSlide = () => {
    if (activeSlide < SLIDES.length - 1) {
      setActiveSlide(activeSlide + 1);
    } else {
      onGetStarted();
    }
  };

  const prevSlide = () => {
    if (activeSlide > 0) {
      setActiveSlide(activeSlide - 1);
    }
  };

  const current = SLIDES[activeSlide];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Top Bar with Brand & Settings */}
      <View style={styles.topBar}>
        <View style={styles.logoContainer}>
          <View style={styles.logoBadge}>
            <Ionicons name="pulse" size={24} color="#fff" />
          </View>
          <Text style={styles.brandName}>SwasthyaSetu</Text>
        </View>
        <TouchableOpacity 
          style={styles.settingsButton}
          onPress={() => setSettingsVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="settings-sharp" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Feature Slider Body */}
      <View style={styles.slideContainer}>
        <LinearGradient
          colors={current.gradient}
          style={styles.card}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.iconWrapper}>
            <Ionicons name={current.icon} size={72} color="#fff" />
          </View>
          
          <Text style={styles.cardTitle}>{current.title}</Text>
          <Text style={styles.cardDesc}>{current.desc}</Text>
        </LinearGradient>
      </View>

      {/* Slide Indicators */}
      <View style={styles.indicatorContainer}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.indicator,
              activeSlide === i ? styles.indicatorActive : null,
            ]}
          />
        ))}
      </View>

      {/* Bottom Navigation Buttons */}
      <View style={styles.actionContainer}>
        {activeSlide > 0 ? (
          <TouchableOpacity style={styles.backBtn} onPress={prevSlide}>
            <Text style={styles.backBtnText}>Back</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.placeholderBtn} />
        )}

        <TouchableOpacity style={styles.nextBtn} onPress={nextSlide}>
          <Text style={styles.nextBtnText}>
            {activeSlide === SLIDES.length - 1 ? 'Get Started' : 'Next'}
          </Text>
          <Ionicons 
            name={activeSlide === SLIDES.length - 1 ? 'rocket-sharp' : 'arrow-forward-sharp'} 
            size={18} 
            color="#fff" 
          />
        </TouchableOpacity>
      </View>

      {/* Settings Modal */}
      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        onSave={onChangeServerUrl}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1b558b', // Deep brand blue base
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 15,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 6,
    borderRadius: 10,
  },
  brandName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },
  settingsButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    padding: 10,
    borderRadius: 12,
  },
  slideContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginVertical: 20,
  },
  card: {
    width: '100%',
    height: '80%',
    maxHeight: 400,
    borderRadius: 28,
    padding: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  iconWrapper: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 15,
  },
  cardDesc: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.85)',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  indicatorActive: {
    width: 24,
    backgroundColor: '#fff',
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  backBtn: {
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  backBtnText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: 'bold',
    fontSize: 16,
  },
  placeholderBtn: {
    width: 80,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#16a085', // Teal action button
    paddingVertical: 14,
    paddingHorizontal: 26,
    borderRadius: 14,
    elevation: 3,
  },
  nextBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
