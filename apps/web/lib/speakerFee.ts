/**
 * スピーカー(ラーナー)の参加費(₱200/₱400)を取るかどうか。
 * false の間は、スピーカー枠を予約しただけで「支払い済み」扱いになり、そのまま入室できる。
 * 有料に戻すときは true にするだけでよい(決済フロー・文言はすべてこのフラグを見ている)。
 */
export const SPEAKER_FEE_ENABLED = false;

/**
 * 料金の案内。無料の間に出す文は、ここの1か所だけで決める（LP・予約画面・FAQ が同じ約束になるように）。
 * 注意: SPEAKER_FEE_ENABLED を true にすると初回の人からも参加費を取る。
 * この約束どおりにするには、「初回だけ無料」の判定を先に作ること。
 */
export const FIRST_FREE_NOTE = {
  jp: "初回は無料、2回目からは有料の予定です。",
  en: "Your first time is free. We plan to charge a fee from your second time.",
  tw: "首次參加免費，第二次起預計收費。",
  ko: "첫 참여는 무료이고, 두 번째부터는 유료로 운영할 예정이에요.",
} as const;
