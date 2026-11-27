/**
 * Pi SDK wrapper (client-side).
 * Loads the official Pi JavaScript SDK from https://sdk.minepi.com/pi-sdk.js
 * (no npm package exists). Pi.init is called with sandbox:true in development.
 *
 * Mainnet rules honoured here: Pi Authentication is the ONLY login method and
 * Pi is the ONLY payment method. No email/Google/other login exists anywhere
 * in this app. If window.Pi is absent (not in Pi Browser and the SDK did not
 * load), every function reports that honestly instead of inventing a login.
 */

export type PiStatus = "loading" | "ready" | "unavailable";

export interface PiUser {
  uid: string;
  username: string;
  accessToken: string;
}

export interface PiPaymentResult {
  status: "completed" | "cancelled" | "error";
  paymentId?: string;
  txid?: string;
  message?: string;
}

interface PiAuthResult {
  accessToken: string;
  user: { uid: string; username: string };
}

interface PiPaymentCallbacks {
  onReadyForServerApproval: (paymentId: string) => void;
  onReadyForServerCompletion: (paymentId: string, txid: string) => void;
  onCancel: (paymentId: string) => void;
  onError: (error: Error, payment?: { identifier: string }) => void;
}

interface PiSdk {
  init: (config: { version: string; sandbox?: boolean }) => void;
  authenticate: (
    scopes: string[],
    onIncompletePaymentFound: (payment: { identifier: string; transaction: { txid: string } | null }) => void,
  ) => Promise<PiAuthResult>;
  createPayment: (
    data: { amount: number; memo: string; metadata: Record<string, unknown> },
    callbacks: PiPaymentCallbacks,
  ) => void;
}

declare global {
  interface Window {
    Pi?: PiSdk;
  }
}

const SDK_URL = "https://sdk.minepi.com/pi-sdk.js";

export function isSandbox(): boolean {
  return process.env.NEXT_PUBLIC_PI_SANDBOX !== "false";
}

let sdkPromise: Promise<PiSdk | null> | null = null;

/** Load the Pi SDK script and initialise it. Resolves null when unavailable. */
export function ensurePiSdk(): Promise<PiSdk | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.Pi) {
    try {
      window.Pi.init({ version: "2.0", sandbox: isSandbox() });
    } catch {
      /* init is idempotent in practice; a second init throwing is non-fatal */
    }
    return Promise.resolve(window.Pi);
  }
  if (sdkPromise) return sdkPromise;
  sdkPromise = new Promise((resolve) => {
    const existing = document.querySelector(`script[src="${SDK_URL}"]`);
    if (existing) {
      const check = window.setInterval(() => {
        if (window.Pi) {
          window.clearInterval(check);
          try {
            window.Pi.init({ version: "2.0", sandbox: isSandbox() });
          } catch {
            /* ignore */
          }
          resolve(window.Pi);
        }
      }, 200);
      window.setTimeout(() => {
        window.clearInterval(check);
        resolve(window.Pi ?? null);
      }, 10000);
      return;
    }
    const script = document.createElement("script");
    script.src = SDK_URL;
    script.async = true;
    script.onload = () => {
      if (window.Pi) {
        try {
          window.Pi.init({ version: "2.0", sandbox: isSandbox() });
        } catch {
          /* ignore */
        }
        resolve(window.Pi);
      } else {
        resolve(null);
      }
    };
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
    window.setTimeout(() => resolve(window.Pi ?? null), 10000);
  });
  return sdkPromise;
}

/**
 * Sign in with Pi. Returns the verified user, or an honest error.
 * Verification happens server-side via /api/verify (Platform API GET /me);
 * the client never trusts the SDK payload alone.
 */
export async function signInWithPi(): Promise<
  | { ok: true; user: PiUser }
  | { ok: false; reason: "no-pi" | "cancelled" | "verify-failed" | "error"; message: string }
> {
  const pi = await ensurePiSdk();
  if (!pi) {
    return {
      ok: false,
      reason: "no-pi",
      message:
        "Pi is not available in this browser. Open StudyStreak in Pi Browser (or the Pi Developer Portal sandbox) to sign in with Pi.",
    };
  }
  try {
    const auth = await pi.authenticate(["username", "payments"], (payment) => {
      // An incomplete payment (submitted on-chain, not completed server-side)
      // is handled by completing it against the payment itself, not the user.
      // We surface it so the payment flow can finish it via /api/payments/complete.
      void completeIncompletePayment(payment.identifier, payment.transaction?.txid ?? null);
    });
    const res = await fetch("/api/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken: auth.accessToken }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        ok: false,
        reason: "verify-failed",
        message:
          (data as { error?: string }).error ??
          "Pi sign-in could not be verified on the server. The Pi Server API Key is not configured yet.",
      };
    }
    const data = (await res.json()) as { uid: string; username: string };
    return {
      ok: true,
      user: { uid: data.uid, username: data.username, accessToken: auth.accessToken },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sign-in failed.";
    if (/cancel/i.test(message)) {
      return { ok: false, reason: "cancelled", message: "Pi sign-in was cancelled." };
    }
    return { ok: false, reason: "error", message };
  }
}

async function completeIncompletePayment(paymentId: string, txid: string | null): Promise<void> {
  if (!txid) return;
  try {
    await fetch("/api/payments/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId, txid }),
    });
  } catch {
    /* best-effort; the payment can be completed on the next sign-in */
  }
}

export interface PremiumPlan {
  amount: number;
  memo: string;
  metadata: Record<string, unknown>;
}

export const PREMIUM_WEEKLY: PremiumPlan = {
  amount: 1,
  memo: "StudyStreak Premium — 1 week",
  metadata: { feature: "premium", plan: "weekly" },
};

/**
 * Start a Pi payment for premium. The full handshake runs through the
 * server Route Handlers (/api/payments/approve and /api/payments/complete)
 * so the Server API Key never touches client code.
 */
export async function payWithPi(plan: PremiumPlan = PREMIUM_WEEKLY): Promise<PiPaymentResult> {
  const pi = await ensurePiSdk();
  if (!pi) {
    return {
      status: "error",
      message:
        "Pi payments need Pi Browser. Open StudyStreak in Pi Browser to pay with Pi.",
    };
  }
  return new Promise((resolve) => {
    try {
      pi.createPayment(
        { amount: plan.amount, memo: plan.memo, metadata: plan.metadata },
        {
          onReadyForServerApproval: (paymentId: string) => {
            fetch("/api/payments/approve", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId }),
            }).catch(() => {
              resolve({
                status: "error",
                paymentId,
                message: "The payment could not be approved by the server.",
              });
            });
          },
          onReadyForServerCompletion: (paymentId: string, txid: string) => {
            fetch("/api/payments/complete", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId, txid }),
            })
              .then((res) => {
                if (res.ok) resolve({ status: "completed", paymentId, txid });
                else
                  resolve({
                    status: "error",
                    paymentId,
                    txid,
                    message: "The payment could not be completed by the server.",
                  });
              })
              .catch(() =>
                resolve({
                  status: "error",
                  paymentId,
                  txid,
                  message: "The payment could not be completed by the server.",
                }),
              );
          },
          onCancel: (paymentId: string) =>
            resolve({ status: "cancelled", paymentId, message: "Payment cancelled." }),
          onError: (error: Error, payment?: { identifier: string }) =>
            resolve({
              status: "error",
              paymentId: payment?.identifier,
              message: error.message || "Pi payment failed.",
            }),
        },
      );
    } catch (err) {
      resolve({
        status: "error",
        message: err instanceof Error ? err.message : "Pi payment failed.",
      });
    }
  });
}
