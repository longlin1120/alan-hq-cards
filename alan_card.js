// Alan 集團小卡｜一張大卡全部顯示、字自動放大鋪滿整頁，點卡片或右上「同步」立即更新
const FEED = "https://raw.githubusercontent.com/longlin1120/alan-hq-cards/main/feed.json?v=" + Date.now();
const fm = FileManager.local();
const cp = fm.joinPath(fm.documentsDirectory(), "alan_card_cache_v5.json");
let f = null;
try { if (fm.fileExists(cp)) f = JSON.parse(fm.readString(cp)); } catch (e) {}
try { const r = new Request(FEED); r.timeoutInterval = 10; f = await r.loadJSON(); fm.writeString(cp, JSON.stringify(f)); } catch (e) {}
const fam = config.widgetFamily || "large";
const w = new ListWidget();
const SYNC = "scriptable:///run/" + encodeURIComponent(Script.name()) + "?sync=" + Date.now();
w.url = SYNC; w.backgroundColor = new Color("#0f172a"); w.setPadding(3, 9, 3, 9);
const ACC = ["#f59e0b", "#22c55e", "#60a5fa", "#a78bfa", "#f472b6", "#38bdf8", "#fb7185"];
// 卡片尺寸：0＝自動（iPhone 12/13/14/15 標準款與 Pro Max＝364×382；mini/SE＝329×345），也可直接填 364 或 329
const CARD_W = 0;
const upd = f && f.updated ? String(f.updated).replace(/^\d+\/\d+\s*/, "") : "--:--";

// 依手機實際螢幕估算大卡可用寬高（iPhone Pro 約 343x355、Pro Max 約 364x382）
const scr = Device.screenSize();
// 自動依手機實際螢幕寬推算大卡尺寸：iPhone 12/13/14/15＝364×382；iPhone Duo 外屏 466pt、內屏 626pt；mini/SE＝329×345
const sw = scr.width;
const CWD = fam === "small" ? 140 : fam === "medium" ? (sw >= 385 ? sw - 26 : 338)
  : (CARD_W > 0 ? CARD_W : (sw >= 600 ? 290 : (sw >= 440 ? 440 : (sw >= 385 ? sw - 26 : 329))));
const CHT = fam === "large" ? (sw >= 600 ? 300 : (sw >= 440 ? 452 : Math.round(CWD * 1.0495))) - 22 : 0;

