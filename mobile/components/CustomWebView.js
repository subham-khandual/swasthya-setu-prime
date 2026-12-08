import React, { useRef, useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  BackHandler,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

export default function CustomWebView({ url, active }) {
  const webViewRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);

  // Injected CSS to hide the web header and web navigation bar
  const injectedCSS = `
    /* Hide top nav header bar */
    nav.navbar, header, .navbar, [class*="Header_navbar"] { 
      display: none !important; 
    }
    /* Hide bottom mobile navigation bar container */
    div[class*="navBarContainer"], .navBarContainer, [class*="NavBar_navBarContainer"] { 
      display: none !important; 
    }
    /* Adjust body padding now that headers are removed */
    body { 
      padding-top: 0 !important; 
      padding-bottom: 70px !important; /* Space for native navbar */
      margin-top: 0 !important;
    }
    /* Remove verification notice paddings if any */
    .fixed-top, .sticky-top {
      position: relative !important;
      display: none !important;
    }
  `;

  const injectedJavaScript = `
    (function() {
      // Flag for React web frontend to detect mobile app wrapper
      window.isReactNativeWebView = true;

      // Create and inject custom styling
      const style = document.createElement('style');
      style.type = 'text/css';
      style.innerHTML = \`${injectedCSS}\`;
      document.head.appendChild(style);

      // Periodically clean up headers/footers in case of client-side routing changes
      setInterval(function() {
        const els = document.querySelectorAll('nav.navbar, header, .navbar, [class*="Header_navbar"], div[class*="navBarContainer"], .navBarContainer, [class*="NavBar_navBarContainer"]');
        els.forEach(el => el.style.display = 'none');
      }, 500);
    })();
    true;
  `;

  // Intercept the Android hardware back button
  useEffect(() => {
    if (!active) return;

    const onBackPress = () => {
      if (webViewRef.current && canGoBack) {
        webViewRef.current.goBack();
        return true; // prevent default behavior (closing the app)
      }
      return false; // let default behavior handle it
    };

    let backHandler;
    if (Platform.OS === 'android') {
      backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    }

    return () => {
      if (Platform.OS === 'android' && backHandler) {
        backHandler.remove();
      }
    };
  }, [canGoBack, active]);

  const handleReload = () => {
    setError(false);
    setLoading(true);
    if (webViewRef.current) {
      webViewRef.current.reload();
    }
  };

  return (
    <View style={[styles.container, !active && styles.hidden]}>
      {error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="cloud-offline-outline" size={80} color="#e74c3c" />
          <Text style={styles.errorTitle}>Connection Timeout</Text>
          <Text style={styles.errorDesc}>
            Failed to connect to SwasthyaSetu. Please verify your internet connection or server IP address settings.
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={handleReload}>
            <Ionicons name="refresh" size={20} color="#fff" />
            <Text style={styles.retryBtnText}>Retry Connection</Text>
          </TouchableOpacity>
        </View>
      ) : Platform.OS === 'web' ? (
        <iframe
          src={url}
          style={{ width: '100%', height: '100%', border: 'none', display: 'flex', flex: 1 }}
          title="SwasthyaSetu Web View"
          allow="geolocation; microphone; camera; display-capture; clipboard-read; clipboard-write"
          onLoad={() => setLoading(false)}
        />
      ) : (
        <WebView
          ref={webViewRef}
          source={{ uri: url }}
          style={styles.webview}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          injectedJavaScript={injectedJavaScript}
          onNavigationStateChange={(navState) => {
            setCanGoBack(navState.canGoBack);
          }}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={() => {
            setError(true);
            setLoading(false);
          }}
          onHttpError={() => {
            // Optional: treat HTTP errors (404, 500) as errors too
          }}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color="#1b558b" />
              <Text style={styles.loaderText}>Connecting to SwasthyaSetu...</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  hidden: {
    display: 'none',
    width: 0,
    height: 0,
    opacity: 0,
  },
  webview: {
    flex: 1,
  },
  loaderContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 15,
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  errorDesc: {
    fontSize: 14,
    color: '#777',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1b558b',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    shadowColor: '#1b558b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  retryBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
