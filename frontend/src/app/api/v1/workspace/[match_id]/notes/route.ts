import { getAuthUserId } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/response";
import { getOrCreateNote } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: { match_id: string } }
) {
  const userId = await getAuthUserId(req);
  if (!userId) return fail("Unauthorized", 401);

  try {
    const note = await getOrCreateNote(params.match_id, userId);
    return ok(note);
  } catch (err: any) {
    return fail(err?.message || "Failed to load notes", 500);
  }
}
