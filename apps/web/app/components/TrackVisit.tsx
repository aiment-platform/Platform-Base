"use client";

import { useEffect } from "react";
import { SOURCE_PARAM } from "@/lib/trafficSource";

/** 開発中は effect が2回動くので、1回の読み込みにつき1回だけ送る */
let sent = false;

/** 宣伝リンク（?from=…）で開いたページと、LP を開いたことをサーバーに記録する */
export function TrackVisit() {
  useEffect(() => {
    const source = new URLSearchParams(window.location.search).get(SOURCE_PARAM);
    const isLandingPage = /^\/lp(\/|$)/.test(window.location.pathname);
    if (sent || (!source && !isLandingPage)) return;
    sent = true;
    void fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source }),
      keepalive: true,
    }).catch(() => undefined);
  }, []);
  return null;
}
