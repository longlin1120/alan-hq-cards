// Alan 集團小卡｜主畫面小工具（每 30 分鐘自動抓最新進度）
const FEED = "https://raw.githack.com/longlin1120/alan-hq-cards/main/feed.json";
let f = null;
try {
  const cache = FileManager.local();
  const p = cache.joinPath(cache.documentsDirectory(), "alan_card_cache.json");
  if (cache.fileExists(p)) f = JSON.parse(cache.readString(p));
  const r = new Request(FEED);
  r.timeoutInterval = 10;
  f = await r.loadJSON();
  cache.writeString(p, JSON.stringify(f));
} catch (e) {}

const w = new ListWidget();
w.backgroundColor = new Color("#0f172a");
w.setPadding(12, 14, 10, 14);
const size = config.widgetFamily || "medium";

if (f) {
  const head = w.addStack();
  head.layoutHorizontally();
  const t = head.addText("Alan 集團");
  t.font = Font.boldSystemFont(14);
  t.textColor = Color.white();
  head.addSpacer();
  const m = head.addText("營收 " + (f.money || "$0"));
  m.font = Font.semiboldSystemFont(12);
  m.textColor = new Color("#4ade80");
  w.addSpacer(4);

  const n = size === "small" ? 3 : 5;
  (f.lines || []).slice(0, n).forEach((l) => {
    const row = w.addStack();
    row.layoutHorizontally();
    const u = row.addText(l.unit);
    u.font = Font.boldSystemFont(11);
    u.textColor = new Color("#93c5fd");
    u.lineLimit = 1;
    u.minimumScaleFactor = 0.8;
    const s = row.addText(" " + l.text);
    s.font = Font.systemFont(11);
    s.textColor = new Color("#e2e8f0");
    s.lineLimit = 1;
    s.minimumScaleFactor = 0.8;
    w.addSpacer(2);
  });

  w.addSpacer();
  const ft = w.addStack();
  ft.layoutHorizontally();
  const a = ft.addText("更新 " + (f.updated || ""));
  a.font = Font.systemFont(9);
  a.textColor = new Color("#94a3b8");
  ft.addSpacer();
  const k = ft.addText("點一下看全部");
  k.font = Font.systemFont(9);
  k.textColor = new Color("#fbbf24");
} else {
  const e = w.addText("暫時抓不到最新進度\n點一下重試");
  e.font = Font.systemFont(12);
  e.textColor = Color.white();
}

w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
if (config.runsInWidget) {
  Script.setWidget(w);
} else {
  if (size === "small") w.presentSmall();
  else w.presentMedium();
}
Script.complete();
