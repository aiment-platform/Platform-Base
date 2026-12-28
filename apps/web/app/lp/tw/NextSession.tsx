"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { OptimizedImage } from "@/app/components/ui/OptimizedImage";
import { X_HANDLE, X_URL } from "../../components/landing/primitives";
import { getAjlInfo } from "../../lib/ajl";
import { listActiveStreamSessions, type StreamSession } from "../../lib/streamSessions";
import { formatInTimeZone } from "../../lib/timezone";
import { JLPT_GUIDE } from "./jlpt";

const TAIWAN_TIME_ZONE = "Asia/Taipei";

/** まだ始まっておらず、発言の席が残っている枠のうち、一番早いもの */
function pickNext(sessions: StreamSession[]): StreamSession | null {
  const now = Date.now();
  return (
    sessions
      .filter((s) => s.status === "prelive" && s.speakerSlotsLeft > 0 && new Date(s.startsAt).getTime() > now)
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())[0] ?? null
  );
}

/** 次に予約できる1枠。「いつ・誰と・何をするか」を見せて、そのまま予約ページへ送る。 */
export function NextSession() {
  // undefined = 読み込み中、null = 予約できる枠がない
  const [session, setSession] = useState<StreamSession | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    listActiveStreamSessions()
      .then((sessions) => !cancelled && setSession(pickNext(sessions)))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) {
    return (
      <div className="landing-panel lp-next lp-next--empty">
        <p>無法載入場次，請到首頁查看。</p>
        <Link href="/" className="ui-btn ui-btn-md ui-btn-primary">
          前往首頁
        </Link>
      </div>
    );
  }

  if (session === undefined) {
    return <div className="landing-panel lp-next lp-next--empty" aria-busy="true"><p>正在載入場次…</p></div>;
  }

  if (session === null) {
    return (
      <div className="landing-panel lp-next lp-next--empty">
        <p>目前沒有可預約的場次。新場次會在 X 公布！</p>
        <a href={X_URL} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-md ui-btn-primary">
          追蹤 {X_HANDLE}
        </a>
      </div>
    );
  }

  const level = getAjlInfo(session.japaneseLevel);
  const startsAt = formatInTimeZone(
    session.startsAt,
    TAIWAN_TIME_ZONE,
    { month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit" },
    "zh-TW",
  );

  return (
    <div className="landing-panel lp-next">
      <OptimizedImage src={session.thumbnail} alt="" width={640} height={360} className="lp-next__image" />
      <div className="lp-next__body">
        <p className="lp-next__time">
          {startsAt}
          <span>台灣時間・約 {session.plannedDurationMin ?? 60} 分鐘</span>
        </p>
        <h3 lang="ja">{session.title}</h3>
        <p className="lp-next__meta">
          VTuber：<span lang="ja">{session.hostChannelName || session.hostName}</span>
          <br />
          日文程度：Lv.{level.level}（{JLPT_GUIDE[level.level].jlpt}）
          <br />
          發言名額：剩餘 {session.speakerSlotsLeft} / {session.speakerSlotsTotal}
        </p>
        <Link href={`/join/${encodeURIComponent(session.sessionId)}`} className="ui-btn ui-btn-lg ui-btn-primary w-full">
          預約這一場
        </Link>
      </div>
    </div>
  );
}
