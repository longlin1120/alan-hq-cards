// Alan 集團小卡（詳細版）｜Scriptable 主畫面小工具
// 編輯小工具 → Parameter 填：總覽（預設）或 細項（每 5 分鐘自動換頁）
const FEED = "https://raw.githubusercontent.com/longlin1120/alan-hq-cards/main/feed.json?v=" + Date.now();
const WEB = "https://raw.githack.com/longlin1120/alan-hq-cards/main/index.html";
const fm = FileManager.local();
const cp = fm.joinPath(fm.documentsDirectory(), "alan_card_cache_v2.json");
let f = null;
try { if (fm.fileExists(cp)) f = JSON.parse(fm.readString(cp)); } catch (e) {}
try {
  const r = new Request(FEED); r.timeoutInterval = 10;
  f = await r.loadJSON(); fm.writeString(cp, JSON.stringify(f));
} catch (e) {}
const mode = (args.widgetParameter || "總覽").trim();
const fam = config.widgetFamily || "medium";
const w = new ListWidget();
w.url = WEB;
w.backgroundColor = new Color("#0f172a");
w.setPadding(8, 12, 6, 12);
const BG = new Color("#1e293b");
const ACC = ["#f59e0b", "#22c55e", "#60a5fa", "#a78bfa", "#f472b6", "#38bdf8", "#fb7185"];
const NEXT = 5 * 60 * 1000;

function head(title) {
  const h = w.addStack(); h.layoutHorizontally();
  const t = h.addText(title); t.font = Font.boldSystemFont(14); t.textColor = Color.white();
  h.addSpacer();
  const m = h.addText("營收 " + (f ? f.money : "?")); m.font = Font.boldSystemFont(12); m.textColor = new Color("#4ade80");
  w.addSpacer(3);
}
function foot(extra) {
  w.addSpacer();
  const a = w.addText("更新 " + (f ? f.updated : "") + "｜" + extra);
  a.font = Font.systemFont(9); a.textColor = new Color("#94a3b8");
}
function sectionRow(s, i, details) {
  const box = w.addStack(); box.layoutVertically();
  box.backgroundColor = BG; box.cornerRadius = 6; box.setPadding(3, 6, 3, 6);
  const r = box.addStack(); r.layoutHorizontally();
  const n = r.addText("● " + s.t); n.font = Font.boldSystemFont(11); n.textColor = new Color(ACC[i % ACC.length]);
  r.addSpacer();
  const c = r.addText(s.c || ""); c.font = Font.systemFont(9); c.textColor = new Color("#94a3b8");
  const ds = details ? (s.d || []) : (s.d || []).slice(0, 1);
  ds.forEach((x) => {
    const d = box.addText("　" + x); d.font = Font.systemFont(10); d.textColor = new Color("#e2e8f0");
    d.lineLimit = 1; d.minimumScaleFactor = 0.7;
  });
  w.addSpacer(2);
}

if (!f || !f.sections) {
  head("Alan 集團");
  const e = w.addText("暫時抓不到，點一下開網頁看"); e.textColor = Color.white();
} else if (mode.indexOf("細項") >= 0 && fam !== "medium") {
  const per = fam === "small" ? 3 : 5;
  const pages = Math.ceil(f.sections.length / per);
  const p = Math.floor(Date.now() / NEXT) % pages;
  const part = f.sections.slice(p * per, p * per + per);
  head("Alan 集團｜細項 " + (p + 1) + "/" + pages);
  part.forEach((s, i) => sectionRow(s, p * per + i, true));
  foot("5 分鐘後自動換頁，點開看全部");
  w.refreshAfterDate = new Date(Date.now() + NEXT);
} else {
  head("Alan 集團｜總覽");
  const list = fam === "small" ? f.sections.slice(0, 5) : f.sections;
  list.forEach((s, i) => sectionRow(s, i, false));
  foot("點開看全部");
  w.refreshAfterDate = new Date(Date.now() + NEXT);
}

if (config.runsInWidget) Script.setWidget(w);
else { if (fam === "small") w.presentSmall(); else if (fam === "large") w.presentLarge(); else w.presentMedium(); }
Script.complete();
