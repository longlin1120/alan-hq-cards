// Alan 集團小卡｜主畫面小工具：每個工具做到哪裡（自動抓，點開看全部）
const FEED = "https://raw.githubusercontent.com/longlin1120/alan-hq-cards/main/feed.json";
const WEB = "https://raw.githack.com/longlin1120/alan-hq-cards/main/index.html";
const fm = FileManager.local();
const cp = fm.joinPath(fm.documentsDirectory(), "alan_card_cache.json");
let f = null;
try { if (fm.fileExists(cp)) f = JSON.parse(fm.readString(cp)); } catch (e) {}
try {
  const r = new Request(FEED); r.timeoutInterval = 10;
  f = await r.loadJSON(); fm.writeString(cp, JSON.stringify(f));
} catch (e) {}
const w = new ListWidget();
w.url = WEB;
w.backgroundColor = new Color("#0f172a");
w.setPadding(9, 12, 8, 12);
const fam = config.widgetFamily || "medium";
const head = w.addStack(); head.layoutHorizontally();
const t = head.addText("Alan 集團"); t.font = Font.boldSystemFont(15); t.textColor = Color.white();
head.addSpacer();
const m = head.addText("營收 " + (f ? f.money : "?")); m.font = Font.semiboldSystemFont(12); m.textColor = new Color("#4ade80");
w.addSpacer(3);
if (f) {
  const rows = (f.workers || []).slice(0, fam === "large" ? 9 : (fam === "small" ? 3 : 6));
  rows.forEach((x) => {
    const r = w.addStack(); r.layoutHorizontally();
    const n = r.addText(x.n); n.font = Font.boldSystemFont(11); n.textColor = new Color("#93c5fd"); n.lineLimit = 1;
    const d = r.addText("  " + x.w); d.font = Font.systemFont(10.5); d.textColor = new Color("#e2e8f0"); d.lineLimit = 1; d.minimumScaleFactor = 0.7;
    r.addSpacer();
    const c = r.addText(x.c); c.font = Font.systemFont(9); c.textColor = new Color("#94a3b8"); c.lineLimit = 1;
    w.addSpacer(1);
  });
} else {
  const e = w.addText("暫時抓不到最新進度，點一下重試"); e.font = Font.systemFont(12); e.textColor = Color.white();
}
w.addSpacer();
const a = w.addText("更新 " + (f ? f.updated : "") + "　點我開全部"); a.font = Font.systemFont(9); a.textColor = new Color("#94a3b8");
w.refreshAfterDate = new Date(Date.now() + 10 * 60 * 1000);
if (config.runsInWidget) Script.setWidget(w);
else { if (fam === "small") w.presentSmall(); else if (fam === "large") w.presentLarge(); else w.presentMedium(); }
Script.complete();
