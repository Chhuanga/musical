// Spotify API Configuration
export const SPOTIFY_CONFIG = {
  clientId: 'dbadd19652e04088a6f3c770b99de155', // Replace with your Spotify Client ID
  redirectUri: typeof window !== 'undefined' && window.location 
    ? 'http://127.0.0.1:8081/'
    : 'musicplayer://callback',
  scopes: [
    'user-read-email',
    'user-read-private',
    'user-read-playback-state',
    'user-modify-playback-state',
    'user-read-currently-playing',
    'user-read-recently-played',
    'user-library-read',
    'playlist-read-private',
    'playlist-read-collaborative',
    'streaming',
  ],
  endpoints: {
    authorization: 'https://accounts.spotify.com/authorize',
    token: 'https://accounts.spotify.com/api/token',
    api: 'https://api.spotify.com/v1',
  },
};

export const COLORS = {
  light: {
    background: '#E5E7E9',
    text: '#0E0E10',
    accent: '#FF5500',
    secondary: '#8E8E93',
    card: '#FFFFFF',
  },
  dark: {
    background: '#3A3A3A',
    text: '#FFFFFF',
    accent: '#FF5500',
    secondary: '#D0D0D0',
    card: '#2A2A2A',
  },
};
