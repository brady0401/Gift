import { defineConfig } from "vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** 與 Demo7 (`next dev`) 監聽位址一致；若 Next 自動改埠（見終端機訊息），請設 `DEMO7_DEV_ORIGIN` 或 `DEMO7_DEV_PORT`。未啟動 Demo7 時，瀏覽器會對 `/demo7-dev` 得到 **502**。 */
const demo7DevOrigin =
  process.env.DEMO7_DEV_ORIGIN ||
  `http://127.0.0.1:${process.env.DEMO7_DEV_PORT || "3000"}`;

export default defineConfig({
  /** 相對路徑：建置後可用 Live Server 開 `dist/index.html`（含子資料夾），不會再指到網站根 `/assets/...` */
  base: "./",
  server: {
    fs: {
      allow: [path.resolve(__dirname, "..")],
    },
    /**
     * 開發機：將相機導覽指向同源的 `/demo7-dev`，再轉發到 Next（預設 3000）。
     * 可避免部分內嵌瀏覽器對「5174 ↔ 3000」跨埠導頁異常／停滿載圈圈。
     * 使用前請先在 `d:\\my project\\demo7` 執行 `npm run dev`。
     *
     * Next 回傳的 HTML 會引用絕對路徑 `/_next/...`（與 `/api/...`），瀏覽器仍向
     * 目前主機（5173）請求；若只代理 `/demo7-dev` 而不轉發 `/_next`，會載不到 JS → 白畫面。
     *
     * **502**：無法連上 Demo7 開發伺服器（見上方 `demo7DevOrigin`）——請先在 `demo7` 專案執行 `npm run dev`，並確認埠號與環境變數一致。
     */
    proxy: {
      "/demo7-dev": {
        target: demo7DevOrigin,
        changeOrigin: true,
        ws: true,
        rewrite: (p) => p.replace(/^\/demo7-dev\b/, "") || "/",
      },
      "/_next": {
        target: demo7DevOrigin,
        changeOrigin: true,
        ws: true,
      },
      "/api": {
        target: demo7DevOrigin,
        changeOrigin: true,
      },
      "/booth": {
        target: demo7DevOrigin,
        changeOrigin: true,
        ws: true,
      },
      "/select": {
        target: demo7DevOrigin,
        changeOrigin: true,
        ws: true,
      },
      "/fourth": {
        target: demo7DevOrigin,
        changeOrigin: true,
        ws: true,
      },
      "/studio": {
        target: demo7DevOrigin,
        changeOrigin: true,
        ws: true,
      },
      /** `public/` 下靜態檔常以根路徑載入（如首頁 Hero GIF） */
      "/image": {
        target: demo7DevOrigin,
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        cat: path.resolve(__dirname, "cat.html"),
        letter: path.resolve(__dirname, "letter.html"),
      },
    },
  },
});
