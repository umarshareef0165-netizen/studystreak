"use client";

import { useRef, useState } from "react";
import { useApp } from "../providers";
import { isPremium, recordTutorMessage } from "@/lib/store";
import { utcDay } from "@/lib/streak";

interface ChatMsg {
  role: "user" | "tutor";
  text: string;
  source?: "gemini" | "fallback";
  subject?: string;
}

const FREE_TUTOR_PER_DAY = 5;
const TUTOR_DAY_KEY = "studystreak-tutor-day-v1";

function tutorUsedToday(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(TUTOR_DAY_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date: string; count: number };
    return parsed.date === utcDay() ? parsed.count : 0;
  } catch {
    return 0;
  }
}

function bumpTutorUsedToday(): void {
  if (typeof window === "undefined") return;
  const today = utcDay();
  const count = tutorUsedToday() + 1;
  try {
    window.localStorage.setItem(TUTOR_DAY_KEY, JSON.stringify({ date: today, count }));
  } catch {
    /* ignore */
  }
}

export default function TutorPage() {
  const { progress, updateProgress, piUser } = useApp();
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "tutor",
      text: "Hello! I'm your StudyStreak tutor. Ask me anything about English, Maths, Science or General Knowledge — for example 'Explain photosynthesis' or 'What is Pythagoras' theorem?'.",
      source: "fallback",
      subject: "General",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const premium = isPremium(progress);
  const usedToday = tutorUsedToday();
  const remaining = premium ? Infinity : Math.max(0, FREE_TUTOR_PER_DAY - usedToday);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    if (!premium && tutorUsedToday() >= FREE_TUTOR_PER_DAY) {
      setError(
        `You have used your ${FREE_TUTOR_PER_DAY} free tutor messages for today. Premium (1 Pi/week) gives unlimited tutor messages.`,
      );
      return;
    }
    setError(null);
    setInput("");
    setBusy(true);
    setMessages((m) => [...m, { role: "user", text }]);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = (await res.json()) as {
        answer: string;
        source: "gemini" | "fallback";
        subject: string;
      };
      setMessages((m) => [
        ...m,
        { role: "tutor", text: data.answer, source: data.source, subject: data.subject },
      ]);
      bumpTutorUsedToday();
      updateProgress((p) => recordTutorMessage(p));
    } catch {
      setError("The tutor could not be reached. Please try again.");
    } finally {
      setBusy(false);
      requestAnimationFrame(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
      });
    }
  }

  return (
    <>
      <h1 className="section-title" style={{ marginTop: 0 }}>
        AI Tutor
      </h1>
      <p className="section-sub">
        Ask in plain words. Answers are subject-scoped to English, Maths, Science and
        General Knowledge. {premium ? (
          <span className="pill premium">Premium · unlimited</span>
        ) : (
          <span className="pill free">
            Free · {remaining} of {FREE_TUTOR_PER_DAY} messages left today
          </span>
        )}
      </p>
      {!piUser && (
        <p className="notice info">
          You are chatting as a guest — progress is saved on this device. Sign in with Pi
          to save your streak and XP to your Pi account.
        </p>
      )}
      <div className="chat" ref={listRef}>
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.text}
            {m.role === "tutor" && m.source && (
              <span className="src">
                {m.source === "gemini"
                  ? "Answered by Gemini AI"
                  : "Study guide (offline) — the live AI tutor is not configured yet"}
                {m.subject ? ` · ${m.subject}` : ""}
              </span>
            )}
          </div>
        ))}
        {busy && <div className="msg tutor">Thinking…</div>}
      </div>
      {error && <p className="notice error">{error}</p>}
      <div className="chat-input">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void send();
          }}
          placeholder="Ask something — e.g. 'Explain fractions'"
          aria-label="Ask the tutor"
        />
        <button type="button" className="btn btn-teal" onClick={() => void send()} disabled={busy || !input.trim()}>
          Send
        </button>
      </div>
      <p style={{ marginTop: 16, fontSize: 14, color: "var(--muted)" }}>
        Each message earns 5 XP and counts towards today&apos;s streak. Try: “What is a
        prime number?”, “Explain gravity”, “What does meticulous mean?”.
      </p>
    </>
  );
}
