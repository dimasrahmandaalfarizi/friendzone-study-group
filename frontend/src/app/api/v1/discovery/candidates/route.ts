import { getAuthUserId } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/response";
import { getCandidateDeck } from "@/lib/server/store";
import { StudyMode } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const userId = await getAuthUserId(req);
  if (!userId) return fail("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const scopeCampus = searchParams.get("scope") === "campus";
  const mode = (searchParams.get("mode") || "BOTH") as StudyMode;

  try {
    const candidates = await getCandidateDeck(userId, scopeCampus, mode);
    return ok(candidates);
  } catch (err: any) {
    return fail(err?.message || "Failed to load candidates", 500);
  }
}
