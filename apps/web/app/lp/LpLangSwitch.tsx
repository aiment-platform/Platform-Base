import { LanguageIcon } from "@heroicons/react/24/outline";
import type { LpLocale } from "@/lib/lpLocale";

const LANGS: { id: LpLocale; label: string; htmlLang: string }[] = [
  { id: "tw", label: "繁體中文", htmlLang: "zh-TW" },
  { id: "en", label: "English", htmlLang: "en" },
];

/**
 * LP の言語を手で切り替えるボタン。日本に住む台湾の人など、ブラウザの言語と
 * 読みたい言語が違う人のために、両方の言語をいつも見せておく。
 * 言語はサーバー（proxy.ts）で決まるので、画面内の遷移ではなく読み込み直す。
 */
export function LpLangSwitch({ current }: { current: LpLocale }) {
  return (
    <nav aria-label="Language / 語言" className="flex items-center gap-1 rounded-full bg-white/15 p-1 text-[13px] font-bold">
      <LanguageIcon className="ml-2 h-4 w-4 max-[359px]:hidden" aria-hidden />
      {LANGS.map((lang) => (
        <a
          key={lang.id}
          href={`/lp?lang=${lang.id}`}
          lang={lang.htmlLang}
          hrefLang={lang.htmlLang}
          aria-current={lang.id === current ? "true" : undefined}
          className={`whitespace-nowrap rounded-full px-3 py-1.5 ${
            lang.id === current ? "bg-white text-[var(--brand-primary-ink)]" : "text-white hover:bg-white/15"
          }`}
        >
          {lang.label}
        </a>
      ))}
    </nav>
  );
}
