// Mock player for Expo Go - react-native-track-player requires custom dev build
// For production, use a custom development build with EAS Build

let isSetup = false;
let mockState = {
  playing: false,
  position: 0,
  duration: 0,
  currentTrack: null as any,
  queue: [] as any[],
  volume: 0.8,
};

export async function setupPlayer() {
  if (isSetup) return;
  console.log('Mock player setup - react-native-track-player requires custom dev build');
  isSetup = true;
}

export async function playTrack(track: any) {
  console.log('Mock play track:', track.name);
  mockState.currentTrack = track;
  mockState.playing = true;
  mockState.duration = track.duration_ms / 1000;
  mockState.position = 0;
}

export async function playQueue(tracks: any[], startIndex = 0) {
  console.log('Mock play queue:', tracks.length, 'tracks');
  mockState.queue = tracks;
  if (tracks[startIndex]) {
    await playTrack(tracks[startIndex]);
  }
}

export async function togglePlayback() {
  mockState.playing = !mockState.playing;
  console.log('Mock toggle playback:', mockState.playing);
}

export async function skipToNext() {
  console.log('Mock skip to next');
  const currentIndex = mockState.queue.findIndex((t: any) => t.id === mockState.currentTrack?.id);
  if (currentIndex < mockState.queue.length - 1) {
    await playTrack(mockState.queue[currentIndex + 1]);
  }
}

export async function skipToPrevious() {
  console.log('Mock skip to previous');
  const currentIndex = mockState.queue.findIndex((t: any) => t.id === mockState.currentTrack?.id);
  if (currentIndex > 0) {
    await playTrack(mockState.queue[currentIndex - 1]);
  }
}

export async function seekTo(position: number) {
  mockState.position = position;
  console.log('Mock seek to:', position);
}

export async function setVolume(volume: number) {
  mockState.volume = volume;
  console.log('Mock set volume:', volume);
}

export async function toggleShuffle() {
  console.log('Mock toggle shuffle');
}

export async function toggleRepeat() {
  console.log('Mock toggle repeat');
}

// Mock state getters
export function getMockState() {
  return mockState;
}
