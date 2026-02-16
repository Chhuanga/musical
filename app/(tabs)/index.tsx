import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  useColorScheme,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  Easing,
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
import { getCurrentlyPlaying, play, pause, skipToNext, skipToPrevious } from '@/utils/spotify';

const { width, height } = Dimensions.get('window');
const TURNTABLE_SIZE = width * 0.9;
const ALBUM_SIZE = TURNTABLE_SIZE * 0.36; // Reduced from 0.6 to 0.36 (40% smaller)

export default function PlayerScreen() {
  const colorScheme = useColorScheme();
  const colors = colorScheme === 'dark' ? COLORS.dark : COLORS.light;
  
  const [currentTrack, setCurrentTrack] = useState<any>(null);
  const [volume, setVolumeState] = useState(0.8);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState({ position: 0, duration: 180 });

  
  // Animation values
  const rotation = useSharedValue(0);
  const playButtonScale = useSharedValue(1);
  const albumOpacity = useSharedValue(1);
  
  const [fontsLoaded] = useFonts({
    Outfit_700Bold,
    DMMono_400Regular,
  });

  useEffect(() => {
    if (isPlaying) {
      rotation.value = withRepeat(
        withTiming(360, { duration: 10000, easing: Easing.linear }),
        -1,
        false
      );
    } else {
      rotation.value = withTiming(rotation.value);
    }
  }, [isPlaying]);

  useEffect(() => {
    // Fetch current playback from Spotify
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
          // Show a message that no track is playing
          setCurrentTrack(null);
          setIsPlaying(false);
        }
      } catch (error) {
        console.error('Error fetching playback:', error);
      }
    };

    // Fetch immediately
    fetchCurrentPlayback();
    
    // Then fetch every 3 seconds to stay updated
    const interval = setInterval(fetchCurrentPlayback, 3000);
    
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
    
    // Update immediately instead of waiting for next fetch
    setIsPlaying(!isPlaying);
  };

  const handlePrevious = async () => {
    // Fade effect
    albumOpacity.value = withTiming(0, { duration: 150 }, () => {
      albumOpacity.value = withTiming(1, { duration: 150 });
    });
    
    await skipToPrevious();
    // Force immediate refresh
    setTimeout(async () => {
      const data = await getCurrentlyPlaying();
      if (data && data.item) {
        setCurrentTrack({
          id: data.item.id,
          title: data.item.name,
          artist: data.item.artists.map((a: any) => a.name).join(', '),
          album: data.item.album.name,
          artwork: data.item.album.images[0]?.url,
          duration: Math.floor(data.item.duration_ms / 1000),
        });
      }
    }, 500);
  };

  const handleNext = async () => {
    // Fade effect
    albumOpacity.value = withTiming(0, { duration: 150 }, () => {
      albumOpacity.value = withTiming(1, { duration: 150 });
    });
    
    await skipToNext();
    // Force immediate refresh
    setTimeout(async () => {
      const data = await getCurrentlyPlaying();
      if (data && data.item) {
        setCurrentTrack({
          id: data.item.id,
          title: data.item.name,
          artist: data.item.artists.map((a: any) => a.name).join(', '),
          album: data.item.album.name,
          artwork: data.item.album.images[0]?.url,
          duration: Math.floor(data.item.duration_ms / 1000),
        });
      }
    }, 500);
  };

  const handleVolumeChange = (value: number) => {
    setVolumeState(value);
    setVolume(value);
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      {/* Orange accent stripe */}
      <View style={[styles.accentStripe, { backgroundColor: colors.accent }]} />
      
      {/* Turntable Section */}
      <View style={styles.turntableContainer}>
        <Image
          source={require('@/assets/turntable.png')}
          style={styles.turntable}
          resizeMode="contain"
        />
        
        {/* Album Art with Glow */}
        <Animated.View style={[styles.albumContainer, animatedRotation]}>
          {isPlaying && (
            <LinearGradient
              colors={[colors.accent + '80', colors.accent + '00']}
              style={styles.glow}
            />
          )}
          <Image
            source={
              currentTrack?.artwork
                ? { uri: currentTrack.artwork }
                : require('@/assets/placeholder-album.png')
            }
            style={styles.albumArt}
          />
        </Animated.View>
      </View>

      {/* Track Info */}
      <View style={styles.trackInfo}>
        <Text style={[styles.trackTitle, { color: colors.text }]}>
          {currentTrack?.title || 'No track playing'}
        </Text>
        <Text style={[styles.artistName, { color: colors.secondary }]}>
          {currentTrack?.artist || 'Unknown Artist'}
        </Text>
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

      {/* Volume Slider */}
      <View style={styles.volumeContainer}>
        <Text style={[styles.volumeIcon, { color: colors.secondary }]}>🔉</Text>
        <Slider
          style={styles.volumeSlider}
          minimumValue={0}
          maximumValue={1}
          value={volume}
          onValueChange={handleVolumeChange}
          minimumTrackTintColor={colors.accent}
          maximumTrackTintColor={colors.secondary + '40'}
          thumbTintColor={colors.accent}
        />
        <Text style={[styles.volumeIcon, { color: colors.secondary }]}>🔊</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 20,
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
    height: height * 0.45,
    marginTop: 20,
  },
  turntable: {
    width: TURNTABLE_SIZE,
    height: TURNTABLE_SIZE,
    position: 'absolute',
  },
  albumContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: ALBUM_SIZE + 40,
    height: ALBUM_SIZE + 40,
    borderRadius: (ALBUM_SIZE + 40) / 2,
    opacity: 0.5,
  },
  albumArt: {
    width: ALBUM_SIZE,
    height: ALBUM_SIZE,
    borderRadius: ALBUM_SIZE / 2,
  },
  trackInfo: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 20,
  },
  trackTitle: {
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  artistName: {
    fontSize: 14,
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
  volumeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  volumeSlider: {
    flex: 1,
    marginHorizontal: 10,
  },
  volumeIcon: {
    fontSize: 20,
  },
});
