import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ChatBubbleLeftRightIcon, ShieldCheckIcon, UserGroupIcon } from "@heroicons/react/24/outline";

import { SessionVideo } from "../../components/landing/SessionVideo";
import { SiteFooter } from "../../components/landing/SiteFooter";
import { WaveEdge } from "../../components/landing/WaveEdge";
import { BODY, BODY_SUB, FaqItem, Lines, Section, SectionTitle, X_HANDLE, X_URL, XMark } from "../../components/landing/primitives";
import { AJL_LEVELS } from "../../lib/ajl";
import { FIRST_FREE_NOTE, SPEAKER_FEE_ENABLED } from "@/lib/speakerFee";
import { SceneFind, SceneLearnerHero, SceneReserve, SceneTalk } from "../LearnerScenes";
import { JLPT_GUIDE } from "./jlpt";
import { NextSession } from "./NextSession";
import { LpLangSwitch } from "../LpLangSwitch";
import { SyncLpLocale } from "../SyncLpLocale";

/**
 * 台湾向けのランディングページ（繁体字）。
 *
 * /lp の直訳ではない。台湾の学習者の不満「話す番が来ない」「聞けるのに話せない」に
 * 答える順で並べ、次に予約できる1枠を上のほうに出す。
 * /lp を開いた人の言語が繁体字なら、proxy.ts が URL を変えずにこのページを出す。
 * サーバーが最初から繁体字で返すので、/lp/tw や /lp?lang=tw の共有カードも繁体字になる。
 *
 * 料金の文は SPEAKER_FEE_ENABLED で切り替わる。
 */

const TITLE = "aiment｜和日本VTuber一起玩遊戲、講日文";
const DESCRIPTION = "只有5個人。日本VTuber帶話題，每個人一定輪得到講。不用開鏡頭，日文講錯也沒關係。";
const OG_IMAGE = { url: "/lp/og-tw.png", width: 1200, height: 630, alt: "只有5個人，每個人一定輪得到講。" };

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/lp/tw", languages: { en: "/lp", "zh-TW": "/lp/tw" } },
  openGraph: {
    type: "website",
    siteName: "aiment",
    locale: "zh_TW",
    url: "/lp/tw",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE.url] },
};

const PRICE_NOTE = SPEAKER_FEE_ENABLED
  ? "預約免費，直播前 24 小時起需要支付參加費。"
  : FIRST_FREE_NOTE.tw;

const RECORDING_NOTE = "※付費場次會錄影，之後可能會剪輯成包含參加者聲音的精華影片並公開。";

const REASONS = [
  {
    icon: UserGroupIcon,
    worry: "團體課人太多，輪不到我講",
    answer: "只有5個人",
    body: "VTuber 會帶話題，讓每個人都輪得到講。",
  },
  {
    icon: ChatBubbleLeftRightIcon,
    worry: "聽得懂，卻說不出口",
    answer: "話題由遊戲來開",
    body: "不是上課，也沒有課本。跟著遊戲的進行，自然地開口說日文。",
  },
  {
    icon: ShieldCheckIcon,
    worry: "語言交換好像交友軟體",
    answer: "這裡沒有私訊功能",
    body: "大家在同一個房間裡聊天，也不用露臉。",
  },
];

const STEPS = [
  { no: "01", title: "挑一場", body: ["看時間、VTuber 和日文程度，", "選一場適合自己的。"], Scene: SceneFind },
  { no: "02", title: "預約發言名額", body: ["登入後按下預約就完成了。", PRICE_NOTE], Scene: SceneReserve },
  { no: "03", title: "打招呼，開始聊", body: ["先簡單自我介紹，", "接著和 VTuber 一起用日文玩遊戲、聊天。"], Scene: SceneTalk },
];

