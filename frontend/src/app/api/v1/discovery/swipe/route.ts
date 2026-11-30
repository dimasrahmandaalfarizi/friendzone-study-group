import { getAuthUserId } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/response";
import { recordSwipe } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const userId = await getAuthUserId(req);
  if (!userId) return fail("Unauthorized", 401);

  try {
    const body = await req.json();
    if (!body?.target_id || !body?.direction) {
      return fail("target_id and direction are required", 400);
    }
    const result = await recordSwipe(userId, body.target_id, body.direction);
    return ok(result);
  } catch (err: any) {
    return fail(err?.message || "Failed to record swipe", 500);
  }
}
