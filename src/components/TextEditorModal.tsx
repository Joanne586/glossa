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
  GlossToken,
  InterlinearLine,
  InterlinearText,
  LEIPZIG_ABBREVIATIONS,
} from '../types/linguistics';
import { TextInput as SaveTextInput } from '../storage/GlossaContext';
import { colors, fonts, radii, spacing } from '../theme';
import { AudioRecorderBar } from './AudioRecorderBar';

interface TextEditorModalProps {
  visible: boolean;
  textItem?: InterlinearText | null;
  languageName: string;
  onClose: () => void;
  onSave: (input: SaveTextInput) => void;
  onDelete?: (textId: string) => void;
}

function makeLineId() {
  return `ln-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function makeTokenId() {
  return `tk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function createBlankLine(): InterlinearLine {
  return {
    id: makeLineId(),
    tokens: [
      { id: makeTokenId(), surface: '', morpheme: '', gloss: '' },
    ],
    freeTranslation: '',
  };
}

export const TextEditorModal: React.FC<TextEditorModalProps> = ({
  visible,
  textItem,
  languageName,
  onClose,
  onSave,
  onDelete,
}) => {
  const [title, setTitle] = useState('');
  const [speaker, setSpeaker] = useState('');
  const [context, setContext] = useState('');
  const [quickSentence, setQuickSentence] = useState('');
  const [lines, setLines] = useState<InterlinearLine[]>([createBlankLine()]);
  const [activeToken, setActiveToken] = useState<{
    lineIdx: number;
    tokenIdx: number;
  } | null>(null);
  const [audioUri, setAudioUri] = useState<string | undefined>(undefined);
  const [audioDurationSec, setAudioDurationSec] = useState<number | undefined>(
    undefined
  );

  useEffect(() => {
    if (visible) {
      setTitle(textItem?.title ?? '');
      setSpeaker(textItem?.speaker ?? '');
      setContext(textItem?.context ?? '');
      setQuickSentence('');
      setLines(
        textItem?.lines?.length
          ? textItem.lines.map((l) => ({
              ...l,
              tokens: l.tokens.map((t) => ({ ...t })),
            }))
          : [createBlankLine()]
      );
      setActiveToken(null);
      setAudioUri(textItem?.audioUri);
      setAudioDurationSec(textItem?.audioDurationSec);
    }
  }, [visible, textItem]);

  const handleAutoTokenize = () => {
    const words = quickSentence.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return;
    const newLine: InterlinearLine = {
      id: makeLineId(),
      tokens: words.map((w) => ({
        id: makeTokenId(),
        surface: w,
        morpheme: w.replace(/[.,!?;:]+$/g, '').toLowerCase(),
        gloss: '',
      })),
      freeTranslation: '',
    };
    setLines((prev) => {
      const onlyBlank =
        prev.length === 1 &&
        prev[0].tokens.every((t) => !t.surface.trim() && !t.gloss.trim()) &&
        !prev[0].freeTranslation.trim();
      return onlyBlank ? [newLine] : [...prev, newLine];
    });
    setQuickSentence('');
  };

  const updateToken = (
    lineIdx: number,
    tokenIdx: number,
    field: keyof Omit<GlossToken, 'id'>,
    value: string
  ) => {
    setLines((prev) =>
      prev.map((line, li) => {
        if (li !== lineIdx) return line;
        return {
          ...line,
          tokens: line.tokens.map((tok, ti) =>
            ti === tokenIdx ? { ...tok, [field]: value } : tok
          ),
        };
      })
    );
  };

  const insertLeipzigTag = (tag: string) => {
    if (!activeToken) return;
    const { lineIdx, tokenIdx } = activeToken;
    setLines((prev) =>
      prev.map((line, li) => {
        if (li !== lineIdx) return line;
        return {
          ...line,
          tokens: line.tokens.map((tok, ti) => {
            if (ti !== tokenIdx) return tok;
            const sep = tok.gloss && !tok.gloss.endsWith('-') ? '-' : '';
            return { ...tok, gloss: `${tok.gloss}${sep}${tag}` };
          }),
        };
      })
    );
  };

  const addToken = (lineIdx: number) => {
    setLines((prev) =>
      prev.map((line, li) =>
        li === lineIdx
          ? {
              ...line,
              tokens: [
                ...line.tokens,
                { id: makeTokenId(), surface: '', morpheme: '', gloss: '' },
              ],
            }
          : line
      )
    );
  };

  const removeLine = (lineIdx: number) => {
    setLines((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== lineIdx) : prev));
  };

  const updateFreeTranslation = (lineIdx: number, value: string) => {
    setLines((prev) =>
      prev.map((line, li) =>
        li === lineIdx ? { ...line, freeTranslation: value } : line
      )
    );
  };

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Give this elicitation or text a title.');
      return;
    }
    const cleanedLines = lines.filter(
      (l) =>
        l.freeTranslation.trim() ||
        l.tokens.some((t) => t.surface.trim() || t.morpheme.trim() || t.gloss.trim())
    );
    if (!cleanedLines.length) {
      Alert.alert('Empty text', 'Add at least one interlinear line before saving.');
      return;
    }
    onSave({
      id: textItem?.id,
      title,
      speaker,
      context,
      lines: cleanedLines,
      audioUri,
      audioDurationSec,
    });
    onClose();
  };

  const handleConfirmDelete = () => {
    if (!textItem || !onDelete) return;
    Alert.alert('Delete glossed text?', `Remove “${textItem.title}”?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          onDelete(textItem.id);
          onClose();
        },
      },
    ]);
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
                {textItem ? 'Edit Gloss' : 'New Gloss'}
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
              filePrefix="txt"
            />

            <View style={styles.field}>
              <Text style={styles.label}>Title *</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Narrative opener, Evidential elicitation"
                placeholderTextColor={colors.inkMuted}
              />
            </View>

            <View style={styles.twoCol}>
              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>Speaker</Text>
                <TextInput
                  style={styles.input}
                  value={speaker}
                  onChangeText={setSpeaker}
                  placeholder="Consultant"
                  placeholderTextColor={colors.inkMuted}
                />
              </View>
              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>Context</Text>
                <TextInput
                  style={styles.input}
                  value={context}
                  onChangeText={setContext}
                  placeholder="Discourse note"
                  placeholderTextColor={colors.inkMuted}
                />
              </View>
            </View>

            {/* Quick Auto-Tokenize input */}
            <View style={styles.tokenizeBox}>
              <Text style={styles.label}>Quick Auto-Tokenize Sentence</Text>
              <View style={styles.tokenizeRow}>
                <TextInput
                  style={[styles.input, styles.flex]}
                  value={quickSentence}
                  onChangeText={setQuickSentence}
                  placeholder="Paste utterance to split into columns..."
                  placeholderTextColor={colors.inkMuted}
                />
                <TouchableOpacity
                  style={styles.tokenizeBtn}
                  onPress={handleAutoTokenize}
                >
                  <Ionicons name="sparkles-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.tokenizeBtnText}>Split</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Leipzig Gloss quick chips */}
            <View style={styles.field}>
              <Text style={styles.labelHint}>
                {activeToken
                  ? 'Tap a Leipzig abbreviation to append to the selected gloss:'
                  : 'Select any GLOSS cell below to insert Leipzig abbreviations:'}
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.leipzigRow}
              >
                {LEIPZIG_ABBREVIATIONS.map((abbr) => (
                  <TouchableOpacity
                    key={abbr}
                    style={[
                      styles.leipzigChip,
                      activeToken && styles.leipzigChipReady,
                    ]}
                    onPress={() => insertLeipzigTag(abbr)}
                    disabled={!activeToken}
                  >
                    <Text
                      style={[
                        styles.leipzigText,
                        activeToken && styles.leipzigTextReady,
                      ]}
                    >
                      {abbr}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Interlinear Lines */}
            {lines.map((line, lineIdx) => (
              <View key={line.id} style={styles.lineCard}>
                <View style={styles.lineHeader}>
                  <Text style={styles.lineTitle}>Line ({lineIdx + 1})</Text>
                  <View style={styles.lineActions}>
                    <TouchableOpacity
                      onPress={() => addToken(lineIdx)}
                      style={styles.miniBtn}
                    >
                      <Ionicons name="add" size={14} color={colors.teal} />
                      <Text style={styles.miniBtnText}>Token</Text>
                    </TouchableOpacity>
                    {lines.length > 1 ? (
                      <TouchableOpacity
                        onPress={() => removeLine(lineIdx)}
                        style={styles.miniIconBtn}
                      >
                        <Ionicons
                          name="close-circle-outline"
                          size={18}
                          color={colors.crimson}
                        />
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.tokensScroll}
                >
                  {line.tokens.map((tok, tokenIdx) => {
                    const isFocused =
                      activeToken?.lineIdx === lineIdx &&
                      activeToken?.tokenIdx === tokenIdx;
                    return (
                      <View
                        key={tok.id}
                        style={[
                          styles.tokenCard,
                          isFocused && styles.tokenCardFocused,
                        ]}
                      >
                        <TextInput
                          style={styles.tokSurface}
                          value={tok.surface}
                          onChangeText={(v) =>
                            updateToken(lineIdx, tokenIdx, 'surface', v)
                          }
                          placeholder="word"
                          placeholderTextColor={colors.inkMuted}
                          autoCapitalize="none"
                        />
                        <TextInput
                          style={styles.tokMorpheme}
                          value={tok.morpheme}
                          onChangeText={(v) =>
                            updateToken(lineIdx, tokenIdx, 'morpheme', v)
                          }
                          placeholder="morph-eme"
                          placeholderTextColor={colors.inkMuted}
                          autoCapitalize="none"
                        />
                        <TextInput
                          style={styles.tokGloss}
                          value={tok.gloss}
                          onFocus={() => setActiveToken({ lineIdx, tokenIdx })}
                          onChangeText={(v) =>
                            updateToken(lineIdx, tokenIdx, 'gloss', v)
                          }
                          placeholder="GLOSS"
                          placeholderTextColor={colors.inkMuted}
                          autoCapitalize="none"
                        />
                      </View>
                    );
                  })}
                </ScrollView>

                <TextInput
                  style={[styles.input, styles.translationInput]}
                  value={line.freeTranslation}
                  onChangeText={(v) => updateFreeTranslation(lineIdx, v)}
                  placeholder="Free translation (English or metalanguage)"
                  placeholderTextColor={colors.inkMuted}
                />
              </View>
            ))}

            <TouchableOpacity
              style={styles.addLineBtn}
              onPress={() => setLines((prev) => [...prev, createBlankLine()])}
            >
              <Ionicons name="add-circle-outline" size={18} color={colors.teal} />
              <Text style={styles.addLineText}>Add another line</Text>
            </TouchableOpacity>

            {textItem && onDelete ? (
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={handleConfirmDelete}
              >
                <Ionicons name="trash-outline" size={16} color={colors.crimson} />
                <Text style={styles.deleteText}>Delete text</Text>
              </TouchableOpacity>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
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
  headerBtn: { paddingVertical: 6, paddingHorizontal: 4, minWidth: 64 },
  cancelText: { fontSize: 15, color: colors.inkSecondary },
  headerCenter: { alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: colors.ink },
  headerSub: { fontSize: 12, color: colors.inkMuted },
  saveBtn: {
    backgroundColor: colors.teal,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.pill,
    minWidth: 64,
    alignItems: 'center',
  },
  saveText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl * 2 },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: colors.ink },
  labelHint: { fontSize: 12, color: colors.inkMuted },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.ink,
  },
  twoCol: { flexDirection: 'row', gap: spacing.md },
  tokenizeBox: {
    backgroundColor: colors.tealLight,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: '#C5DEDE',
  },
  tokenizeRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  tokenizeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.teal,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    borderRadius: radii.md,
  },
  tokenizeBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  leipzigRow: { gap: 6, paddingVertical: 2 },
  leipzigChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  leipzigChipReady: {
    backgroundColor: colors.ochreLight,
    borderColor: colors.ochre,
  },
  leipzigText: { fontFamily: fonts.mono, fontSize: 11, color: colors.inkMuted },
  leipzigTextReady: { color: colors.ochre, fontWeight: '700' },
  lineCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  lineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lineTitle: {
    fontFamily: fonts.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.inkSecondary,
  },
  lineActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  miniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.tealLight,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  miniBtnText: { fontSize: 12, fontWeight: '600', color: colors.teal },
  miniIconBtn: { padding: 2 },
  tokensScroll: { gap: spacing.sm, paddingVertical: 2 },
  tokenCard: {
    width: 112,
    backgroundColor: colors.bg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 6,
    gap: 4,
  },
  tokenCardFocused: {
    borderColor: colors.ochre,
    backgroundColor: '#FFFBF7',
  },
  tokSurface: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 2,
  },
  tokMorpheme: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.teal,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 2,
  },
  tokGloss: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.ochre,
    paddingVertical: 2,
  },
  translationInput: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
  },
  addLineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.teal,
    backgroundColor: colors.surface,
  },
  addLineText: { fontSize: 14, fontWeight: '600', color: colors.teal },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.crimsonLight,
  },
  deleteText: { fontSize: 14, fontWeight: '600', color: colors.crimson },
});
