# 旅遊助手後端 (travel-assistant-backend)

Node.js + Express + TypeScript，使用 Yarn 管理依賴。多 Repo 之一，與前端 `travel-assistant-frontend` 分開。資料儲存於 Google Drive（服務帳號，你個人 Drive 內共用資料夾）。

## 環境需求

- Node.js 18+
- Yarn

## 安裝與執行

```bash
yarn install
yarn dev
```

預設監聽 http://localhost:3000。API 路徑前綴為 `/api`。

## 環境變數

複製 `.env.example` 為 `.env` 並依本地環境調整：

- `PORT`：後端監聽埠（預設 3000）
- `GOOGLE_DRIVE_FOLDER_ID`：你個人 Drive 內共用給服務帳號的資料夾 ID
- `GOOGLE_APPLICATION_CREDENTIALS`：服務帳號 JSON 金鑰檔路徑

## 測試

```bash
yarn test
```

## 建置

```bash
yarn build
yarn start
```

## 本地與前端聯調

1. 本專案執行 `yarn dev`
2. 在另一資料夾啟動前端 `travel-assistant-frontend`，並將 `.env` 的 `VITE_API_BASE_URL` 設為 `http://localhost:3000`
