import { fail, ok } from "@/lib/server/response";
import { getRecentGlobalMessages } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const messages = await getRecentGlobalMessages(50);
    return ok(messages);
  } catch (err: any) {
    return fail(err?.message || "Failed to load global messages", 500);
  }
}
