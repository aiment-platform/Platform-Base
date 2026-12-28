import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NO_SOURCE, normalizeSource } from "@/lib/trafficSource";
import { addTrafficEvent, findSource } from "./trafficStore";

/**
 * 集客経路の記録の入口。印は Cookie に覚えておき、あとの登録・予約に結びつける。
 * 記録に失敗しても、登録・予約・入室そのものは止めない。
 */
const VISITOR_COOKIE = "aiment_visitor";
const SOURCE_COOKIE = "aiment_source";
const MAX_AGE_SECONDS = 90 * 24 * 60 * 60;

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE_SECONDS,
} as const;

async function safely(work: () => Promise<void>) {
  try {
    await work();
  } catch (error) {
    console.error("[traffic] failed to record", error);
  }
}

async function sourceFromCookie() {
  return normalizeSource((await cookies()).get(SOURCE_COOKIE)?.value);
}

const now = () => new Date().toISOString();

/** 印つきのリンクを後から踏んだら、新しい印に置き換える。印なしで来ても、前の印は消さない */
export function trackVisit(rawSource: unknown) {
  return safely(async () => {
    const source = normalizeSource(rawSource);
    const jar = await cookies();
    const visitorId = jar.get(VISITOR_COOKIE)?.value || randomUUID();
    jar.set(VISITOR_COOKIE, visitorId, COOKIE_OPTIONS);
    if (source !== NO_SOURCE) jar.set(SOURCE_COOKIE, source, COOKIE_OPTIONS);
    await addTrafficEvent({ kind: "visit", subject: visitorId, scope: source, source, createdAt: now() });
  });
}

export function trackSignup(userId: string) {
  return safely(async () => {
    await addTrafficEvent({ kind: "signup", subject: userId, scope: "", source: await sourceFromCookie(), createdAt: now() });
  });
}

/** 発言の席の予約。この端末に印がなければ、登録したときの印を使う */
export function trackReservation(userId: string, sessionId: string) {
  return safely(async () => {
    const source = (await sourceFromCookie()) || (await findSource("signup", userId, "")) || NO_SOURCE;
    await addTrafficEvent({ kind: "reserve", subject: userId, scope: sessionId, source, createdAt: now() });
  });
}

/** 配信中の枠に、参加者として入室した。経路は予約のときのものを引き継ぐ */
export function trackJoin(userId: string, sessionId: string) {
  return safely(async () => {
    const source = (await findSource("reserve", userId, sessionId)) ?? NO_SOURCE;
    await addTrafficEvent({ kind: "join", subject: userId, scope: sessionId, source, createdAt: now() });
  });
}
