import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, parseLpLang, resolveLpLocale } from "./lib/lpLocale";
import { getRuntimeConfig, isAllowedOrigin } from "./lib/runtimeConfig";
import { verifySessionToken } from "./lib/sessionToken";

// Cookie name must match SESSION_COOKIE in app/lib/server/auth.ts
const SESSION_COOKIE = "aiment_dev_session";

const ADMIN_IDS = new Set(
  (process.env.ADMIN_USER_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean),
);

type BucketState = {
  count: number;
  resetAt: number;
};

const rateLimitStore = new Map<string, BucketState>();

function getClientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }

  return request.headers.get("x-real-ip") ?? "unknown";
}

function getRateLimitMax(pathname: string, config: ReturnType<typeof getRuntimeConfig>) {
  if (pathname.startsWith("/api/auth/")) return config.authRateLimitMax;
  if (pathname.startsWith("/api/reservations")) return config.reservationRateLimitMax;
  return config.rateLimitMax;
}

function applyCorsHeaders(response: NextResponse, origin: string | null) {
  if (!origin) return response;

  response.headers.set("Access-Control-Allow-Origin", origin);
  response.headers.set("Access-Control-Allow-Credentials", "true");
  response.headers.set("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  response.headers.set("Vary", "Origin");
  return response;
}

function checkRateLimit(request: NextRequest, config: ReturnType<typeof getRuntimeConfig>) {
  const now = Date.now();
  const pathname = request.nextUrl.pathname;
  const key = `${getClientIp(request)}:${pathname}:${request.method}`;
  const existing = rateLimitStore.get(key);

  if (!existing || existing.resetAt <= now) {
    const nextState = { count: 1, resetAt: now + config.rateLimitWindowMs };
    rateLimitStore.set(key, nextState);
    return { allowed: true, remaining: getRateLimitMax(pathname, config) - 1, resetAt: nextState.resetAt };
  }

  const max = getRateLimitMax(pathname, config);
  if (existing.count >= max) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  rateLimitStore.set(key, existing);
  return { allowed: true, remaining: Math.max(0, max - existing.count), resetAt: existing.resetAt };
}

/** /lp の URL はそのままで、見る人の言語に合う LP を出す */
function serveLandingPage(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get("lang");
  const locale = resolveLpLocale({
    lang,
    cookie: request.cookies.get(LOCALE_COOKIE)?.value,
    acceptLanguage: request.headers.get("accept-language"),
  });

  let response = NextResponse.next();
  if (locale === "tw") {
    const url = request.nextUrl.clone();
    url.pathname = "/lp/tw";
    response = NextResponse.rewrite(url);
  }
  if (parseLpLang(lang)) {
    response.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 31_536_000, sameSite: "lax" });
  }
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/lp") return serveLandingPage(request);

  // Admin route protection — UX-layer redirect only.
  // Handler and DAL each independently verify admin identity — see CVE-2025-29927.
  if (pathname.startsWith("/admin")) {
    if (ADMIN_IDS.size > 0) {
      const userId = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
      if (!userId || !ADMIN_IDS.has(userId)) {
        return NextResponse.redirect(new URL("/", request.url));
      }
    }
    return NextResponse.next();
  }

  const config = getRuntimeConfig();
  const origin = request.headers.get("origin");

  if (!isAllowedOrigin(origin, config)) {
    return NextResponse.json({ error: "Origin is not allowed" }, { status: 403 });
  }

  if (request.method === "OPTIONS") {
    return applyCorsHeaders(new NextResponse(null, { status: 204 }), origin);
  }

  // E2E（ローカルのファイルストア）では多数のリクエストを連続実行するため
  // レート制限を無効化する。本番では E2E が未設定なので影響しない。
  if (process.env.E2E === "1") {
    return applyCorsHeaders(NextResponse.next(), origin);
  }

  const result = checkRateLimit(request, config);
  if (!result.allowed) {
    const response = NextResponse.json(
      { error: "Too many requests" },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000))),
        },
      },
    );
    response.headers.set("X-RateLimit-Remaining", "0");
    response.headers.set("X-RateLimit-Reset", String(result.resetAt));
    return applyCorsHeaders(response, origin);
  }

  const response = NextResponse.next();
  response.headers.set("X-RateLimit-Remaining", String(result.remaining));
  response.headers.set("X-RateLimit-Reset", String(result.resetAt));
  return applyCorsHeaders(response, origin);
}

export const config = {
  matcher: ["/lp", "/admin/:path*", "/api/:path*"],
};
