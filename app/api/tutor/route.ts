import { NextResponse } from "next/server";
import { fallbackTutorAnswer, detectSubject } from "@/lib/tutor";

export const runtime = "nodejs";

/**
 * POST /api/tutor — { message }
 * Live path: Gemini (only when GEMINI_API_KEY is set). Default path: the
 * deterministic, labelled fallback. The response always says which one
 * answered, so a fallback is never presented as live AI.
 */
export async function POST(req: Request) {
  let body: { message?: unknown } = {};
  try {
    body = (await req.json()) as { message?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }
  if (message.length > 1000) {
    return NextResponse.json({ error: "Message is too long (max 1000 characters)." }, { status: 400 });
  }

  const subject = detectSubject(message);
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are a friendly, precise study tutor for a student. Subject area: ${subject}. Answer the student's question clearly and concisely, in plain language. Include one short worked example or a quick practice question at the end. Keep the answer under 180 words. Do not invent facts you are unsure about — say so instead.\n\nStudent question: ${message}`,
                  },
                ],
              },
            ],
            generationConfig: { maxOutputTokens: 600, temperature: 0.4 },
          }),
          signal: controller.signal,
        },
      );
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
        if (text) {
          return NextResponse.json({ answer: text, source: "gemini", subject });
        }
      }
      // Any live failure falls through to the labelled fallback below.
    } catch {
      // Fall through to fallback.
    }
  }

  const fallback = fallbackTutorAnswer(message);
  return NextResponse.json({ answer: fallback.answer, source: "fallback", subject: fallback.subject });
}
