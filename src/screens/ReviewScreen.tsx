import React, { useEffect, useMemo, useState } from 'react';
import {
  BackHandler,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGlossa } from '../storage/GlossaContext';
import { LexiconEntry, ReviewRating } from '../types/linguistics';
import { colors, fonts, radii, spacing } from '../theme';
import {
  getMasteryStage,
  isDue,
  previewIntervalLabel,
} from '../utils/srs';
import { AudioPlayChip } from '../components/AudioPlayChip';

type StudyMode = 'dashboard' | 'flashcards' | 'quiz';
type Direction = 'headword-to-gloss' | 'gloss-to-headword';

interface QuizQuestion {
  entry: LexiconEntry;
  options: LexiconEntry[];
}

function buildQuizQuestions(entries: LexiconEntry[]): QuizQuestion[] {
  const pool = [...entries].sort(() => Math.random() - 0.5).slice(0, 8);
  return pool.map((entry) => {
    const distractors = entries
      .filter((e) => e.id !== entry.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = [entry, ...distractors].sort(() => Math.random() - 0.5);
    return { entry, options };
  });
}

export const ReviewScreen: React.FC = () => {
  const { activeLanguage, activeEntries, db, recordReview } = useGlossa();
  const [mode, setMode] = useState<StudyMode>('dashboard');
  const [direction, setDirection] = useState<Direction>('headword-to-gloss');

  useEffect(() => {
    if (mode === 'dashboard') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setMode('dashboard');
      return true;
    });
    return () => sub.remove();
  }, [mode]);

  // Flashcard session state
  const [cardQueue, setCardQueue] = useState<string[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  // Quiz session state
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const dueEntries = useMemo(
    () =>
      activeEntries
        .filter((e) => isDue(e.srs))
        .sort((a, b) => a.srs.dueAt - b.srs.dueAt),
    [activeEntries]
  );

  const masteredCount = useMemo(
    () => activeEntries.filter((e) => getMasteryStage(e.srs) === 'mastered').length,
    [activeEntries]
  );

  const learningCount = useMemo(
    () => activeEntries.filter((e) => getMasteryStage(e.srs) === 'learning').length,
    [activeEntries]
  );

  const currentCard = useMemo(() => {
    const id = cardQueue[cardIndex];
    return activeEntries.find((e) => e.id === id) ?? null;
  }, [cardQueue, cardIndex, activeEntries]);

  const startFlashcards = (practiceAll = false) => {
    const source = practiceAll
      ? activeEntries
      : dueEntries.length > 0
      ? dueEntries
      : activeEntries;
    if (!source.length) return;
    setCardQueue(source.map((e) => e.id));
    setCardIndex(0);
    setRevealed(false);
    setMode('flashcards');
  };

  const handleRate = (rating: ReviewRating) => {
    if (!currentCard) return;
    recordReview(currentCard.id, rating);
    setRevealed(false);
    if (rating === 'again') {
      // Re-queue card at the end of this session for reinforcement
      setCardQueue((prev) => [...prev, currentCard.id]);
    }
    setCardIndex((prev) => prev + 1);
  };

  const startQuiz = () => {
    if (activeEntries.length < 2) return;
    setQuestions(buildQuizQuestions(activeEntries));
    setQuizIndex(0);
    setSelectedId(null);
    setScore(0);
    setQuizDone(false);
    setMode('quiz');
  };

  const handleQuizChoice = (optionId: string) => {
    if (selectedId) return;
    setSelectedId(optionId);
    const currentQ = questions[quizIndex];
    const correct = optionId === currentQ.entry.id;
    if (correct) {
      setScore((s) => s + 1);
      recordReview(currentQ.entry.id, 'good');
    } else {
      recordReview(currentQ.entry.id, 'again');
    }
  };

  const handleQuizNext = () => {
    if (quizIndex + 1 >= questions.length) {
      setQuizDone(true);
    } else {
      setQuizIndex((i) => i + 1);
      setSelectedId(null);
    }
  };

  if (mode === 'flashcards') {
    const finished = cardIndex >= cardQueue.length || !currentCard;
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.sessionHeader}>
          <TouchableOpacity
            onPress={() => setMode('dashboard')}
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={20} color={colors.ink} />
            <Text style={styles.backText}>Done</Text>
          </TouchableOpacity>
          <Text style={styles.sessionTitle}>SM-2 Flashcards</Text>
          <Text style={styles.progressText}>
            {Math.min(cardIndex + 1, cardQueue.length)}/{cardQueue.length}
          </Text>
        </View>

        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${
                  cardQueue.length > 0
                    ? Math.min(100, (cardIndex / cardQueue.length) * 100)
                    : 0
                }%`,
              },
            ]}
          />
        </View>

        {finished ? (
          <View style={styles.doneCardWrap}>
            <View style={styles.doneCard}>
              <View style={styles.doneIcon}>
                <Ionicons name="checkmark-circle" size={44} color={colors.sage} />
              </View>
              <Text style={styles.doneTitle}>Session complete!</Text>
              <Text style={styles.doneSub}>
                Every rating updated your local SM-2 intervals offline.
              </Text>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => setMode('dashboard')}
              >
                <Text style={styles.primaryBtnText}>Back to Review Hub</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.flashWrap}>
            <TouchableOpacity
              style={styles.flashCard}
              activeOpacity={0.92}
              onPress={() => setRevealed((r) => !r)}
            >
              <View style={styles.flashTopRow}>
                <Text style={styles.flashPos}>{currentCard.partOfSpeech}</Text>
                <Text style={styles.flashMeta}>
                  {direction === 'headword-to-gloss' ? 'Recall gloss' : 'Recall word'}
                </Text>
              </View>

              <View style={styles.flashCenter}>
                {direction === 'headword-to-gloss' ? (
                  <>
                    <Text style={styles.flashPrompt}>{currentCard.headword}</Text>
                    <Text style={styles.flashIpa}>{currentCard.ipa}</Text>
                  </>
                ) : (
                  <Text style={styles.flashPromptGloss}>{currentCard.gloss}</Text>
                )}

                {currentCard.audioUri ? (
                  <View style={styles.audioCenter}>
                    <AudioPlayChip
                      uri={currentCard.audioUri}
                      durationSec={currentCard.audioDurationSec}
                      label="Play audio"
                    />
                  </View>
                ) : null}

                {revealed ? (
                  <View style={styles.answerBox}>
                    <View style={styles.divider} />
                    {direction === 'headword-to-gloss' ? (
                      <Text style={styles.answerMain}>{currentCard.gloss}</Text>
                    ) : (
                      <>
                        <Text style={styles.answerMain}>{currentCard.headword}</Text>
                        <Text style={styles.flashIpa}>{currentCard.ipa}</Text>
                      </>
                    )}
                    {currentCard.notes ? (
                      <Text style={styles.answerNotes}>{currentCard.notes}</Text>
                    ) : null}
                  </View>
                ) : (
                  <Text style={styles.tapHint}>Tap card to reveal answer</Text>
                )}
              </View>
            </TouchableOpacity>

            {revealed ? (
              <View style={styles.ratingRow}>
                {(
                  [
                    { key: 'again', label: 'Again', color: colors.crimson, bg: colors.crimsonLight },
                    { key: 'hard', label: 'Hard', color: colors.amber, bg: colors.amberLight },
                    { key: 'good', label: 'Good', color: colors.teal, bg: colors.tealLight },
                    { key: 'easy', label: 'Easy', color: colors.sage, bg: colors.sageLight },
                  ] as const
                ).map((btn) => (
                  <TouchableOpacity
                    key={btn.key}
                    style={[styles.rateBtn, { backgroundColor: btn.bg }]}
                    onPress={() => handleRate(btn.key)}
                  >
                    <Text style={[styles.rateLabel, { color: btn.color }]}>
                      {btn.label}
                    </Text>
                    <Text style={styles.rateInterval}>
                      {previewIntervalLabel(currentCard.srs, btn.key)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => setRevealed(true)}
              >
                <Text style={styles.primaryBtnText}>Reveal Answer</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </SafeAreaView>
    );
  }

  if (mode === 'quiz') {
    const q = questions[quizIndex];
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.sessionHeader}>
          <TouchableOpacity
            onPress={() => setMode('dashboard')}
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={20} color={colors.ink} />
            <Text style={styles.backText}>Exit</Text>
          </TouchableOpacity>
          <Text style={styles.sessionTitle}>Recall Quiz</Text>
          <Text style={styles.progressText}>
            {quizDone ? `${score}/${questions.length}` : `${quizIndex + 1}/${questions.length}`}
          </Text>
        </View>

        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${
                  questions.length > 0
                    ? ((quizDone ? questions.length : quizIndex) / questions.length) *
                      100
                    : 0
                }%`,
              },
            ]}
          />
        </View>

        {quizDone || !q ? (
          <View style={styles.doneCardWrap}>
            <View style={styles.doneCard}>
              <Ionicons name="trophy-outline" size={44} color={colors.ochre} />
              <Text style={styles.doneTitle}>
                {score} / {questions.length} correct
              </Text>
              <Text style={styles.doneSub}>
                {score === questions.length
                  ? 'Flawless recall! All items moved forward in your schedule.'
                  : 'Missed items were reset for quick reinforcement.'}
              </Text>
              <TouchableOpacity style={styles.primaryBtn} onPress={startQuiz}>
                <Text style={styles.primaryBtnText}>Run Another Quiz</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => setMode('dashboard')}
              >
                <Text style={styles.secondaryBtnText}>Back to Review Hub</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.quizContent}>
            <View style={styles.quizPromptCard}>
              <Text style={styles.quizEyebrow}>
                {direction === 'headword-to-gloss'
                  ? 'Choose the matching gloss'
                  : 'Choose the matching headword'}
              </Text>
              <Text style={styles.quizPrompt}>
                {direction === 'headword-to-gloss'
                  ? q.entry.headword
                  : q.entry.gloss}
              </Text>
              {direction === 'headword-to-gloss' ? (
                <Text style={styles.flashIpa}>{q.entry.ipa}</Text>
              ) : null}
              {q.entry.audioUri ? (
                <View style={styles.audioCenter}>
                  <AudioPlayChip
                    uri={q.entry.audioUri}
                    durationSec={q.entry.audioDurationSec}
                    label="Listen"
                  />
                </View>
              ) : null}
            </View>

            <View style={styles.optionsList}>
              {q.options.map((opt) => {
                const isSelected = selectedId === opt.id;
                const isCorrect = opt.id === q.entry.id;
                const showCorrect = selectedId !== null && isCorrect;
                const showWrong = isSelected && !isCorrect;

                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[
                      styles.optionBtn,
                      showCorrect && styles.optionCorrect,
                      showWrong && styles.optionWrong,
                    ]}
                    onPress={() => handleQuizChoice(opt.id)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.optionTextWrap}>
                      <Text
                        style={[
                          styles.optionMain,
                          showCorrect && { color: colors.sage },
                          showWrong && { color: colors.crimson },
                        ]}
                      >
                        {direction === 'headword-to-gloss'
                          ? opt.gloss
                          : opt.headword}
                      </Text>
                      {direction === 'gloss-to-headword' ? (
                        <Text style={styles.optionSub}>{opt.ipa}</Text>
                      ) : null}
                    </View>
                    {showCorrect ? (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={colors.sage}
                      />
                    ) : showWrong ? (
                      <Ionicons
                        name="close-circle"
                        size={20}
                        color={colors.crimson}
                      />
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>

            {selectedId ? (
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleQuizNext}
              >
                <Text style={styles.primaryBtnText}>
                  {quizIndex + 1 >= questions.length
                    ? 'See Results'
                    : 'Next Question'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </ScrollView>
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.dashboard}>
        <View style={styles.header}>
          <View>
            <View style={styles.langRow}>
              <Text style={styles.langIso}>{activeLanguage.isoCode.toUpperCase()}</Text>
              <Text style={styles.langName}>{activeLanguage.name}</Text>
            </View>
            <Text style={styles.title}>Spaced Review</Text>
          </View>
          <View style={styles.streakBadge}>
            <Ionicons name="flame" size={14} color={colors.ochre} />
            <Text style={styles.streakText}>{db.stats.streakDays}d streak</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.statAccent]}>
            <Text style={[styles.statNum, { color: colors.ochre }]}>
              {dueEntries.length}
            </Text>
            <Text style={styles.statLabel}>Due Now</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: colors.teal }]}>
              {learningCount}
            </Text>
            <Text style={styles.statLabel}>Learning</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: colors.sage }]}>
              {masteredCount}
            </Text>
            <Text style={styles.statLabel}>Mastered</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{db.stats.reviewedToday}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
        </View>

        {/* Prompt direction switcher */}
        <View style={styles.dirBox}>
          <Text style={styles.dirLabel}>Prompt direction</Text>
          <View style={styles.dirSegment}>
            <TouchableOpacity
              style={[
                styles.dirBtn,
                direction === 'headword-to-gloss' && styles.dirBtnActive,
              ]}
              onPress={() => setDirection('headword-to-gloss')}
            >
              <Text
                style={[
                  styles.dirBtnText,
                  direction === 'headword-to-gloss' && styles.dirBtnTextActive,
                ]}
              >
                Word → Gloss
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.dirBtn,
                direction === 'gloss-to-headword' && styles.dirBtnActive,
              ]}
              onPress={() => setDirection('gloss-to-headword')}
            >
              <Text
                style={[
                  styles.dirBtnText,
                  direction === 'gloss-to-headword' && styles.dirBtnTextActive,
                ]}
              >
                Gloss → Word
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.modeCard}>
          <View style={styles.modeHeader}>
            <View style={[styles.modeIcon, { backgroundColor: colors.tealLight }]}>
              <Ionicons name="albums-outline" size={22} color={colors.teal} />
            </View>
            <View style={styles.modeText}>
              <Text style={styles.modeTitle}>Flashcards (SM-2)</Text>
              <Text style={styles.modeSub}>
                Rate recall as Again, Hard, Good, or Easy to schedule future reviews offline.
              </Text>
            </View>
          </View>
          <View style={styles.modeActions}>
            <TouchableOpacity
              style={[
                styles.primaryBtn,
                styles.flex,
                activeEntries.length === 0 && styles.disabledBtn,
              ]}
              onPress={() => startFlashcards(false)}
              disabled={activeEntries.length === 0}
            >
              <Text style={styles.primaryBtnText}>
                {dueEntries.length > 0
                  ? `Review Due (${dueEntries.length})`
                  : 'Practice All'}
              </Text>
            </TouchableOpacity>
            {dueEntries.length > 0 && activeEntries.length > dueEntries.length ? (
              <TouchableOpacity
                style={styles.outlineBtn}
                onPress={() => startFlashcards(true)}
              >
                <Text style={styles.outlineBtnText}>All ({activeEntries.length})</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <View style={styles.modeCard}>
          <View style={styles.modeHeader}>
            <View style={[styles.modeIcon, { backgroundColor: colors.ochreLight }]}>
              <Ionicons name="help-circle-outline" size={22} color={colors.ochre} />
            </View>
            <View style={styles.modeText}>
              <Text style={styles.modeTitle}>Multiple-Choice Quiz</Text>
              <Text style={styles.modeSub}>
                Quick 4-option recognition drill built from your documented lexicon.
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[
              styles.ochreBtn,
              activeEntries.length < 2 && styles.disabledBtn,
            ]}
            onPress={startQuiz}
            disabled={activeEntries.length < 2}
          >
            <Text style={styles.primaryBtnText}>
              {activeEntries.length < 2
                ? 'Need at least 2 entries'
                : 'Start Recall Quiz'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  dashboard: { padding: spacing.lg, gap: spacing.lg, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  langRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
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
  langName: { fontSize: 13, fontWeight: '600', color: colors.inkSecondary },
  title: { fontFamily: fonts.serif, fontSize: 28, fontWeight: '700', color: colors.ink },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.ochreLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  streakText: { fontSize: 12, fontWeight: '700', color: colors.ochre },
  statsGrid: { flexDirection: 'row', gap: spacing.sm },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: 2,
  },
  statAccent: { borderColor: '#E8C5AF', backgroundColor: '#FFFBF7' },
  statNum: { fontFamily: fonts.mono, fontSize: 22, fontWeight: '700', color: colors.ink },
  statLabel: { fontSize: 11, fontWeight: '600', color: colors.inkMuted },
  dirBox: { gap: spacing.sm },
  dirLabel: { fontSize: 13, fontWeight: '600', color: colors.inkSecondary },
  dirSegment: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    padding: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dirBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: radii.sm,
  },
  dirBtnActive: { backgroundColor: colors.surface },
  dirBtnText: { fontSize: 13, fontWeight: '600', color: colors.inkMuted },
  dirBtnTextActive: { color: colors.ink },
  modeCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modeHeader: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  modeIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeText: { flex: 1, gap: 3 },
  modeTitle: { fontSize: 17, fontWeight: '700', color: colors.ink },
  modeSub: { fontSize: 13, lineHeight: 19, color: colors.inkSecondary },
  modeActions: { flexDirection: 'row', gap: spacing.sm },
  primaryBtn: {
    backgroundColor: colors.teal,
    paddingVertical: 13,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  ochreBtn: {
    backgroundColor: colors.ochre,
    paddingVertical: 13,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  primaryBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  secondaryBtn: {
    backgroundColor: colors.surfaceMuted,
    paddingVertical: 12,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    alignItems: 'center',
    width: '100%',
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '600', color: colors.ink },
  outlineBtn: {
    borderWidth: 1,
    borderColor: colors.teal,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineBtnText: { fontSize: 14, fontWeight: '700', color: colors.teal },
  disabledBtn: { opacity: 0.45 },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, minWidth: 64 },
  backText: { fontSize: 15, fontWeight: '600', color: colors.ink },
  sessionTitle: { fontSize: 16, fontWeight: '700', color: colors.ink },
  progressText: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.inkMuted,
    minWidth: 64,
    textAlign: 'right',
  },
  progressBarBg: { height: 4, backgroundColor: colors.border },
  progressBarFill: { height: '100%', backgroundColor: colors.teal },
  flashWrap: { flex: 1, padding: spacing.lg, justifyContent: 'space-between', gap: spacing.lg },
  flashCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    justifyContent: 'space-between',
  },
  flashTopRow: { flexDirection: 'row', justifyContent: 'space-between' },
  flashPos: {
    fontFamily: fonts.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.teal,
    backgroundColor: colors.tealLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  flashMeta: { fontSize: 12, color: colors.inkMuted },
  flashCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 },
  flashPrompt: { fontSize: 36, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  flashPromptGloss: { fontSize: 26, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  flashIpa: { fontFamily: fonts.mono, fontSize: 18, color: colors.teal },
  audioCenter: { marginTop: 4 },
  answerBox: { width: '100%', alignItems: 'center', gap: 8, marginTop: spacing.md },
  divider: { width: '60%', height: 1, backgroundColor: colors.border, marginBottom: 6 },
  answerMain: { fontSize: 22, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  answerNotes: { fontSize: 13, lineHeight: 19, color: colors.inkSecondary, textAlign: 'center' },
  tapHint: { fontSize: 13, color: colors.inkMuted, marginTop: spacing.xl },
  ratingRow: { flexDirection: 'row', gap: spacing.sm },
  rateBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radii.md,
    alignItems: 'center',
    gap: 2,
  },
  rateLabel: { fontSize: 13, fontWeight: '700' },
  rateInterval: { fontFamily: fonts.mono, fontSize: 11, color: colors.inkSecondary },
  doneCardWrap: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  doneCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.md,
  },
  doneIcon: { marginBottom: 4 },
  doneTitle: { fontFamily: fonts.serif, fontSize: 24, fontWeight: '700', color: colors.ink },
  doneSub: { fontSize: 14, color: colors.inkSecondary, textAlign: 'center', lineHeight: 20 },
  quizContent: { padding: spacing.lg, gap: spacing.lg },
  quizPromptCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: 8,
  },
  quizEyebrow: { fontSize: 12, fontWeight: '600', color: colors.inkMuted },
  quizPrompt: { fontSize: 30, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  optionsList: { gap: spacing.sm + 2 },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md + 2,
  },
  optionCorrect: { borderColor: colors.sage, backgroundColor: colors.sageLight },
  optionWrong: { borderColor: colors.crimson, backgroundColor: colors.crimsonLight },
  optionTextWrap: { flex: 1, gap: 2 },
  optionMain: { fontSize: 16, fontWeight: '600', color: colors.ink },
  optionSub: { fontFamily: fonts.mono, fontSize: 12, color: colors.teal },
});
