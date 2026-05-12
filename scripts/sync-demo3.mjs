/**
 * 將「demo 3 CAT」同步進本專案的 cat.html。
 * 改完 Demo3 後執行：npm run sync:demo3
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const defaultDemo3 = path.resolve(projectRoot, "..", "..", "demo 3 CAT");
const demo3Root = process.env.DEMO3_ROOT ? path.resolve(process.env.DEMO3_ROOT) : defaultDemo3;

const demo3Script = path.join(demo3Root, "script.js");
const demo3MemoryScript = path.join(demo3Root, "memory-game.js");
const demo3MemoryCss = path.join(demo3Root, "memory-game.css");
const demo3Index = path.join(demo3Root, "index.html");
const demo3Images = path.join(demo3Root, "images");
const demo3Phone = path.join(demo3Root, "phone.png");

const outScript = path.join(projectRoot, "src", "cat-main.js");
const outMemoryScript = path.join(projectRoot, "src", "memory-game.js");
const outCss = path.join(projectRoot, "src", "cat-page.css");
const outHtml = path.join(projectRoot, "cat.html");
const outImages = path.join(projectRoot, "public", "demo3-cat", "images");
const outPhone = path.join(projectRoot, "public", "demo3-cat", "phone.png");

const DEMO5_CSS_APPEND = `

/* —— demo5：同步進 Vite 後的資產與入口調整（sync-demo3 會自動附加） —— */
`;

async function pathExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

function readFirstMatch(source, regex, label) {
  const match = source.match(regex);
  if (!match) {
    throw new Error(`Demo3 index.html 缺少 ${label}，無法同步。`);
  }
  return match[1];
}

function rewriteHtmlForVite(bodyHtml) {
  return bodyHtml
    .replaceAll('src="images/', 'src="/demo3-cat/images/')
    .replaceAll("src='images/", "src='/demo3-cat/images/")
    .replaceAll('src="phone.png"', 'src="/demo3-cat/phone.png"')
    .replaceAll("src='phone.png'", "src='/demo3-cat/phone.png'")
    .replace(/<script\s+src=["']script\.js["']\s*><\/script>/i, '<script type="module" src="/src/cat-main.js"></script>')
    .replace(
      /<script\s+src=["']memory-game\.js["']\s*><\/script>/i,
      '<script type="module" src="/src/memory-game.js"></script>'
    );
}

function rewriteMemoryScriptForVite(js) {
  return js.replace(/(["'`])images\//g, "$1/demo3-cat/images/");
}

function rewriteCssForVite(css) {
  return css.replace(/url\((["']?)images\//g, "url($1/demo3-cat/images/");
}

async function main() {
  if (!(await pathExists(demo3Root))) {
    console.error(`找不到 Demo3 目錄：\n  ${demo3Root}\n請確認路徑，或設定環境變數 DEMO3_ROOT 指向「demo 3 CAT」資料夾。`);
    process.exit(1);
  }

  if (await pathExists(demo3Images)) {
    await fs.mkdir(path.dirname(outImages), { recursive: true });
    await fs.cp(demo3Images, outImages, { recursive: true, force: true });
    console.log("已同步圖檔 → public/demo3-cat/images/");
  } else {
    console.warn("略過圖檔：找不到 demo3/images/");
  }

  if (await pathExists(demo3Phone)) {
    await fs.mkdir(path.dirname(outPhone), { recursive: true });
    await fs.copyFile(demo3Phone, outPhone);
    console.log("已同步手機圖 → public/demo3-cat/phone.png");
  } else {
    console.warn("略過手機圖：找不到 demo3/phone.png");
  }

  if (await pathExists(demo3Script)) {
    let js = await fs.readFile(demo3Script, "utf8");
    js = js.replace(
      /const\s+IMAGE_BASE\s*=\s*["'][^"']*["']\s*;/,
      'const IMAGE_BASE = "/demo3-cat/images/";'
    );
    const banner = `/**\n * 此檔由 scripts/sync-demo3.mjs 從 Demo3 的 script.js 產生。\n * 請改 Demo3 後執行：npm run sync:demo3\n */\n`;
    await fs.writeFile(outScript, banner + js, "utf8");
    console.log("已同步 → src/cat-main.js（IMAGE_BASE 已改為 Vite 靜態路徑）");
  } else {
    console.error("找不到 script.js，未更新 cat-main.js");
    process.exit(1);
  }

  if (await pathExists(demo3MemoryScript)) {
    const js = rewriteMemoryScriptForVite(await fs.readFile(demo3MemoryScript, "utf8"));
    const banner = `/**\n * 此檔由 scripts/sync-demo3.mjs 從 Demo3 的 memory-game.js 產生。\n * 請改 Demo3 後執行：npm run sync:demo3\n */\n`;
    await fs.writeFile(outMemoryScript, banner + js, "utf8");
    console.log("已同步 → src/memory-game.js（圖片路徑已改為 Vite 靜態路徑）");
  } else {
    console.warn("找不到 memory-game.js，未更新 APP2 翻牌遊戲");
  }

  if (await pathExists(demo3Index)) {
    const html = await fs.readFile(demo3Index, "utf8");
    const title = readFirstMatch(html, /<title>([\s\S]*?)<\/title>/i, "<title>");
    const inlineCss = readFirstMatch(html, /<style>([\s\S]*?)<\/style>/i, "<style>");
    const body = readFirstMatch(html, /<body[^>]*>([\s\S]*?)<\/body>/i, "<body>");
    const memoryCss = (await pathExists(demo3MemoryCss)) ? await fs.readFile(demo3MemoryCss, "utf8") : "";

    await fs.writeFile(
      outCss,
      `${rewriteCssForVite(memoryCss).trim()}\n\n${rewriteCssForVite(inlineCss).trim()}${DEMO5_CSS_APPEND}`,
      "utf8"
    );
    console.log("已同步 → src/cat-page.css（memory-game.css + Demo3 index.html <style>）");

    const catHtml = `<!doctype html>
<html lang="zh-Hant">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${title.trim()}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800&family=Zen+Maru+Gothic:wght@400;500;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="/src/cat-page.css" />
  </head>
  <body>
${rewriteHtmlForVite(body).trimEnd()}
  </body>
</html>
`;
    await fs.writeFile(outHtml, catHtml, "utf8");
    console.log("已同步 → cat.html（HTML 結構已改為 Vite 入口與靜態資產路徑）");
  } else {
    console.error("找不到 index.html，未更新 cat.html / cat-page.css");
    process.exit(1);
  }

  console.log("\n完成。Demo3 更新後再執行 npm run sync:demo3 即可同步。");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
