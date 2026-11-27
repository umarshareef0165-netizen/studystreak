import { NextResponse } from "next/server";
import { dailyQuiz, QUIZ_TOPICS, type QuizTopic } from "@/lib/content";
import { utcDay } from "@/lib/streak";

/**
 * POST /api/quiz — { topic, date? }
 * Deterministic daily quiz: the same 5 questions for everyone on a given
 * UTC day. Answers are verified seed content, never generated on the fly.
 */
export async function POST(req: Request) {
  let body: { topic?: unknown; date?: unknown } = {};
  try {
    body = (await req.json()) as { topic?: unknown; date?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const topic = typeof body.topic === "string" ? body.topic : "";
  if (!(QUIZ_TOPICS as readonly string[]).includes(topic)) {
    return NextResponse.json(
      { error: `Unknown topic. Use one of: ${QUIZ_TOPICS.join(", ")}.` },
      { status: 400 },
    );
  }
  const date =
    typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : utcDay();
  const questions = dailyQuiz(topic as QuizTopic, date);
  return NextResponse.json({ topic, date, questions });
}
