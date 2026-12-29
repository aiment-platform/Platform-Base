import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import type { SourceSummary } from "@/lib/trafficSource";

/**
 * 集客経路の記録。「誰が（subject）・何をしたか（kind）・どの印から来たか（source）」を1行ずつ残す。
 *
 *   kind     subject        scope
 *   visit    訪問者の番号    印（同じ人が別の印から来たら、それぞれの経路で数える）
 *   signup   ユーザーID      空
 *   reserve  ユーザーID      配信枠のID
 *   join     ユーザーID      配信枠のID
 *
 * 同じ (kind, subject, scope) は最初の1行だけを残すので、再読み込みや入り直しで増えない。
 */
export type TrafficKind = "visit" | "signup" | "reserve" | "join";

export type TrafficEvent = {
  kind: TrafficKind;
  subject: string;
  scope: string;
  source: string;
  createdAt: string;
};

const COLUMN: Record<TrafficKind, Exclude<keyof SourceSummary, "source">> = {
  visit: "visits",
  signup: "signups",
  reserve: "reservations",
  join: "joins",
};

// --- Neon ------------------------------------------------------------------

const USE_NEON = Boolean(process.env.DATABASE_URL);

let sql: NeonQueryFunction<false, false> | null = null;
let schemaReady: Promise<unknown> | null = null;

async function getDb() {
  sql ??= neon(process.env.DATABASE_URL!);
  const db = sql;
  schemaReady ??= db.transaction([
    db`
      CREATE TABLE IF NOT EXISTS traffic_events (
        kind TEXT NOT NULL,
        subject TEXT NOT NULL,
        scope TEXT NOT NULL,
        source TEXT NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY (kind, subject, scope)
      )
    `,
    db`CREATE INDEX IF NOT EXISTS idx_traffic_events_created_at ON traffic_events (created_at)`,
  ]);
  try {
    await schemaReady;
  } catch (error) {
    schemaReady = null; // retry next call
    throw error;
  }
  return db;
}

// --- File (local dev / E2E) --------------------------------------------------

const DATA_DIR = process.env.VERCEL ? "/tmp" : path.join(process.cwd(), "data");
const STORE_FILE = path.join(DATA_DIR, "traffic-store.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function readEvents(): Promise<TrafficEvent[]> {
  try {
    const parsed: unknown = JSON.parse(await readFile(STORE_FILE, "utf8"));
    return Array.isArray(parsed) ? (parsed as TrafficEvent[]) : [];
  } catch {
    return [];
  }
}

// --- Exported ----------------------------------------------------------------

export async function addTrafficEvent(event: TrafficEvent): Promise<void> {
  if (USE_NEON) {
    const db = await getDb();
    await db`
      INSERT INTO traffic_events (kind, subject, scope, source, created_at)
      VALUES (${event.kind}, ${event.subject}, ${event.scope}, ${event.source}, ${event.createdAt})
      ON CONFLICT DO NOTHING
    `;
    return;
  }

  const run = async () => {
    const events = await readEvents();
    if (events.some((e) => e.kind === event.kind && e.subject === event.subject && e.scope === event.scope)) return;
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(STORE_FILE, JSON.stringify([...events, event], null, 2), "utf8");
  };
  const task = writeQueue.then(run, run);
  writeQueue = task.catch(() => undefined);
  await task;
}

/** その人の登録・予約に、すでに付いている印を返す（別の端末で入り直しても経路をつなぐため） */
export async function findSource(kind: TrafficKind, subject: string, scope: string): Promise<string | null> {
  if (USE_NEON) {
    const db = await getDb();
    const rows =
      await db`SELECT source FROM traffic_events WHERE kind = ${kind} AND subject = ${subject} AND scope = ${scope}`;
    return (rows[0]?.source as string | undefined) ?? null;
  }
  const events = await readEvents();
  return events.find((e) => e.kind === kind && e.subject === subject && e.scope === scope)?.source ?? null;
}

/** 経路ごとの人数。since（ISO 日時）以降の記録だけを数える */
export async function summarizeSources(since?: string): Promise<SourceSummary[]> {
  const from = since ?? "";
  let counts: { source: string; kind: TrafficKind; people: number }[];

  if (USE_NEON) {
    const db = await getDb();
    const rows = await db`
      SELECT source, kind, COUNT(DISTINCT subject) AS people
      FROM traffic_events WHERE created_at >= ${from}
      GROUP BY source, kind
    `;
    counts = rows.map((r) => ({ source: r.source as string, kind: r.kind as TrafficKind, people: Number(r.people) }));
  } else {
    const people = new Map<string, { source: string; kind: TrafficKind; subjects: Set<string> }>();
    for (const e of await readEvents()) {
      if (e.createdAt < from) continue;
      const key = `${e.kind}:${e.source}`;
      const entry = people.get(key) ?? { source: e.source, kind: e.kind, subjects: new Set<string>() };
      entry.subjects.add(e.subject);
      people.set(key, entry);
    }
    counts = [...people.values()].map(({ source, kind, subjects }) => ({ source, kind, people: subjects.size }));
  }

  const bySource = new Map<string, SourceSummary>();
  for (const { source, kind, people } of counts) {
    const row = bySource.get(source) ?? { source, visits: 0, signups: 0, reservations: 0, joins: 0 };
    row[COLUMN[kind]] = people;
    bySource.set(source, row);
  }
  return [...bySource.values()].sort(
    (a, b) => b.joins - a.joins || b.reservations - a.reservations || b.signups - a.signups || b.visits - a.visits,
  );
}
