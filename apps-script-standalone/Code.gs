/**
 * LPLSS 物理科互動溫習網 — Google Apps Script 零權限直讀版（只限 LPLSS 帳戶）
 * ===========================================================================
 * ✅ 完全不需要 Google Drive 權限（繞過學校 Workspace 對 DriveApp 的限制）
 * ✅ 完全不需要填 FOLDER_ID、甚至不需要按授權（0 OAuth Scopes）
 * ✅ 同 ZPD 實戰操練完全一樣的 HtmlService 架構，100% 即開即通！
 *
 * 在 Apps Script 左側「Files（檔案）」加入以下 8 個 HTML 檔案（檔名唔使打 .html）：
 *   1. index
 *   2. F3_Optics
 *   3. F4_1
 *   4. F4_2
 *   5. F5_1
 *   6. F5_2
 *   7. F6
 *   8. comics
 * （直接貼上 apps-script-standalone/ 資料夾內對應檔案的全部內容即可）
 */

const TITLES = {
  index: 'LPLSS 物理科互動溫習網總目錄｜F.3 – F.6 HKDSE Physics Revision Portal',
  F3_Optics: '中三物理（DSE 必修幾何光學）核心概念互動溫習網｜LPLSS Optics Concept Hub',
  F4_1: '中四物理期考核心概念互動溫習網｜LPLSS F.4 Physics Concept Hub',
  F4_2: '中四物理下學期核心概念互動溫習網 | F.4 Force & Motion Concept Hub',
  F5_1: '中五物理期考核心概念互動溫習網 | HKDSE F.5 Physics Pure Concept Compendium',
  F5_2: '中五物理下學期核心概念互動溫習網｜F.5 Term 2 E&M Concept Hub',
  F6: '中六物理期考核心概念互動溫習網｜F.6 Physics Concept Hub',
  comics: 'LPLSS 物理漫畫劇場｜雪雪 × 肥巴（白話拆解＋AI 助教升級版）'
};

const PAGE_ALIASES = { '漫畫劇場': 'comics' };

function doGet(e) {
  const requested = (e && e.parameter && e.parameter.page) || 'index';
  const key = TITLES[requested] ? requested : (PAGE_ALIASES[requested] || 'index');
  const appUrl = ScriptApp.getService().getUrl();

  try {
    const raw = HtmlService.createHtmlOutputFromFile(key).getContent();
    const html = raw.split('__LPLSS_GAS_EXEC_URL__').join(appUrl);
    return HtmlService.createHtmlOutput(html)
      .setTitle(TITLES[key])
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  } catch (err) {
    return HtmlService.createHtmlOutput(
      '<div style="font-family:sans-serif;max-width:640px;margin:48px auto;padding:24px;' +
      'border:2px solid #c62828;border-radius:12px;background:#fff5f5">' +
      '<h2 style="color:#c62828;margin-top:0">⚠️ 尚未加入分頁 HTML 檔：「' + key + '」</h2>' +
      '<p>請在 Apps Script 左側 Files 按「＋ → HTML」，新增名為 <b>' + key + '</b> 的檔案並貼上對應程式碼，然後更新部署版本。</p>' +
      '<p style="color:#666;font-size:13px">詳細錯誤：' + String(err) + '</p></div>'
    ).setTitle('LPLSS 物理科互動溫習網');
  }
}
