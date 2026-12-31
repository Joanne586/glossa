import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  GlossaDatabase,
  InterlinearLine,
  InterlinearText,
  LanguageProject,
  LexiconEntry,
  PartOfSpeech,
  ReviewRating,
} from '../types/linguistics';
import { createSeedDatabase } from '../data/seedData';
import { createInitialSRS, scheduleNextReview, todayIsoDate } from '../utils/srs';
import { deleteAudioClipIfOwned } from '../utils/audioStorage';

const STORAGE_KEY = '@glossa/database_v2';
const LEGACY_STORAGE_KEY = '@glossa/database_v1';

export interface EntryInput {
  id?: string;
  headword: string;
  ipa: string;
  partOfSpeech: PartOfSpeech;
  gloss: string;
  notes: string;
  speaker: string;
  location: string;
  tags: string[];
  audioUri?: string;
  audioDurationSec?: number;
}

export interface TextInput {
  id?: string;
  title: string;
  speaker: string;
  context: string;
  lines: InterlinearLine[];
  audioUri?: string;
  audioDurationSec?: number;
}

export interface LanguageInput {
  name: string;
  isoCode: string;
  family: string;
  region: string;
}

interface GlossaContextValue {
  ready: boolean;
  db: GlossaDatabase;
  activeLanguage: LanguageProject;
  activeEntries: LexiconEntry[];
  activeTexts: InterlinearText[];
  setActiveLanguage: (languageId: string) => void;
  completeOnboarding: () => void;
  addLanguage: (input: LanguageInput) => LanguageProject;
  deleteLanguage: (languageId: string) => void;
  saveEntry: (input: EntryInput) => LexiconEntry;
  deleteEntry: (entryId: string) => void;
  saveText: (input: TextInput) => InterlinearText;
  deleteText: (textId: string) => void;
  recordReview: (entryId: string, rating: ReviewRating) => void;
  resetDemoData: () => void;
}

