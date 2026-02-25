import { getAccessToken } from './auth';
import { SPOTIFY_CONFIG } from '@/constants/config';

async function spotifyFetch(endpoint: string, options: RequestInit = {}) {
  const token = await getAccessToken();
  
  if (!token) {
    throw new Error('No access token available');
  }

  const response = await fetch(`${SPOTIFY_CONFIG.endpoints.api}${endpoint}`, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Spotify API error: ${response.status}`);
  }

  return response.json();
}

export interface Track {
  id: string;
  name: string;
  artists: { name: string }[];
  album: {
    name: string;
    images: { url: string; height: number; width: number }[];
  };
  duration_ms: number;
  uri: string;
  preview_url: string | null;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  images: { url: string }[];
  tracks: {
    total: number;
  };
}

export async function getCurrentlyPlaying() {
  try {
    const token = await getAccessToken();
    if (!token) {
      console.log('No access token available');
      return null;
    }

    const response = await fetch(`${SPOTIFY_CONFIG.endpoints.api}/me/player/currently-playing`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (response.status === 204 || response.status === 202) {
      console.log('No track currently playing');
      return null;
    }

    if (!response.ok) {
      console.error('Spotify API error:', response.status, await response.text());
      return null;
    }

    const data = await response.json();
    console.log('Currently playing:', data);
    return data;
  } catch (error) {
    console.error('Error getting currently playing:', error);
    return null;
  }
}

export async function getRecentlyPlayed(limit = 20) {
  return spotifyFetch(`/me/player/recently-played?limit=${limit}`);
}

export async function getUserPlaylists() {
  return spotifyFetch('/me/playlists');
}

export async function getPlaylistTracks(playlistId: string) {
  return spotifyFetch(`/playlists/${playlistId}/tracks`);
}

export async function searchTracks(query: string, limit = 20) {
  const encodedQuery = encodeURIComponent(query);
  return spotifyFetch(`/search?q=${encodedQuery}&type=track&limit=${limit}`);
}

export async function getUserProfile() {
  return spotifyFetch('/me');
}

export async function getTrack(trackId: string) {
  return spotifyFetch(`/tracks/${trackId}`);
}

// Playback Control Functions
export async function play() {
  try {
    const token = await getAccessToken();
    if (!token) return false;

    const response = await fetch(`${SPOTIFY_CONFIG.endpoints.api}/me/player/play`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    return response.status === 204 || response.ok;
  } catch (error) {
    console.error('Error playing:', error);
    return false;
  }
}

export async function pause() {
  try {
    const token = await getAccessToken();
    if (!token) return false;

    const response = await fetch(`${SPOTIFY_CONFIG.endpoints.api}/me/player/pause`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    return response.status === 204 || response.ok;
  } catch (error) {
    console.error('Error pausing:', error);
    return false;
  }
}

export async function skipToNext() {
  try {
    const token = await getAccessToken();
    if (!token) return false;

    const response = await fetch(`${SPOTIFY_CONFIG.endpoints.api}/me/player/next`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    return response.status === 204 || response.ok;
  } catch (error) {
    console.error('Error skipping to next:', error);
    return false;
  }
}

export async function skipToPrevious() {
  try {
    const token = await getAccessToken();
    if (!token) return false;

    const response = await fetch(`${SPOTIFY_CONFIG.endpoints.api}/me/player/previous`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    return response.status === 204 || response.ok;
  } catch (error) {
    console.error('Error skipping to previous:', error);
    return false;
  }
}

export async function getAvailableDevices() {
  return spotifyFetch('/me/player/devices');
}

export async function transferPlayback(deviceId: string) {
  try {
    const token = await getAccessToken();
    if (!token) return false;

    await fetch(`${SPOTIFY_CONFIG.endpoints.api}/me/player`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        device_ids: [deviceId],
        play: true,
      }),
    });
    
    return true;
  } catch (error) {
    console.error('Error transferring playback:', error);
    return false;
  }
}
