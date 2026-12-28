"use client";

import { useEffect, useState } from "react";
import { NO_SOURCE, normalizeSource, SOURCE_PARAM, type SourceSummary } from "@/lib/trafficSource";

const PERIODS = [
  { days: 7, label: "7日間" },
  { days: 30, label: "30日間" },
  { days: 0, label: "全期間" },
];

const COLUMNS: { key: Exclude<keyof SourceSummary, "source">; label: string }[] = [
  { key: "visits", label: "訪問" },
  { key: "signups", label: "登録" },
  { key: "reservations", label: "予約" },
  { key: "joins", label: "参加" },
];

const LP_URL = "https://aiment.jp/lp";

export default function AdminSourcesPage() {
  const [days, setDays] = useState(30);
  const [sources, setSources] = useState<SourceSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/admin/sources${days ? `?days=${days}` : ""}`, { cache: "no-store", signal: controller.signal })
      .then(async (res) => {
        const data = (await res.json()) as { sources?: SourceSummary[]; error?: string };
        if (!res.ok) throw new Error(data.error ?? "Failed");
        setSources(data.sources ?? []);
        setError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setSources(null);
        setError(err instanceof Error ? err.message : "Failed");
      });
    return () => controller.abort();
  }, [days]);

  return (
    <div className="px-4 py-6 sm:p-8">
      <h1 className="mb-1 text-2xl font-bold">集客経路</h1>
      <p className="mb-6 text-sm text-[var(--brand-text-muted)]">どの宣伝リンクから、何人が来て、参加までしたか</p>

      <LinkBuilder />

      <div className="mb-3 mt-8 flex flex-wrap gap-2">
        {PERIODS.map((period) => (
          <button
            key={period.days}
            type="button"
            aria-pressed={days === period.days}
            onClick={() => setDays(period.days)}
            className={`ui-btn ui-btn-sm ${days === period.days ? "ui-btn-primary" : "ui-btn-ghost"}`}
          >
            {period.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-[var(--brand-accent-soft)] px-4 py-3 text-sm text-[var(--brand-accent-ink)]">{error}</div>
      )}
      {!error && sources === null && <p className="text-sm text-[var(--brand-text-muted)]">読み込み中...</p>}
      {sources?.length === 0 && (
        <p className="ui-panel px-4 py-8 text-center text-sm text-[var(--brand-text-muted)]">この期間の記録はまだありません。</p>
      )}
      {sources && sources.length > 0 && (
        <div className="ui-panel overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs text-[var(--brand-text-muted)]">
                <th scope="col" className="px-4 py-3 text-left font-semibold">経路</th>
                {COLUMNS.map((column) => (
                  <th key={column.key} scope="col" className="whitespace-nowrap px-3 py-3 text-right font-semibold">{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sources.map((row) => (
                <tr key={row.source} className="border-b border-[var(--line)] last:border-b-0">
                  <th scope="row" className="break-all px-4 py-3 text-left font-semibold">
                    {row.source === NO_SOURCE ? "（印なし）" : row.source}
                  </th>
                  {COLUMNS.map((column) => (
                    <td key={column.key} className="px-3 py-3 text-right tabular-nums">{row[column.key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ul className="mt-4 list-disc space-y-1 pl-5 text-xs leading-relaxed text-[var(--brand-text-muted)]">
        <li>どの列も人数です。それぞれの列は、選んだ期間にその行動をした人を数えます。</li>
        <li>予約は発言の席だけで、あとでキャンセルした人も含みます。参加は、配信中に発言者として入室した人です。</li>
        <li>同じ人でも、別の端末やアプリ内のブラウザで開くと別の訪問者になります。訪問は目安です。</li>
        <li>管理者の訪問は、ログインしていれば数えません。</li>
      </ul>
    </div>
  );
}

function LinkBuilder() {
  const [name, setName] = useState("");
  const [chinese, setChinese] = useState(true);
  const [copied, setCopied] = useState(false);

  const source = normalizeSource(name);
  const invalid = name.trim() !== "" && source === NO_SOURCE;
  const params = new URLSearchParams();
  if (chinese) params.set("lang", "tw");
  params.set(SOURCE_PARAM, source);
  const url = source ? `${LP_URL}?${params}` : "";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="ui-panel p-5">
      <h2 className="font-semibold">宣伝リンクを作る</h2>
      <label className="mt-3 block text-xs text-[var(--brand-text-muted)]" htmlFor="source-name">
        どこに貼るか（例: threads-0105、ig-bio、dm-ntu）
      </label>
      <input
        id="source-name"
        value={name}
        onChange={(e) => { setName(e.target.value); setCopied(false); }}
        placeholder="threads-0105"
        autoCapitalize="none"
        className="mt-1 w-full rounded-xl border border-[var(--line)] bg-[var(--brand-surface)] px-4 py-2.5 text-base outline-none sm:text-sm placeholder:text-[var(--brand-text-muted)] focus:ring-2 focus:ring-[var(--brand-primary)]"
      />
      {invalid && (
        <p className="mt-1 text-xs text-[var(--brand-accent-ink)]">文字・数字・「-」「_」だけで、40文字までにしてください。</p>
      )}
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={chinese} onChange={(e) => { setChinese(e.target.checked); setCopied(false); }} />
        最初から中国語（繁体字）で開く
      </label>
      {url && (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <code className="min-w-0 flex-1 select-all break-all rounded-lg bg-[var(--brand-bg-900)] px-3 py-2 text-xs">{url}</code>
          <button type="button" onClick={() => void copy()} className="ui-btn ui-btn-sm ui-btn-primary">
            {copied ? "コピーしました" : "コピー"}
          </button>
        </div>
      )}
    </section>
  );
}
