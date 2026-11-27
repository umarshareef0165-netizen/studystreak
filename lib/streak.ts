/**
 * Streak + XP logic. All dates are UTC calendar days (YYYY-MM-DD) so a
 * streak means the same thing for every Pioneer, wherever they live.
 */

export function utcDay(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(day: string, delta: number): string {
  const d = new Date(`${day}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

/**
 * Current streak: consecutive active days ending today. If today is not
 * active yet, the streak counts back from yesterday (it is not broken until
 * a full UTC day passes with no activity).
 */
export function computeStreak(activeDates: string[], today: string = utcDay()): number {
  const set = new Set(activeDates);
  let streak = 0;
  let cursor = set.has(today) ? today : addDays(today, -1);
  while (set.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function bestStreak(activeDates: string[]): number {
  const sorted = [...new Set(activeDates)].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of sorted) {
    if (prev !== null && addDays(prev, 1) === day) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prev = day;
  }
  return best;
}

export const XP_PER_QUIZ_QUESTION = 10;
export const XP_PER_QUIZ_COMPLETE = 20;
export const XP_PER_TUTOR_MESSAGE = 5;
export const XP_PER_FLASHCARD_REVIEW = 2;

export function xpForQuiz(correct: number, total: number): number {
  return correct * XP_PER_QUIZ_QUESTION + (total > 0 ? XP_PER_QUIZ_COMPLETE : 0);
}

/** A streak freeze protects one missed day. Freezes are a premium perk. */
export function canUseFreeze(freezesAvailable: number): boolean {
  return freezesAvailable > 0;
}
