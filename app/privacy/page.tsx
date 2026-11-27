export default function PrivacyPage() {
  return (
    <>
      <h1 className="section-title" style={{ marginTop: 0 }}>
        Privacy Policy
      </h1>
      <p className="section-sub">Last updated: 27 November 2026. StudyStreak is built for the Pi Next Hackathon.</p>

      <div className="card">
        <h3>What StudyStreak collects</h3>
        <p>
          <strong>Pi account details.</strong> When you sign in with Pi, we receive your Pi
          username and Pi user ID so we can save your streak, XP and quiz history. We do
          not ask for your email address or phone number.
        </p>
        <p>
          <strong>Study activity.</strong> Your quiz results, tutor messages count,
          flashcard reviews, streak days and Premium status. This is what the app needs
          to show your progress.
        </p>
        <p>
          <strong>Payment records.</strong> When you pay for Premium with Pi, we record
          the Pi payment ID and transaction ID so we can confirm the payment and activate
          Premium. We never see or store your Pi wallet passphrase.
        </p>
        <h3>How your data is stored</h3>
        <p>
          By default your progress is stored only in your own browser (localStorage) on
          your device. If cloud sync is enabled, your progress is also stored in Firebase
          Firestore under your Pi user ID. No data is sold, and no data is shared with
          advertisers.
        </p>
        <h3>What we do not collect</h3>
        <p>
          We do not collect email addresses, phone numbers, precise location, or any
          payment method other than Pi. Sign-in is Pi Authentication only — there is no
          email or third-party login.
        </p>
        <h3>Your choices</h3>
        <p>
          You can clear your on-device progress at any time by clearing this site&apos;s
          data in your browser. Signing out of Pi stops new activity being saved to your
          Pi account. To ask for your cloud-synced data to be deleted, contact the
          developer through the Pi Next Hackathon submission page.
        </p>
        <h3>Children</h3>
        <p>
          StudyStreak is a general study app. It is not directed at children under 13,
          and we do not knowingly collect data from them.
        </p>
        <h3>Changes</h3>
        <p>
          If this policy changes, the “last updated” date above will change and the new
          version will apply from that date.
        </p>
      </div>
    </>
  );
}
