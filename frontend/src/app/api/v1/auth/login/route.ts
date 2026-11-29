import { fail, ok } from "@/lib/server/response";
import { loginUser } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.email || !body?.password) {
      return fail("Email dan kata sandi wajib diisi", 400);
    }
    const resp = await loginUser(body.email, body.password);
    return ok(resp);
  } catch (err: any) {
    return fail(err?.message || "Email atau kata sandi tidak sesuai", 401);
  }
}
