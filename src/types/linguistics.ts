export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adj'
  | 'adv'
  | 'pron'
  | 'particle'
  | 'affix'
  | 'phrase';

export const PARTS_OF_SPEECH: PartOfSpeech[] = [
  'noun',
  'verb',
  'adj',
  'adv',
  'pron',
  'particle',
  'affix',
  'phrase',
];

export const IPA_QUICK_SYMBOLS = [
  'ʃ',
  'ʒ',
  'tʃ',
  'dʒ',
  'ŋ',
  'ɲ',
  'ʔ',
  'ɾ',
  'β',
  'ɣ',
  'kp',
  'gb',
  'ɛ',
  'ɔ',
  'ɪ',
  'ʊ',
  'ə',
  'ː',
  'ˈ',
  '́',
  '̀',
  '̃',
];

export const LEIPZIG_ABBREVIATIONS = [
  '1SG',
  '2SG',
  '3SG',
  '1PL',
  '2PL',
  '3PL',
  'PL',
  'PST',
  'PRS',
  'FUT',
  'PROG',
  'PFV',
  'NEG',
  'DEF',
  'LOC',
  'ACC',
  'GEN',
  'POSS',
  'FOC',
  'Q',
  'INF',
  'CAUS',
];

export interface SRSState {
  reps: number;
  intervalDays: number;
  easeFactor: number;
  dueAt: number;
  lastReviewedAt?: number;
  lapses: number;
}

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface LexiconEntry {
  id: string;
  languageId: string;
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
  srs: SRSState;
  createdAt: number;
  updatedAt: number;
}

export interface GlossToken {
  id: string;
  surface: string;
  morpheme: string;
  gloss: string;
}

export interface InterlinearLine {
  id: string;
  tokens: GlossToken[];
  freeTranslation: string;
}

export interface InterlinearText {
  id: string;
  languageId: string;
  title: string;
  speaker: string;
  context: string;
  lines: InterlinearLine[];
  audioUri?: string;
  audioDurationSec?: number;
  createdAt: number;
  updatedAt: number;
}

export interface LanguageProject {
  id: string;
  name: string;
  isoCode: string;
  family: string;
  region: string;
  createdAt: number;
}

export interface ReviewStats {
  totalReviews: number;
  reviewedToday: number;
  lastReviewDate: string; // YYYY-MM-DD
  streakDays: number;
}

export interface GlossaDatabase {
  version: number;
  hasSelectedLanguage?: boolean;
  activeLanguageId: string;
  languages: LanguageProject[];
  entries: LexiconEntry[];
  texts: InterlinearText[];
  stats: ReviewStats;
}
