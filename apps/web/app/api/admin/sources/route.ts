import { NextResponse } from "next/server";
import { requireAdminUser } from "@/app/lib/server/auth";
import { summarizeSources } from "@/app/lib/server/trafficStore";
import { adminErrorResponse } from "../sessions/adminErrorResponse";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/admin/sources?days=7 — 集客経路ごとの人数(管理者のみ)。days がなければ全期間 */
export async function GET(request: Request) {
  try {
    await requireAdminUser();
    const days = Number(new URL(request.url).searchParams.get("days"));
    const since =
      Number.isInteger(days) && days > 0 && days <= 3650
        ? new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
        : undefined;
    return NextResponse.json({ sources: await summarizeSources(since) });
  } catch (error) {
    return adminErrorResponse(error, "Failed to load sources");
  }
}
