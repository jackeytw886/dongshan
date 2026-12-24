# Verification — P013 驗證方式

本次已核對：倉庫身分、預設分支、基準 SHA、檔案樹及現有文件。發布或硬體功能需由實際執行結果確認。

## 入口與環境

- 入口：`index.html`。
- 依 README 的使用方式啟動；攝影機、WebSerial、語音與網路條件依該專案既有規格。
- 檢查畫面載入、主要操作、資料保存／重開後狀態，並記錄環境與可重現步驟。
- 使用實體裝置時，另外核對板卡、接線、供電、有效電位及通訊格式。

## 本次驗證結果

- 管理檔案與 JSON 結構：提交前檢查；提交後核對 Git tree 與原檔 blob。
- 功能測試：本次未執行。
- 實機與真人相機測試：本次未執行。

## 2026-10-18 檢查結果（Claude）

基準：`f89d6fb`。環境：Node.js 22、Playwright Chromium（無頭、swiftshader 軟體繪圖）、本機 HTTP 伺服器；對外網址一律攔截。

| 項目 | 結果 |
| --- | --- |
| `<div>` 開關數量 | ✅ 22／22 |
| 重複 id | ✅ 無 |
| 內嵌 `<script>` 解析（`node --check`） | ✅ 通過 |
| 無頭瀏覽器載入 | ✅ 約 2.6 秒，主控台錯誤 2 筆（皆為下列 404） |
| 互動冒煙測試 | 點第一個主題 → 進入播放頁，但語音與配樂請求 404（見下方「缺少的本機檔案」） |
| 缺少的本機檔案 | ❌ `/bgm_mp3/bgm_train.mp3 (404)`、`/tts_audio/00002.mp3 (404)` |
| 外部請求 | fonts.googleapis.com |

未執行：實體裝置、真人相機／麥克風、展場環境與長時間運轉測試。

## 2026-10-22 motion-games 檢查結果（Claude）

基準：`bdcfcd3`。環境：Node.js 22、Playwright 1.56 Chromium（無頭、swiftshader 軟體繪圖、`--use-fake-device-for-media-stream` 假鏡頭）、本機 http-server；CDN 可連線。

| 項目 | 結果 |
| --- | --- |
| `node motion-games/tests/motion-kit.test.js` | ✅ 32／32（站立不誤觸、頭上愛心不觸發高舉、Y 字、交叉、舉手、指向、傾斜、點頭/搖頭、走路與跑步狀態、跑道、11 種手指手勢、倒讚、單幀雜訊、雙手比心、自訂規則、連續動作、自訂姿勢、分級設定） |
| `node motion-games/tests/smoke.js` | ✅ 18／18（入口、測試台鍵盤模擬；三個遊戲頁：彈出視窗版面、彈出視窗按鈕 → 主控端計分並同步、遙控字體、關閉還原、浮動版面；無 JS 錯誤） |
| 假鏡頭啟動 | ✅ 舞龍舞獅 quick → Pose、advanced → Holistic＋校正精靈；超慢跑 run → Pose＋校正精靈；皆無錯誤 |
| 畫面截圖檢查 | 兩款遊戲的並排、彈出資訊視窗（150%）、浮動資訊、選擇中心、多個舞台/時段/角色組合 |

未執行：真人鏡頭動作準確度、真實雙螢幕與「送到副螢幕」權限流程、展場電腦效能、離線（無 CDN）環境。

## 2026-12-25 互動作品集檢查結果（Claude，無頭 Chromium）

| 檢查 | 結果 |
| --- | --- |
| `node motion-games/tests/gallery.js` | ✅ 24／24（連結、版面、篩選、3D 展場操作、28 件逐一打開、點燈紀錄、分享連結、鍵盤傳到遊戲） |
| `node motion-games/tests/mini.js` | ✅ 11 款都能開始、有進展；有結局的 8 款能結束並重玩；手機寬度放得下 |
| `node motion-games/tests/smoke.js` | ✅ 18／18 |
| `node motion-games/tests/motion-kit.test.js` | ✅ 32／32 |
| 真人攝影機、真實手機、展場電腦 | 未執行 |
