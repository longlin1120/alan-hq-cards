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
w.url = WEB; w.backgroundColor = new Color("#0f172a"); w.setPadding(4, 9, 3, 9);
const ACC = ["#f59e0b", "#22c55e", "#60a5fa", "#a78bfa", "#f472b6", "#38bdf8", "#fb7185"];

function head() {}

if (!f || !f.sections) {
  head(); const e = w.addText("暫時抓不到資料，點一下開網頁"); e.textColor = Color.white(); e.font = Font.systemFont(12);
} else {
  head();
  const lim = fam === "small" ? 5 : fam === "medium" ? 7 : f.sections.length;
  const wid = t => t.split("").reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 2 : 1), 0);
  const CW = fam === "small" ? 14 : fam === "medium" ? 28 : 20; // 左欄寬（半形單位）
  // 細項打包：每行最多 2 項（長項 1 項），單行總寬不超過 24 單位（字太多會自動縮小）
  const pack = (items, mx, thr) => { const rows = []; let cur = [], wsum = 0;
    const flat = [];
    items.forEach(it => { if (wid(it) <= thr) { flat.push(it); return; }
      let rest = it; while (wid(rest) > thr) { const ch = rest.split(""); let k = 0, w = 0; while (k < ch.length && w + wid(ch[k]) <= thr) { w += wid(ch[k]); k++; } flat.push(ch.slice(0, k).join("")); rest = ch.slice(k).join(""); } if (rest) flat.push(rest); });
    flat.forEach(it => { const wv = wid(it);
      if (cur.length && (cur.length >= (mx || 2) || wsum + wv + 2 > thr)) { rows.push(cur); cur = []; wsum = 0; }
      cur.push(it); wsum += wv + 2; });
    if (cur.length) rows.push(cur); return rows; };
  f.sections.slice(0, lim).forEach((s, i) => {
    const col = new Color(s.s === "r" ? "#ef4444" : (s.s === "y" ? "#f59e0b" : "#22c55e"));
    const name = String(s.t || ""), cval = String(s.c || "");
    const items0 = Array.isArray(s.d) ? s.d : (s.d ? [String(s.d)] : []);
    const lw = wid(" " + name + " " + cval);
    const LWt = Math.max(15, Math.min(CW, lw + 1));
    const thr = Math.max(10, Math.floor((fam === "small" ? 140 : fam === "medium" ? 300 : 300) / 5.359999999999999) - LWt - 1);
    const rows = pack(items0.filter(x => x), s.one ? 1 : 3, thr);
    const nRows = Math.max(1, rows.length);
    // 左欄佔位：補滿到 LWt 單位
    const padN = Math.max(1, LWt - lw);
    const padTxt = "　".repeat(Math.floor(padN / 2)) + " ";
    for (let k = 0; k < nRows; k++) {
      const r = w.addStack(); r.layoutHorizontally(); r.spacing = 0;
      if (k === 0) {
        const dot = r.addText("●"); dot.font = Font.systemFont(11); dot.textColor = col; dot.lineLimit = 1;
        const n = r.addText(" " + name); n.font = Font.boldSystemFont(11.62); n.textColor = new Color(ACC[i % ACC.length]); n.lineLimit = 1; n.minimumScaleFactor = 0.7;
        const c = r.addText(cval ? " " + cval : ""); c.font = Font.boldSystemFont(10.62); c.textColor = new Color("#facc15"); c.lineLimit = 1; c.minimumScaleFactor = 0.7;
        const sp = r.addText(padTxt); sp.font = Font.systemFont(10.62); sp.lineLimit = 1; sp.minimumScaleFactor = 0.1;
      } else {
        const sp = r.addText("●" + "　".repeat(Math.floor((LWt - 1) / 2))); sp.font = Font.systemFont(11); sp.lineLimit = 1; sp.minimumScaleFactor = 0.1; sp.textOpacity = 0;
      }
      const d = r.addText("　" + (rows[k] ? rows[k].join("　") : "")); d.font = Font.systemFont(10.62); d.textColor = new Color("#e2e8f0"); d.lineLimit = 1; d.minimumScaleFactor = 0.72;
    }
  });
  w.addSpacer();
  const a = w.addText("紅=卡點 橙=今天處理 綠=正常｜更新 " + f.updated);
  a.font = Font.systemFont(8.5); a.textColor = new Color("#94a3b8");
  w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);
}
if (config.runsInWidget) Script.setWidget(w);
else { if (fam === "small") w.presentSmall(); else if (fam === "medium") w.presentMedium(); else w.presentLarge(); }
Script.complete();
