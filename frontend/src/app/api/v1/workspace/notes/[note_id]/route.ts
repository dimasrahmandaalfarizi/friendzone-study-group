import { getAuthUserId } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/response";
import { updateNote } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function PUT(
  req: Request,
  { params }: { params: { note_id: string } }
) {
  const userId = await getAuthUserId(req);
  if (!userId) return fail("Unauthorized", 401);

  try {
    const body = await req.json();
    const updated = await updateNote(
      params.note_id,
      body.title || "Catatan Belajar Bersama",
      Array.isArray(body.content) ? body.content : [],
      userId
    );
    if (!updated) return fail("Note not found", 404);
    return ok(updated);
  } catch (err: any) {
    return fail(err?.message || "Failed to update note", 500);
  }
}
