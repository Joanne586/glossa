import React, { useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGlossa } from '../storage/GlossaContext';
import { InterlinearText } from '../types/linguistics';
import { colors, fonts, radii, spacing } from '../theme';
import { InterlinearBlock } from '../components/InterlinearBlock';
import { AudioPlayChip } from '../components/AudioPlayChip';
import { TextEditorModal } from '../components/TextEditorModal';

export const GlossingScreen: React.FC = () => {
  const { activeLanguage, activeTexts, saveText, deleteText } = useGlossa();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingText, setEditingText] = useState<InterlinearText | null>(null);

  const openNew = () => {
    setEditingText(null);
    setModalVisible(true);
  };

  const openEdit = (item: InterlinearText) => {
    setEditingText(item);
    setModalVisible(true);
  };

  const renderItem = ({ item }: { item: InterlinearText }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => openEdit(item)}
      activeOpacity={0.85}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleWrap}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          {item.context ? (
            <Text style={styles.cardContext}>{item.context}</Text>
          ) : null}
        </View>
        <View style={styles.editBadge}>
          <Ionicons name="create-outline" size={16} color={colors.teal} />
        </View>
      </View>

      <View style={styles.metaRow}>
        {item.speaker ? (
          <View style={styles.metaPill}>
            <Ionicons name="person-outline" size={12} color={colors.inkSecondary} />
            <Text style={styles.metaText}>{item.speaker}</Text>
          </View>
        ) : null}
        <View style={styles.metaPill}>
          <Ionicons name="reorder-three-outline" size={13} color={colors.inkSecondary} />
          <Text style={styles.metaText}>
            {item.lines.length} {item.lines.length === 1 ? 'line' : 'lines'}
          </Text>
        </View>
        {item.audioUri ? (
          <AudioPlayChip uri={item.audioUri} durationSec={item.audioDurationSec} />
        ) : null}
      </View>

      <View style={styles.linesWrap}>
        {item.lines.map((line, idx) => (
          <InterlinearBlock key={line.id} line={line} index={idx} />
        ))}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <View style={styles.langRow}>
            <Text style={styles.langIso}>{activeLanguage.isoCode.toUpperCase()}</Text>
            <Text style={styles.langName}>{activeLanguage.name}</Text>
          </View>
          <Text style={styles.title}>Interlinear Glosses</Text>
        </View>
        <View style={styles.leipzigBadge}>
          <Text style={styles.leipzigText}>Leipzig 3-Tier</Text>
        </View>
      </View>

      <FlatList
        data={activeTexts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name="document-text-outline"
              size={40}
              color={colors.borderStrong}
            />
            <Text style={styles.emptyTitle}>No glossed texts yet</Text>
            <Text style={styles.emptySub}>
              Tap + to record an utterance, auto-tokenize words, and align morpheme-by-morpheme Leipzig glosses.
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={openNew}
        activeOpacity={0.85}
        accessibilityLabel="Add new interlinear gloss"
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <TextEditorModal
        visible={modalVisible}
        textItem={editingText}
        languageName={activeLanguage.name}
        onClose={() => setModalVisible(false)}
        onSave={saveText}
        onDelete={deleteText}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  langIso: {
    fontFamily: fonts.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.teal,
    backgroundColor: colors.tealLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  langName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.inkSecondary,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 28,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.3,
  },
  leipzigBadge: {
    backgroundColor: colors.ochreLight,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  leipzigText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.ochre,
  },
  listContent: {
    padding: spacing.lg,
    paddingTop: spacing.xs,
    gap: spacing.md,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md + 2,
    gap: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  cardTitleWrap: { flex: 1, gap: 2 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.ink },
  cardContext: { fontSize: 13, color: colors.inkSecondary, lineHeight: 18 },
  editBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.tealLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  metaText: { fontSize: 12, color: colors.inkSecondary },
  linesWrap: { marginTop: 2 },
  empty: {
    alignItems: 'center',
    paddingVertical: 64,
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: colors.ink },
  emptySub: {
    fontSize: 14,
    color: colors.inkMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0A4042',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 6,
  },
});
