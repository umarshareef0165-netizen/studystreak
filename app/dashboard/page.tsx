"use client";

import Link from "next/link";
import { useApp } from "../providers";
import { StatCard } from "../components";
import {
  currentStreak,
  isPremium,
  last7Days,
  longestStreak,
  quizAccuracy,
} from "@/lib/store";
import { utcDay } from "@/lib/streak";

export default function DashboardPage() {
  const { progress, piUser } = useApp();
  const today = utcDay();
  const days = last7Days(today);
  const maxDay = Math.max(1, ...days.map((d) => progress.activeDates.filter((x) => x === d).length));

  const quizzesDone = progress.quizHistory.length;
  const premium = isPremium(progress);

  return (
    <>
      <h1 className="section-title" style={{ marginTop: 0 }}>
        Your progress
      </h1>
      <p className="section-sub">
        {piUser ? `Signed in as @${piUser.username}.` : "Guest progress — saved on this device."}{" "}
        Streaks count UTC days, so the day ends at midnight UTC for everyone.
      </p>

      <div className="grid grid-3" style={{ marginBottom: 16 }}>
        <StatCard label="Current streak" value={`${currentStreak(progress)} days`} sub={`Longest: ${longestStreak(progress)} days`} />
        <StatCard label="Total XP" value={`${progress.xp}`} sub={`${quizzesDone} quizzes · ${progress.tutorMessages} tutor messages · ${progress.flashcardsReviewed} cards reviewed`} />
        <StatCard label="Quiz accuracy" value={`${quizAccuracy(progress)}%`} sub={quizzesDone === 0 ? "No quizzes yet" : `Across ${quizzesDone} quizzes`} />
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>Last 7 days</h3>
        <div className="bar-chart">
          {days.map((d) => {
            const active = progress.activeDates.includes(d);
            return (
              <div className="bar-col" key={d}>
                <div className="bar" style={{ height: active ? `${Math.max(14, (1 / maxDay) * 96)}px` : "4px", opacity: active ? 1 : 0.25 }} />
                <span>{d.slice(5)}</span>
              </div>
            );
          })}
        </div>
        <p style={{ fontSize: 13, color: "var(--muted)" }}>
          A full bar is a day you studied. Study today to keep the streak alive.
        </p>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3>Premium status</h3>
          {premium ? (
            <p>
              <strong>Premium active</strong> until {progress.premiumUntil}. Unlimited tutor,
              streak freeze available ({progress.freezesAvailable} left).
            </p>
          ) : (
            <p>
              Free plan. Premium is 1 Pi per week: unlimited tutor, a streak freeze and
              certificates. <Link href="/premium">Unlock Premium</Link>
            </p>
          )}
          {premium && currentStreak(progress) >= 7 && (
            <div className="certificate">
              <h3>7-Day Streak Certificate</h3>
              <p>
                Awarded to {piUser ? `@${piUser.username}` : "a StudyStreak Pioneer"} for
                studying 7 days in a row.
              </p>
              <p>StudyStreak · {today}</p>
            </div>
          )}
        </div>
        <div className="card">
          <h3>Recent quizzes</h3>
          {progress.quizHistory.length === 0 ? (
            <p>
              Nothing yet — <Link href="/quiz">take today&apos;s quiz</Link> to start your
              history.
            </p>
          ) : (
            <ul>
              {[...progress.quizHistory].reverse().slice(0, 7).map((r, i) => (
                <li key={i}>
                  {r.date} · {r.topic} · {r.score}/{r.total} · +{r.xp} XP
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
