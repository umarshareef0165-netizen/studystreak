"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ensurePiSdk, signInWithPi, type PiStatus, type PiUser } from "@/lib/pi";
import {
  defaultProgress,
  loadProgress,
  loadProgressWithRemote,
  saveProgress,
  type UserProgress,
} from "@/lib/store";

interface AppState {
  piUser: PiUser | null;
  piStatus: PiStatus;
  piMessage: string | null;
  signIn: () => Promise<void>;
  signOut: () => void;
  progress: UserProgress;
  updateProgress: (fn: (p: UserProgress) => UserProgress) => void;
  setProgress: (p: UserProgress) => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [piUser, setPiUser] = useState<PiUser | null>(null);
  const [piStatus, setPiStatus] = useState<PiStatus>("loading");
  const [piMessage, setPiMessage] = useState<string | null>(null);
  const [progress, setProgressState] = useState<UserProgress>(() => defaultProgress());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setProgressState(loadProgress());
    setHydrated(true);
    ensurePiSdk().then((pi) => setPiStatus(pi ? "ready" : "unavailable"));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveProgress(progress, piUser?.uid ?? null);
  }, [progress, hydrated, piUser]);

  const signIn = useCallback(async () => {
    setPiMessage(null);
    const result = await signInWithPi();
    if (result.ok) {
      setPiUser(result.user);
      const merged = await loadProgressWithRemote(result.user.uid);
      setProgressState(merged);
      setPiMessage(`Signed in as ${result.user.username}.`);
    } else {
      setPiMessage(result.message);
    }
  }, []);

  const signOut = useCallback(() => {
    setPiUser(null);
    setPiMessage("Signed out. Your progress stays saved on this device.");
  }, []);

  const updateProgress = useCallback((fn: (p: UserProgress) => UserProgress) => {
    setProgressState((prev) => fn(prev));
  }, []);

  const setProgress = useCallback((p: UserProgress) => {
    setProgressState(p);
  }, []);

  const value = useMemo<AppState>(
    () => ({
      piUser,
      piStatus,
      piMessage,
      signIn,
      signOut,
      progress,
      updateProgress,
      setProgress,
    }),
    [piUser, piStatus, piMessage, signIn, signOut, progress, updateProgress, setProgress],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
