import { NextResponse } from "next/server";
import { getStorageInfo } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const info = await getStorageInfo();
  return NextResponse.json({
    status: "healthy",
    app: "Friendzone API",
    runtime: "nextjs",
    storage_mode: info.storageMode,
    pgvector: info.hasPgvector,
    version: "1.0.0",
  });
}
