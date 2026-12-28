"use client";

import Link from "next/link";
import { TopNav } from "../components/home/TopNav";
import { useI18n } from "../lib/i18n";
import { SiteFooter } from "../components/landing/SiteFooter";

export default function PrivacyPage() {
  const { tx } = useI18n();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--brand-text)]">
      <TopNav />
      <div className="flex-1">
      {/* スマホでは外の余白（16px）と箱の内側の余白を詰めて、本文の行幅を残す */}
      <main className="mx-auto max-w-3xl px-4 py-6 md:px-10 md:py-12">
        <section className="ui-panel p-5 sm:p-7">
          <h1 className="text-2xl font-black">{tx("プライバシーポリシー", "Privacy Policy")}</h1>
          <p className="mt-4 text-sm leading-7 text-[var(--brand-text-muted)]">
            {tx(
              "サービス提供と安全性確保のため、アカウント情報、アクセスログ、配信関連メタデータを取得します。取得した情報は認証、運用改善、不正対策、法令対応の目的で利用し、法令で認められる範囲を除き本人同意なく目的外利用しません。",
              "We collect account information, access logs, and stream-related metadata to provide the service and keep it safe. This information is used for authentication, operations improvement, abuse prevention, and legal compliance. Except where permitted by law, we do not use it for other purposes without your consent.",
            )}
          </p>
          <p className="mt-4 text-sm leading-7 text-[var(--brand-text-muted)]">
            {tx(
              "また、どの案内からお越しいただいたかを知るため、Cookieに訪問者の番号とリンクの目印を最長90日間保存し、登録・予約・参加の記録と結びつけて集計します。この記録を広告会社などの外部に提供することはありません。",
              "To learn which of our links brought you here, we store a visitor number and the link’s label in cookies for up to 90 days, and link them to sign-up, reservation and participation records. We do not share these records with advertisers or other outside companies.",
            )}
          </p>
          <div className="mt-4">
            <Link href="/auth/signup" className="inline-flex min-h-10 items-center text-sm font-semibold text-[var(--brand-primary-ink)] underline-offset-2 hover:underline">
              {tx("サインアップに戻る", "Back to Sign Up")}
            </Link>
          </div>
        </section>
      </main>
      </div>
      <SiteFooter />
    </div>
  );
}
