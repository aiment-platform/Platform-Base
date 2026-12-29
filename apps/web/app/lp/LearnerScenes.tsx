import Image from "next/image";
import type { CSSProperties } from "react";

import { Chat, LevelPicker, Roster, SpeakerRow, Stage, VtuberTile } from "../components/landing/scene";
import { AJL_LEVELS } from "../lib/ajl";

/**
 * 学習者向けLPの3STEPSの挿絵。作り方は /for-vtubers の StepScenes と同じで、
 * 配信カード・ボタン・ライブ画面の部品をそのまま並べてCSSで動かす。
 * ここで見せる操作は、実際の参加フロー（ホームでカードを選ぶ → 参加ページで
 * 学習者の枠を予約する → 入室して話す）に対応している。
 */

/** 挿絵の中の画面の文言。英語版 /lp と台湾版 /lp/tw で使い分ける（吹き出しの日本語は共通） */
export type SceneLang = "en" | "tw";

const SCENE_TEXT = {
  en: {
    find: "Choosing a session on the home page",
    live: "Live",
    reserve: "Reserving a learner slot on the session page",
    starts: "Starts",
    level: "Level",
    spots: "Learner spots",
    reserveButton: "Reserve a learner slot (free)",
    talk: "Talking with the VTuber as a learner",
    hero: "A live session. The VTuber and learners talk while the chat moves",
    learners: "Learners",
    learner: "Learner",
    you: "You",
    chat: "Chat",
  },
  tw: {
    find: "在首頁挑選場次",
    live: "直播中",
    reserve: "在場次頁面預約發言名額",
    starts: "開始時間",
    level: "程度",
    spots: "發言名額",
    reserveButton: "預約發言名額（免費）",
    talk: "以發言者身分和 VTuber 聊天",
    hero: "直播中，VTuber 和參加者用日文聊天，聊天室也同步進行",
    learners: "參加者",
    learner: "參加者",
    you: "你",
    chat: "聊天室",
  },
} as const satisfies Record<SceneLang, Record<string, string>>;

const BEGINNER = AJL_LEVELS[1];
const UPPER = AJL_LEVELS[3];

function levelStyle(level: (typeof AJL_LEVELS)[number]) {
  return { "--level-face": level.color, "--level-drop": level.dropColor, "--level-ink": level.inkColor } as CSSProperties;
}

/** ホームに並ぶ配信カード。挿絵用なので押せない。 */
function SessionCard({
  level,
  title,
  tint,
  className = "",
}: {
  level: (typeof AJL_LEVELS)[number];
  title: string;
  tint: "a" | "b";
  className?: string;
}) {
  return (
    <div className={`aiment-session-card sc-card ${className}`.trim()}>
      <span className="aiment-session-card__media-shell">
        <span className="aiment-session-card__frame" aria-hidden />
        <span className="aiment-session-card__level" style={levelStyle(level)}>
          {level.level}
        </span>
        <span className="aiment-session-card__progress" aria-hidden>
          <span className="aiment-session-card__progress-fill" style={{ "--slot-progress": "60%" } as CSSProperties} />
        </span>
        <span className="aiment-session-card__detail" aria-hidden>
          <span className="aiment-session-card__detail-label">detail</span>
        </span>
        <span className="aiment-session-card__image">
          <span className={`sc-thumb sc-thumb--${tint}`}>
            <Image src="/logo/aiment_logo.svg" alt="" width={200} height={200} />
          </span>
        </span>
      </span>
      <span className="aiment-session-card__body">
        <span className="aiment-session-card__avatar" />
        <span>
          <span className="aiment-session-card__title">{title}</span>
          <span className="sc-bar sc-bar--channel" />
        </span>
      </span>
    </div>
  );
}

