import AsyncStorage from '@react-native-async-storage/async-storage';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';
import { SPOTIFY_CONFIG } from '@/constants/config';

WebBrowser.maybeCompleteAuthSession();

const STORAGE_KEYS = {
  ACCESS_TOKEN: '@spotify_access_token',
  REFRESH_TOKEN: '@spotify_refresh_token',
  EXPIRES_AT: '@spotify_expires_at',
  CODE_VERIFIER: '@spotify_code_verifier',
};

// Generate code verifier and challenge for PKCE
async function generateCodeChallenge() {
  const codeVerifier = generateRandomString(128);
  const codeChallenge = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    codeVerifier,
    { encoding: Crypto.CryptoEncoding.BASE64 }
  );
  
  // Make it URL-safe
  const urlSafeChallenge = codeChallenge
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
  
  return { codeVerifier, codeChallenge: urlSafeChallenge };
}

function generateRandomString(length: number) {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    values[i] = Math.floor(Math.random() * possible.length);
  }
  return Array.from(values)
    .map((x) => possible[x])
    .join('');
}

export async function login() {
  try {
    const { codeVerifier, codeChallenge } = await generateCodeChallenge();
    await AsyncStorage.setItem(STORAGE_KEYS.CODE_VERIFIER, codeVerifier);

    // Use the redirect URI from config directly
    const redirectUri = SPOTIFY_CONFIG.redirectUri;

    const authUrl = `${SPOTIFY_CONFIG.endpoints.authorization}?${new URLSearchParams({
      client_id: SPOTIFY_CONFIG.clientId,
      response_type: 'code',
      redirect_uri: redirectUri,
      scope: SPOTIFY_CONFIG.scopes.join(' '),
      code_challenge_method: 'S256',
      code_challenge: codeChallenge,
    })}`;

    console.log('Redirect URI:', redirectUri);

    if (Platform.OS === 'web') {
      // On web, use direct window redirect
      window.location.href = authUrl;
      return true; // The page will redirect, so return immediately
    } else {
      // On native platforms, use AuthSession.startAsync
      const result = await AuthSession.startAsync({
        authUrl,
        returnUrl: redirectUri,
      });

      if (result.type === 'success' && result.url) {
        // Parse the code from the URL
        const url = new URL(result.url);
        const code = url.searchParams.get('code');
        
        if (code) {
          await exchangeCodeForToken(code, codeVerifier, redirectUri);
          return true;
        }
      }
      return false;
    }
  } catch (error) {
    console.error('Login error:', error);
    return false;
  }
}

async function exchangeCodeForToken(code: string, codeVerifier: string, redirectUri: string) {
  console.log('Exchanging code for token...');
  const response = await fetch(SPOTIFY_CONFIG.endpoints.token, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: SPOTIFY_CONFIG.clientId,
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
    }).toString(),
  });

  const data = await response.json();
  console.log('Token response:', data.error ? data : 'Token received');
  
  if (data.access_token) {
    const expiresAt = Date.now() + data.expires_in * 1000;
    await AsyncStorage.multiSet([
      [STORAGE_KEYS.ACCESS_TOKEN, data.access_token],
      [STORAGE_KEYS.REFRESH_TOKEN, data.refresh_token || ''],
      [STORAGE_KEYS.EXPIRES_AT, expiresAt.toString()],
    ]);
    console.log('Token saved successfully');
  } else {
    console.error('No access token in response:', data);
  }
}

export async function getAccessToken(): Promise<string | null> {
  const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  const expiresAt = await AsyncStorage.getItem(STORAGE_KEYS.EXPIRES_AT);
  
  console.log('Getting access token:', token ? 'Token exists' : 'No token');
  
  if (!token) return null;
  
  // Check if it's a mock token and clear it
  if (token === 'mock_access_token_for_testing') {
    await logout();
    return null;
  }
  
  // Check if token is expired
  if (expiresAt && Date.now() > parseInt(expiresAt)) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    }
    return null;
  }
  
  return token;
}

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  if (!refreshToken) return false;

  try {
    const response = await fetch(SPOTIFY_CONFIG.endpoints.token, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: SPOTIFY_CONFIG.clientId,
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }).toString(),
    });

    const data = await response.json();
    
    if (data.access_token) {
      const expiresAt = Date.now() + data.expires_in * 1000;
      await AsyncStorage.multiSet([
        [STORAGE_KEYS.ACCESS_TOKEN, data.access_token],
        [STORAGE_KEYS.EXPIRES_AT, expiresAt.toString()],
      ]);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Token refresh error:', error);
    return false;
  }
}

export async function logout() {
  await AsyncStorage.multiRemove([
    STORAGE_KEYS.ACCESS_TOKEN,
    STORAGE_KEYS.REFRESH_TOKEN,
    STORAGE_KEYS.EXPIRES_AT,
    STORAGE_KEYS.CODE_VERIFIER,
  ]);
}

export async function isLoggedIn(): Promise<boolean> {
  const token = await getAccessToken();
  return token !== null;
}

// Handle OAuth callback (for web platform)
export async function handleAuthCallback(): Promise<boolean> {
  if (Platform.OS !== 'web') return false;
  
  try {
    console.log('Handling auth callback...');
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    
    console.log('Auth code:', code ? 'Found' : 'Not found');
    
    if (!code) return false;
    
    const codeVerifier = await AsyncStorage.getItem(STORAGE_KEYS.CODE_VERIFIER);
    if (!codeVerifier) {
      console.error('No code verifier found');
      return false;
    }
    
    console.log('Code verifier found, exchanging...');
    
    // Use the redirect URI from config directly
    const redirectUri = SPOTIFY_CONFIG.redirectUri;
    
    await exchangeCodeForToken(code, codeVerifier, redirectUri);
    
    // Clean up URL parameters
    window.history.replaceState({}, document.title, window.location.pathname);
    
    console.log('Auth callback complete');
    return true;
  } catch (error) {
    console.error('Auth callback error:', error);
    return false;
  }
}
