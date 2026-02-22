# 旅遊助手前端 (travel-assistant-frontend)

React + TypeScript + Vite，使用 Yarn 管理依賴。多 Repo 之一，與後端 `travel-assistant-backend` 分開。

## 環境需求

- Node.js 18+
- Yarn

## 安裝與執行

```bash
yarn install
yarn dev
```

預設為 http://localhost:5173。前端會依 `.env` 中的 `VITE_API_BASE_URL` 呼叫後端 API。

## 環境變數

複製 `.env.example` 為 `.env` 並依本地環境調整：

- `VITE_API_BASE_URL`：後端 API 基底網址（例如 `http://localhost:3000`）

## 測試

```bash
yarn test
```

## 建置

```bash
yarn build
yarn preview
```

## 本地與後端聯調

1. 在另一資料夾 clone 並啟動後端：`travel-assistant-backend`，執行 `yarn dev`
2. 本專案執行 `yarn dev`，確保 `.env` 的 `VITE_API_BASE_URL` 指向後端位址
