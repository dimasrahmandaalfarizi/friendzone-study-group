import { getAuthUserId } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/response";
import { getProfileMomentum } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const userId = await getAuthUserId(req);
  if (!userId) return fail("Unauthorized", 401);

  try {
    const momentum = await getProfileMomentum(userId);
    return ok(momentum);
  } catch (err: any) {
    return fail(err?.message || "Gagal memuat statistik 14 hari", 500);
  }
}
