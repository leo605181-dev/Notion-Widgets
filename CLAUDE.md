# Notion-Widgets 專案說明（給 Claude Code）

這是 YANG 的 Notion 首頁「YANGの書斎」用的自訂 HTML 小工具，用 GitHub Pages 發佈，在 Notion 以 `/嵌入` 嵌入。使用者在 iPad 上操作，**一律用繁體中文溝通**。

## 網址與檔案
站台：`https://leo605181-dev.github.io/Notion-Widgets/`（所有頁面同一個 origin，所以共用 localStorage）

| 檔案 | 用途 |
|---|---|
| `todoV9.html` | 主線任務（Main Quest）。5 列任務、日期牌、7 段式時鐘、成就殿堂 bar、排序按鈕、任務顏色、點日期牌彈出自製月曆 |
| `daily-questV5.html` | 每日任務（Daily Quest）。5 列、日期便條、Lv／XP 面板 |
| `archive.html` | 成就殿堂（封存紀錄）。獨立全版面頁，由主線任務的 bar 以新分頁開啟（`archive.html?v=...`）。嵌入框擋掉新分頁時（Obsidian 的 iframe 沒有 allow-popups，`window.open` 回傳 null），todoV9 改在原框內開 `archive.html?...&back=1`，archive 偵測 `back=1` 顯示「← 返回主線任務」。iPad Obsidian 的嵌入框擋掉 `obsidian://` 跳轉（實測無效），所以 vault 裝了自製外掛 Widget Bridge（`.obsidian/plugins/widget-bridge`）：點 bar 先試 `window.open`；被擋時送 `parent.postMessage({type:"obsidian-open",file:"成就殿堂"})`，外掛打開筆記並回 `obsidian-opened`，0.5 秒沒回覆才在框內開啟（外掛只接受 src 為 leo605181-dev.github.io 的嵌入框）。vault 首頁的 todoV9 網址帶 `?v=N` 破快取。快速連結另有「🏆 成就殿堂」按鈕。archive 支援 `?k=1.4`（底圖往下拉長、列表變高多顯示幾筆，用 `--k` 變數乘各元素 top/height）與 `?solid=1`（純咖啡色 #2b1a0e 背景），vault 的「成就殿堂」筆記用這兩個參數。Widget Bridge 1.1 另外讓 frontmatter 有 `view-mode: reading` 的筆記（首頁、成就殿堂）自動用閱讀檢視，點圖片不會變成程式碼 |
| `sync.js` / `config.js` | 雲端同步。**不要修改或覆蓋 `config.js`**，裡面是使用者的 Apps Script `/exec` 網址 |
| `side.html` | 首頁右側欄：Profile（圖）、目標里程碑（`gl:items`，4 列 `{t,p,d}`，點方框完成、點進度條設 %（只認點一下，滑動捲動不會改到）、文字可直接編輯）、今日天氣（Open-Meteo 新北，免金鑰，`wx:cache` 快取 30 分鐘、不同步）。底圖 `img/109bfcca8d.webp`（670×880，裁自使用者的首頁參考圖） |
| `dash.html` | 首頁第二排，`?p=today|habit|up` 各顯示一個面板（底圖 `img/a47da33d39.webp`／`c40aaaa79d.webp`／`e68df49b7a.webp`，裁自參考圖、清掉會變動的字）。今日概況：剩餘＝`td:items` 未勾選、已完成＝今天封存＋今天勾選的主線＋今天打勾的每日任務；今日學習／專注時數存在 `dy:YYYY-M-D` `{m,f}`，點一下 +10 分／+0.5 小時、長按歸零。習慣養成：`hb:names`（4 個名稱，可直接編輯）、`hb:w:<該週週一 YYYY-M-D>`（4×7 布林），今天那欄有金色底。近期行程：`td:items` 有日期、未完成、今天以後的前 4 筆，圓點顏色用任務的 `c` |
| `restore.html` | 資料還原頁：列出這台裝置的 `bak:*` 備份，按鈕還原（封存用合併）。等 4 秒首次同步後才能按 |
| `index.html` | 入口頁（連到 todoV9 / daily-questV5 / archive） |
| `apps-script.gs` | 貼在 Google Apps Script 的程式（Drive 存 JSON + 同步 Google 日曆）。**這個在 Google 那邊，不是 GitHub Pages 跑的**；改了要請使用者貼上並「部署 → 管理部署作業 → 新版本」 |

