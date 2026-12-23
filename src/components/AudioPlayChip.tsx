import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { colors, fonts, radii, spacing } from '../theme';
import { formatDuration } from '../utils/srs';

interface AudioPlayChipProps {
  uri: string;
  durationSec?: number;
  label?: string;
}

export const AudioPlayChip: React.FC<AudioPlayChipProps> = ({
  uri,
  durationSec,
  label,
}) => {
  const player = useAudioPlayer({ uri });
  const status = useAudioPlayerStatus(player);

  const handlePress = async () => {
    try {
      if (status.playing) {
        player.pause();
      } else {
        if (status.duration > 0 && status.currentTime >= status.duration - 0.1) {
          await player.seekTo(0);
        }
        player.play();
      }
    } catch {
      // Ignore playback error gracefully
    }
  };

  const displayDuration =
    status.duration > 0 ? status.duration : durationSec ?? 0;

  return (
    <TouchableOpacity
      style={[styles.chip, status.playing && styles.chipActive]}
      onPress={handlePress}
      activeOpacity={0.75}
      accessibilityLabel={status.playing ? 'Pause recording' : 'Play recording'}
    >
      <Ionicons
        name={status.playing ? 'pause' : 'volume-high'}
        size={14}
        color={status.playing ? '#FFFFFF' : colors.teal}
      />
      <Text style={[styles.text, status.playing && styles.textActive]}>
        {label ?? (displayDuration > 0 ? formatDuration(displayDuration) : 'Audio')}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.tealLight,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  chipActive: {
    backgroundColor: colors.teal,
  },
  text: {
    fontFamily: fonts.mono,
    fontSize: 12,
    fontWeight: '600',
    color: colors.teal,
  },
  textActive: {
    color: '#FFFFFF',
  },
});
