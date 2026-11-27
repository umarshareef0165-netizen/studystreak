/**
 * Progress store. Default persistence is the browser's localStorage, so the
 * app works with ZERO secrets out of the box. When Firebase env vars are set
 * (NEXT_PUBLIC_FIREBASE_*), progress also syncs to Firestore for the signed-in
 * Pi user — localStorage stays the source of truth until the remote write
 * confirms. See lib/firestore.ts for the Firestore adapter.
 */
import { utcDay, computeStreak, bestStreak, xpForQuiz } from "./streak";
import { syncProgressToFirestore, loadProgressFromFirestore } from "./firestore";

export interface QuizResult {
  date: string;
  topic: string;
  score: number;
  total: number;
  xp: number;
}

export interface DeckProgress {
  /** Leitner box (0–4) per card index. */
  boxes: Record<number, number>;
  reviewed: number;
}

export interface UserProgress {
  xp: number;
  activeDates: string[];
  quizHistory: QuizResult[];
  tutorMessages: number;
  flashcardsReviewed: number;
  deckProgress: Record<string, DeckProgress>;
  premiumUntil: string | null;
  freezesAvailable: number;
  freezesUsed: string[];
  createdAt: string;
}

export const STORAGE_KEY = "studystreak-progress-v1";

export function defaultProgress(): UserProgress {
  return {
    xp: 0,
    activeDates: [],
    quizHistory: [],
    tutorMessages: 0,
    flashcardsReviewed: 0,
    deckProgress: {},
    premiumUntil: null,
    freezesAvailable: 0,
    freezesUsed: [],
    createdAt: new Date().toISOString(),
  };
}

export function loadProgress(): UserProgress {
  if (typeof window === "undefined") return defaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return { ...defaultProgress(), ...parsed };
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(progress: UserProgress, piUid?: string | null): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* storage full or unavailable — progress lives in memory this session */
  }
  if (piUid) {
    void syncProgressToFirestore(piUid, progress).catch(() => undefined);
  }
}

export async function loadProgressWithRemote(piUid: string | null): Promise<UserProgress> {
  const local = loadProgress();
  if (!piUid) return local;
  const remote = await loadProgressFromFirestore(piUid).catch(() => null);
  if (!remote) return local;
  // Newest write wins; merge active dates and quiz history.
  const merged: UserProgress = {
    ...local,
    ...remote,
    activeDates: [...new Set([...local.activeDates, ...remote.activeDates])].sort(),
    quizHistory: [...local.quizHistory, ...remote.quizHistory]
      .filter(
        (r, i, arr) =>
          arr.findIndex((x) => x.date === r.date && x.topic === r.topic) === i,
      )
      .sort((a, b) => (a.date < b.date ? -1 : 1)),
  };
  merged.xp = Math.max(local.xp, remote.xp);
  return merged;
}

export function isPremium(progress: UserProgress, today: string = utcDay()): boolean {
  return progress.premiumUntil !== null && progress.premiumUntil >= today;
}

export function currentStreak(progress: UserProgress, today: string = utcDay()): number {
  return computeStreak(progress.activeDates, today);
}

export function longestStreak(progress: UserProgress): number {
  return bestStreak(progress.activeDates);
}

export function markActive(progress: UserProgress, today: string = utcDay()): UserProgress {
  if (progress.activeDates.includes(today)) return progress;
  return { ...progress, activeDates: [...progress.activeDates, today].sort() };
}

export function recordQuizResult(
  progress: UserProgress,
  topic: string,
  score: number,
  total: number,
  today: string = utcDay(),
): UserProgress {
  const xp = xpForQuiz(score, total);
  const result: QuizResult = { date: today, topic, score, total, xp };
  const next = markActive(progress, today);
  return {
    ...next,
    xp: next.xp + xp,
    quizHistory: [...next.quizHistory, result],
  };
}

export function recordTutorMessage(progress: UserProgress, today: string = utcDay()): UserProgress {
  const next = markActive(progress, today);
  return { ...next, xp: next.xp + 5, tutorMessages: next.tutorMessages + 1 };
}

export function recordFlashcardReview(
  progress: UserProgress,
  deckId: string,
  cardIndex: number,
  known: boolean,
  today: string = utcDay(),
): UserProgress {
  const next = markActive(progress, today);
  const deck = next.deckProgress[deckId] ?? { boxes: {}, reviewed: 0 };
  const currentBox = deck.boxes[cardIndex] ?? 0;
  const newBox = known ? Math.min(4, currentBox + 1) : 0;
  return {
    ...next,
    xp: next.xp + 2,
    flashcardsReviewed: next.flashcardsReviewed + 1,
    deckProgress: {
      ...next.deckProgress,
      [deckId]: {
        boxes: { ...deck.boxes, [cardIndex]: newBox },
        reviewed: deck.reviewed + 1,
      },
    },
  };
}

export function applyPremium(
  progress: UserProgress,
  days: number,
  today: string = utcDay(),
): UserProgress {
  const start = progress.premiumUntil && progress.premiumUntil >= today ? progress.premiumUntil : today;
  const end = new Date(`${start}T00:00:00.000Z`);
  end.setUTCDate(end.getUTCDate() + days);
  return {
    ...progress,
    premiumUntil: end.toISOString().slice(0, 10),
    freezesAvailable: progress.freezesAvailable + 1,
  };
}

export function quizAccuracy(progress: UserProgress): number {
  const total = progress.quizHistory.reduce((sum, r) => sum + r.total, 0);
  const correct = progress.quizHistory.reduce((sum, r) => sum + r.score, 0);
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}

export function last7Days(today: string = utcDay()): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(`${today}T00:00:00.000Z`);
    d.setUTCDate(d.getUTCDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}
