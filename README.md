# P.E.的數學探險島 — 國小六年級數學互動學習網站

依 108 課綱設計，給國小六年級學生使用的數學互動網站。完整規劃見 [PLAN.md](PLAN.md)。

🌐 **網站：<https://ethan0228.github.io/EduMath/>**（測試中）

推到 `main` 後，GitHub Actions 會自動測試、打包並部署到 GitHub Pages（設定在 `.github/workflows/deploy.yml`）。版本號取自 `package.json`，顯示在網站左上角。

## 開發

```bash
npm install
npm run dev      # 開發伺服器 http://localhost:5173
npm test         # 執行測試
npm run build    # 打包到 dist/（含離線用 sw.js）
npm run preview  # 預覽正式版（可測試離線功能）
```

## 架構

| 路徑 | 說明 |
|---|---|
| `src/units/registry.ts` | 14 個單元與課綱代碼對照；有 `module` 的單元才會開放 |
| `src/units/uXX-*/` | 每個單元：`Explore`（互動探索）、`Lesson`（重點）、`problems.tsx`（出題器＋迷思診斷） |
| `src/engine/` | 題目型別、答案解析與判分、適性難度 |
| `src/store/progress.tsx` | 學習進度（只存在瀏覽器 localStorage，不收集個資） |
| `src/components/` | 共用元件：題目卡、答案輸入、分數顯示、吉祥物「P.E.」 |

## 匿名回饋

1. 在 Google 表單新增「回饋類型」（選擇題）與「回饋內容」（段落）；兩者必填。另加三個簡答欄位「版號」、「頁面」、「題目編號」，其中題目編號可留空。
2. 在表單設定關閉「收集電子郵件地址」、「限制為 1 則回覆」和「查看結果摘要」。發佈時將填答者的存取權設為知道連結的人。回覆試算表保留給維護者。
3. 從「回覆」連結 Google 試算表。表單可直接建立專用的回覆試算表。
4. 在表單選單選「預先填寫表單」，在版號、頁面、題目編號依序填入 `EDUMATH_VERSION`、`EDUMATH_PAGE`、`EDUMATH_QUESTION`，再複製完整預填網址（不使用短網址）。
5. 正式站預設使用 EduMath 的回覆表單。要改用另一份表單時，將預填網址設為 GitHub Actions 儲存庫變數 `EDUMATH_FEEDBACK_FORM_URL`，再執行 Pages 工作流程。本機可用 `.env.local` 的 `VITE_FEEDBACK_FORM_URL` 覆寫。
6. 用未登入的瀏覽器從題目頁送一筆測試回饋，確認表單顯示送出成功，且試算表收到版號、頁面和題目編號。

## 新增一個單元

1. 建立 `src/units/uXX-名稱/`，實作 `generate(level, seed)`、`misconceptions`、`Explore`、`Lesson`
2. 用 `engine/builders.tsx` 的 `numberAnswer` / `fractionAnswer` / `choice` 產生判分邏輯，並針對常見錯誤寫 `diagnose`
3. 在 `registry.ts` 掛上 `module`
4. `npm test` 會自動對新單元做 400 題的出題測試
