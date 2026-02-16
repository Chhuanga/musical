import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { isLoggedIn, login, handleAuthCallback } from '@/utils/auth';
import { setupPlayer } from '@/utils/player';
import { useFonts, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { DMMono_400Regular } from '@expo-google-fonts/dm-mono';
import { COLORS } from '@/constants/config';

export default function RootLayout() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [fontsLoaded] = useFonts({
    Outfit_700Bold,
    DMMono_400Regular,
  });

  useEffect(() => {
    checkAuth();
    setupPlayer().catch(console.error);
  }, []);

  const checkAuth = async () => {
    try {
      // On web, check if we're returning from OAuth callback
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location.search.includes('code=')) {
        const callbackSuccess = await handleAuthCallback();
        if (callbackSuccess) {
          setAuthenticated(true);
          setLoading(false);
          return;
        }
      }
      
      const loggedIn = await isLoggedIn();
      setAuthenticated(loggedIn);
    } catch (error) {
      console.error('Auth check error:', error);
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setError(null);
    const success = await login();
    if (success) {
      setAuthenticated(true);
    } else if (!success && Platform.OS === 'web') {
      // If login didn't redirect (400 error), show helpful message
      setError('Unable to connect to Spotify. Please verify your Spotify app is set up correctly in the Developer Dashboard.');
    }
  };

  if (loading || !fontsLoaded) {
    return (
      <View style={[styles.authContainer, { backgroundColor: '#F2F0EC' }]}>
        <Text style={{ fontSize: 24, color: '#0E0E10' }}>Loading...</Text>
      </View>
    );
  }

  if (!authenticated) {
    return (
      <View style={styles.authContainer}>
        <View style={styles.accentStripe} />
        <Text style={styles.appTitle}>MusicPlayer</Text>
        <Text style={styles.appSubtitle}>Powered by Spotify</Text>
        
        <View style={styles.turntableIcon}>
          <Text style={styles.iconText}>🎵</Text>
        </View>

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Connect with Spotify</Text>
        </TouchableOpacity>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Text style={styles.errorHint}>
              Check SPOTIFY_SETUP.md for setup instructions
            </Text>
          </View>
        )}

        <Text style={styles.disclaimer}>
          You need a Spotify Premium account to use this app
        </Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  authContainer: {
    flex: 1,
    backgroundColor: COLORS.light.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  accentStripe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: COLORS.light.accent,
  },
  appTitle: {
    fontSize: 48,
    fontFamily: 'Outfit_700Bold',
    color: COLORS.light.text,
    marginBottom: 8,
  },
  appSubtitle: {
    fontSize: 16,
    fontFamily: 'DMMono_400Regular',
    color: COLORS.light.secondary,
    marginBottom: 60,
  },
  turntableIcon: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: COLORS.light.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 60,
  },
  iconText: {
    fontSize: 80,
  },
  loginButton: {
    backgroundColor: COLORS.light.accent,
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 30,
    shadowColor: COLORS.light.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  loginButtonText: {
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    color: 'white',
  },
  errorBox: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#FFE5E5',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF0000',
    maxWidth: 400,
  },
  errorText: {
    color: '#CC0000',
    fontSize: 14,
    fontFamily: 'DMMono_400Regular',
    marginBottom: 8,
  },
  errorHint: {
    color: '#666',
    fontSize: 12,
    fontFamily: 'DMMono_400Regular',
    fontStyle: 'italic',
  },
  disclaimer: {
    marginTop: 30,
    fontSize: 12,
    fontFamily: 'DMMono_400Regular',
    color: COLORS.light.secondary,
    textAlign: 'center',
  },
});
