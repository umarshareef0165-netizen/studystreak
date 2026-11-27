/**
 * Firestore adapter (optional). Only activates when the Firebase env vars are
 * set AND a Pi user id is available. Until then every function is a no-op and
 * the app runs entirely on localStorage (see lib/store.ts).
 */
import type { UserProgress } from "./store";

export function isFirestoreConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  );
}

async function getDb() {
  const { initializeApp, getApps } = await import("firebase/app");
  const { getFirestore } = await import("firebase/firestore");
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY as string,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN as string,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID as string,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID as string,
  };
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
  return getFirestore(app);
}

export async function syncProgressToFirestore(
  piUid: string,
  progress: UserProgress,
): Promise<void> {
  if (!isFirestoreConfigured()) return;
  const db = await getDb();
  const { doc, setDoc } = await import("firebase/firestore");
  await setDoc(
    doc(db, "users", piUid),
    { ...progress, updatedAt: new Date().toISOString() },
    { merge: true },
  );
}

export async function loadProgressFromFirestore(
  piUid: string,
): Promise<UserProgress | null> {
  if (!isFirestoreConfigured()) return null;
  const db = await getDb();
  const { doc, getDoc } = await import("firebase/firestore");
  const snap = await getDoc(doc(db, "users", piUid));
  if (!snap.exists()) return null;
  const data = snap.data() as Partial<UserProgress>;
  if (typeof data.xp !== "number" || !Array.isArray(data.activeDates)) return null;
  return data as UserProgress;
}
