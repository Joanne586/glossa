import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGlossa } from '../storage/GlossaContext';
import {
  LexiconEntry,
  PARTS_OF_SPEECH,
  PartOfSpeech,
} from '../types/linguistics';
import { colors, fonts, radii, spacing } from '../theme';
import { getMasteryStage, isDue } from '../utils/srs';
import { AudioPlayChip } from '../components/AudioPlayChip';
import { EntryModal } from '../components/EntryModal';

export const LexiconScreen: React.FC = () => {
  const { activeLanguage, activeEntries, saveEntry, deleteEntry } = useGlossa();
  const [query, setQuery] = useState('');
  const [posFilter, setPosFilter] = useState<'all' | PartOfSpeech>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEntry, setEditingEntry] = useState<LexiconEntry | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeEntries.filter((entry) => {
      if (posFilter !== 'all' && entry.partOfSpeech !== posFilter) return false;
      if (!q) return true;
      return (
        entry.headword.toLowerCase().includes(q) ||
        entry.ipa.toLowerCase().includes(q) ||
        entry.gloss.toLowerCase().includes(q) ||
        entry.notes.toLowerCase().includes(q) ||
        entry.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [activeEntries, query, posFilter]);

  const dueCount = useMemo(
    () => activeEntries.filter((e) => isDue(e.srs)).length,
    [activeEntries]
  );

  const openNew = () => {
    setEditingEntry(null);
    setModalVisible(true);
  };

  const openEdit = (entry: LexiconEntry) => {
    setEditingEntry(entry);
    setModalVisible(true);
  };

  const renderItem = ({ item }: { item: LexiconEntry }) => {
    const stage = getMasteryStage(item.srs);
    const due = isDue(item.srs);

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => openEdit(item)}
        activeOpacity={0.78}
      >
        <View style={styles.cardTop}>
          <View style={styles.headWrap}>
            <Text style={styles.headword}>{item.headword}</Text>
            <Text style={styles.ipa}>{item.ipa}</Text>
          </View>
          <View style={styles.badgeCol}>
            <View style={styles.posBadge}>
              <Text style={styles.posBadgeText}>{item.partOfSpeech}</Text>
            </View>
            <View
              style={[
                styles.stageDotWrap,
                due
                  ? styles.dueBg
                  : stage === 'mastered'
                  ? styles.masteredBg
                  : styles.learningBg,
              ]}
            >
              <View
                style={[
                  styles.stageDot,
                  {
                    backgroundColor: due
                      ? colors.ochre
                      : stage === 'mastered'
                      ? colors.sage
                      : colors.teal,
                  },
                ]}
              />
              <Text
                style={[
                  styles.stageText,
                  {
                    color: due
                      ? colors.ochre
                      : stage === 'mastered'
                      ? colors.sage
                      : colors.teal,
                  },
                ]}
              >
                {due ? 'Due' : stage === 'mastered' ? 'Mastered' : 'Learning'}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.gloss}>{item.gloss}</Text>

        {item.notes ? (
          <Text style={styles.notes} numberOfLines={2}>
            {item.notes}
          </Text>
        ) : null}

        <View style={styles.cardFooter}>
          <View style={styles.footerLeft}>
            {item.audioUri ? (
              <AudioPlayChip
                uri={item.audioUri}
                durationSec={item.audioDurationSec}
              />
            ) : null}
            {item.speaker ? (
              <Text style={styles.metaText}>{item.speaker}</Text>
            ) : null}
          </View>
          {item.tags.length > 0 ? (
            <View style={styles.tagRow}>
              {item.tags.slice(0, 2).map((tag) => (
                <Text key={tag} style={styles.tag}>
                  #{tag}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <View style={styles.langPill}>
            <Text style={styles.langIso}>{activeLanguage.isoCode.toUpperCase()}</Text>
            <Text style={styles.langName}>{activeLanguage.name}</Text>
          </View>
          <Text style={styles.title}>Field Lexicon</Text>
        </View>
        <View style={styles.offlineBadge}>
          <Ionicons name="cloud-offline-outline" size={13} color={colors.sage} />
          <Text style={styles.offlineText}>Offline · {activeEntries.length}</Text>
        </View>
      </View>

      <View style={styles.controls}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color={colors.inkMuted} />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search headword, IPA, gloss, or tag..."
            placeholderTextColor={colors.inkMuted}
            autoCapitalize="none"
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={16} color={colors.inkMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <TouchableOpacity
            style={[styles.filterChip, posFilter === 'all' && styles.filterChipActive]}
            onPress={() => setPosFilter('all')}
          >
            <Text
              style={[
                styles.filterText,
                posFilter === 'all' && styles.filterTextActive,
              ]}
            >
              All ({activeEntries.length})
            </Text>
          </TouchableOpacity>
          {PARTS_OF_SPEECH.map((pos) => {
            const count = activeEntries.filter((e) => e.partOfSpeech === pos).length;
            if (count === 0) return null;
            const active = posFilter === pos;
            return (
              <TouchableOpacity
                key={pos}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setPosFilter(pos)}
              >
                <Text
                  style={[styles.filterText, active && styles.filterTextActive]}
                >
                  {pos} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {dueCount > 0 && !query && posFilter === 'all' ? (
        <View style={styles.dueBanner}>
          <Ionicons name="layers-outline" size={15} color={colors.ochre} />
          <Text style={styles.dueBannerText}>
            {dueCount} {dueCount === 1 ? 'entry' : 'entries'} due for spaced-repetition review
          </Text>
        </View>
      ) : null}

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="book-outline" size={40} color={colors.borderStrong} />
            <Text style={styles.emptyTitle}>No lexicon entries yet</Text>
            <Text style={styles.emptySub}>
              {query || posFilter !== 'all'
                ? 'Try clearing your search or part-of-speech filter.'
                : 'Tap + to document a new word, IPA transcription, and audio clip.'}
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={openNew}
        activeOpacity={0.85}
        accessibilityLabel="Add new lexicon entry"
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <EntryModal
        visible={modalVisible}
        entry={editingEntry}
        languageName={activeLanguage.name}
        onClose={() => setModalVisible(false)}
        onSave={saveEntry}
        onDelete={deleteEntry}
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
  langPill: {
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
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.sageLight,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  offlineText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.sage,
  },
  controls: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
  },
  filterRow: {
    paddingHorizontal: spacing.lg,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.inkSecondary,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  dueBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.xs,
    backgroundColor: colors.ochreLight,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },
  dueBannerText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ochre,
  },
  listContent: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md + 2,
    gap: 6,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  headWrap: {
    flex: 1,
    gap: 2,
  },
  headword: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.ink,
  },
  ipa: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.teal,
  },
  badgeCol: {
    alignItems: 'flex-end',
    gap: 5,
  },
  posBadge: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  posBadgeText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    fontWeight: '600',
    color: colors.inkSecondary,
  },
  stageDotWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  dueBg: { backgroundColor: colors.ochreLight },
  masteredBg: { backgroundColor: colors.sageLight },
  learningBg: { backgroundColor: colors.tealLight },
  stageDot: { width: 6, height: 6, borderRadius: 3 },
  stageText: { fontSize: 11, fontWeight: '600' },
  gloss: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
    marginTop: 2,
  },
  notes: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSecondary,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    flexWrap: 'wrap',
    gap: 6,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metaText: {
    fontSize: 12,
    color: colors.inkMuted,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 6,
  },
  tag: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.inkMuted,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 64,
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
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
