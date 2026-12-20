// Alan 集團小卡｜一張大卡全部顯示，不分頁，每 5 分鐘自動更新
const FEED = "https://raw.githubusercontent.com/longlin1120/alan-hq-cards/main/feed.json?v=" + Date.now();
const WEB = "https://raw.githack.com/longlin1120/alan-hq-cards/main/index.html";
const fm = FileManager.local();
const cp = fm.joinPath(fm.documentsDirectory(), "alan_card_cache_v4.json");
let f = null;
try { if (fm.fileExists(cp)) f = JSON.parse(fm.readString(cp)); } catch (e) {}
try { const r = new Request(FEED); r.timeoutInterval = 10; f = await r.loadJSON(); fm.writeString(cp, JSON.stringify(f)); } catch (e) {}
const fam = config.widgetFamily || "large";
const w = new ListWidget();
w.url = WEB; w.backgroundColor = new Color("#0f172a"); w.setPadding(6, 10, 4, 10);
const ACC = ["#f59e0b", "#22c55e", "#60a5fa", "#a78bfa", "#f472b6", "#38bdf8", "#fb7185"];

function head() {
  const h = w.addStack(); h.layoutHorizontally();
  const t = h.addText("Alan 集團"); t.font = Font.boldSystemFont(13); t.textColor = Color.white();
  h.addSpacer();
  const m = h.addText("營收 " + (f ? f.money : "?")); m.font = Font.boldSystemFont(11); m.textColor = new Color("#4ade80");
  w.addSpacer(2);
}

if (!f || !f.sections) {
  head(); const e = w.addText("暫時抓不到，點一下開網頁"); e.textColor = Color.white();
} else {
  head();
  const lim = fam === "small" ? 5 : f.sections.length;
  f.sections.slice(0, lim).forEach((s, i) => {
    const r = w.addStack(); r.layoutHorizontally();
    const dot = r.addText("●"); dot.font = Font.systemFont(11);
    dot.textColor = new Color(s.s === "r" ? "#ef4444" : (s.s === "y" ? "#f59e0b" : "#22c55e"));
    const n = r.addText(" " + s.t); n.font = Font.boldSystemFont(10); n.textColor = new Color(ACC[i % ACC.length]); n.lineLimit = 1;
    const c = r.addText(" " + (s.c || "")); c.font = Font.systemFont(8.5); c.textColor = new Color("#94a3b8"); c.lineLimit = 1;
    r.addSpacer();
    w.addSpacer(0.5);
    const d = w.addText("　" + (s.d || []).join("｜"));
    d.font = Font.systemFont(9.5); d.textColor = new Color("#e2e8f0"); d.lineLimit = 2; d.minimumScaleFactor = 0.7;
    w.addSpacer(1);
  });
  w.addSpacer();
  const a = w.addText("紅＝卡點　橙＝今天要處理　綠＝正常｜更新 " + f.updated);
  a.font = Font.systemFont(8.5); a.textColor = new Color("#94a3b8");
  w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);
}
if (config.runsInWidget) Script.setWidget(w);
else { if (fam === "small") w.presentSmall(); else if (fam === "medium") w.presentMedium(); else w.presentLarge(); }
Script.complete();
