/**
 * /lp をどの言語で出すかの判断（proxy.ts から使う）。
 *
 * 優先順位: URL の ?lang= → 前に選んだ言語（Cookie）→ ブラウザの言語 → 英語
 * LP があるのは英語と繁体字だけなので、ほかの言語の人には英語を出す。
 */
export const LOCALE_COOKIE = "aiment_locale";

export type LpLocale = "en" | "tw";

export function parseLpLang(value: string | null): LpLocale | null {
  return value === "en" || value === "tw" ? value : null;
}

/** Accept-Language を好みの順に見て、LP がある言語のうち最初のものを返す。簡体字は繁体字に含めない */
function fromAcceptLanguage(header: string | null): LpLocale {
  const tags = (header ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { tag, q: q ? Number(q.slice(2)) || 0 : 1 };
    })
    .filter(({ tag, q }) => tag && q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { tag } of tags) {
    if (/^zh-(tw|hk|mo|hant)\b/.test(tag)) return "tw";
    if (tag === "en" || tag.startsWith("en-")) return "en";
  }
  return "en";
}

export function resolveLpLocale(input: {
  lang: string | null;
  cookie: string | undefined;
  acceptLanguage: string | null;
}): LpLocale {
  const asked = parseLpLang(input.lang);
  if (asked) return asked;
  if (input.cookie) return input.cookie === "tw" ? "tw" : "en";
  return fromAcceptLanguage(input.acceptLanguage);
}
