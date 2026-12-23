import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { colors, fonts, radii, spacing } from '../theme';
import { persistAudioClip } from '../utils/audioStorage';
import { formatDuration } from '../utils/srs';

interface AudioRecorderBarProps {
  audioUri?: string;
  audioDurationSec?: number;
  onChange: (uri?: string, durationSec?: number) => void;
  filePrefix?: string;
}

export const AudioRecorderBar: React.FC<AudioRecorderBarProps> = ({
  audioUri,
  audioDurationSec,
  onChange,
  filePrefix = 'entry',
}) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [slowMode, setSlowMode] = useState(false);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 200);

  const player = useAudioPlayer(audioUri ? { uri: audioUri } : null);
  const playerStatus = useAudioPlayerStatus(player);

  useEffect(() => {
    setErrorMsg(null);
  }, [audioUri]);

  const handleStartRecording = async () => {
    try {
      setErrorMsg(null);
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        setErrorMsg('Microphone permission is needed to record field audio.');
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      setErrorMsg('Could not start recording on this device.');
    }
  };

  const handleStopRecording = async () => {
    try {
      setIsSaving(true);
      const durationSec = Math.max(1, Math.round(recorderState.durationMillis / 1000));
      await recorder.stop();
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });

      if (recorder.uri) {
        const persistedUri = await persistAudioClip(recorder.uri, filePrefix);
        onChange(persistedUri, durationSec);
      } else {
        setErrorMsg('Recording completed without an audio file URI.');
      }
    } catch {
      setErrorMsg('Failed to save the audio recording.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePlay = async () => {
    if (!audioUri) return;
    try {
      setErrorMsg(null);
      if (playerStatus.playing) {
        player.pause();
      } else {
        player.setPlaybackRate(slowMode ? 0.75 : 1.0, 'high');
        if (
          playerStatus.duration > 0 &&
          playerStatus.currentTime >= playerStatus.duration - 0.1
        ) {
          await player.seekTo(0);
        }
        player.play();
      }
    } catch {
      setErrorMsg('Could not play this audio clip.');
    }
  };

  const handleToggleSpeed = () => {
    const nextSlow = !slowMode;
    setSlowMode(nextSlow);
    try {
      player.setPlaybackRate(nextSlow ? 0.75 : 1.0, 'high');
    } catch {
      // Rate applied on next play if player is not yet loaded
    }
  };

  const handleRemove = () => {
    try {
      if (playerStatus.playing) player.pause();
    } catch {
      // Ignore stop errors
    }
    onChange(undefined, undefined);
  };

  const totalSec =
    playerStatus.duration && playerStatus.duration > 0
      ? playerStatus.duration
      : audioDurationSec ?? 0;
  const currentSec = playerStatus.currentTime ?? 0;
  const progress = totalSec > 0 ? Math.min(1, currentSec / totalSec) : 0;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.labelWrap}>
          <Ionicons name="mic-outline" size={16} color={colors.teal} />
          <Text style={styles.label}>Field Audio Clip</Text>
        </View>
        <Text style={styles.hint}>
          {recorderState.isRecording
            ? 'Recording...'
            : audioUri
            ? 'Saved offline'
            : 'Optional'}
        </Text>
      </View>

      {isSaving ? (
        <View style={styles.savingRow}>
          <ActivityIndicator size="small" color={colors.teal} />
          <Text style={styles.savingText}>Saving clip to device storage...</Text>
        </View>
      ) : recorderState.isRecording ? (
        <View style={styles.recordingRow}>
          <View style={styles.pulseDot} />
          <Text style={styles.timer}>
            {formatDuration(recorderState.durationMillis / 1000)}
          </Text>
          <View style={styles.spacer} />
          <TouchableOpacity
            style={styles.stopButton}
            onPress={handleStopRecording}
            accessibilityLabel="Stop recording"
          >
            <Ionicons name="stop" size={16} color="#FFFFFF" />
            <Text style={styles.stopText}>Stop & Save</Text>
          </TouchableOpacity>
        </View>
      ) : audioUri ? (
        <View style={styles.playerRow}>
          <TouchableOpacity
            style={styles.playBtn}
            onPress={handleTogglePlay}
            accessibilityLabel={playerStatus.playing ? 'Pause audio' : 'Play audio'}
          >
            <Ionicons
              name={playerStatus.playing ? 'pause' : 'play'}
              size={18}
              color="#FFFFFF"
              style={!playerStatus.playing ? { marginLeft: 2 } : undefined}
            />
          </TouchableOpacity>

          <View style={styles.progressCol}>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${progress * 100}%` }]} />
            </View>
            <View style={styles.timeRow}>
              <Text style={styles.timeText}>{formatDuration(currentSec)}</Text>
              <Text style={styles.timeText}>{formatDuration(totalSec)}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.speedBtn, slowMode && styles.speedBtnActive]}
            onPress={handleToggleSpeed}
            accessibilityLabel="Toggle playback speed"
          >
            <Text style={[styles.speedText, slowMode && styles.speedTextActive]}>
              {slowMode ? '0.75×' : '1×'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconBtn}
            onPress={handleStartRecording}
            accessibilityLabel="Re-record audio"
          >
            <Ionicons name="refresh" size={18} color={colors.teal} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={handleRemove}
            accessibilityLabel="Remove audio"
          >
            <Ionicons name="trash-outline" size={18} color={colors.crimson} />
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.recordBtn}
          onPress={handleStartRecording}
          accessibilityLabel="Record pronunciation"
        >
          <View style={styles.recordDot} />
          <Text style={styles.recordBtnText}>Tap to record pronunciation</Text>
        </TouchableOpacity>
      )}

      {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  labelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  hint: {
    fontSize: 12,
    color: colors.inkMuted,
  },
  savingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  savingText: {
    fontSize: 13,
    color: colors.inkSecondary,
  },
  recordingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.ochreLight,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.ochre,
  },
  pulseDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.crimson,
  },
  timer: {
    fontFamily: fonts.mono,
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  spacer: {
    flex: 1,
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.crimson,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.pill,
  },
  stopText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  recordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.sm,
    paddingVertical: 11,
  },
  recordDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.ochre,
  },
  recordBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.sm,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCol: {
    flex: 1,
    gap: 4,
  },
  track: {
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.tealLight,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.teal,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.inkMuted,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedBtn: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  speedBtnActive: {
    backgroundColor: colors.tealLight,
    borderColor: colors.teal,
  },
  speedText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.inkSecondary,
  },
  speedTextActive: {
    color: colors.teal,
  },
  error: {
    fontSize: 12,
    color: colors.crimson,
  },
});
