/**
 * 將「demo7」可佈署的靜態公開檔同步進本專案（與相機開新分頁無關，但方便集中 assets）。
 * Next.js 本體請在 demo7 資料夾內自行 `npm install` / `npm run dev`。
 * 改完 demo7 的 public/ 後執行：npm run sync:demo7
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const defaultDemo7 = path.resolve(projectRoot, "..", "..", "demo7");
const demo7Root = process.env.DEMO7_ROOT ? path.resolve(process.env.DEMO7_ROOT) : defaultDemo7;

const demo7Public = path.join(demo7Root, "public");
const outPublic = path.join(projectRoot, "public", "demo7");

async function pathExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  if (!(await pathExists(demo7Root))) {
    console.error(`找不到 Demo7 目錄：\n  ${demo7Root}\n請確認路徑，或設定環境變數 DEMO7_ROOT。`);
    process.exit(1);
  }

  if (!(await pathExists(demo7Public))) {
    console.warn(`略過：找不到 ${demo7Public}`);
    return;
  }

  await fs.mkdir(path.dirname(outPublic), { recursive: true });
  await fs.rm(outPublic, { recursive: true, force: true });
  await fs.cp(demo7Public, outPublic, { recursive: true, force: true });
  console.log(`已同步 → public/demo7/（來自 ${demo7Public}）`);
  console.log("\n完成。相機開新分頁網址仍由 src/main.js 的 VITE_DEMO7_URL 或預設 dev URL 決定。");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
