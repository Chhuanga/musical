import { useColorScheme as useRNColorScheme } from 'react-native';
import { COLORS } from '@/constants/config';

export function useThemeColors() {
  const colorScheme = useRNColorScheme();
  return colorScheme === 'dark' ? COLORS.dark : COLORS.light;
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
