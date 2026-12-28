"use client";

import { useEffect } from "react";
import { parseLpLang, type LpLocale } from "@/lib/lpLocale";
import { useI18n } from "../lib/i18n";

/**
 * LP の言語を、続きの画面（枠・予約・ルーム）にも引き継ぐ。
 *   ?lang= つき … 自分で切り替えたので、その言語にする
 *   それ以外     … 繁体字版だけ、まだ言語を選んだことがない人に繁体字を選ぶ
 */
export function SyncLpLocale({ locale }: { locale: LpLocale }) {
  const { setLocale, preferLocale } = useI18n();
  useEffect(() => {
    if (parseLpLang(new URLSearchParams(window.location.search).get("lang")) === locale) setLocale(locale);
    else if (locale === "tw") preferLocale("tw");
  }, [locale, setLocale, preferLocale]);
  return null;
}
