/**
 * Tutor fallback — deterministic, subject-scoped answers used when the Gemini
 * API key is not configured (or the live call fails). Every answer from this
 * module is labelled as a fallback in the UI and the API response, following
 * the AgriYield pattern: never present a fallback as live AI.
 */

import { DECKS } from "./content";

export interface TutorAnswer {
  answer: string;
  source: "fallback";
  subject: string;
}

interface KnowledgeEntry {
  patterns: RegExp[];
  subject: string;
  answer: string;
}

const KNOWLEDGE: KnowledgeEntry[] = [
  {
    patterns: [/photosynthesis/i],
    subject: "Science",
    answer:
      "Photosynthesis is how green plants make food. They take in sunlight, water and carbon dioxide, and turn them into glucose (sugar) and oxygen. The equation is: 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂. It happens mainly in the leaves, inside chloroplasts.\n\nTry it yourself: why do plants look green? (Hint: chlorophyll absorbs red and blue light, and reflects green.)",
  },
  {
    patterns: [/pythagoras|pythagorean/i],
    subject: "Maths",
    answer:
      "Pythagoras' theorem works for right-angled triangles: a² + b² = c², where c is the hypotenuse (the side opposite the right angle).\n\nExample: a ladder leans against a wall. The foot is 3 m from the wall and the top is 4 m up. The ladder is √(3² + 4²) = √25 = 5 m long.\n\nPractice: a triangle has sides 5 and 12. What is the hypotenuse? (Answer: 13.)",
  },
  {
    patterns: [/prime number/i],
    subject: "Maths",
    answer:
      "A prime number is a whole number greater than 1 with only two factors: 1 and itself. The first primes are 2, 3, 5, 7, 11, 13, 17, 19, 23, 29.\n\nNote: 1 is NOT prime (it has only one factor), and 2 is the only even prime.\n\nQuick check: is 51 prime? No — 51 = 3 × 17.",
  },
  {
    patterns: [/fraction/i],
    subject: "Maths",
    answer:
      "A fraction is a part of a whole: the top number (numerator) counts parts, the bottom number (denominator) says how many parts make the whole.\n\nTo add fractions, first make the denominators equal. Example: 1/4 + 1/2 = 1/4 + 2/4 = 3/4.\n\nTry: what is 2/5 of 100? (Answer: 40.)",
  },
  {
    patterns: [/gravity/i],
    subject: "Science",
    answer:
      "Gravity is the force that pulls masses towards each other. Earth's gravity pulls everything towards its centre, which is why things fall down and why we stay on the ground.\n\nOn the Moon gravity is about 1/6 of Earth's, so astronauts can jump much higher there.\n\nThink: if you drop a hammer and a feather on the Moon (no air), which lands first? Both — at the same time.",
  },
  {
    patterns: [/water cycle|evaporation/i],
    subject: "Science",
    answer:
      "The water cycle has four main steps: evaporation (water rises as vapour), condensation (vapour cools into clouds), precipitation (rain or snow falls), and collection (water gathers in rivers, lakes and oceans).\n\nThe Sun powers the whole cycle. The same water has been cycling for billions of years.",
  },
  {
    patterns: [/synonym|antonym/i],
    subject: "English",
    answer:
      "A synonym is a word with (nearly) the same meaning — 'happy' and 'joyful'. An antonym is the opposite — 'happy' and 'sad'.\n\nTip: learning synonyms in pairs doubles your vocabulary. Today, learn these pairs: begin/start, brave/courageous, rapid/fast, ancient/old.",
  },
  {
    patterns: [/verb|noun|adjective|adverb/i],
    subject: "English",
    answer:
      "The main parts of speech: a noun names a person, place or thing ('teacher'); a verb is an action or state ('run', 'is'); an adjective describes a noun ('bright'); an adverb describes a verb ('quickly').\n\nTry: in 'The diligent student reads quietly', 'student' is the noun, 'reads' the verb, 'diligent' the adjective, 'quietly' the adverb.",
  },
  {
    patterns: [/capital of|capital city/i],
    subject: "General Knowledge",
    answer:
      "A capital city is where a country's government sits. A few to learn: France — Paris, Japan — Tokyo, Pakistan — Islamabad, Australia — Canberra (not Sydney!), Canada — Ottawa, Brazil — Brasília.\n\nMemory trick: Canberra and Ottawa both end in 'a' and are both often guessed wrong — that makes them easier to remember.",
  },
  {
    patterns: [/cell|mitochondria/i],
    subject: "Science",
    answer:
      "A cell is the smallest unit of life. Its main parts: the nucleus (control centre, holds DNA), the mitochondria (powerhouse, makes energy/ATP), and the cell membrane (controls what enters and leaves).\n\nPlant cells also have a cell wall and chloroplasts, which animal cells do not.",
  },
  {
    patterns: [/hello|hi\b|hey\b|salam/i],
    subject: "General",
    answer:
      "Hello! I'm your StudyStreak tutor. Ask me anything about English, Maths, Science or General Knowledge — for example 'Explain photosynthesis' or 'What is Pythagoras' theorem?'.\n\nYou can also take today's 5-question quiz or review a flashcard deck. Every quiz and chat message earns you XP and keeps your streak alive.",
  },
  {
    patterns: [/thank/i],
    subject: "General",
    answer:
      "You're welcome! Keep the streak going — come back tomorrow for a new daily quiz. A short session every day beats one long cram session.",
  },
];

/**
 * If the question names a word from a flashcard deck, answer with that card.
 * This makes "What does meticulous mean?" answerable from real content.
 */
function findDeckAnswer(message: string): { answer: string; subject: string } | null {
  for (const deck of DECKS) {
    for (const card of deck.cards) {
      const word = card.front.trim();
      if (/^[A-Za-z]+$/.test(word) && new RegExp(`\\b${word}\\b`, "i").test(message)) {
        return {
          answer: `${word} — ${card.back}\n\nWant more? Try the ${deck.title} deck on the Flashcards page.`,
          subject: deck.subject,
        };
      }
    }
  }
  return null;
}

export function detectSubject(message: string): string {
  const deck = findDeckAnswer(message);
  if (deck) return deck.subject;
  for (const entry of KNOWLEDGE) {
    if (entry.patterns.some((p) => p.test(message))) return entry.subject;
  }
  return "General";
}

export function fallbackTutorAnswer(message: string): TutorAnswer {
  const trimmed = message.trim();
  const deck = findDeckAnswer(trimmed);
  if (deck) return { answer: deck.answer, source: "fallback", subject: deck.subject };
  for (const entry of KNOWLEDGE) {
    if (entry.patterns.some((p) => p.test(trimmed))) {
      return { answer: entry.answer, source: "fallback", subject: entry.subject };
    }
  }
  return {
    answer:
      "Good question — let's break it down together.\n\n1. What exactly are you stuck on? Try rephrasing it in one sentence (for example: 'Explain how to solve 3x = 21').\n2. I can help best with English, Maths, Science and General Knowledge — pick a topic and ask something specific.\n3. Meanwhile, try today's daily quiz (5 questions) or a flashcard deck — both earn XP and keep your streak alive.\n\nTip: specific questions get specific answers. 'Explain fractions' works better than 'I don't get maths'.",
    source: "fallback",
    subject: "General",
  };
}
