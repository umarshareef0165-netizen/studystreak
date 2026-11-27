import Link from "next/link";
import { DECKS, QUIZ_TOPIC_LABELS } from "@/lib/content";
import { utcDay } from "@/lib/streak";
import { QuizRunner } from "./quiz-runner";
import { StreakBadge } from "./components";

export default function Home() {
  const today = utcDay();
  return (
    <>
      <section className="hero">
        <StreakBadge />
        <h1 style={{ marginTop: 14 }}>Study a little every day. Keep the streak alive.</h1>
        <p>
          StudyStreak is a daily AI study buddy for Pi Pioneers. Ask the tutor anything,
          take a 5-question daily quiz, review flashcards — and watch your streak grow.
          Premium unlocks with Pi.
        </p>
        <Link href="/tutor" className="btn btn-white">
          Ask the tutor
        </Link>
        <Link href="/quiz" className="btn btn-primary">
          Take today&apos;s quiz
        </Link>
      </section>

      <h2 className="section-title">How it works</h2>
      <p className="section-sub">
        One clear habit: show up daily. Everything is free to try — sign in with Pi only
        when you want to save progress, keep a streak, or pay for Premium.
      </p>
      <div className="grid grid-3">
        <div className="card">
          <h3>1. Ask the tutor</h3>
          <p>
            English, Maths, Science or General Knowledge — ask in plain words and get a
            clear explanation with a practice question.
          </p>
        </div>
        <div className="card">
          <h3>2. Take the daily quiz</h3>
          <p>
            Five fresh questions every day, with instant feedback and explanations. Same
            set for everyone, every day.
          </p>
        </div>
        <div className="card">
          <h3>3. Keep the streak</h3>
          <p>
            Study on consecutive days to grow your streak and earn XP. Premium members
            get a streak freeze for missed days.
          </p>
        </div>
      </div>

      <h2 className="section-title">Flashcard decks — browse them now</h2>
      <p className="section-sub">
        No sign-in needed to look. Sign in with Pi to save your review progress.
      </p>
      <div className="grid grid-3">
        {DECKS.map((deck) => (
          <div className="card" key={deck.id}>
            <h3>{deck.title}</h3>
            <p>{deck.description}</p>
            <p>
              <strong>{deck.cards.length} cards</strong> · {deck.subject}
            </p>
            <Link href="/flashcards" className="btn btn-ghost">
              Review deck
            </Link>
          </div>
        ))}
      </div>

      <h2 className="section-title">Try a sample quiz — no sign-in needed</h2>
      <p className="section-sub">
        Today&apos;s General Knowledge set ({today}). Your result is only saved when you
        are signed in with Pi.
      </p>
      <QuizRunner topic="general" date={today} />

      <h2 className="section-title">Why Pi?</h2>
      <div className="grid grid-2">
        <div className="card">
          <h3>Sign in with Pi, nothing else</h3>
          <p>
            No email, no password, no other login. Pi Authentication is the only way in —
            the way Pi Mainnet apps are meant to work.
          </p>
        </div>
        <div className="card">
          <h3>Premium paid in Pi</h3>
          <p>
            Unlimited tutor, streak freeze and certificates for 1 Pi per week. Pi flows
            from you to the app — never the other way round.
          </p>
        </div>
      </div>

      <p style={{ marginTop: 28, color: "var(--muted)", fontSize: 14 }}>
        StudyStreak is an independent app built for the Pi Next Hackathon. It is not
        affiliated with Pi Network. Topics: {Object.values(QUIZ_TOPIC_LABELS).join(" · ")}.
      </p>
    </>
  );
}
