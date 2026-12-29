/**
 * 宣伝リンクの印（/lp?from=threads-0105 の「threads-0105」）の決まり。
 * 画面（TrackVisit・管理画面のリンク作成）とサーバーの両方から使う。
 */
export const SOURCE_PARAM = "from";

/** 印のないリンクから来た人をまとめる名前 */
export const NO_SOURCE = "";

const SOURCE_MAX = 40;

/** 大文字と小文字、前後の空白の違いで別の経路に分かれないようにそろえる。使えない印は「印なし」にする */
export function normalizeSource(value: unknown): string {
  if (typeof value !== "string") return NO_SOURCE;
  const source = value.trim().toLowerCase().replace(/\s+/g, "-");
  return source.length <= SOURCE_MAX && /^[\p{L}\p{N}_-]+$/u.test(source) ? source : NO_SOURCE;
}

/** 経路ごとの人数。同じ人は、同じ列で1回だけ数える */
export type SourceSummary = {
  source: string;
  visits: number;
  signups: number;
  reservations: number;
  joins: number;
};