const FAQ = [
  { q: "需要露臉嗎？", a: "不需要。參加者只開麥克風，不開鏡頭。" },
  {
    q: "日文不好也可以參加嗎？",
    a: "可以。每一場都會標示日文程度，請選擇適合自己的場次。講錯也沒關係。",
  },
  {
    q: "要付費嗎？",
    a: SPEAKER_FEE_ENABLED
      ? "預約免費，直播前 24 小時起需要支付參加費。如果有參加票券，也可以用票券代替付款。"
      : `${FIRST_FREE_NOTE.tw}付費場次會在預約前標示。`,
  },
  {
    q: "除了參加者，還有誰會聽到我的聲音？",
    a: "每一場都是直播，除了 VTuber 和參加者，也會有聽眾收聽。你的顯示名稱會出現在參加者名單中，可以使用暱稱。",
  },
  {
    q: "會錄影嗎？",
    a: "付費場次會錄影，之後可能會剪輯成精華影片並公開，影片中可能包含參加者的聲音。",
  },
];

export default function TaiwanLandingPage() {
  return (
    <main lang="zh-TW" className="landing-page lp-page lp-page--tw min-h-screen bg-[var(--bg)] text-[var(--brand-text)]">
      <SyncLpLocale locale="tw" />

      {/* ================= Hero ================= */}
      <section className="bg-[var(--brand-primary)] pb-[clamp(56px,7vw,96px)] text-white [--brand-logo-filter:brightness(0)_invert(1)]">
        <div className="flex items-center justify-between px-6 pt-7 lg:px-10">
          <Link href="/" className="inline-flex items-center" aria-label="aiment 首頁">
            <Image src="/logo/aiment_logotype.svg" alt="aiment" width={600} height={200} priority className="h-9 w-auto" />
          </Link>
          <LpLangSwitch current="tw" />
        </div>
        <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
          <div className="mt-[clamp(40px,6vw,88px)] grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)]">
            <div>
              <p className="flex flex-wrap items-center gap-3 text-sm font-bold text-white/85">
                和日本VTuber一起，用日文玩遊戲
                <span className="landing-badge">BETA</span>
              </p>
              <h1 className="mt-5 text-[clamp(36px,calc(18px_+_3.6vw),64px)] font-extrabold leading-[1.3]">
                <span className="inline-block">只有5個人，</span>
                <span className="inline-block">每個人一定</span>
                <span className="inline-block">輪得到講。</span>
              </h1>
              <Lines
                lines={["看V練出來的聽力，終於能拿來聊天。", "日本VTuber帶話題，一邊玩遊戲，一邊用日文聊。"]}
                className={`mt-[clamp(20px,2.5vw,36px)] ${BODY}`}
              />
              <div className="mt-[clamp(28px,3.5vw,48px)] flex w-full max-w-[400px] flex-col gap-4">
                <a href="#next-session" className="landing-cta ui-btn ui-btn-lg">
                  {SPEAKER_FEE_ENABLED ? "預約名額" : "免費預約"}
                </a>
                <p className="text-center text-[14px] font-bold leading-[1.9] text-white/90">
                  {PRICE_NOTE}
                  <br />
                  不用開鏡頭，日文講錯也沒關係。
                </p>
              </div>
            </div>
            <div className="sp-hero-art">
              <SceneLearnerHero lang="tw" />
            </div>
          </div>
        </div>
      </section>

      <WaveEdge />

      {/* ================= 次の1枠 ================= */}
      <section id="next-session" className="scroll-mt-6">
        <Section className="pt-[calc(var(--ld-section-y)*0.5)]">
          <SectionTitle>下一場</SectionTitle>
          <div className="mx-auto mt-[var(--ld-head-gap)] max-w-[880px]">
            <NextSession />
            <p className={`mt-4 ${BODY_SUB}`}>{RECORDING_NOTE}</p>
            <p className="mt-4 text-center">
              <Link href="/" className="text-[15px] font-bold text-[var(--brand-primary-ink)] underline underline-offset-4">
                看所有場次
              </Link>
            </p>
          </div>
        </Section>
      </section>

      {/* ================= 不満 → 答え ================= */}
      <Section>
        <SectionTitle>想說日文，卻總是沒機會？</SectionTitle>
        <div className="mt-[var(--ld-head-gap)] grid gap-5 md:grid-cols-3">
          {REASONS.map(({ icon: Icon, worry, answer, body }) => (
            <div key={worry} className="landing-panel">
              <Icon className="h-8 w-8 text-[var(--brand-primary)]" aria-hidden />
              <p className={`mt-4 ${BODY_SUB}`}>「{worry}」</p>
              <h3 className="mt-1">{answer}</h3>
              <p className="mt-3 text-[15px] font-bold leading-[1.9]">{body}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ================= 実際の映像 ================= */}
      <Section>
        <SectionTitle>實際的樣子</SectionTitle>
        <SessionVideo label="實際場次的影片" />
      </Section>

      {/* ================= 3 steps ================= */}
      <Section>
        <SectionTitle>參加只要3步</SectionTitle>
        <div className="mt-[var(--ld-head-gap)] grid gap-[clamp(40px,6vw,80px)]">
          {STEPS.map((step) => (
            <div key={step.no} className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <h3 className="flex items-baseline gap-x-3 sm:gap-x-5">
                  <span className="text-[clamp(46px,6vw,86px)] font-medium leading-none tracking-tight">{step.no}</span>
                  <span className="min-w-0 text-[clamp(24px,calc(14px_+_1.7vw),38px)] font-extrabold leading-tight">{step.title}</span>
                </h3>
                <Lines lines={step.body} className={`mt-[var(--ld-head-gap)] ${BODY}`} />
              </div>
              <div className="flex justify-center lg:justify-end">
                <step.Scene lang="tw" />
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ================= レベル ================= */}
      <Section>
        <SectionTitle>每一場都標示日文程度</SectionTitle>
        <p className={`mx-auto mt-[var(--ld-head-gap)] max-w-[760px] text-left sm:text-center ${BODY}`}>
          日檢級數只是參考。日檢不考口說，不確定的話，可以先從低一級的場次開始。
        </p>
        <ul className="lp-levels mt-[var(--ld-head-gap)]">
          {AJL_LEVELS.map((level) => (
            <li key={level.level}>
              <span
                className="lp-levels__badge"
                style={{ "--level-face": level.color, "--level-drop": level.dropColor } as CSSProperties}
              >
                {level.level}
              </span>
              <span className="lp-levels__label">
                {JLPT_GUIDE[level.level].jlpt}
                <span className="lp-levels__band">{level.jfStandard}</span>
              </span>
              <span className="lp-levels__desc">{JLPT_GUIDE[level.level].description}</span>
            </li>
          ))}
        </ul>
      </Section>

      {/* ================= FAQ ================= */}
      <Section>
        <SectionTitle align="left">常見問題</SectionTitle>
        <div className="mt-[var(--ld-head-gap)] space-y-3">
          {FAQ.map((item) => (
            <FaqItem key={item.q} q={item.q} a={item.a} />
          ))}
        </div>
      </Section>

      <WaveEdge flip />

      {/* ================= Closing CTA ================= */}
      <section className="bg-[var(--brand-primary)] text-white">
        <div className="mx-auto w-full max-w-[1180px] px-6 pb-[clamp(64px,8vw,120px)] pt-[clamp(16px,3vw,40px)] text-center lg:px-10">
          <h2 className="text-[clamp(24px,2.8vw,38px)] font-extrabold leading-[1.5]">下一個開口說日文的，就是你。</h2>
          <p className="mt-5 text-[15px] font-bold leading-[2] text-white/90">{PRICE_NOTE}</p>
          <div className="mt-9 flex flex-col items-center gap-3">
            <a href="#next-session" className="landing-cta ui-btn ui-btn-lg w-full max-w-[320px]">
              看下一場
            </a>
            <a
              href={X_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[14px] font-bold text-white/90 underline-offset-4 hover:underline"
            >
              <XMark className="h-[14px] w-[14px]" />
              追蹤 {X_HANDLE} 看最新消息
            </a>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
