import { fail, ok } from "@/lib/server/response";
import { registerUser } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.email || !body?.password || !body?.full_name) {
      return fail("Mohon lengkapi nama lengkap, email, dan kata sandi", 400);
    }
    if (String(body.password).length < 6) {
      return fail("Kata sandi minimal 6 karakter", 400);
    }
    const resp = await registerUser({
      email: body.email,
      password: body.password,
      full_name: body.full_name,
      university: body.university || 'UPN "Veteran" Jawa Timur',
      faculty: body.faculty || "",
      major: body.major || "Belum Dikalibrasi",
      semester: Number(body.semester || 3),
    });
    return ok(resp, 201);
  } catch (err: any) {
    return fail(err?.message || "Gagal mendaftar akun", 400);
  }
}