## 重要規則
- 使用者堅持：**不要重新設計他給的框／底圖**，換圖時要保留所有原功能。
- 底圖與 sprite 已從 HTML 拆到 `img/`（檔名＝內容 sha1 前 10 碼，讓瀏覽器長期快取；HTML 只剩 6–30 KB）。換圖時新增新檔名的圖並改引用，不要覆蓋舊檔（舊版 todoV8／daily-questV4 仍是 base64 備份）。請用 Edit／sed／Python 做小範圍替換，不要重寫整檔。
- 版面用 em：舞台寬 `100em`，`1em = 寬度/100 px`；`fit()` 依視窗設定舞台 `font-size`。底圖為 1536 px 寬時，`1em = 15.36 px` 的原圖像素。有自己 font-size 的元素，要用 `--f`／`--fs` 變數搭配 `calc(Xem/var(--f))` 定位，否則會跑位。
- `fit()` 預留頂端空間避免被 Notion 嵌入框右上角的工具列擋住：`Math.min(96,Math.max(24,innerHeight*0.1))`（依嵌入框高度等比例，24–96 px）。固定 96 px 在手機／小嵌入框會讓畫面縮太小。
- `fit()` 寬度上限用 `innerWidth/0.91`（todoV9）、`innerWidth/0.96`（daily-questV5）：底圖左右有透明邊（約 4.5%／2%），讓舞台略寬於嵌入框、把透明邊推到框外，圖案剛好貼齊兩側。
- 使用者要求「只拉高不拉寬，變形沒關係」：`fit()` 設好 font-size 後，若嵌入框比舞台高，對 `#stage` 加 `transform:scaleY(s)`（`transform-origin:50% 100%`），`s=(innerHeight-預留)/stage.offsetHeight`，只放大不縮小。iPad 等高度不足時 `s=1` 不變形。
- 雙指縮放：`<head>` 讀 `localStorage["zoom:<檔名>"]` 到 `window.__z`（1–1.6，只能放大不能縮小，預設 1；不在同步清單，每台裝置各自記），`fit()` 裡 `w*=window.__z`。`</body>` 前的腳本處理兩指 touchmove（`passive:false` + `preventDefault`）、擋 iOS `gesture*`、觸控板 ctrl+滾輪，改完觸發 `resize` 讓 `fit()` 重算。`html` 設 `touch-action:pan-x pan-y`，單指仍可捲動 Notion 頁面。
- 使用者要求取消 ＋／－ 縮放按鈕，只保留雙指縮放。
- 頁面背景透明、舞台靠底部對齊（`body{display:flex;align-items:flex-end}`）；`archive.html` 是全版面，深棕色背景、置中。
- 頁面 `<head>` 載入 `config.js` 與 `sync.js`。

## 資料與同步（localStorage）
- 主線任務 `td:items`：`[{t, d, id, w?, dt?, ar?, c?}]`。`t`=文字、`d`=已勾選、`w`=日期時間（毫秒）、`c`=顏色 1–11（Google 日曆 colorId；0／無＝預設）。最少維持 5 列（`MIN`）。
- 封存 `td:archive`：`[{id, t, done, w}]`。勾選任務會跳出視窗：直接封存／保留一天後封存／返回。
- XP `xp:awards`：`q:YYYY-M-D:i`=20（每日任務）、`t:<id>`=50（主線任務）。等級 = `floor(總XP/200)+1`。
- 每日任務 `dq3:texts`、`dq3:done:YYYY-M-D`。
- 成就殿堂 bar：目標每 30 件封存升一級（0–29 顯示 `x / 30`），星星依進度亮 0–3 顆。
- 同步：`sync.js` 攔截 `Storage.prototype.setItem`，同步 `td:items`、`td:archive`、`xp:awards`、`dq3:texts`、`dq3:done:*`、`gl:items`、`hb:*`、`dy:*`；以 `sync:ts` 做 last-write-wins；每 20 秒輪詢；本機已有資料時頁面立刻顯示、雲端回來後用 `sync-applied` 就地更新（只有全新裝置才先隱藏最多 3 秒）；首次同步完成前，只有使用者 5 秒內操作過（pointerdown／keydown／input）的寫入才記新時間戳，頁面自動寫入記 0 讓雲端優先；用 `window.SYNC_NO_RELOAD` 與 `sync-applied` 事件做就地刷新，避免畫面閃爍。**iOS 的 Obsidian 會清空嵌入框的 localStorage**（2026-12 手機上發生過：全新狀態的頁面自動寫入空任務、又剛好有點擊，被當成新資料蓋掉雲端的 td:items／td:archive）。現在全新裝置在首次同步前的寫入一律記 0，空的 td:items／td:archive 也不會被當成使用者資料；雲端要蓋掉本機較多內容時，本機先存 `bak:td:items`／`bak:td:archive`（不同步），用 `restore.html`（vault 筆記「資料還原」）還原。
- 主線任務與每日任務的 `refresh()`、`sync-applied` 監聽、`hud()` 每 2 秒更新，改動時不要拿掉。

