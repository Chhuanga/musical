import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  useColorScheme,
} from 'react-native';
import { COLORS } from '@/constants/config';
import { useFonts, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { DMMono_400Regular } from '@expo-google-fonts/dm-mono';
import { getMockState, playTrack } from '@/utils/player';

export default function QueueScreen() {
  const colorScheme = useColorScheme();
  const colors = colorScheme === 'dark' ? COLORS.dark : COLORS.light;
  
  const [queue, setQueue] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [fontsLoaded] = useFonts({
    Outfit_700Bold,
    DMMono_400Regular,
  });

  useEffect(() => {
    loadQueue();
    const interval = setInterval(loadQueue, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadQueue = () => {
    const mockState = getMockState();
    setQueue(mockState.queue);
    const index = mockState.queue.findIndex((t: any) => t.id === mockState.currentTrack?.id);
    setCurrentIndex(index >= 0 ? index : 0);
  };

  const handleTrackPress = async (track: any) => {
    await playTrack(track);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderTrack = ({ item, index }: { item: any; index: number }) => {
    const isCurrentTrack = index === currentIndex;
    
    return (
      <TouchableOpacity
        style={[
          styles.trackItem,
          { backgroundColor: isCurrentTrack ? colors.accent + '20' : 'transparent' },
        ]}
        onPress={() => handleTrackPress(item)}
      >
        <Image
          source={{ uri: item.album?.images[0]?.url }}
          style={styles.trackImage}
        />
        <View style={styles.trackInfo}>
          <Text
            style={[
              styles.trackTitle,
              { color: isCurrentTrack ? colors.accent : colors.text },
            ]}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          <Text style={[styles.trackArtist, { color: colors.secondary }]} numberOfLines={1}>
            {item.artists?.map((a: any) => a.name).join(', ')}
          </Text>
        </View>
        <Text style={[styles.trackDuration, { color: colors.secondary }]}>
          {formatDuration((item.duration_ms || 0) / 1000)}
        </Text>
      </TouchableOpacity>
    );
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Now Playing</Text>
        <Text style={[styles.headerSubtitle, { color: colors.secondary }]}>
          {queue.length} tracks
        </Text>
      </View>
      
      <FlatList
        data={queue}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={renderTrack}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 32,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'DMMono_400Regular',
  },
  list: {
    paddingHorizontal: 20,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  trackImage: {
    width: 50,
    height: 50,
    borderRadius: 4,
    marginRight: 12,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 4,
  },
  trackArtist: {
    fontSize: 13,
    fontFamily: 'DMMono_400Regular',
  },
  trackDuration: {
    fontSize: 12,
    fontFamily: 'DMMono_400Regular',
  },
});
