import type { AjlLevel } from "../../lib/ajl";

/**
 * 台湾の学習者になじみのある JLPT（日檢）での目安と、レベルの説明。
 * JLPT に会話の試験はないので、あくまで選ぶときの参考。
 */
export const JLPT_GUIDE: Record<AjlLevel, { jlpt: string; description: string }> = {
  1: { jlpt: "約 N5", description: "單字和簡單的打招呼" },
  2: { jlpt: "約 N4", description: "簡單的自我介紹和簡短回答" },
  3: { jlpt: "約 N3", description: "有人幫忙就能進行基本對話" },
  4: { jlpt: "約 N2", description: "能自然地聊熟悉的話題" },
  5: { jlpt: "約 N1", description: "能深入聊天，也能談抽象的話題" },
  6: { jlpt: "N1 以上", description: "接近母語者，什麼都能聊" },
};
