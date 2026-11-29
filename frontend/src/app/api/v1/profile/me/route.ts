import { getAuthUserId } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/response";
import { getUserById, updateUserProfile } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const userId = await getAuthUserId(req);
  if (!userId) return fail("Unauthorized", 401);

  const user = await getUserById(userId);
  if (!user) return fail("User not found", 404);
  return ok(user);
}

export async function PUT(req: Request) {
  const userId = await getAuthUserId(req);
  if (!userId) return fail("Unauthorized", 401);

  try {
    const body = await req.json();
    const updated = await updateUserProfile(userId, body);
    if (!updated) return fail("User not found", 404);
    return ok(updated);
  } catch (err: any) {
    return fail(err?.message || "Gagal memperbarui profil", 500);
  }
}
