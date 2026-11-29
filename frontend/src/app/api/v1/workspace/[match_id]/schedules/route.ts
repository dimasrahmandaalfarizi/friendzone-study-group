import { getAuthUserId } from "@/lib/server/auth";
import { fail, ok } from "@/lib/server/response";
import { createSchedule, getSchedules } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { match_id: string } }
) {
  try {
    const list = await getSchedules(params.match_id);
    return ok(list);
  } catch (err: any) {
    return fail(err?.message || "Failed to load schedules", 500);
  }
}

export async function POST(
  req: Request,
  { params }: { params: { match_id: string } }
) {
  const userId = await getAuthUserId(req);
  if (!userId) return fail("Unauthorized", 401);

  try {
    const body = await req.json();
    if (!body?.title || !body?.scheduled_at || !body?.study_mode) {
      return fail("title, scheduled_at, and study_mode are required", 400);
    }
    const created = await createSchedule({
      match_id: params.match_id,
      created_by: userId,
      title: body.title,
      scheduled_at: body.scheduled_at,
      study_mode: body.study_mode,
      location: body.location,
    });
    return ok(created, 201);
  } catch (err: any) {
    return fail(err?.message || "Failed to create schedule", 500);
  }
}
