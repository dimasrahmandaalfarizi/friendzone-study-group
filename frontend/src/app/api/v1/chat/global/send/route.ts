import { getAuthUserId } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/response";
import { saveGlobalMessage } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const userId = await getAuthUserId(req);
  if (!userId) return fail("Silakan login terlebih dahulu untuk mengirim pesan", 401);

  try {
    const body = await req.json();
    const text = String(body?.message || "").trim();
    if (!text || text.length > 1000) {
      return fail("Pesan harus antara 1 sampai 1000 karakter", 400);
    }
    const created = await saveGlobalMessage(userId, text);
    return ok(created, 201);
  } catch (err: any) {
    return fail(err?.message || "Gagal mengirim pesan", 500);
  }
}
