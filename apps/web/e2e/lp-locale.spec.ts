import { test, expect } from "@playwright/test";

// /lp は URL を変えずに、見る人の言語で中身が変わる。
const TW = "每個人一定";
const EN = "What is aiment?";

const cases: { name: string; path: string; headers: Record<string, string>; want: string }[] = [
  { name: "台湾のブラウザ", path: "/lp", headers: { "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8" }, want: TW },
  { name: "英語のブラウザ", path: "/lp", headers: { "Accept-Language": "en-US,en;q=0.9,zh-TW;q=0.5" }, want: EN },
  { name: "簡体字のブラウザ", path: "/lp", headers: { "Accept-Language": "zh-CN,zh;q=0.9" }, want: EN },
  { name: "?lang=tw はブラウザの言語より優先", path: "/lp?lang=tw", headers: { "Accept-Language": "en" }, want: TW },
  { name: "?lang=en はブラウザの言語より優先", path: "/lp?lang=en", headers: { "Accept-Language": "zh-TW" }, want: EN },
  { name: "前に選んだ言語を覚えている", path: "/lp", headers: { "Accept-Language": "en", Cookie: "aiment_locale=tw" }, want: TW },
  { name: "計測用の属性がついていても同じ", path: "/lp?utm_source=threads", headers: { "Accept-Language": "zh-TW" }, want: TW },
];

test.describe("/lp の言語", () => {
  for (const c of cases) {
    test(c.name, async ({ request }) => {
      const res = await request.get(c.path, { headers: c.headers });
      expect(res.ok()).toBeTruthy();
      const html = await res.text();
      expect(html).toContain(c.want);
      expect(html).not.toContain(c.want === TW ? EN : TW);
    });
  }
});
