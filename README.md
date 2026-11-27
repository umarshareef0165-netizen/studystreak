# StudyStreak — AI Study Buddy for Pi

A daily AI study companion for Pi Pioneers, built for the **Pi Next Hackathon**
(200,000 USDT prize pool; submissions due Tue Jan 5, 2027, 11:59 PM PST).

**One habit:** study a little every day. Ask the tutor anything, take a 5-question
daily quiz, review flashcards — and keep your streak alive. Premium unlocks with Pi.

## Features (all working)

1. **Pi sign-in only** — `Pi.authenticate(['username', 'payments'])`, verified
   server-side via `GET /me`. No email, Google or other login exists anywhere.
   Without Pi Browser the app says so honestly instead of inventing a login.
2. **AI tutor** — subject-scoped (English, Maths, Science, General Knowledge).
   Live Gemini answers when `GEMINI_API_KEY` is set; otherwise the deterministic,
   labelled fallback answers (never presented as live AI).
3. **Daily quiz** — 5 MCQs per topic, same set for everyone each UTC day, instant
   feedback + explanations. Topics: English, Maths, Science, General Knowledge.
4. **Streaks + XP** — UTC-day streaks, XP per quiz/tutor/flashcard, streak freeze
   as a Premium perk.
5. **Flashcards** — 3 seeded decks (English Vocabulary, Maths Basics, General
   Knowledge), 12 cards each, simple Leitner spaced repetition.
6. **Pi payments** — Premium for 1 Pi/week (unlimited tutor, streak freeze,
   7-day streak certificate). Full approve → complete handshake through server
   Route Handlers; the Server API Key never touches client code.
7. **Progress dashboard** — streak, XP, accuracy, 7-day activity chart, quiz history.
8. **PiNet-friendly landing** — decks and a sample quiz are browsable with no
   sign-in wall; auth is only needed for saving streaks/progress and payments.
9. **Privacy policy** at `/privacy`; original logo and preview images in `public/`.

## Stack

Next.js 16 (App Router) + React 19 + TypeScript · Vercel hosting · Firebase
Firestore (optional sync) · Gemini API (optional) · Pi JavaScript SDK
(`https://sdk.minepi.com/pi-sdk.js`, no npm package).

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # vitest unit tests
npm run build    # production build
```

## Environment variables (all optional — the app works with none set)

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Live AI tutor. Without it, the tutor uses the labelled fallback. |
| `PI_SERVER_API_KEY` | Pi Platform Server API Key (from the Developer Web Console). Required for real Pi sign-in verification and real Pi payments. Server-only — never in client code. |
| `NEXT_PUBLIC_PI_SANDBOX` | `true` (default) for sandbox development, `false` in production. |
| `NEXT_PUBLIC_FIREBASE_*` | Firebase keys. When set, progress syncs to Firestore; otherwise progress lives in the browser's localStorage. |

## Pi Next submission checklist

- [x] Public repo + LICENSE + setup instructions (this repo)
- [x] English name, original logo, description, preview images (`public/`)
- [x] Privacy policy (`/privacy`)
- [x] Pi Authentication + Pi payments integrated
- [x] Demo video ≤ 3 min (to record; script in `docs/demo-video-script.md`)
- [ ] Register in the Developer Web Console under the Hackathon tab — needs the
      developer's Pi account (Pi Browser + KYC)
- [ ] PiNet subdomain — needs the app listed first (KYC + review)
- [ ] Final submission in the Developer Web Console by Jan 5, 2027, 11:59 PM PST

## Honest limits

- Pi sign-in, real Pi payments, app registration, KYC/listing and PiNet all need
  a Pi account, which only the developer can create (Pi Browser on their phone).
  Until then the app runs in sandbox mode and reports that state honestly.
- The tutor's fallback answers are deterministic study-guide content, labelled as
  such in the UI and the API response.
- Solo eligibility, prize payout to Pakistan, KYC processing time and the Midpoint
  submission date are not stated on the official Pi Next page — see the research
  brief in `../research/winner-patterns-and-build-plan.md`.

## License

MIT — see `LICENSE`.
