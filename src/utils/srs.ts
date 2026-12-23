import { ReviewRating, SRSState } from '../types/linguistics';

const DAY_MS = 24 * 60 * 60 * 1000;

export function createInitialSRS(now = Date.now()): SRSState {
  return {
    reps: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    dueAt: now,
    lapses: 0,
  };
}

/**
 * Modified SM-2 spaced-repetition scheduler tailored for fieldwork vocabulary review.
 */
export function scheduleNextReview(
  prev: SRSState,
  rating: ReviewRating,
  now = Date.now()
): SRSState {
  let { reps, intervalDays, easeFactor, lapses } = prev;

  if (rating === 'again') {
    reps = 0;
    intervalDays = 0;
    easeFactor = Math.max(1.3, +(easeFactor - 0.2).toFixed(2));
    lapses += 1;
    return {
      reps,
      intervalDays,
      easeFactor,
      lapses,
      dueAt: now + 10 * 60 * 1000, // 10 minutes
      lastReviewedAt: now,
    };
  }

  if (rating === 'hard') {
    easeFactor = Math.max(1.3, +(easeFactor - 0.15).toFixed(2));
    if (reps === 0) {
      intervalDays = 1;
    } else {
      intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
    }
    reps += 1;
  } else if (rating === 'good') {
    if (reps === 0) {
      intervalDays = 1;
    } else if (reps === 1) {
      intervalDays = 4;
    } else {
      intervalDays = Math.max(1, Math.round(intervalDays * easeFactor));
    }
    reps += 1;
  } else {
    // easy
    easeFactor = Math.min(3.0, +(easeFactor + 0.15).toFixed(2));
    if (reps === 0) {
      intervalDays = 4;
    } else if (reps === 1) {
      intervalDays = 7;
    } else {
      intervalDays = Math.max(2, Math.round(intervalDays * easeFactor * 1.3));
    }
    reps += 1;
  }

  return {
    reps,
    intervalDays,
    easeFactor,
    lapses,
    dueAt: now + intervalDays * DAY_MS,
    lastReviewedAt: now,
  };
}

export function previewIntervalLabel(prev: SRSState, rating: ReviewRating): string {
  const next = scheduleNextReview(prev, rating);
  if (rating === 'again') return '10m';
  if (next.intervalDays === 1) return '1d';
  if (next.intervalDays < 30) return `${next.intervalDays}d`;
  const months = +(next.intervalDays / 30).toFixed(1);
  return `${months}mo`;
}

export function isDue(srs: SRSState, now = Date.now()): boolean {
  return srs.dueAt <= now;
}

export function getMasteryStage(srs: SRSState): 'new' | 'learning' | 'mastered' {
  if (srs.reps === 0) return 'new';
  if (srs.intervalDays >= 14) return 'mastered';
  return 'learning';
}

export function todayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDuration(seconds?: number): string {
  if (!seconds || !Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
