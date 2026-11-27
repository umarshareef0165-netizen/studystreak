import { describe, it, expect } from "vitest";
import { DECKS, QUIZ_BANK, QUIZ_TOPICS, dailyQuiz } from "./content";

describe("flashcard decks", () => {
  it("has at least 3 decks with at least 10 cards each", () => {
    expect(DECKS.length).toBeGreaterThanOrEqual(3);
    for (const deck of DECKS) {
      expect(deck.cards.length).toBeGreaterThanOrEqual(10);
      for (const card of deck.cards) {
        expect(card.front.trim().length).toBeGreaterThan(0);
        expect(card.back.trim().length).toBeGreaterThan(0);
      }
    }
  });
  it("has unique deck ids", () => {
    const ids = DECKS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("quiz bank", () => {
  it("has 10 questions per topic, each with 4 options and a valid answer", () => {
    for (const topic of QUIZ_TOPICS) {
      const bank = QUIZ_BANK[topic];
      expect(bank.length).toBe(10);
      for (const q of bank) {
        expect(q.options.length).toBe(4);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(4);
        expect(q.options[q.answer].trim().length).toBeGreaterThan(0);
        expect(q.explanation.trim().length).toBeGreaterThan(0);
      }
    }
  });
  it("dailyQuiz is deterministic for the same day and topic", () => {
    const a = dailyQuiz("maths", "2026-11-27");
    const b = dailyQuiz("maths", "2026-11-27");
    expect(a).toEqual(b);
    expect(a.length).toBe(5);
  });
  it("dailyQuiz varies by day", () => {
    const a = dailyQuiz("maths", "2026-11-27").map((q) => q.q);
    const b = dailyQuiz("maths", "2026-11-28").map((q) => q.q);
    expect(a).not.toEqual(b);
  });
});
