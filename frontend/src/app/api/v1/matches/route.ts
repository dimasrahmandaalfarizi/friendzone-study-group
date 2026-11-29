import { getAuthUserId } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/response";
import { getMatchesForUser } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const userId = await getAuthUserId(req);
  if (!userId) return fail("Unauthorized", 401);

  try {
    const matches = await getMatchesForUser(userId);
    return ok(matches);
  } catch (err: any) {
    return fail(err?.message || "Failed to load matches", 500);
  }
}
