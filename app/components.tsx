"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "./providers";
import { currentStreak, isPremium } from "@/lib/store";

export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="StudyStreak logo"
      style={{ flexShrink: 0 }}
    >
      <rect x="2" y="2" width="44" height="44" rx="12" fill="#0f766e" />
      <path
        d="M24 10c2 4 6 6 6 11a6 6 0 1 1-12 0c0-2 1-3.5 2-5 .5 1.5 1.5 2.5 3 3-.5-3 0-6 1-9z"
        fill="#f97316"
      />
      <path d="M14 34h20" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

const NAV = [
  { href: "/tutor", label: "Tutor" },
  { href: "/quiz", label: "Daily Quiz" },
  { href: "/flashcards", label: "Flashcards" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/premium", label: "Premium" },
];

export function Header() {
  const pathname = usePathname();
  const { piUser, piStatus, piMessage, signIn, signOut } = useApp();
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand">
          <Logo />
          <span className="brand-text">
            <strong>StudyStreak</strong>
            <small>AI Study Buddy for Pi</small>
          </span>
        </Link>
        <nav className="main-nav" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={pathname === item.href ? "nav-link active" : "nav-link"}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          {piUser ? (
            <span className="user-chip" title={`Signed in as ${piUser.username}`}>
              @{piUser.username}
              <button type="button" onClick={signOut} className="link-button">
                Sign out
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={signIn}
              className="btn btn-primary"
              disabled={piStatus === "loading"}
            >
              {piStatus === "loading" ? "Loading Pi…" : "Sign in with Pi"}
            </button>
          )}
        </div>
      </div>
      {piMessage && <p className="header-note">{piMessage}</p>}
      {piStatus === "unavailable" && !piUser && (
        <p className="header-note warn">
          Pi is not available in this browser — open StudyStreak in Pi Browser to sign in
          and pay with Pi. Everything else (tutor, quiz, flashcards) works right here.
        </p>
      )}
    </header>
  );
}

export function StreakBadge() {
  const { progress } = useApp();
  const streak = currentStreak(progress);
  const premium = isPremium(progress);
  return (
    <span className="streak-badge" title={`${streak}-day streak · ${progress.xp} XP`}>
      🔥 {streak}-day streak · {progress.xp} XP{premium ? " · Premium" : ""}
    </span>
  );
}

export function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  );
}
