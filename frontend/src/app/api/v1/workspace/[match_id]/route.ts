import { getAuthUserId } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/response";
import { getMatchDetail } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: { match_id: string } }
) {
  const userId = await getAuthUserId(req);
  if (!userId) return fail("Unauthorized", 401);

  try {
    const match = await getMatchDetail(params.match_id);
    if (!match) return fail("Workspace match not found", 404);
    return ok(match);
  } catch (err: any) {
    return fail(err?.message || "Failed to load workspace", 500);
  }
}
