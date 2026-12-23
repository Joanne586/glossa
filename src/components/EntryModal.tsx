import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  IPA_QUICK_SYMBOLS,
  LexiconEntry,
  PARTS_OF_SPEECH,
  PartOfSpeech,
} from '../types/linguistics';
import { EntryInput } from '../storage/GlossaContext';
import { colors, fonts, radii, spacing } from '../theme';
import { AudioRecorderBar } from './AudioRecorderBar';

interface EntryModalProps {
  visible: boolean;
  entry?: LexiconEntry | null;
  languageName: string;
  onClose: () => void;
  onSave: (input: EntryInput) => void;
  onDelete?: (entryId: string) => void;
}

export const EntryModal: React.FC<EntryModalProps> = ({
  visible,
  entry,
  languageName,
  onClose,
  onSave,
  onDelete,
}) => {
  const [headword, setHeadword] = useState('');
  const [ipa, setIpa] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState<PartOfSpeech>('noun');
  const [gloss, setGloss] = useState('');
  const [notes, setNotes] = useState('');
  const [speaker, setSpeaker] = useState('');
  const [location, setLocation] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [audioUri, setAudioUri] = useState<string | undefined>(undefined);
  const [audioDurationSec, setAudioDurationSec] = useState<number | undefined>(
    undefined
  );

  useEffect(() => {
    if (visible) {
      setHeadword(entry?.headword ?? '');
      setIpa(entry?.ipa ?? '');
      setPartOfSpeech(entry?.partOfSpeech ?? 'noun');
      setGloss(entry?.gloss ?? '');
      setNotes(entry?.notes ?? '');
      setSpeaker(entry?.speaker ?? '');
      setLocation(entry?.location ?? '');
      setTagsText(entry?.tags?.join(', ') ?? '');
      setAudioUri(entry?.audioUri);
      setAudioDurationSec(entry?.audioDurationSec);
    }
  }, [visible, entry]);

  const handleInsertIpa = (symbol: string) => {
    setIpa((prev) => `${prev}${symbol}`);
  };

  const handleSave = () => {
    if (!headword.trim() || !gloss.trim()) {
      Alert.alert('Missing fields', 'Please enter both a headword and a gloss.');
      return;
    }

    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave({
      id: entry?.id,
      headword,
      ipa: ipa.trim() || `/${headword.trim()}/`,
      partOfSpeech,
      gloss,
      notes,
      speaker,
      location,
      tags,
      audioUri,
      audioDurationSec,
    });
    onClose();
  };

  const handleConfirmDelete = () => {
    if (!entry || !onDelete) return;
    Alert.alert(
      'Delete lexicon entry?',
      `Remove “${entry.headword}” and any local audio clip from this device?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onDelete(entry.id);
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>
                {entry ? 'Edit Entry' : 'New Entry'}
              </Text>
              <Text style={styles.headerSub}>{languageName}</Text>
            </View>
            <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <AudioRecorderBar
              audioUri={audioUri}
              audioDurationSec={audioDurationSec}
              onChange={(uri, duration) => {
                setAudioUri(uri);
                setAudioDurationSec(duration);
              }}
              filePrefix="lex"
            />

            <View style={styles.field}>
              <Text style={styles.label}>Headword / Orthography *</Text>
              <TextInput
                style={[styles.input, styles.headwordInput]}
                value={headword}
                onChangeText={setHeadword}
                placeholder="e.g. gbọ́, wasi, /kwaːn/"
                placeholderTextColor={colors.inkMuted}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.field}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>IPA Transcription</Text>
                <Text style={styles.labelHint}>Tap symbols to insert</Text>
              </View>
              <TextInput
                style={[styles.input, styles.ipaInput]}
                value={ipa}
                onChangeText={setIpa}
                placeholder="/ɡ͡bɔ́/"
                placeholderTextColor={colors.inkMuted}
                autoCapitalize="none"
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.ipaPalette}
              >
                {IPA_QUICK_SYMBOLS.map((sym) => (
                  <TouchableOpacity
                    key={sym}
                    style={styles.ipaChip}
                    onPress={() => handleInsertIpa(sym)}
                  >
                    <Text style={styles.ipaChipText}>{sym}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Part of Speech</Text>
              <View style={styles.posWrap}>
                {PARTS_OF_SPEECH.map((pos) => {
                  const active = pos === partOfSpeech;
                  return (
                    <TouchableOpacity
                      key={pos}
                      style={[styles.posChip, active && styles.posChipActive]}
                      onPress={() => setPartOfSpeech(pos)}
                    >
                      <Text
                        style={[
                          styles.posChipText,
                          active && styles.posChipTextActive,
                        ]}
                      >
                        {pos}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Gloss / Definition *</Text>
              <TextInput
                style={styles.input}
                value={gloss}
                onChangeText={setGloss}
                placeholder="e.g. to hear, understand"
                placeholderTextColor={colors.inkMuted}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Field & Morphological Notes</Text>
              <TextInput
                style={[styles.input, styles.multiline]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Tone pairs, allophony, compounding, cultural context..."
                placeholderTextColor={colors.inkMuted}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.twoCol}>
              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>Consultant / Speaker</Text>
                <TextInput
                  style={styles.input}
                  value={speaker}
                  onChangeText={setSpeaker}
                  placeholder="Initials or name"
                  placeholderTextColor={colors.inkMuted}
                />
              </View>
              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>Location</Text>
                <TextInput
                  style={styles.input}
                  value={location}
                  onChangeText={setLocation}
                  placeholder="Field site"
                  placeholderTextColor={colors.inkMuted}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Semantic Tags (comma-separated)</Text>
              <TextInput
                style={styles.input}
                value={tagsText}
                onChangeText={setTagsText}
                placeholder="e.g. tone pair, kinship, swadesh"
                placeholderTextColor={colors.inkMuted}
                autoCapitalize="none"
              />
            </View>

            {entry && onDelete ? (
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={handleConfirmDelete}
              >
                <Ionicons name="trash-outline" size={16} color={colors.crimson} />
                <Text style={styles.deleteText}>Delete entry</Text>
              </TouchableOpacity>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  headerBtn: {
    paddingVertical: 6,
    paddingHorizontal: 4,
    minWidth: 64,
  },
  cancelText: {
    fontSize: 15,
    color: colors.inkSecondary,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  headerSub: {
    fontSize: 12,
    color: colors.inkMuted,
  },
  saveBtn: {
    backgroundColor: colors.teal,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.pill,
    minWidth: 64,
    alignItems: 'center',
  },
  saveText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl * 2,
  },
  field: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  labelHint: {
    fontSize: 11,
    color: colors.inkMuted,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.ink,
  },
  headwordInput: {
    fontSize: 18,
    fontWeight: '700',
  },
  ipaInput: {
    fontFamily: fonts.mono,
    color: colors.teal,
  },
  multiline: {
    minHeight: 88,
    paddingTop: 11,
  },
  ipaPalette: {
    gap: 6,
    paddingVertical: 2,
  },
  ipaChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.sm,
    minWidth: 36,
    height: 34,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ipaChipText: {
    fontFamily: fonts.mono,
    fontSize: 15,
    color: colors.tealDark,
    fontWeight: '600',
  },
  posWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  posChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  posChipActive: {
    backgroundColor: colors.teal,
    borderColor: colors.teal,
  },
  posChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.inkSecondary,
  },
  posChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  twoCol: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.crimsonLight,
    marginTop: spacing.sm,
  },
  deleteText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.crimson,
  },
});
