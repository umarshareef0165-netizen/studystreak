import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "./providers";
import { Header } from "./components";

export const metadata: Metadata = {
  title: "StudyStreak — AI Study Buddy for Pi",
  description:
    "A daily AI study companion for Pi Pioneers: ask the tutor anything, take a daily quiz, review flashcards and keep your streak alive. Premium unlocks with Pi.",
  openGraph: {
    title: "StudyStreak — AI Study Buddy for Pi",
    description:
      "Ask the tutor anything, take a daily quiz, review flashcards and keep your streak alive. Built for the Pi Next Hackathon.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/logo.svg" type="image/svg+xml" />
        {/* Pi JavaScript SDK — Pi Browser does not inject window.Pi; the app must load it. */}
        <script src="https://sdk.minepi.com/pi-sdk.js" async />
      </head>
      <body>
        <AppProvider>
          <Header />
          <main>{children}</main>
          <footer className="site-footer">
            <div className="footer-inner">
              <span>
                <strong>StudyStreak</strong> — AI Study Buddy for Pi. Built for the Pi Next
                Hackathon. Pi sign-in and Pi payments only.
              </span>
              <span>
                <a href="/privacy">Privacy Policy</a>
                {" · "}
                <a href="https://minepi.com/pi-next/">Pi Next Hackathon</a>
              </span>
            </div>
          </footer>
        </AppProvider>
      </body>
    </html>
  );
}
