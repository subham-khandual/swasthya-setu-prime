import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const DEFAULT_PRODUCTION_URL = 'https://swasthyasetu-tsbt.vercel.app';
const DEFAULT_LOCAL_URL = 'http://192.168.1.100:2001'; // Example local IP, will need custom entry

export default function SettingsModal({ visible, onClose, onSave }) {
  const [url, setUrl] = useState(DEFAULT_PRODUCTION_URL);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const storedUrl = await AsyncStorage.getItem('swasthyasetu_server_url');
      if (storedUrl) {
        setUrl(storedUrl);
      }
    } catch (e) {
      console.error('Failed to load server URL settings.', e);
    }
  };

  const handleSave = async () => {
    // Basic validation
    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      Alert.alert('Invalid URL', 'Please enter a URL starting with http:// or https://');
      return;
    }
    
    if (formattedUrl.endsWith('/')) {
      formattedUrl = formattedUrl.slice(0, -1);
    }

    try {
      await AsyncStorage.setItem('swasthyasetu_server_url', formattedUrl);
      onSave(formattedUrl);
      Alert.alert('Settings Saved', `App will now connect to:\n${formattedUrl}`);
      onClose();
    } catch (e) {
      Alert.alert('Error', 'Failed to save settings. Please try again.');
    }
  };

  const selectPreset = (presetUrl) => {
    setUrl(presetUrl);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>App Configuration</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.modalBody}>
            <Text style={styles.inputLabel}>SwasthyaSetu Server Address</Text>
            <TextInput
              style={styles.textInput}
              value={url}
              onChangeText={setUrl}
              placeholder="https://example.com"
              keyboardType="url"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.sectionLabel}>Quick Presets:</Text>
            <View style={styles.presetContainer}>
              <TouchableOpacity
                style={[styles.presetButton, url === DEFAULT_PRODUCTION_URL && styles.presetButtonActive]}
                onPress={() => selectPreset(DEFAULT_PRODUCTION_URL)}
              >
                <Ionicons 
                  name="cloud" 
                  size={16} 
                  color={url === DEFAULT_PRODUCTION_URL ? '#fff' : '#1b558b'} 
                />
                <Text style={[styles.presetText, url === DEFAULT_PRODUCTION_URL && styles.presetTextActive]}>
                  Production Cloud
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.presetButton, 
                  url.includes('192.168') && styles.presetButtonActive
                ]}
                onPress={() => selectPreset('http://192.168.1.100:2001')}
              >
                <Ionicons 
                  name="laptop" 
                  size={16} 
                  color={url.includes('192.168') ? '#fff' : '#1b558b'} 
                />
                <Text style={[styles.presetText, url.includes('192.168') && styles.presetTextActive]}>
                  Local Dev (192.168...)
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.helpText}>
              Note: For local development, make sure your mobile device is on the same Wi-Fi network and use your host computer's local IP address instead of 'localhost'.
            </Text>
          </View>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save & Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    boxShadow: '0px 10px 25px rgba(0,0,0,0.2)',
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1b558b',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    height: 48,
    borderWidth: 1.5,
    borderColor: '#dcdcdc',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#333',
    backgroundColor: '#fafafa',
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginTop: 20,
    marginBottom: 10,
  },
  presetContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 15,
  },
  presetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1b558b',
    backgroundColor: '#fff',
  },
  presetButtonActive: {
    backgroundColor: '#1b558b',
    borderColor: '#1b558b',
  },
  presetText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1b558b',
  },
  presetTextActive: {
    color: '#fff',
  },
  helpText: {
    fontSize: 12,
    color: '#777',
    lineHeight: 16,
    marginTop: 10,
  },
  modalFooter: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    padding: 15,
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  cancelBtnText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 14,
  },
  saveBtn: {
    backgroundColor: '#1b558b',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
