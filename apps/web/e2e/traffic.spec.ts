import { test, expect, request } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { normalizeSource } from "../lib/trafficSource";
import { signup, createSession, reserve, startSession, requestToken, unique } from "./helpers";

type Event = { kind: string; subject: string; scope: string; source: string };

async function eventsOf(subject: string): Promise<Event[]> {
  const raw = await readFile(path.join(process.cwd(), "data", "traffic-store.json"), "utf8");
  return (JSON.parse(raw) as Event[]).filter((e) => e.subject === subject);
}

test.describe("集客経路の記録", () => {
  test("印の表記をそろえ、使えない印は印なしにする", () => {
    expect(normalizeSource(" Threads 0105 ")).toBe("threads-0105");
    expect(normalizeSource("dm-台大日文")).toBe("dm-台大日文");
    expect(normalizeSource("<script>")).toBe("");
    expect(normalizeSource("a".repeat(41))).toBe("");
    expect(normalizeSource(null)).toBe("");
  });

  test("訪問の印が、登録・予約・参加まで引き継がれる", async ({ baseURL }) => {
    const source = unique("e2e").toLowerCase();
    const host = await request.newContext({ baseURL });
    await signup(host, { role: "vtuber" });
    const sessionId = (await createSession(host)).sessionId as string;

    const learner = await request.newContext({ baseURL, userAgent: "Mozilla/5.0 e2e" });
    expect((await learner.post("/api/visits", { data: { source } })).status()).toBe(204);
    // 印なしで開き直しても、前の印は消えない
    await learner.post("/api/visits", { data: { source: null } });
    const user = await signup(learner, { role: "listener" });
    expect((await reserve(learner, sessionId, "speaker")).status()).toBe(201);
    await startSession(host, sessionId);
    // 入り直しても1回だけ数える
    await requestToken(learner, sessionId, "speaker");
    await requestToken(learner, sessionId, "speaker");

    const events = await eventsOf(user.id);
    expect(events.map((e) => e.kind)).toEqual(["signup", "reserve", "join"]);
    expect(events.every((e) => e.source === source)).toBe(true);
    await Promise.all([host.dispose(), learner.dispose()]);
  });

  test("別の端末で予約しても、登録したときの印につながる", async ({ baseURL }) => {
    const source = unique("e2e").toLowerCase();
    const host = await request.newContext({ baseURL });
    await signup(host, { role: "vtuber" });
    const sessionId = (await createSession(host)).sessionId as string;

    const phone = await request.newContext({ baseURL, userAgent: "Mozilla/5.0 e2e" });
    await phone.post("/api/visits", { data: { source } });
    const user = await signup(phone, { role: "listener" });

    const laptop = await request.newContext({ baseURL });
    const login = await laptop.post("/api/auth/login", {
      data: { email: user.email, password: "test-pass-1234", provider: "password" },
    });
    expect(login.ok()).toBeTruthy();
    expect((await reserve(laptop, sessionId, "speaker")).status()).toBe(201);
    expect((await eventsOf(user.id)).find((e) => e.kind === "reserve")?.source).toBe(source);
    await Promise.all([host.dispose(), phone.dispose(), laptop.dispose()]);
  });

  test("集計は管理者だけが見られる", async ({ baseURL }) => {
    const anon = await request.newContext({ baseURL });
    expect((await anon.get("/api/admin/sources")).status()).toBe(401);
    await signup(anon, { role: "listener" });
    expect((await anon.get("/api/admin/sources")).status()).toBe(403);
    await anon.dispose();
  });
});
