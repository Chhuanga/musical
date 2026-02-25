import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  useColorScheme,
  useWindowDimensions,
  Linking,
  Modal,
  FlatList,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import Slider from '@react-native-community/slider';
import { useFonts, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { DMMono_400Regular } from '@expo-google-fonts/dm-mono';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '@/constants/config';
import {
  togglePlayback,
  skipToNext as skipToNextMock,
  skipToPrevious as skipToPreviousMock,
  seekTo,
  setVolume,
  getMockState,
} from '@/utils/player';
import { getCurrentlyPlaying, play, pause, skipToNext, skipToPrevious, getAvailableDevices, transferPlayback } from '@/utils/spotify';

export default function PlayerScreen() {
  const colorScheme = useColorScheme();
  const colors = colorScheme === 'dark' ? COLORS.dark : COLORS.light;
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  
  // Dynamic sizing based on orientation
  const TURNTABLE_SIZE = isLandscape ? height * 1.2 : width * 0.9;
  const ALBUM_SIZE = TURNTABLE_SIZE * 0.36 * 1.03;
  
  const [currentTrack, setCurrentTrack] = useState<any>(null);
  const [volume, setVolumeState] = useState(0.8);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState({ position: 0, duration: 180 });
  const [showDevices, setShowDevices] = useState(false);
  const [availableDevices, setAvailableDevices] = useState<any[]>([]);
  const [refreshingDevices, setRefreshingDevices] = useState(false);

  
  // Animation values
  const rotation = useSharedValue(0);
  const playButtonScale = useSharedValue(1);
  const albumOpacity = useSharedValue(1);
  
  const [fontsLoaded] = useFonts({
    Outfit_700Bold,
    DMMono_400Regular,
    'Gondens': require('../../assets/Gondens-DEMO.otf'),
  });

  const fetchDevices = async () => {
    setRefreshingDevices(true);
    try {
      const resp = await getAvailableDevices();
      if (resp && resp.devices) {
        setAvailableDevices(resp.devices);
      }
    } catch (e) {
      console.log('Error fetching devices', e);
    } finally {
      setRefreshingDevices(false);
    }
  };

  const handleDeviceSelect = async (deviceId: string) => {
    await transferPlayback(deviceId);
    setShowDevices(false);
    setTimeout(fetchCurrentPlayback, 1000);
  };

  useEffect(() => {
    if (showDevices) {
      fetchDevices();
    }
  }, [showDevices]);

  useEffect(() => {
    if (isPlaying) {
      // Start continuous rotation from current position
      rotation.value = withRepeat(
        withTiming(rotation.value + 360, { duration: 10000, easing: Easing.linear }),
        -1,
        false
      );
    } else {
      // Stop rotation when paused
      cancelAnimation(rotation);
    }
  }, [isPlaying]);

  // Function to fetch current playback
  const fetchCurrentPlayback = async () => {
    try {
      console.log('Fetching current playback...');
      const data = await getCurrentlyPlaying();
      
      if (data && data.item) {
        console.log('Got track:', data.item.name);
        setCurrentTrack({
          id: data.item.id,
          title: data.item.name,
          artist: data.item.artists.map((a: any) => a.name).join(', '),
          album: data.item.album.name,
          artwork: data.item.album.images[0]?.url,
          duration: Math.floor(data.item.duration_ms / 1000),
        });
        setIsPlaying(data.is_playing);
        setProgress({
          position: Math.floor(data.progress_ms / 1000),
          duration: Math.floor(data.item.duration_ms / 1000),
        });
      } else {
        console.log('No track playing on Spotify');
        setCurrentTrack(null);
        setIsPlaying(false);
      }
    } catch (error) {
      console.error('Error fetching playback:', error);
    }
  };

  useEffect(() => {
    // Fetch only once when component mounts
    fetchCurrentPlayback();
  }, []);

  // Local progress timer - updates every second when playing
  useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      setProgress(prev => {
        const newPosition = prev.position + 1;
        // When reaching the end, fetch new track info (song might have changed)
        if (newPosition >= prev.duration) {
          setTimeout(() => fetchCurrentPlayback(), 500);
          return prev;
        }
        return { ...prev, position: newPosition };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying, progress.duration]);

  
  useEffect(() => {
    const interval = setInterval(() => {
      fetchCurrentPlayback();
    }, 5000); 

    return () => clearInterval(interval);
  }, []);

  const animatedRotation = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const animatedPlayButton = useAnimatedStyle(() => ({
    transform: [{ scale: playButtonScale.value }],
  }));

  const handlePlayPause = async () => {
    playButtonScale.value = withSpring(0.9, {}, () => {
      playButtonScale.value = withSpring(1);
    });
    
    // Control Spotify playback
    if (isPlaying) {
      await pause();
    } else {
      await play();
    }
    
    // Fetch updated state
    setTimeout(() => fetchCurrentPlayback(), 300);
  };

  const handlePrevious = async () => {
    albumOpacity.value = withTiming(0, { duration: 150 }, () => {
      albumOpacity.value = withTiming(1, { duration: 150 });
    });
    
    await skipToPrevious();
    setTimeout(() => fetchCurrentPlayback(), 500);
  };

  const handleNext = async () => {
    albumOpacity.value = withTiming(0, { duration: 150 }, () => {
      albumOpacity.value = withTiming(1, { duration: 150 });
    });
    
    await skipToNext();
    setTimeout(() => fetchCurrentPlayback(), 500);
  };

  const handleVolumeChange = (value: number) => {
    setVolumeState(value);
    setVolume(value);
  };

  const handleOpenSpotify = async () => {
    if (!currentTrack || !currentTrack.id) return;
    
    // Try to open Spotify app first (scheme: spotify:track:trackId)
    const spotifyUrl = `spotify:track:${currentTrack.id}`;
    const webUrl = `https://open.spotify.com/track/${currentTrack.id}`;
    
    try {
      const canOpen = await Linking.canOpenURL(spotifyUrl);
      if (canOpen) {
        await Linking.openURL(spotifyUrl);
      } else {
        await Linking.openURL(webUrl);
      }
    } catch (error) {
      console.log('Error opening Spotify:', error);
      // Fallback to web if anything fails
      await Linking.openURL(webUrl).catch(err => console.error('Failed to open web url:', err));
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={[styles.container, isLandscape && styles.landscapeContainer, { backgroundColor: colors.background }]}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} hidden={true} />
      
      
      
      {/* Turntable Section */}
      <View style={[styles.turntableContainer, isLandscape && styles.landscapeTurntableContainer, !isLandscape && { height: TURNTABLE_SIZE }]}>
        <Image
          source={require('@/assets/turntable2.png')}
          style={[styles.turntable, { width: TURNTABLE_SIZE, height: TURNTABLE_SIZE }]}
          resizeMode="contain"
        />
        
        {/* Album Art with Glow */}
        <Animated.View style={[styles.albumContainer, animatedRotation, { marginLeft: width * 0.01 }]}>
          <TouchableOpacity onPress={handleOpenSpotify} activeOpacity={0.9} style={{ alignItems: 'center', justifyContent: 'center' }}>
            {isPlaying && (
              <LinearGradient
                colors={[colors.accent + '80', colors.accent + '00']}
                style={[styles.glow, { width: (ALBUM_SIZE + 40) * 1.05, height: (ALBUM_SIZE + 40) * 1.05, borderRadius: ((ALBUM_SIZE + 40) * 1.05) / 2 }]}
              />
            )}
            <Image
              source={
                currentTrack?.artwork
                  ? { uri: currentTrack.artwork }
                  : require('@/assets/placeholder-album.png')
              }
              style={[styles.albumArt, { width: ALBUM_SIZE, height: ALBUM_SIZE, borderRadius: ALBUM_SIZE / 2 }]}
            />
            {/* Vinyl center hole */}
            <View style={[styles.vinylHole, { width: ALBUM_SIZE * 0.15, height: ALBUM_SIZE * 0.15, borderRadius: (ALBUM_SIZE * 0.15) / 2 }]} />
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Controls and Info Section */}
      <View style={[isLandscape && styles.landscapeInfoSection]}>
      {/* Track Info */}
      <View style={styles.trackInfo}>
        <Text style={[styles.trackTitle, { color: colors.text }]}>
          {currentTrack?.title || 'No track playing'}
        </Text>
        <Text style={[styles.artistName, { color: colors.secondary }]}>
          {currentTrack?.artist || 'Unknown Artist'}
        </Text>
        <TouchableOpacity 
          onPress={fetchCurrentPlayback}
          style={styles.refreshButton}
        >
          <Text style={[styles.refreshText, { color: colors.secondary }]}>⟳ Refresh</Text>
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <Text style={[styles.timeText, { color: colors.secondary }]}>
          {formatTime(progress.position)}
        </Text>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={progress.duration || 1}
          value={progress.position}
          onSlidingComplete={(value) => seekTo(value)}
          minimumTrackTintColor={colors.accent}
          maximumTrackTintColor={colors.secondary + '40'}
          thumbTintColor={colors.accent}
        />
        <Text style={[styles.timeText, { color: colors.secondary }]}>
          {formatTime(progress.duration)}
        </Text>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity onPress={handlePrevious} style={styles.secondaryControlButton}>
          <Image
            source={require('@/assets/btn-prev.png')}
            style={styles.controlButtonImage}
            resizeMode="contain"
          />
        </TouchableOpacity>

        <Animated.View style={animatedPlayButton}>
          <TouchableOpacity onPress={handlePlayPause}>
            <Image
              source={isPlaying ? require('@/assets/btn-pause.png') : require('@/assets/btn-play.png')}
              style={styles.mainButtonImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </Animated.View>

        <TouchableOpacity onPress={handleNext} style={styles.secondaryControlButton}>
          <Image
            source={require('@/assets/btn-next.png')}
            style={styles.controlButtonImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>
      </View>

      {/* Device Picker Button */}
      <TouchableOpacity
        style={[styles.deviceButton, isLandscape ? { top: 20, right: 20 } : { top: 50, right: 20 }]}
        onPress={() => setShowDevices(true)}
      >
        <Text style={[styles.deviceButtonText, { color: colors.secondary }]}>🎧</Text>
      </TouchableOpacity>

      {/* Device Picker Modal */}
      <Modal
        visible={showDevices}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDevices(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowDevices(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Device</Text>
            {refreshingDevices ? (
              <Text style={{color: colors.secondary, textAlign: 'center', margin: 20}}>Loading...</Text>
            ) : (
              <FlatList
                data={availableDevices}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.deviceItem}
                    onPress={() => handleDeviceSelect(item.id)}
                  >
                    <Text style={[styles.deviceName, { color: item.is_active ? colors.accent : colors.text }]}>
                      {item.name} {item.is_active ? '(Active)' : ''}
                    </Text>
                    <Text style={[styles.deviceType, { color: colors.secondary }]}>{item.type}</Text>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <Text style={{color: colors.secondary, textAlign: 'center', margin: 20}}>
                    No devices found. Open Spotify on a device to see it here.
                  </Text>
                }
              />
            )}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowDevices(false)}
            >
              <Text style={[styles.closeButtonText, { color: colors.text }]}>Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  landscapeContainer: {
    flexDirection: 'row',
    paddingTop: 20,
    paddingHorizontal: 30,
  },
  accentStripe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  turntableContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  landscapeTurntableContainer: {
    flex: 1,
    marginTop: 0,
    marginRight: 30,
  },
  landscapeInfoSection: {
    flex: 1,
    justifyContent: 'center',
  },
  turntable: {
    position: 'absolute',
  },
  albumContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    opacity: 0.5,
  },
  albumArt: {},
  vinylHole: {
    position: 'absolute',
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#000',
  },
  trackInfo: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 20,
  },
  trackTitle: {
    fontSize: 28,
    fontFamily: 'Gondens',
    textAlign: 'center',
    marginBottom: 8,
  },
  artistName: {
    fontSize: 14,
    fontFamily: 'DMMono_400Regular',
    marginBottom: 10,
  },
  refreshButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  refreshText: {
    fontSize: 12,
    fontFamily: 'DMMono_400Regular',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  slider: {
    flex: 1,
    marginHorizontal: 10,
  },
  timeText: {
    fontSize: 12,
    fontFamily: 'DMMono_400Regular',
    width: 45,
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  controlButton: {
    padding: 15,
  },
  secondaryControlButton: {
    marginHorizontal: 10,
  },
  controlButtonImage: {
    width: 60,
    height: 60,
  },
  mainButtonImage: {
    width: 80,
    height: 80,
  },
  iconButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  controlIcon: {
    fontSize: 24,
  },
  mainPlayButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  playIcon: {
    fontSize: 32,
  },
  deviceButton: {
    position: 'absolute',
    padding: 10,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  deviceButtonText: {
    fontSize: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    maxHeight: '60%',
    borderRadius: 20,
    padding: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    fontFamily: 'Gondens',
  },
  deviceItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  deviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  deviceType: {
    fontSize: 12,
  },
  closeButton: {
    marginTop: 20,
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#333',
    borderRadius: 10,
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