/** マウスカーソル。SVGの矢印。 */
function Cursor({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`sc-cursor ${className}`.trim()} aria-hidden focusable="false">
      <path
        d="M5 3l14 8.5-6.2 1.4-3.3 5.6z"
        fill="#ffffff"
        stroke="var(--brand-text)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* --------------------------------------------------------------------------
   01 Find a session
   ホームのカード一覧。レベル・テーマで選び、1枚をクリックする。
   -------------------------------------------------------------------------- */
export function SceneFind({ lang = "en" }: { lang?: SceneLang }) {
  const t = SCENE_TEXT[lang];
  return (
    <Stage label={t.find} modifier="find">
      <div className="sc-topbar">
        <Image src="/logo/aiment_logo.svg" alt="" width={200} height={200} />
        <span className="sc-bar sc-bar--nav" />
        <span className="sc-chip">{t.live}</span>
      </div>

      <div className="sc-cards">
        <SessionCard level={BEGINNER} title="ゲーム" tint="a" className="sc-pick-58" />
        <SessionCard level={UPPER} title="雑談" tint="b" />
      </div>

      <Cursor className="sc-cursor-26" />
    </Stage>
  );
}

/* --------------------------------------------------------------------------
   02 Reserve a learner slot
   参加ページ。開始時刻・レベル・学習者（ラーナー）の枠を確認して、予約ボタンを押す。
   文言は実際の参加ページのもの。
   -------------------------------------------------------------------------- */
export function SceneReserve({ lang = "en" }: { lang?: SceneLang }) {
  const t = SCENE_TEXT[lang];
  return (
    <Stage label={t.reserve} modifier="reserve">
      <div className="sc-form">
        <div className="sc-form__row">
          <span className="sc-form__label">{t.starts}</span>
          <span className="sc-chip sc-chip--on">20:00</span>
        </div>
        <div className="sc-form__row">
          <span className="sc-form__label">{t.level}</span>
          <LevelPicker pick={BEGINNER.level} />
        </div>
        <div className="sc-form__row">
          <span className="sc-form__label">{t.spots}</span>
          <span className="sc-spots">
            <span className="sc-out-60">3</span>
            <span className="sc-in-60">2</span>
            <span>/5</span>
          </span>
        </div>
        <span className="ui-btn ui-btn-sm ui-btn-primary sc-form__submit sc-press-52">{t.reserveButton}</span>
      </div>

      <SessionCard level={BEGINNER} title="ゲーム" tint="a" className="sc-card--aside" />
      <span className="sc-check sc-in-60" aria-hidden>
        ✓
      </span>
    </Stage>
  );
}

/* --------------------------------------------------------------------------
   03 Say hello and talk
   入室後。自分の行が学習者（ラーナー）の欄に現れ、自己紹介から会話が始まる。
   -------------------------------------------------------------------------- */
export function SceneTalk({ lang = "en" }: { lang?: SceneLang }) {
  const t = SCENE_TEXT[lang];
  return (
    <Stage label={t.talk} modifier="talk">
      <VtuberTile live />

      <span className="sc-bubble sc-bubble--you sc-win-30-50">はじめまして！</span>
      <span className="sc-bubble sc-bubble--host sc-win-56-66">よろしくね！</span>

      <div className="sc-list">
        <div className="sc-list__head">
          <span>{t.learners}</span>
          <span className="sc-dots" aria-hidden>
            <span>
              <i />
            </span>
            <span>
              <i />
            </span>
            <span>
              <i className="sc-in-12" />
            </span>
          </span>
        </div>
        <SpeakerRow initial="A" talkClass="sc-win-74-92 sc-rm-on" />
        <SpeakerRow initial="M" />
        <div className="sc-you">
          <span className="sc-you__tag sc-in-12">{t.you}</span>
          <SpeakerRow initial="Y" className="sc-in-12" talkClass="sc-win-30-50" />
        </div>
      </div>
    </Stage>
  );
}

/* ==========================================================================
   以前のイラスト（AI生成）の代わりに置く場面。/for-mates と同じ部品で描く。
   ========================================================================== */
const EN_LABELS = { learner: "Learner", you: "You" } as const;

/** Hero：本編中。VTuberと学習者が話し、チャットが流れる。 */
export function SceneLearnerHero({ lang = "en" }: { lang?: SceneLang }) {
  const t = SCENE_TEXT[lang];
  return (
    <Stage label={t.hero} modifier="hero">
      <VtuberTile live />
      <span className="sc-bubble sc-bubble--host sc-hero__host sc-win-30-50">ナイス！</span>
      <Roster
        className="sc-hero__roster"
        title={t.learners}
        labels={{ learner: t.learner, you: t.you }}
        rows={[
          { initial: "A", role: "learner", talk: "sc-win-4-30", mic: "on" },
          { initial: "L", role: "learner", talk: "sc-win-56-76", mic: "on" },
          { initial: "Y", role: "you", talk: "sc-win-74-92 sc-rm-on", mic: "on" },
        ]}
      />
      <Chat
        title={t.chat}
        messages={[
          { who: "A", role: "lrn", text: "できた！！", at: "sc-in-8" },
          { who: "M", role: "lrn", text: "むずかしい〜", at: "sc-in-26" },
          { who: "L", role: "lrn", text: "つぎ、わたしの番？", at: "sc-in-44" },
          { who: "Y", role: "sup", text: "ありがとう！", at: "sc-in-62" },
        ]}
      />
    </Stage>
  );
}

/** What is aiment?：VTuberと学習者が、同じゲームを遊びながら日本語で話す。 */
export function SceneWhatIs({ lang = "en" }: { lang?: "en" | "ja" }) {
  const ja = lang === "ja";
  return (
    <Stage
      label={ja ? "VTuberと海外の日本語学習者（ラーナー）が、ゲームをしながら日本語で話している" : "A VTuber and learners talking in Japanese while playing a game"}
      modifier="watch"
    >
      <VtuberTile live />
      <span className="sc-bubble sc-bubble--host sc-watch__reply sc-win-56-76 sc-rm-on">そこジャンプ！</span>
      <Roster
        className="sc-watch__roster"
        title={ja ? "参加者" : "Learners"}
        labels={ja ? { learner: "ラーナー" } : EN_LABELS}
        rows={[
          { initial: "A", role: "learner", talk: "sc-win-4-30", mic: "on" },
          { initial: "M", role: "learner", talk: "sc-win-33-60", mic: "on" },
        ]}
      />
      <Chat
        title={ja ? "チャット" : "Chat"}
        messages={[
          { who: "A", role: "lrn", text: "できた！！", at: "sc-in-12" },
          { who: "M", role: "lrn", text: "むずかしい〜", at: "sc-in-36" },
          { who: "L", role: "lrn", text: "つぎ、わたしの番？", at: "sc-in-60" },
        ]}
      />
    </Stage>
  );
}

/** Listener：配信を見て、チャットで参加する。 */
export function SceneListener() {
  return (
    <Stage label="Watching the stream and chatting" modifier="backup">
      <VtuberTile live />
      <span className="sc-chip sc-tilechip">Watching</span>
      <Chat
        title="Chat"
        messages={[
          { who: "R", role: "sup", text: "8888888", at: "sc-in-12" },
          { who: "T", role: "sup", text: "Nice!", at: "sc-in-36" },
          { who: "Y", role: "lrn", text: "すごい！", at: "sc-in-60" },
        ]}
      />
    </Stage>
  );
}

/** Learner：マイクONで、VTuberと直接話す。 */
export function SceneSpeaker() {
  return (
    <Stage label="Talking with the VTuber as a learner" modifier="mix">
      <VtuberTile live />
      <span className="sc-bubble sc-bubble--host sc-mix__b1 sc-win-4-30">Yさん、どう？</span>
      <span className="sc-bubble sc-mix__b2 sc-win-33-60">たのしいです！</span>
      <Roster
        title="Learners"
        labels={EN_LABELS}
        rows={[
          { initial: "A", role: "learner", mic: "on" },
          { initial: "M", role: "learner", mic: "on" },
          { initial: "Y", role: "you", talk: "sc-win-33-60", mic: "on" },
        ]}
      />
    </Stage>
  );
}
