import { NextResponse } from "next/server";

export const runtime = "nodejs";

const PI_API_BASE = "https://api.minepi.com/v2";

function serverKey(): string | null {
  return process.env.PI_SERVER_API_KEY ?? null;
}

/**
 * POST /api/payments/complete — { paymentId, txid }
 * Step 4 of the Pi payment handshake: complete the payment server-side after
 * the user submits the blockchain transaction. Without the Server API Key
 * this returns 503 with an honest error.
 */
export async function POST(req: Request) {
  const key = serverKey();
  if (!key) {
    return NextResponse.json(
      { error: "Pi payments are not configured yet: the Pi Server API Key is missing on the server." },
      { status: 503 },
    );
  }
  let body: { paymentId?: unknown; txid?: unknown } = {};
  try {
    body = (await req.json()) as { paymentId?: unknown; txid?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const paymentId = typeof body.paymentId === "string" ? body.paymentId : "";
  const txid = typeof body.txid === "string" ? body.txid : "";
  if (!paymentId || !txid) {
    return NextResponse.json({ error: "paymentId and txid are required." }, { status: 400 });
  }
  try {
    const res = await fetch(`${PI_API_BASE}/payments/${encodeURIComponent(paymentId)}/complete`, {
      method: "POST",
      headers: { Authorization: `Key ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId, txid }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return NextResponse.json(
        { error: `Pi refused to complete this payment (${res.status}). ${detail}`.trim() },
        { status: 502 },
      );
    }
    return NextResponse.json({ completed: true, paymentId, txid });
  } catch {
    return NextResponse.json({ error: "Could not reach the Pi Platform API." }, { status: 502 });
  }
}
