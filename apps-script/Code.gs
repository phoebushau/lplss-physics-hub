/**
 * LPLSS 物理科互動溫習網 — Google Apps Script 網頁應用程式（只限 LPLSS 帳戶）
 * ---------------------------------------------------------------------------
 * 作用：把溫習網的 HTML 檔（放在學校 Google Drive 資料夾）經 Apps Script 發佈，
 *       部署時選「誰可以存取：LPLSS（lplss.edu.hk）網域內的任何人」，
 *       學生就必須用 LPLSS Google 帳戶登入先睇到，同 ZPD 實戰操練一樣。
 *
 * 只需改下面 FOLDER_ID 一行，其餘不用改。
 * 網址用法：  <網頁應用程式網址>?page=F4_1   （無 page 參數 = 總目錄）
 */

/** ① 貼上存放 HTML 檔的 Drive 資料夾 ID（資料夾網址 /folders/ 後面那串字） */
const FOLDER_ID = 'PASTE_YOUR_DRIVE_FOLDER_ID_HERE';

/** page 參數 → Drive 內的檔案名稱（檔名必須一模一樣） */
const PAGES = {
  index: 'index.html',
  F3_Optics: 'F3_Optics.html',
  F4_1: 'F4_1.html',
  F4_2: 'F4_2.html',
  F5_1: 'F5_1.html',
  F5_2: 'F5_2.html',
  F6: 'F6.html',
  comics: 'comics.html'
};

/** 舊檔名別名（例如中文檔名漫畫劇場.html → comics） */
const PAGE_ALIASES = { '漫畫劇場': 'comics' };

const DEFAULT_TITLE = 'LPLSS 物理科互動溫習網';

/** 網頁應用程式入口 */
function doGet(e) {
  const requested = (e && e.parameter && e.parameter.page) || 'index';
  const key = PAGES[requested] ? requested : (PAGE_ALIASES[requested] || 'index');
  const appUrl = ScriptApp.getService().getUrl();

  let raw;
  try {
    raw = loadPageFromDrive_(PAGES[key]);
  } catch (err) {
    return HtmlService.createHtmlOutput(errorPage_(String(err && err.message ? err.message : err)))
      .setTitle(DEFAULT_TITLE)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }

  const html = transformHtml_(raw, appUrl);
  return HtmlService.createHtmlOutput(html)
    .setTitle(extractTitle_(raw) || DEFAULT_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** 老師一鍵自我檢查（在上方下拉選單揀 testDriveConnection 按 Run 即可授權及檢查 8 個檔案） */
function testDriveConnection() {
  Object.keys(PAGES).forEach(function (k) {
    const content = loadPageFromDrive_(PAGES[k]);
    Logger.log('✅ 成功讀取 ' + PAGES[k] + '（' + content.length + ' 字元）');
  });
}

/** 由 Drive 資料夾讀取指定檔名（如有同名檔，取最近更新的一個） */
function loadPageFromDrive_(fileName) {
  const rawId = (FOLDER_ID || '').trim();
  if (!rawId || rawId.indexOf('PASTE_') === 0) {
    throw new Error('未設定 FOLDER_ID：請在 Code.gs 貼上 Drive 資料夾 ID（或資料夾網址）。');
  }
  const urlMatch = rawId.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  const cleanId = urlMatch ? urlMatch[1] : rawId.split('?')[0];
  const folder = DriveApp.getFolderById(cleanId);
  const it = folder.getFilesByName(fileName);
  let latest = null;
  while (it.hasNext()) {
    const f = it.next();
    if (f.isTrashed()) continue;
    if (!latest || f.getLastUpdated() > latest.getLastUpdated()) latest = f;
  }
  if (!latest) {
    throw new Error('資料夾內找不到「' + fileName + '」。請確認已上載並且檔名完全相同。');
  }
  if (latest.getMimeType() === MimeType.GOOGLE_DOCS) {
    throw new Error('「' + fileName + '」被轉成了 Google 文件。請在 Drive 設定關閉「將上傳的檔案轉換為 Google 文件編輯器格式」，再重新上載原始 .html 檔。');
  }
  return latest.getBlob().getDataAsString('UTF-8');
}

/**
 * 把原本 GitHub Pages 版本的 HTML 調整成適合 Apps Script 的版本：
 *  1. 站內連結（index.html、F4_1.html …）→ 網頁應用程式網址 ?page=xxx，並以 target="_top" 開啟
 *  2. 注入一小段相容程式：外部連結自動開新分頁；「複製提示詞」在 Apps Script 框架內仍可用
 * 原檔不用改，GitHub 版本與 Drive 版本可以是同一份檔案。
 */
function transformHtml_(html, appUrl) {
  const names = Object.keys(PAGES).concat(Object.keys(PAGE_ALIASES))
    .map(function (n) { return n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); })
    .join('|');
  const linkRe = new RegExp('href="(' + names + ')\\.html(?:#[^"]*)?"', 'g');
  let out = html.replace(linkRe, function (m, name) {
    const page = PAGES[name] ? name : PAGE_ALIASES[name];
    const url = page === 'index' ? appUrl : appUrl + '?page=' + encodeURIComponent(page);
    return 'href="' + url + '" target="_top"';
  });

  const headMatch = out.match(/<head[^>]*>/i);
  if (headMatch) {
    const at = headMatch.index + headMatch[0].length;
    out = out.slice(0, at) + '\n' + COMPAT_SHIM_ + out.slice(at);
  } else {
    out = COMPAT_SHIM_ + out;
  }
  return out;
}

/** 取 <title> 作分頁標題 */
function extractTitle_(html) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? m[1].trim() : '';
}

