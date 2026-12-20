// Alan 集團小卡｜一張大卡全部顯示，不分頁，點右上「同步」立即更新
const FEED = "https://raw.githubusercontent.com/longlin1120/alan-hq-cards/main/feed.json?v=" + Date.now();
const WEB = "https://raw.githack.com/longlin1120/alan-hq-cards/main/index.html?v=" + Date.now();
const fm = FileManager.local();
const cp = fm.joinPath(fm.documentsDirectory(), "alan_card_cache_v4.json");
let f = null;
try { if (fm.fileExists(cp)) f = JSON.parse(fm.readString(cp)); } catch (e) {}
try { const r = new Request(FEED); r.timeoutInterval = 10; f = await r.loadJSON(); fm.writeString(cp, JSON.stringify(f)); } catch (e) {}
const fam = config.widgetFamily || "large";
const w = new ListWidget();
const SYNC = "scriptable:///run/" + encodeURIComponent(Script.name()) + "?sync=" + Date.now();
w.url = SYNC; w.backgroundColor = new Color("#0f172a"); w.setPadding(3, 9, 3, 9);
const ACC = ["#f59e0b", "#22c55e", "#60a5fa", "#a78bfa", "#f472b6", "#38bdf8", "#fb7185"];

const upd = f && f.updated ? String(f.updated).replace(/^\d+\/\d+\s*/, "") : "--:--";

if (!f || !f.sections) {
  const e = w.addText("暫時抓不到資料，點一下立即同步"); e.textColor = Color.white(); e.font = Font.systemFont(12);
} else {
  const lim = fam === "small" ? 4 : fam === "medium" ? 7 : f.sections.length;
  const wid = t => t.split("").reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 2 : 1), 0);
  const CW = fam === "small" ? 14 : fam === "medium" ? 28 : 20;
  const pack = (items, mx, thr) => { const rows = []; let cur = [], wsum = 0;
    const flat = [];
    items.forEach(it => { if (wid(it) <= thr) { flat.push(it); return; }
      let rest = it; while (wid(rest) > thr) { const ch = rest.split(""); let k = 0, w = 0; while (k < ch.length && w + wid(ch[k]) <= thr) { w += wid(ch[k]); k++; } flat.push(ch.slice(0, k).join("")); rest = ch.slice(k).join(""); } if (rest) flat.push(rest); });
    flat.forEach(it => { const wv = wid(it);
      if (cur.length && (cur.length >= (mx || 2) || wsum + wv + 2 > thr)) { rows.push(cur); cur = []; wsum = 0; }
      cur.push(it); wsum += wv + 2; });
    if (cur.length) rows.push(cur); return rows; };
  // 標題列：左「● 集團總部」，右「同步 HH:MM」按鈕
  const hd = w.addStack(); hd.layoutHorizontally(); hd.setPadding(0, 0, fam === "large" ? 2 : 1, 0);
  const ht = hd.addText("● 集團總部"); ht.font = Font.boldSystemFont(11.5); ht.textColor = Color.white(); ht.lineLimit = 1;
  hd.addSpacer();
  const bt = hd.addStack(); bt.backgroundColor = new Color("#2563eb"); bt.cornerRadius = 7; bt.setPadding(2, 8, 2, 8); bt.url = SYNC;
  const btx = bt.addText("同步 " + upd); btx.font = Font.boldSystemFont(10.5); btx.textColor = Color.white(); btx.lineLimit = 1;
  const FT = fam === "large" ? 9.9 : 9.5;
  f.sections.slice(0, lim).forEach((s, i) => {
    const col = new Color(s.s === "r" ? "#ef4444" : (s.s === "y" ? "#f59e0b" : "#22c55e"));
    const name = String(s.t || ""), cval = String(s.c || "");
    const items0 = Array.isArray(s.d) ? s.d : (s.d ? [String(s.d)] : []);
    const lw = wid(" " + name + " " + cval);
    const LWt = Math.max(15, Math.min(CW, lw + 1));
    const thr = Math.max(10, Math.floor((fam === "small" ? 140 : fam === "medium" ? 300 : 300) / 5.425) - LWt - 1);
    const rows = pack(items0.filter(x => x), s.one ? 1 : 3, thr);
    if (fam === "small") rows.length = 1;
    const nRows = Math.max(1, rows.length);
    const padN = Math.max(1, LWt - lw);
    const padTxt = "　".repeat(Math.floor(padN / 2)) + " ";
    for (let k = 0; k < nRows; k++) {
      const r = w.addStack(); r.layoutHorizontally(); r.spacing = 0; r.url = SYNC;
      if (fam === "large") r.setPadding(0.4, 0, 0.4, 0);
      if (k === 0) {
        const dot = r.addText("●"); dot.font = Font.systemFont(10.5); dot.textColor = col; dot.lineLimit = 1;
        const n = r.addText(" " + name); n.font = Font.boldSystemFont(FT + 1); n.textColor = new Color(ACC[i % ACC.length]); n.lineLimit = 1; n.minimumScaleFactor = 0.7;
        const c = r.addText(cval ? " " + cval : ""); c.font = Font.boldSystemFont(FT); c.textColor = new Color("#facc15"); c.lineLimit = 1; c.minimumScaleFactor = 0.7;
        const sp = r.addText(padTxt); sp.font = Font.systemFont(FT); sp.lineLimit = 1; sp.minimumScaleFactor = 0.1;
      } else {
        const sp = r.addText("●" + "　".repeat(Math.floor((LWt - 1) / 2))); sp.font = Font.systemFont(10.5); sp.lineLimit = 1; sp.minimumScaleFactor = 0.1; sp.textOpacity = 0;
      }
      const d = r.addText("　" + (rows[k] ? rows[k].join("　") : "")); d.font = Font.systemFont(FT); d.textColor = new Color("#e2e8f0"); d.lineLimit = 1; d.minimumScaleFactor = 0.72;
    }
  });
  w.addSpacer();
  const a = w.addText("●紅=卡點 ●橙=今天處理 ●綠=正常");
  a.font = Font.systemFont(8.5); a.textColor = new Color("#94a3b8");
  w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);
}
if (config.runsInWidget) Script.setWidget(w);
else { if (fam === "small") w.presentSmall(); else if (fam === "medium") w.presentMedium(); else w.presentLarge(); }
Script.complete();
