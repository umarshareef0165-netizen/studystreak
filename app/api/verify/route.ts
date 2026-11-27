import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * POST /api/verify — { accessToken }
 * Verifies a Pi sign-in server-side via the Pi Platform API (GET /me with
 * the user's access token as a Bearer token). The client never trusts the
 * SDK payload alone.
 */
export async function POST(req: Request) {
  let body: { accessToken?: unknown } = {};
  try {
    body = (await req.json()) as { accessToken?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const accessToken = typeof body.accessToken === "string" ? body.accessToken : "";
  if (!accessToken) {
    return NextResponse.json({ error: "accessToken is required." }, { status: 400 });
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch("https://api.minepi.com/v2/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      return NextResponse.json(
        { error: "Pi could not verify this sign-in. Please try signing in again." },
        { status: 401 },
      );
    }
    const data = (await res.json()) as { uid: string; username: string };
    if (!data.uid || !data.username) {
      return NextResponse.json({ error: "Pi returned an incomplete user profile." }, { status: 502 });
    }
    return NextResponse.json({ uid: data.uid, username: data.username });
  } catch {
    return NextResponse.json(
      { error: "Could not reach the Pi Platform API. Please try again." },
      { status: 502 },
    );
  }
}
