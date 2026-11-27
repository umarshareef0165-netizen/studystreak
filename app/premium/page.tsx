"use client";

import { useState } from "react";
import { useApp } from "../providers";
import { payWithPi, PREMIUM_WEEKLY } from "@/lib/pi";
import { applyPremium, isPremium } from "@/lib/store";

export default function PremiumPage() {
  const { progress, updateProgress, piUser, piStatus } = useApp();
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const premium = isPremium(progress);

  async function unlock() {
    setStatus(null);
    if (!piUser) {
      setStatus("Sign in with Pi first — Premium is paid with Pi, so we need your Pi account.");
      return;
    }
    setBusy(true);
    const result = await payWithPi(PREMIUM_WEEKLY);
    setBusy(false);
    if (result.status === "completed") {
      updateProgress((p) => applyPremium(p, 7));
      setStatus(
        `Payment completed (tx ${result.txid ?? "confirmed"}). Premium is active for 7 days, including a streak freeze.`,
      );
    } else if (result.status === "cancelled") {
      setStatus("Payment cancelled — nothing was charged.");
    } else {
      setStatus(result.message ?? "The Pi payment could not be completed.");
    }
  }

  function useFreeze() {
    const yesterday = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const y = yesterday.toISOString().slice(0, 10);
    if (progress.activeDates.includes(y)) {
      setStatus("Yesterday is already active — no freeze needed.");
      return;
    }
    if (progress.freezesAvailable < 1) {
      setStatus("No streak freezes left. Premium renewals add one freeze per week.");
      return;
    }
    updateProgress((p) => ({
      ...p,
      freezesAvailable: p.freezesAvailable - 1,
      freezesUsed: [...p.freezesUsed, y],
      activeDates: [...p.activeDates, y].sort(),
    }));
    setStatus(`Streak freeze used for ${y}. Your streak is protected.`);
  }

  return (
    <>
      <h1 className="section-title" style={{ marginTop: 0 }}>
        Premium — 1 Pi per week
      </h1>
      <p className="section-sub">
        Pi is the only payment method. No fiat, no cards, no other tokens.
      </p>

      <div className="grid grid-2">
        <div className="card">
          <h3>What Premium unlocks</h3>
          <ul>
            <li>Unlimited AI tutor messages (free plan: 5 per day)</li>
            <li>One streak freeze per week — protects a missed day</li>
            <li>7-day streak certificate</li>
            <li>Everything in the free plan, forever free</li>
          </ul>
          {premium ? (
            <p>
              <strong>Premium is active</strong> until {progress.premiumUntil}. Freezes
              left: {progress.freezesAvailable}.
            </p>
          ) : (
            <p>Free plan: 5 tutor messages a day, daily quiz, all flashcard decks.</p>
          )}
        </div>
        <div className="card">
          <h3>Unlock Premium</h3>
          {piStatus === "unavailable" && !piUser ? (
            <p className="notice">
              Pi payments need Pi Browser. Open StudyStreak in Pi Browser, sign in with Pi,
              then come back here to pay 1 Pi.
            </p>
          ) : (
            <>
              <p>
                {piUser
                  ? `Paying as @${piUser.username}.`
                  : "You are not signed in yet — sign in with Pi from the header first."}
              </p>
              <p>
                <strong>1 Pi</strong> · 7 days of Premium · memo: “StudyStreak Premium — 1
                week”
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void unlock()}
                disabled={busy || !piUser || premium}
              >
                {busy ? "Waiting for Pi…" : premium ? "Premium active" : "Pay 1 Pi"}
              </button>
              {premium && progress.freezesAvailable > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ marginLeft: 10 }}
                  onClick={useFreeze}
                >
                  Use a streak freeze
                </button>
              )}
            </>
          )}
          {status && <p className="notice info">{status}</p>}
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            Payments run the full Pi handshake: the app asks Pi to approve, you confirm in
            the Pi payment sheet, and the server completes it. The Server API Key never
            leaves the server. In sandbox mode payments are simulated and no real Pi moves.
          </p>
        </div>
      </div>
    </>
  );
}
