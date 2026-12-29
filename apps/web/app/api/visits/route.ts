import { NextResponse } from "next/server";
import { resolveSessionUser } from "@/app/lib/server/auth";
import { isUserAdmin } from "@/app/lib/server/aimentStore";
import { trackVisit } from "@/app/lib/server/traffic";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BOT = /bot|crawler|spider|preview|facebookexternalhit|headlesschrome/i;

/** POST /api/visits { source } — ページを開いた記録。検索ロボットと管理者は数えない */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { source?: unknown } | null;
  if (!BOT.test(request.headers.get("user-agent") ?? "")) {
    const user = await resolveSessionUser().catch(() => null);
    if (!user || !isUserAdmin(user.id)) await trackVisit(body?.source);
  }
  return new NextResponse(null, { status: 204 });
}
