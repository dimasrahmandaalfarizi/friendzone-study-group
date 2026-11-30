import { fail, ok } from "@/lib/server/response";
import { googleLoginUser } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.email || !body?.name) {
      return fail("Email dan nama wajib diisi", 400);
    }
    const resp = await googleLoginUser(body);
    return ok(resp);
  } catch (err: any) {
    return fail(err?.message || "Gagal masuk via akun Google/Demo", 500);
  }
}
