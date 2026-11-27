"use client";

import { useMemo, useState } from "react";
import { DECKS } from "@/lib/content";
import { useApp } from "../providers";
import { recordFlashcardReview } from "@/lib/store";

export default function FlashcardsPage() {
  const { progress, updateProgress, piUser } = useApp();
  const [deckId, setDeckId] = useState(DECKS[0].id);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => DECKS.find((d) => d.id === deckId) ?? DECKS[0], [deckId]);

  // Leitner order: lowest-box cards first, so weak cards come up more often.
  const order = useMemo(() => {
    const boxes = progress.deckProgress[deck.id]?.boxes ?? {};
    return deck.cards
      .map((_, i) => i)
      .sort((a, b) => (boxes[a] ?? 0) - (boxes[b] ?? 0));
  }, [deck, progress.deckProgress]);

  const cardIndex = order[Math.min(index, order.length - 1)];
  const card = deck.cards[cardIndex];
  const deckProg = progress.deckProgress[deck.id];
  const mastered = deck.cards.filter((_, i) => (deckProg?.boxes[i] ?? 0) >= 3).length;

  function review(known: boolean) {
    updateProgress((p) => recordFlashcardReview(p, deck.id, cardIndex, known));
    setFlipped(false);
    setIndex((v) => (v + 1) % order.length);
  }

  return (
    <>
      <h1 className="section-title" style={{ marginTop: 0 }}>
        Flashcards
      </h1>
      <p className="section-sub">
        Tap a card to flip it. “I knew it” moves the card up a Leitner box; “Still
        learning” sends it back to box 0 so it comes up again soon.
      </p>
      {!piUser && (
        <p className="notice info">
          You are reviewing as a guest — progress is saved on this device. Sign in with Pi
          to save it to your Pi account.
        </p>
      )}
      <div className="topic-chips" role="group" aria-label="Flashcard deck">
        {DECKS.map((d) => (
          <button
            key={d.id}
            type="button"
            className={d.id === deckId ? "chip active" : "chip"}
            onClick={() => {
              setDeckId(d.id);
              setIndex(0);
              setFlipped(false);
            }}
          >
            {d.title}
          </button>
        ))}
      </div>

      <div className="card">
        <p style={{ marginBottom: 6 }}>
          <strong>{deck.title}</strong> · Card {index + 1} of {deck.cards.length} ·{" "}
          {mastered} of {deck.cards.length} mastered
        </p>
        <div className="progress-bar" style={{ marginBottom: 16 }}>
          <div style={{ width: `${(mastered / deck.cards.length) * 100}%` }} />
        </div>
        <div
          className="flashcard"
          role="button"
          tabIndex={0}
          onClick={() => setFlipped((v) => !v)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setFlipped((v) => !v);
          }}
        >
          <span>
            {flipped ? card.back : card.front}
            <small>{flipped ? "Tap to see the question" : "Tap to see the answer"}</small>
          </span>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <button type="button" className="btn btn-ghost" onClick={() => review(false)}>
            Still learning
          </button>
          <button type="button" className="btn btn-teal" onClick={() => review(true)}>
            I knew it (+2 XP)
          </button>
        </div>
        <p style={{ marginTop: 14, fontSize: 14, color: "var(--muted)" }}>{deck.description}</p>
      </div>
    </>
  );
}
