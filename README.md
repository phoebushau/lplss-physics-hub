# LPLSS 物理科核心概念互動溫習網 (HKDSE Physics Concept Hub)

本倉庫託管 **LPLSS 香港中學文憑試（HKDSE）物理科互動自學平台**，採用零外部伺服器依賴的單檔 HTML 架構，支援一鍵透過 **GitHub Pages** 自動發佈，亦可直接以網址嵌入 **Google Sites**。

## 🌐 線上發佈網址（GitHub Pages）

- **溫習網總目錄首頁**：<https://phoebushau.github.io/lplss-physics-hub/>
- **中三必修｜幾何光學 (Book 3A Ch 1–3)**：<https://phoebushau.github.io/lplss-physics-hub/F3_Optics.html>
- **中四上｜熱學 Ch 1–3 ＆ 波動與聲波 Ch 1–3**：<https://phoebushau.github.io/lplss-physics-hub/F4_1.html>
- **中四下｜力和運動 (Book 2 Ch 1–5)**：<https://phoebushau.github.io/lplss-physics-hub/F4_2.html>
- **中五上｜氣體定律、拋體、圓周、引力與光波**：<https://phoebushau.github.io/lplss-physics-hub/F5_1.html>
- **中五下｜電磁學全冊 (Book 4 Ch 1–6)**：<https://phoebushau.github.io/lplss-physics-hub/F5_2.html>
- **中六｜核物理 Ch 1–3 及選修 E3 能量、E4 醫學物理**：<https://phoebushau.github.io/lplss-physics-hub/F6.html>
- **雪雪 × 肥巴｜DSE 物理漫畫劇場**：<https://phoebushau.github.io/lplss-physics-hub/comics.html>（亦兼容 `/漫畫劇場.html`）
- **🤖 LPLSS HKDSE 物理自學 AI 助教（Gemini Skill）**：<https://accounts.google.com/AccountChooser?hd=lplss.edu.hk&continue=https%3A%2F%2Fgemini.google.com%2Fcustomize%2Fskills%2Fd%2F1L7DaDnvXOhM1PHW4pv-YC4R2-yZU7ke8%3Fusp%3Dsharing>

---

## 🚀 日後一鍵更新與 Google Sites 自動同步技巧

1. **Google Sites 免重貼程式碼嵌入法**：
   在 Google Sites 編輯頁面選擇 **「嵌入 (Embed) → 依網址 (By URL)」**，直接貼上上方對應年級的 GitHub Pages 網址（例如 `https://phoebushau.github.io/lplss-physics-hub/F4_1.html`）。日後只要推送更新至本 GitHub 倉庫 `main` 分支，約 20 秒後 Google Sites 及學生書籤即會**全自動同步最新版本**，無需再逐頁複製貼上 HTML！
2. **更新 Gemini 物理助教專屬連結**：
   建立免費 Gemini App Skill 後，只需修改各 HTML 檔案 `<script>` 頂部的 `GEMINI_SKILL_URL` 常數並 Commit / Push 至 `main` 即可全站生效。

---

## 🔒 只限 LPLSS（`lplss.edu.hk`）學校 Google 帳戶登入部署方案

如需將整套溫習網（與 ZPD 實戰操練及 Gemini 物理助教一樣）限制為**必須以 `@lplss.edu.hk` 學校帳戶登入才可瀏覽**，請參閱 [`apps-script/README.md`](./apps-script/README.md) 透過 **Google Apps Script 網頁應用程式（網域限定）** 一鍵讀取 Google Drive HTML 資料夾發佈。

