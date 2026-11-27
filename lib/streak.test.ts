import { describe, it, expect } from "vitest";
import { utcDay, addDays, computeStreak, bestStreak, xpForQuiz } from "./streak";

describe("utcDay", () => {
  it("formats a UTC calendar day", () => {
    expect(utcDay(new Date("2026-11-27T04:30:00.000Z"))).toBe("2026-11-27");
    expect(utcDay(new Date("2026-11-27T23:30:00.000Z"))).toBe("2026-11-27");
  });
});

describe("addDays", () => {
  it("moves across month boundaries", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
  });
});

describe("computeStreak", () => {
  it("counts consecutive days ending today", () => {
    expect(computeStreak(["2026-11-25", "2026-11-26", "2026-11-27"], "2026-11-27")).toBe(3);
  });
  it("counts back from yesterday when today is not active yet", () => {
    expect(computeStreak(["2026-11-25", "2026-11-26"], "2026-11-27")).toBe(2);
  });
  it("is zero after a missed day", () => {
    expect(computeStreak(["2026-11-25"], "2026-11-27")).toBe(0);
  });
  it("ignores a gap in the middle", () => {
    expect(
      computeStreak(["2026-11-20", "2026-11-21", "2026-11-26", "2026-11-27"], "2026-11-27"),
    ).toBe(2);
  });
});

describe("bestStreak", () => {
  it("finds the longest run", () => {
    expect(bestStreak(["2026-11-20", "2026-11-21", "2026-11-22", "2026-11-26", "2026-11-27"])).toBe(3);
    expect(bestStreak([])).toBe(0);
  });
});

describe("xpForQuiz", () => {
  it("awards 10 XP per correct answer plus 20 for finishing", () => {
    expect(xpForQuiz(4, 5)).toBe(60);
    expect(xpForQuiz(0, 5)).toBe(20);
    expect(xpForQuiz(0, 0)).toBe(0);
  });
});
