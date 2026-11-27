"use client";

import { useMemo, useState } from "react";
import { dailyQuiz, QUIZ_TOPIC_LABELS, type QuizTopic } from "@/lib/content";

export interface QuizFinish {
  score: number;
  total: number;
}

/** One-question-at-a-time quiz with instant feedback + explanations. */
export function QuizRunner({
  topic,
  date,
  onFinish,
}: {
  topic: QuizTopic;
  date: string;
  onFinish?: (result: QuizFinish) => void;
}) {
  const questions = useMemo(() => dailyQuiz(topic, date), [topic, date]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = questions[index];
  const isLast = index === questions.length - 1;

  function choose(i: number) {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.answer) setScore((s) => s + 1);
  }

  function next() {
    if (isLast) {
      setDone(true);
      onFinish?.({ score, total: questions.length });
    } else {
      setIndex((v) => v + 1);
      setSelected(null);
    }
  }

  if (done) {
    const finalScore = score;
    return (
      <div className="card">
        <h3>Quiz complete!</h3>
        <p>
          You scored <strong>{finalScore} / {questions.length}</strong> in{" "}
          {QUIZ_TOPIC_LABELS[topic]} — that is {Math.round((finalScore / questions.length) * 100)}%.
        </p>
        <p>
          XP earned: <strong>{finalScore * 10 + 20} XP</strong> (10 per correct answer + 20
          for finishing).
        </p>
        <p>Come back tomorrow for a fresh set of 5 questions.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <p style={{ marginBottom: 4 }}>
        <strong>
          Question {index + 1} of {questions.length}
        </strong>{" "}
        · {QUIZ_TOPIC_LABELS[topic]} · {date}
      </p>
      <div className="progress-bar" style={{ marginBottom: 14 }}>
        <div style={{ width: `${(index / questions.length) * 100}%` }} />
      </div>
      <h3 style={{ fontSize: 19 }}>{q.q}</h3>
      {q.options.map((opt, i) => {
        let cls = "quiz-option";
        if (selected !== null) {
          if (i === q.answer) cls += " correct";
          else if (i === selected) cls += " wrong";
          else cls += " dim";
        }
        return (
          <button key={i} type="button" className={cls} disabled={selected !== null} onClick={() => choose(i)}>
            {opt}
          </button>
        );
      })}
      {selected !== null && (
        <div>
          <div className="explain">
            <strong>{selected === q.answer ? "Correct!" : "Not quite."}</strong> {q.explanation}
          </div>
          <div style={{ marginTop: 14 }}>
            <button type="button" className="btn btn-teal" onClick={next}>
              {isLast ? "See my score" : "Next question"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
