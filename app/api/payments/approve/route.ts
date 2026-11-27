import { NextResponse } from "next/server";

export const runtime = "nodejs";

const PI_API_BASE = "https://api.minepi.com/v2";

function serverKey(): string | null {
  return process.env.PI_SERVER_API_KEY ?? null;
}

/**
 * POST /api/payments/approve — { paymentId }
 * Step 2 of the Pi payment handshake: approve the payment server-side with
 * the Server API Key (never in client code). Without the key this returns
 * 503 with an honest error instead of pretending the payment worked.
 */
export async function POST(req: Request) {
  const key = serverKey();
  if (!key) {
    return NextResponse.json(
      { error: "Pi payments are not configured yet: the Pi Server API Key is missing on the server." },
      { status: 503 },
    );
  }
  let body: { paymentId?: unknown } = {};
  try {
    body = (await req.json()) as { paymentId?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const paymentId = typeof body.paymentId === "string" ? body.paymentId : "";
  if (!paymentId) {
    return NextResponse.json({ error: "paymentId is required." }, { status: 400 });
  }
  try {
    const res = await fetch(`${PI_API_BASE}/payments/${encodeURIComponent(paymentId)}/approve`, {
      method: "POST",
      headers: { Authorization: `Key ${key}` },
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return NextResponse.json(
        { error: `Pi refused to approve this payment (${res.status}). ${detail}`.trim() },
        { status: 502 },
      );
    }
    return NextResponse.json({ approved: true, paymentId });
  } catch {
    return NextResponse.json({ error: "Could not reach the Pi Platform API." }, { status: 502 });
  }
}
