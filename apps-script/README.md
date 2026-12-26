# LPLSS 學校帳戶限定部署指南（Google Apps Script 網頁應用程式）

因為公開的 **GitHub Pages** 本身無法要求 Google 網域登入，而你的 **ZPD 實戰操練** 及 **Gemini 物理自學 AI 助教 Skill** 都規定要用 **`@lplss.edu.hk`** 帳戶才可通行，最一致、HK\$0 零成本的做法係把成套溫習網同 ZPD 一樣部署成 **Google Apps Script 網頁應用程式（只限 LPLSS 網域內的人）**。

這樣學生一打開溫習網就**已經強制登入了 `@lplss.edu.hk` 帳戶**，再撳入 ZPD 或 Gemini Skill 就唔會再因為「預設咗私人 Gmail」而撞板！

---

## 📦 架構超簡單（日後改網頁唔使重新部署！）

`Code.gs` 採用 **「Google Drive 資料夾自動讀檔」** 設計：
- 你只需要部署 Apps Script **一次**；
- 8 個 HTML 檔案直接放在你學校 Google Drive 一個資料夾入面（唔使逐個複製貼入 Apps Script 編輯器）；
- **日後更新任何 HTML**：直接把新 `.html` 拖入同一個 Drive 資料夾覆蓋（或同名上載，程式會自動取最新修改日期嗰份），學生重新整理即刻見到新版，**完全唔需要重新部署 Apps Script**！

---

## 🛠️ 一次性設定步驟（約 3 分鐘，請用你的 `@lplss.edu.hk` 老師帳戶操作）

### 第 1 步：在學校 Google Drive 上載 8 個 HTML 檔
1. 用你的 **`@lplss.edu.hk`** Google 帳戶登入 [Google Drive](https://drive.google.com)。
2. 按右上角 **⚙️ 設定 → 設定**，確認 **沒有勾選**「將上傳的檔案轉換為 Google 文件編輯器格式」（保持原始 `.html`）。
3. 新增一個資料夾，例如命名為 `LPLSS_Physics_Hub_HTML`。
4. 把以下 **8 個 HTML 檔案**（在 ZIP 壓縮包或倉庫根目錄）拖入該資料夾：
   - `index.html`
   - `F3_Optics.html`
   - `F4_1.html`
   - `F4_2.html`
   - `F5_1.html`
   - `F5_2.html`
   - `F6.html`
   - `comics.html`
5. 複製瀏覽器網址列 `/folders/` 後面嗰串 **資料夾 ID**（例如 `https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz` 入面的 `1AbCdEfGhIjKlMnOpQrStUvWxYz`）。

> 💡 **權限提示**：這個 Drive 資料夾**唔需要公開分享**，保持老師自己擁有即可（因為 Apps Script 會以「部署者身份」唯讀讀取 HTML 再派俾已驗證的 LPLSS 學生）。

---

### 第 2 步：建立 Google Apps Script 專案（只需貼 1 個檔！）
1. 在同一個 `@lplss.edu.hk` 帳戶打開 <https://script.google.com> → 按左上角 **「＋ 新專案」**，專案改名為 `LPLSS 物理科互動溫習網`。
2. 左側按 **⚙️ 專案設定（Project Settings）** → 勾選 **「在編輯器中顯示『appsscript.json』資訊清單檔案」**。
3. 回到左側 **「`< >` 編輯器」**：
   - 點選 **`Code.gs`**：全選刪除原本內容，貼上本資料夾 [Code.gs](./Code.gs) 的全部內容，並把第 12 行的 `PASTE_YOUR_DRIVE_FOLDER_ID_HERE` 改成第 1 步複製的 **Drive 資料夾 ID**。
   - 點選 **`appsscript.json`**：全選刪除原本內容，貼上本資料夾 [appsscript.json](./appsscript.json) 的全部內容（已鎖定最小權限 `drive.readonly` 及 `DOMAIN` 網域存取）。
4. 按 **`Ctrl + S` / `Cmd + S`** 儲存。

---

### 第 3 步：部署為「只限 LPLSS 網域」網頁應用程式
1. 右上角按 **「部署 (Deploy)」→「新增部署作業 (New deployment)」**。
2. 左上角齒輪選取類型：**「網頁應用程式 (Web app)」**。
3. 設定以下兩項（同 ZPD 一樣）：
   - **執行身分 (Execute as)**：**我 (`...@lplss.edu.hk`)**
   - **誰可以存取 (Who has access)**：**LPLSS（`lplss.edu.hk`）網域內的任何人**
4. 按 **「部署」** → 首次會彈出授權視窗，按「授權存取」並允許唯讀讀取 Drive。
5. 複製產生的網頁應用程式網址（格式會係 `https://script.google.com/a/macros/lplss.edu.hk/s/AKfy.../exec`）。

---

## 🔗 各分頁直達網址格式

部署完成後，總目錄及各級分頁會自動互通（站內按鈕已由 `Code.gs` 自動轉換為 `?page=...` 及 `target="_top"`）：

| 頁面 | 網址 |
| :--- | :--- |
| 🏠 **溫習網總目錄** | `<你的 exec 網址>` |
| 🔭 **中三幾何光學** | `<你的 exec 網址>?page=F3_Optics` |
| 🔥 **中四上（熱學、波動與聲波）** | `<你的 exec 網址>?page=F4_1` |
| 🚀 **中四下（力和運動）** | `<你的 exec 網址>?page=F4_2` |
| 🪐 **中五上（氣體、力學進階、光波）** | `<你的 exec 網址>?page=F5_1` |
| ⚡ **中五下（電磁學全冊）** | `<你的 exec 網址>?page=F5_2` |
| ☢️ **中六（核物理、E3 能量、E4 醫學物理）** | `<你的 exec 網址>?page=F6` |
| 📖 **雪雪 × 肥巴物理漫畫劇場** | `<你的 exec 網址>?page=comics` |

> 💡 **更穩陣的小貼士**：派網址俾學生（或擺上 Google Classroom / Google Sites）時，你亦可以用以下格式包住條 `exec` 連結，就算學生部機同時登入咗私人 Gmail，Google 都會自動彈出揀 `@lplss.edu.hk` 帳戶，唔會再出現「Sorry, unable to open the file at this time」：
> ```
> https://accounts.google.com/AccountChooser?hd=lplss.edu.hk&continue=<貼上你的exec網址>
> ```