const GlossaContext = createContext<GlossaContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const GlossaProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [db, setDb] = useState<GlossaDatabase>(() => createSeedDatabase());
  const [ready, setReady] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate offline database on launch (with safe v1 -> v2 merge)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && mounted) {
          const parsed = JSON.parse(raw) as GlossaDatabase;
          if (parsed && Array.isArray(parsed.languages) && parsed.languages.length > 0) {
            const today = todayIsoDate();
            if (parsed.stats?.lastReviewDate !== today) {
              parsed.stats = {
                totalReviews: parsed.stats?.totalReviews ?? 0,
                reviewedToday: 0,
                lastReviewDate: today,
                streakDays: parsed.stats?.streakDays ?? 0,
              };
            }
            setDb(parsed);
            return;
          }
        }

        const legacyRaw = await AsyncStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyRaw && mounted) {
          const legacy = JSON.parse(legacyRaw) as GlossaDatabase;
          const seed = createSeedDatabase();
          const existingLangIds = new Set(seed.languages.map((l) => l.id));
          const existingEntryIds = new Set(seed.entries.map((e) => e.id));
          const existingTextIds = new Set(seed.texts.map((t) => t.id));
          const merged: GlossaDatabase = {
            ...seed,
            hasSelectedLanguage: false,
            languages: [
              ...(legacy.languages || []).filter((l) => !existingLangIds.has(l.id)),
              ...seed.languages,
            ],
            entries: [
              ...(legacy.entries || []).filter((e) => !existingEntryIds.has(e.id)),
              ...seed.entries,
            ],
            texts: [
              ...(legacy.texts || []).filter((t) => !existingTextIds.has(t.id)),
              ...seed.texts,
            ],
            stats: legacy.stats ?? seed.stats,
          };
          setDb(merged);
        }
      } catch {
        // Fallback to seed data if storage is unavailable or corrupted
      } finally {
        if (mounted) setReady(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Persist changes offline (debounced slightly for smooth UX)
  useEffect(() => {
    if (!ready) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(db)).catch(() => {
        // Keep in-memory state if quota/storage fails
      });
    }, 120);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [db, ready]);

  const activeLanguage = useMemo(() => {
    return (
      db.languages.find((l) => l.id === db.activeLanguageId) ?? db.languages[0]
    );
  }, [db.languages, db.activeLanguageId]);

  const activeEntries = useMemo(() => {
    return db.entries
      .filter((e) => e.languageId === activeLanguage.id)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [db.entries, activeLanguage.id]);

  const activeTexts = useMemo(() => {
    return db.texts
      .filter((t) => t.languageId === activeLanguage.id)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [db.texts, activeLanguage.id]);

  const setActiveLanguage = useCallback((languageId: string) => {
    setDb((prev) => ({ ...prev, activeLanguageId: languageId }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setDb((prev) => ({ ...prev, hasSelectedLanguage: true }));
  }, []);

  const addLanguage = useCallback((input: LanguageInput): LanguageProject => {
    const project: LanguageProject = {
      id: makeId('lang'),
      name: input.name.trim(),
      isoCode: input.isoCode.trim().toLowerCase() || 'und',
      family: input.family.trim() || 'Unclassified',
      region: input.region.trim() || 'Field site',
      createdAt: Date.now(),
    };
    setDb((prev) => ({
      ...prev,
      activeLanguageId: project.id,
      languages: [project, ...prev.languages],
    }));
    return project;
  }, []);

  const deleteLanguage = useCallback((languageId: string) => {
    setDb((prev) => {
      if (prev.languages.length <= 1) return prev;
      const removedEntries = prev.entries.filter((e) => e.languageId === languageId);
      const removedTexts = prev.texts.filter((t) => t.languageId === languageId);
      removedEntries.forEach((e) => deleteAudioClipIfOwned(e.audioUri));
      removedTexts.forEach((t) => deleteAudioClipIfOwned(t.audioUri));

      const languages = prev.languages.filter((l) => l.id !== languageId);
      const activeLanguageId =
        prev.activeLanguageId === languageId ? languages[0].id : prev.activeLanguageId;
      return {
        ...prev,
        languages,
        activeLanguageId,
        entries: prev.entries.filter((e) => e.languageId !== languageId),
        texts: prev.texts.filter((t) => t.languageId !== languageId),
      };
    });
  }, []);

  const saveEntry = useCallback(
    (input: EntryInput): LexiconEntry => {
      const now = Date.now();
      let saved!: LexiconEntry;
      setDb((prev) => {
        const existing = input.id
          ? prev.entries.find((e) => e.id === input.id)
          : undefined;
        if (existing) {
          if (existing.audioUri && existing.audioUri !== input.audioUri) {
            deleteAudioClipIfOwned(existing.audioUri);
          }
          saved = {
            ...existing,
            headword: input.headword.trim(),
            ipa: input.ipa.trim(),
            partOfSpeech: input.partOfSpeech,
            gloss: input.gloss.trim(),
            notes: input.notes.trim(),
            speaker: input.speaker.trim(),
            location: input.location.trim(),
            tags: input.tags,
            audioUri: input.audioUri,
            audioDurationSec: input.audioDurationSec,
            updatedAt: now,
          };
          return {
            ...prev,
            entries: prev.entries.map((e) => (e.id === existing.id ? saved : e)),
          };
        }

        saved = {
          id: makeId('entry'),
          languageId: prev.activeLanguageId,
          headword: input.headword.trim(),
          ipa: input.ipa.trim(),
          partOfSpeech: input.partOfSpeech,
          gloss: input.gloss.trim(),
          notes: input.notes.trim(),
          speaker: input.speaker.trim(),
          location: input.location.trim(),
          tags: input.tags,
          audioUri: input.audioUri,
          audioDurationSec: input.audioDurationSec,
          srs: createInitialSRS(now),
          createdAt: now,
          updatedAt: now,
        };
        return {
          ...prev,
          entries: [saved, ...prev.entries],
        };
      });
      return saved;
    },
    []
  );

  const deleteEntry = useCallback((entryId: string) => {
    setDb((prev) => {
      const target = prev.entries.find((e) => e.id === entryId);
      if (target) deleteAudioClipIfOwned(target.audioUri);
      return {
        ...prev,
        entries: prev.entries.filter((e) => e.id !== entryId),
      };
    });
  }, []);

  const saveText = useCallback((input: TextInput): InterlinearText => {
    const now = Date.now();
    let saved!: InterlinearText;
    setDb((prev) => {
      const existing = input.id
        ? prev.texts.find((t) => t.id === input.id)
        : undefined;
      if (existing) {
        if (existing.audioUri && existing.audioUri !== input.audioUri) {
          deleteAudioClipIfOwned(existing.audioUri);
        }
        saved = {
          ...existing,
          title: input.title.trim(),
          speaker: input.speaker.trim(),
          context: input.context.trim(),
          lines: input.lines,
          audioUri: input.audioUri,
          audioDurationSec: input.audioDurationSec,
          updatedAt: now,
        };
        return {
          ...prev,
          texts: prev.texts.map((t) => (t.id === existing.id ? saved : t)),
        };
      }

      saved = {
        id: makeId('txt'),
        languageId: prev.activeLanguageId,
        title: input.title.trim(),
        speaker: input.speaker.trim(),
        context: input.context.trim(),
        lines: input.lines,
        audioUri: input.audioUri,
        audioDurationSec: input.audioDurationSec,
        createdAt: now,
        updatedAt: now,
      };
      return {
        ...prev,
        texts: [saved, ...prev.texts],
      };
    });
    return saved;
  }, []);

  const deleteText = useCallback((textId: string) => {
    setDb((prev) => {
      const target = prev.texts.find((t) => t.id === textId);
      if (target) deleteAudioClipIfOwned(target.audioUri);
      return {
        ...prev,
        texts: prev.texts.filter((t) => t.id !== textId),
      };
    });
  }, []);

  const recordReview = useCallback((entryId: string, rating: ReviewRating) => {
    const now = Date.now();
    const today = todayIsoDate();
    setDb((prev) => {
      const entries = prev.entries.map((entry) => {
        if (entry.id !== entryId) return entry;
        return {
          ...entry,
          srs: scheduleNextReview(entry.srs, rating, now),
          updatedAt: now,
        };
      });

      const isNewDay = prev.stats.lastReviewDate !== today;
      const reviewedToday = isNewDay ? 1 : prev.stats.reviewedToday + 1;
      const streakDays = isNewDay
        ? prev.stats.streakDays + 1
        : Math.max(1, prev.stats.streakDays);

      return {
        ...prev,
        entries,
        stats: {
          totalReviews: prev.stats.totalReviews + 1,
          reviewedToday,
          lastReviewDate: today,
          streakDays,
        },
      };
    });
  }, []);

  const resetDemoData = useCallback(() => {
    setDb((prev) => {
      prev.entries.forEach((e) => deleteAudioClipIfOwned(e.audioUri));
      prev.texts.forEach((t) => deleteAudioClipIfOwned(t.audioUri));
      return createSeedDatabase();
    });
  }, []);

  const value = useMemo<GlossaContextValue>(
    () => ({
      ready,
      db,
      activeLanguage,
      activeEntries,
      activeTexts,
      setActiveLanguage,
      completeOnboarding,
      addLanguage,
      deleteLanguage,
      saveEntry,
      deleteEntry,
      saveText,
      deleteText,
      recordReview,
      resetDemoData,
    }),
    [
      ready,
      db,
      activeLanguage,
      activeEntries,
      activeTexts,
      setActiveLanguage,
      completeOnboarding,
      addLanguage,
      deleteLanguage,
      saveEntry,
      deleteEntry,
      saveText,
      deleteText,
      recordReview,
      resetDemoData,
    ]
  );

  return (
    <GlossaContext.Provider value={value}>{children}</GlossaContext.Provider>
  );
};

export function useGlossa(): GlossaContextValue {
  const ctx = useContext(GlossaContext);
  if (!ctx) {
    throw new Error('useGlossa must be used inside GlossaProvider');
  }
  return ctx;
}