## Google 日曆同步（apps-script.gs）
- 存檔固定用指令碼屬性 `FILE_ID` 指定的那一份（`file_()`）。以前用檔名找第一個，2026-12 雲端硬碟出現兩份同名檔，裝置輪流讀寫不同檔，任務看起來全不見。`fixFile()`（在編輯器手動執行一次）會合併所有同名檔：主線任務取內容最多的那份、封存全部合併、其餘取最新，ts 設為現在讓各裝置拉回去，其他同名檔改名為「舊」。
- `td:items` 中有日期 `w` 的任務 → 預設日曆的 30 分鐘事件，提前 10 分鐘彈出提醒；事件顏色取自 `c`。
- 對應表存在 `_cal`（id → {e: 事件ID, h: 雜湊}）。任務既不在清單也不在封存時才刪除事件；封存的任務事件會保留。
- Siri 捷徑語音新增：`doPost` 收到 `{"add":"文字","when":"yyyy-MM-dd HH:mm"}`（`when` 可省略）時走 `addTask_`：填進 `td:items` 第一個空列（同 todoV9 的 `firstEmpty`），保留一個空列、至少 5 列，`ts=Date.now()` 讓各頁下次輪詢拉到；有日期就同步日曆。日期依 Apps Script 專案時區解析（應為 Asia/Taipei）。
- Notion 的嵌入框會擋掉「開啟其他 App／新分頁」這類動作（試過 `googlecalendar://`，無效）。

## 測試方式
- 用 Playwright（`/usr/bin/google-chrome --no-sandbox`）開本機檔案截圖驗證，視窗約 1100×760；Notion 實際嵌入框更小，請同時測一個較小視窗（約 900×580）。
- 用 `add_init_script` 預先塞 `localStorage` 測資。
- 沙盒通常沒有網路，不能 pip／npm 安裝。

## 不要做的事
- 不要覆蓋 `config.js`、不要上傳使用者沒要求的檔案。
- 不要自行修改底圖外觀或重新排版整頁；改動前先確認。
- 不要把整個大型 HTML 檔案內容印出來。

## Obsidian 首頁（另一個私人倉庫 YANG-Library）
- `首頁.md` 用 GitHub Pages 的網址嵌入：橫幅 `img/024e6df8d3.webp`、todoV9／daily-questV5／side.html 三欄；第二排 dash.html 三個面板＋旅行卡 `img/5bba9bac80.webp`（各自用 flex-grow＝寬高比讓高度對齊）；樣式在 vault 的 `.obsidian/snippets/home.css`。橫幅下 6 張分類卡（`.cats`，圖 7ef38e639f／6c1f57b58e／5656786245／7f7a77ed53／b8c061d5da／2a0cf064c7，GPT 畫的單張卡）、第二排下 4 張入口卡（`.portals`，a7e7d6d0de 每日紀錄／0fbe1df58c 專案管理／64d8d83ab1 學習中心／65a8df3628 知識封存，裁自 GPT 整頁圖）、頁尾裝飾 1094c64873。卡片用 `data-note="筆記名"`／`data-daily`，由 Widget Bridge 1.2 處理點擊（每日紀錄＝開或建立 `07 每日紀錄/YYYY-MM-DD.md`，套 `模板/每日紀錄.md` 的 `{{date}}`／`{{week}}`）。
