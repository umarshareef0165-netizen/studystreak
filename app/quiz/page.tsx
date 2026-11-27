"use client";

import { useMemo, useState } from "react";
import { QUIZ_TOPICS, QUIZ_TOPIC_LABELS, type QuizTopic } from "@/lib/content";
import { utcDay } from "@/lib/streak";
import { QuizRunner } from "../quiz-runner";
import { useApp } from "../providers";
import { recordQuizResult } from "@/lib/store";

export default function QuizPage() {
  const { progress, updateProgress, piUser } = useApp();
  const today = utcDay();
  const [topic, setTopic] = useState<QuizTopic>("english");
  const [runId, setRunId] = useState(0);
  const [lastResult, setLastResult] = useState<{ score: number; total: number } | null>(null);

  const doneToday = useMemo(
    () => progress.quizHistory.some((r) => r.date === today && r.topic === topic),
    [progress.quizHistory, today, topic],
  );

  function handleFinish(result: { score: number; total: number }) {
    setLastResult(result);
    if (!doneToday) {
      updateProgress((p) => recordQuizResult(p, topic, result.score, result.total, today));
    }
  }

  return (
    <>
      <h1 className="section-title" style={{ marginTop: 0 }}>
        Daily Quiz
      </h1>
      <p className="section-sub">
        Five fresh questions every day — the same set for everyone. Pick a topic and go.
        {doneToday
          ? " You already finished this topic today; replaying will not add XP again."
          : " Finish to earn XP and keep your streak alive."}
      </p>
      {!piUser && (
        <p className="notice info">
          You are playing as a guest — your score is saved on this device. Sign in with Pi
          to save it to your Pi account.
        </p>
      )}
      <div className="topic-chips" role="group" aria-label="Quiz topic">
        {QUIZ_TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            className={t === topic ? "chip active" : "chip"}
            onClick={() => {
              setTopic(t);
              setLastResult(null);
              setRunId((v) => v + 1);
            }}
          >
            {QUIZ_TOPIC_LABELS[t]}
          </button>
        ))}
      </div>
      <QuizRunner key={`${topic}-${runId}`} topic={topic} date={today} onFinish={handleFinish} />
      {lastResult && (
        <p className="notice">
          Saved to your progress: {lastResult.score}/{lastResult.total} in{" "}
          {QUIZ_TOPIC_LABELS[topic]} · {lastResult.score * 10 + 20} XP
          {doneToday ? " (already counted today — no double XP)" : ""}.
        </p>
      )}
      <div className="card" style={{ marginTop: 20 }}>
        <h3>Your quiz history</h3>
        {progress.quizHistory.length === 0 ? (
          <p>No quizzes finished yet. Your first one is one tap away.</p>
        ) : (
          <ul>
            {[...progress.quizHistory].reverse().slice(0, 10).map((r, i) => (
              <li key={i}>
                {r.date} · {QUIZ_TOPIC_LABELS[r.topic as QuizTopic] ?? r.topic} · {r.score}/
                {r.total} · +{r.xp} XP
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
