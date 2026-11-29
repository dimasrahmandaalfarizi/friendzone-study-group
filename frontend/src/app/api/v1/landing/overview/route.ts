import { fail, ok } from "@/lib/server/response";
import { getLandingOverview } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const overview = await getLandingOverview();
    return ok(overview);
  } catch (err: any) {
    return fail(err?.message || "Failed to load landing overview", 500);
  }
}
