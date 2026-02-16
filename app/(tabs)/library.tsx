import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  useColorScheme,
  ActivityIndicator,
} from 'react-native';
import { getUserPlaylists, getPlaylistTracks, Playlist } from '@/utils/spotify';
import { playQueue } from '@/utils/player';
import { COLORS } from '@/constants/config';
import { useFonts, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { DMMono_400Regular } from '@expo-google-fonts/dm-mono';

export default function LibraryScreen() {
  const colorScheme = useColorScheme();
  const colors = colorScheme === 'dark' ? COLORS.dark : COLORS.light;
  
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);

  const [fontsLoaded] = useFonts({
    Outfit_700Bold,
    DMMono_400Regular,
  });

  useEffect(() => {
    loadPlaylists();
  }, []);

  const loadPlaylists = async () => {
    try {
      const response = await getUserPlaylists();
      setPlaylists(response.items);
    } catch (error) {
      console.error('Error loading playlists:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaylistPress = async (playlist: Playlist) => {
    try {
      const response = await getPlaylistTracks(playlist.id);
      const tracks = response.items.map((item: any) => item.track);
      await playQueue(tracks);
    } catch (error) {
      console.error('Error playing playlist:', error);
    }
  };

  const renderPlaylist = ({ item }: { item: Playlist }) => (
    <TouchableOpacity
      style={[styles.playlistItem, { backgroundColor: colors.card }]}
      onPress={() => handlePlaylistPress(item)}
    >
      <Image
        source={
          item.images[0]
            ? { uri: item.images[0].url }
            : require('@/assets/placeholder-album.png')
        }
        style={styles.playlistImage}
      />
      <View style={styles.playlistInfo}>
        <Text style={[styles.playlistName, { color: colors.text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[styles.playlistTracks, { color: colors.secondary }]}>
          {item.tracks.total} tracks
        </Text>
      </View>
      <Text style={[styles.playIcon, { color: colors.accent }]}>▶</Text>
    </TouchableOpacity>
  );

  if (!fontsLoaded) {
    return null;
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Library</Text>
        <Text style={[styles.headerSubtitle, { color: colors.secondary }]}>
          {playlists.length} playlists
        </Text>
      </View>
      
      <FlatList
        data={playlists}
        keyExtractor={(item) => item.id}
        renderItem={renderPlaylist}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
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
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  playlistImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 16,
  },
  playlistInfo: {
    flex: 1,
  },
  playlistName: {
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 6,
  },
  playlistTracks: {
    fontSize: 13,
    fontFamily: 'DMMono_400Regular',
  },
  playIcon: {
    fontSize: 24,
    marginLeft: 12,
  },
});
