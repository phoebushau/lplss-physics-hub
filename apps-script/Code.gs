/**
 * LPLSS 物理科互動溫習網 — Google Apps Script 一鍵零權限版（只限 LPLSS 帳戶）
 * ===========================================================================
 * 💡 點解之前 Drive 資料夾版出 "No item with the given ID could be found"？
 *    因為學校 lplss.edu.hk 嘅 Google Workspace 管理員封鎖咗自建 Apps Script 讀取 DriveApp API！
 *
 * ✅ 呢個新版本【完全唔使 Google Drive 權限、唔使填 FOLDER_ID】：
 *    只要貼呢 1 個 Code.gs 檔案即刻跑得！（唔使逐個手動貼 8 個 HTML！）
 *    佢會喺後台用 UrlFetchApp 由你嘅 GitHub 倉庫即時抓取最新 HTML 再派俾已登入 @lplss.edu.hk 嘅學生；
 *    日後如果你將 GitHub Pages 關閉，或者更新咗 GitHub 檔案，呢度一樣全自動同步！
 *
 * （如果你連 GitHub 倉庫都想轉做 Private，就改用 apps-script-standalone/ 入面嘅內嵌 HTML 版。）
 */

const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com/phoebushau/lplss-physics-hub/main/';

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

const PAGE_ALIASES = { '漫畫劇場': 'comics' };
const DEFAULT_TITLE = 'LPLSS 物理科互動溫習網';

function doGet(e) {
  const requested = (e && e.parameter && e.parameter.page) || 'index';
  const key = PAGES[requested] ? requested : (PAGE_ALIASES[requested] || 'index');
  const appUrl = ScriptApp.getService().getUrl();

  let raw;
  try {
    raw = loadPage_(key);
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

/**
 * 優先讀取專案內嵌 HTML 檔（如有加入 index.html 等），
 * 否則自動由 GitHub Raw 抓取並快取 5 分鐘（完全無需 DriveApp 權限！）
 */
function loadPage_(key) {
  try {
    return HtmlService.createHtmlOutputFromFile(key).getContent();
  } catch (_) {
    // 專案內未放該 HTML 檔 → 自動由 GitHub Raw 讀取
  }
  const cache = CacheService.getScriptCache();
  const cacheKey = 'lplss_phy_v1_' + key;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const url = GITHUB_RAW_BASE + encodeURIComponent(PAGES[key]);
  const resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) {
    throw new Error('讀取 ' + PAGES[key] + ' 失敗（HTTP ' + resp.getResponseCode() + '）');
  }
  const text = resp.getContentText('UTF-8');
  // Apps Script 單一 Cache 上限 100KB，細檔自動快取 5 分鐘，大檔即時回傳
  if (text.length < 95000) {
    try { cache.put(cacheKey, text, 300); } catch (_) {}
  }
  return text;
}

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
    '<p>' + safe + '</p></div>';
}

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
