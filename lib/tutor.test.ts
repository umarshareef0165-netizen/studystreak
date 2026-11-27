import { describe, it, expect } from "vitest";
import { fallbackTutorAnswer, detectSubject } from "./tutor";

describe("fallback tutor", () => {
  it("answers known topics from the knowledge base", () => {
    const a = fallbackTutorAnswer("Explain photosynthesis please");
    expect(a.source).toBe("fallback");
    expect(a.subject).toBe("Science");
    expect(a.answer).toContain("6CO₂");
  });
  it("answers Pythagoras questions", () => {
    const a = fallbackTutorAnswer("What is Pythagoras' theorem?");
    expect(a.subject).toBe("Maths");
    expect(a.answer).toContain("a² + b² = c²");
  });
  it("gives a useful generic answer for unknown questions", () => {
    const a = fallbackTutorAnswer("How do I study better for exams?");
    expect(a.source).toBe("fallback");
    expect(a.answer.length).toBeGreaterThan(100);
    expect(a.answer).toContain("daily quiz");
  });
  it("detects subjects", () => {
    expect(detectSubject("What is gravity?")).toBe("Science");
    expect(detectSubject("What does meticulous mean?")).toBe("English");
  });
});