function errorPage_(msg) {
  const safe = msg.replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  });
  return '<div style="font-family:sans-serif;max-width:640px;margin:48px auto;padding:24px;' +
    'border:2px solid #c62828;border-radius:12px;background:#fff5f5">' +
    '<h2 style="color:#c62828;margin-top:0">⚠️ 溫習網暫時未能載入</h2>' +
    '<p>' + safe + '</p><p style="color:#666">（老師請檢查 Drive 資料夾及 Code.gs 設定）</p></div>';
}

/**
 * Apps Script 會把網頁放在 Google 的 iframe 入面：
 *  - 指向其他網站的連結如果無 target，會被拒絕 → 自動改為開新分頁
 *  - navigator.clipboard 可能被 iframe 權限阻擋 → 先用 execCommand('copy') 同步複製
 */
const COMPAT_SHIM_ = [
  '<script>',
  '(function () {',
  '  document.addEventListener("click", function (ev) {',
  '    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;',
  '    if (!a) return;',
  '    var href = a.getAttribute("href") || "";',
  '    if (/^https?:\\/\\//i.test(href) && !a.getAttribute("target")) a.setAttribute("target", "_blank");',
  '  }, true);',
  '  function syncCopy(text) {',
  '    try {',
  '      var ta = document.createElement("textarea");',
  '      ta.value = String(text); ta.setAttribute("readonly", "");',
  '      ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";',
  '      (document.body || document.documentElement).appendChild(ta);',
  '      ta.select();',
  '      var ok = document.execCommand("copy");',
  '      ta.parentNode.removeChild(ta);',
  '      return ok;',
  '    } catch (e) { return false; }',
  '  }',
  '  try {',
  '    var cb = navigator.clipboard;',
  '    var orig = cb && cb.writeText ? cb.writeText.bind(cb) : null;',
  '    var patched = function (text) {',
  '      if (syncCopy(text)) return Promise.resolve();',
  '      return orig ? orig(text) : Promise.reject(new Error("clipboard unavailable"));',
  '    };',
  '    if (cb) { cb.writeText = patched; }',
  '    else { Object.defineProperty(navigator, "clipboard", { value: { writeText: patched }, configurable: true }); }',
  '  } catch (e) {}',
  '})();',
  '</script>'
].join('\n');
