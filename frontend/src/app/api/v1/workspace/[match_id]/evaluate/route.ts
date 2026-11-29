import { getAuthUserId } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/response";
import { submitEvaluation } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function POST(
  req: Request,
  { params }: { params: { match_id: string } }
) {
  const userId = await getAuthUserId(req);
  if (!userId) return fail("Unauthorized", 401);

  try {
    const body = await req.json();
    if (
      !body?.evaluated_user_id ||
      !body?.session_duration_minutes ||
      !body?.topics_covered ||
      !body?.rating_score
    ) {
      return fail("Incomplete evaluation fields", 400);
    }
    await submitEvaluation({
      match_id: params.match_id,
      evaluator_id: userId,
      evaluated_user_id: body.evaluated_user_id,
      session_duration_minutes: Number(body.session_duration_minutes),
      topics_covered: body.topics_covered,
      rating_score: Number(body.rating_score),
      feedback_tags: Array.isArray(body.feedback_tags)
        ? body.feedback_tags
        : [],
    });
    return ok({ message: "Study evaluation submitted successfully" });
  } catch (err: any) {
    return fail(err?.message || "Failed to submit evaluation", 500);
  }
}