if (!f || !f.sections) {
  const e = w.addText("暫時抓不到資料，點一下立即同步"); e.textColor = Color.white(); e.font = Font.systemFont(12);
} else {
  const wid = t => t.split("").reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 2 : 1), 0);
  const lim = fam === "small" ? 4 : fam === "medium" ? 7 : f.sections.length;
  const sections = f.sections.slice(0, lim).map(s => {
    const name = String(s.t || ""), cval = String(s.c || "");
    return { s, name, cval, items: (Array.isArray(s.d) ? s.d : (s.d ? [String(s.d)] : [])).filter(x => x),
      lw: wid(" " + name + " " + cval) };
  });
  // 第一次 pack：先算總行數，決定字級與行距，讓大卡剛好鋪滿
  const packAt = FT => {
    const thrAll = [];
    sections.forEach(o => {
      const LWt = Math.max(15, Math.min(20, o.lw + 1));
      const thr = Math.max(10, Math.floor(CWD / (FT * 0.556)) - LWt - 1);
      const thr2 = fam === "small" ? Math.min(thr, 22) : fam === "medium" ? Math.min(thr, 52) : thr;
      const flat = [];
      o.items.forEach(it => { if (wid(it) <= thr2) { flat.push(it); return; }
        let rest = it; while (wid(rest) > thr2) { const ch = rest.split(""); let k = 0, wv = 0;
          while (k < ch.length && wv + wid(ch[k]) <= thr2) { wv += wid(ch[k]); k++; }
          flat.push(ch.slice(0, k).join("")); rest = ch.slice(k).join(""); } if (rest) flat.push(rest); });
      const rows = []; let cur = [], wsum = 0;
      flat.forEach(it => { const wv = wid(it);
        if (cur.length && (cur.length >= 3 || wsum + wv + 2 > thr2)) { rows.push(cur); cur = []; wsum = 0; }
        cur.push(it); wsum += wv + 2; });
      if (cur.length) rows.push(cur);
      if (fam === "small") rows.length = 1;
      o.rows = rows.length ? rows : [[""]]; o.LWt = LWt; thrAll.push(thr2);
    });
    return sections.reduce((a, o) => a + o.rows.length, 0);
  };
  let FT = fam === "large" ? 10 : 9.5;
  let rowsN = packAt(FT);
  if (fam === "large") {
    // 標題約 20、頁尾約 13、每行最低需 FT*1.16；求最大字級使內容剛好鋪滿
    FT = 13; rowsN = packAt(FT);
    let guard = 0;
    while (FT > 9.4 && guard++ < 30) { if (24 + rowsN * (FT * 1.27 + 0.9) <= CHT * 1.0) break; FT = Math.round((FT - 0.2) * 10) / 10; rowsN = packAt(FT); }
  }
  const rowH = fam === "large" ? Math.min(FT * 1.72, (CHT - 16) / Math.max(1, rowsN)) : 0;
  const vp = fam === "large" ? Math.max(0, (rowH - FT * 1.30 - 0.9) / 2) : (fam === "medium" ? 0.8 : 0.2);

  // 標題列：左「● 集團總部」，右藍色「同步 HH:MM」按鈕
  const hd = w.addStack(); hd.layoutHorizontally(); hd.url = SYNC;
  const hfs = fam === "large" ? Math.min(13, FT + 1) : 11.5;
  const ht = hd.addText("● 集團總部"); ht.font = Font.boldSystemFont(hfs); ht.textColor = Color.white(); ht.lineLimit = 1;
  hd.addSpacer();
  const bt = hd.addStack(); bt.backgroundColor = new Color("#2563eb"); bt.cornerRadius = 7; bt.setPadding(2, 8, 2, 8); bt.url = SYNC;
  const btx = bt.addText("同步 " + upd); btx.font = Font.boldSystemFont(hfs - 1); btx.textColor = Color.white(); btx.lineLimit = 1;

  sections.forEach((o, i) => {
    const col = new Color(o.s.s === "r" ? "#ef4444" : (o.s.s === "y" ? "#f59e0b" : "#22c55e"));
    const padN = Math.max(1, o.LWt - o.lw);
    const padTxt = "　".repeat(Math.floor(padN / 2)) + " ";
    o.rows.forEach((row, k) => {
      const r = w.addStack(); r.layoutHorizontally(); r.spacing = 0; r.url = SYNC;
      r.setPadding(vp, 0, vp, 0);
      if (k === 0) {
        const dot = r.addText("●"); dot.font = Font.systemFont(FT * 1.06); dot.textColor = col; dot.lineLimit = 1;
        const n = r.addText(" " + o.name); n.font = Font.boldSystemFont(FT + 0.8); n.textColor = new Color(ACC[i % ACC.length]); n.lineLimit = 1; n.minimumScaleFactor = 0.7;
        const c = r.addText(o.cval ? " " + o.cval : ""); c.font = Font.boldSystemFont(FT); c.textColor = new Color("#facc15"); c.lineLimit = 1; c.minimumScaleFactor = 0.7;
        const sp = r.addText(padTxt); sp.font = Font.systemFont(FT); sp.lineLimit = 1; sp.minimumScaleFactor = 0.1;
      } else {
        const sp = r.addText("●" + "　".repeat(Math.floor((o.LWt - 1) / 2))); sp.font = Font.systemFont(FT * 1.06); sp.lineLimit = 1; sp.minimumScaleFactor = 0.1; sp.textOpacity = 0;
      }
      const d = r.addText("　" + row.join("　")); d.font = Font.systemFont(FT); d.textColor = new Color("#e2e8f0"); d.lineLimit = 1; d.minimumScaleFactor = 0.72;
    });
  });
  w.addSpacer();
  const a = w.addText("●紅=卡點 ●橙=今天處理 ●綠=正常");
  a.font = Font.systemFont(fam === "large" ? 8.8 : 8.5); a.textColor = new Color("#94a3b8");
  w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);
}
if (config.runsInWidget) Script.setWidget(w);
else { if (fam === "small") w.presentSmall(); else if (fam === "medium") w.presentMedium(); else w.presentLarge(); }
Script.complete();
