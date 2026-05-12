/**
 * 此檔由 scripts/sync-demo3.mjs 從 Demo3 的 script.js 產生。
 * 請改 Demo3 後執行：npm run sync:demo3
 */
const IMAGE_BASE = "/demo3-cat/images/";
const POOL = [
  ...Array.from({ length: 8 }, (_, i) => `${IMAGE_BASE}cat${i + 1}.jpg`),
  `${IMAGE_BASE}pixel-cat.svg`,
];
const WIN_RATE = 0.45;

const BALANCE_KEY = "demo3_scratch_balance";
const INITIAL_BALANCE = 100;
const BASE_PRIZE = 100;

const scratchGrid = document.getElementById("scratchGrid");
const prizeImage = document.getElementById("prizeImage");
let prizeCanvas = document.getElementById("prizeCanvas");
const balanceDisplay = document.getElementById("balanceDisplay");
const payoutFlash = document.getElementById("payoutFlash");

function loadBalance() {
  try {
    const raw = localStorage.getItem(BALANCE_KEY);
    if (raw === null) return INITIAL_BALANCE;
    const n = Number(raw);
    return Number.isFinite(n) ? n : INITIAL_BALANCE;
  } catch {
    return INITIAL_BALANCE;
  }
}

function saveBalance() {
  try {
    localStorage.setItem(BALANCE_KEY, String(balance));
  } catch {
    /* ignore */
  }
}

let balance = loadBalance();

function renderBalance() {
  if (balanceDisplay) {
    balanceDisplay.innerHTML = `餘額：<span class="amount">${balance}</span> 元`;
  }
}

renderBalance();

/** 左側 6 格：可重複，同一張圖最多 3 張 */
function pickSixCatsWithDupCap() {
  const counts = Object.fromEntries(POOL.map((p) => [p, 0]));
  const out = [];
  for (let i = 0; i < 6; i++) {
    const available = POOL.filter((p) => counts[p] < 3);
    const pick = available[Math.floor(Math.random() * available.length)];
    out.push(pick);
    counts[pick] += 1;
  }
  return out;
}

let gridCats = [];
let prizeSrc = "";
let matchIndices = [];
let prizeMatchCount = 0;

function pickRound() {
  gridCats = pickSixCatsWithDupCap();
  const isWinningRound = Math.random() < WIN_RATE;
  if (isWinningRound) {
    prizeSrc = gridCats[Math.floor(Math.random() * gridCats.length)];
  } else {
    const nonWinningPool = POOL.filter((src) => !gridCats.includes(src));
    const fallbackPool = nonWinningPool.length > 0 ? nonWinningPool : POOL;
    prizeSrc = fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
  }
  matchIndices = gridCats.map((src, i) => (src === prizeSrc ? i : -1)).filter((i) => i >= 0);
  prizeMatchCount = matchIndices.length;
  console.log("本局格內貓圖:", gridCats);
  console.log(
    "中獎圖:",
    prizeSrc,
    "場上與中獎相同張數:",
    prizeMatchCount,
    "預設獎金:",
    payoutForMatchCount(prizeMatchCount)
  );
}

/** 與中獎圖相同的左格數：0 → +0；1 → 100；2 → ×2；3 → ×2.5 */
function payoutForMatchCount(n) {
  if (n <= 0) return 0;
  if (n === 1) return BASE_PRIZE;
  if (n === 2) return BASE_PRIZE * 2;
  return Math.round(BASE_PRIZE * 2.5);
}

const CELL_W = 200;
const CELL_H = 160;
const PRIZE_W = 200;
const PRIZE_H = 200;

const brushRadiusCell = 22;
const brushRadiusPrize = 24;
const revealAfterCell = 45;
const revealAfterPrize = 65;

function applyCanvasResolution(canvas, ctx, lw, lh) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  canvas.width = Math.round(lw * dpr);
  canvas.height = Math.round(lh * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawScratchCoating(ctx, w, h, hint) {
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, w, h);

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#d0d0d0");
  g.addColorStop(0.5, "#b8b8b8");
  g.addColorStop(1, "#a0a0a0");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(30, 30, 30, 0.14)";
  for (let x = 0; x < w; x += 4) {
    ctx.fillRect(x, 0, 1.2, h);
  }

  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.font = `bold ${Math.max(12, Math.min(16, w / 14))}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(hint, w / 2, h / 2);
}

function initCellMask(canvas, ctx, cellState, lw, lh, brushR, hint) {
  cellState.revealed = false;
  cellState.isDrawing = false;
  cellState.scratchCount = 0;
  cellState.lastX = NaN;
  cellState.lastY = NaN;
  cellState.lw = lw;
  cellState.lh = lh;
  cellState.brushR = brushR;

  applyCanvasResolution(canvas, ctx, lw, lh);
  drawScratchCoating(ctx, lw, lh, hint);

  ctx.globalCompositeOperation = "destination-out";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = brushR * 2;
}

function getPointerPosition(canvas, e, lw, lh) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = lw / rect.width;
  const scaleY = lh / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  };
}

function scratchStroke(ctx, cellState, x0, y0, x1, y1) {
  if (cellState.revealed) return;

  const br = cellState.brushR;
  const lw = cellState.lw;
  const lh = cellState.lh;
  const lim = cellState.revealAfter ?? revealAfterCell;

  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  const step = Math.max(br * 0.35, 2);
  const segments = Math.max(1, Math.ceil(dist / step));

  ctx.beginPath();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = x0 + dx * t;
    const y = y0 + dy * t;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  cellState.scratchCount += 1 + Math.floor(dist / (br * 2));
  if (cellState.scratchCount >= lim) {
    revealCell(ctx, cellState, lw, lh);
  }
}

function scratchAt(ctx, cellState, x, y) {
  if (cellState.revealed) return;

  const br = cellState.brushR;
  const lw = cellState.lw;
  const lh = cellState.lh;
  const lim = cellState.revealAfter ?? revealAfterCell;

  ctx.beginPath();
  ctx.arc(x, y, br, 0, Math.PI * 2);
  ctx.fill();

  cellState.scratchCount += 1;
  if (cellState.scratchCount >= lim) {
    revealCell(ctx, cellState, lw, lh);
  }
}

function revealCell(ctx, cellState, lw, lh) {
  cellState.revealed = true;
  cellState.isDrawing = false;
  cellState.lastX = NaN;
  cellState.lastY = NaN;
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillRect(0, 0, lw, lh);
  if (typeof cellState.onRevealed === "function") {
    cellState.onRevealed();
  }
}

let winAnimationPlayed = false;

function tryWinAnimation() {
  if (matchIndices.length === 0 || winAnimationPlayed) return;
  if (!prizeState.revealed) return;
  for (const i of matchIndices) {
    if (!gridStates[i]?.revealed) return;
  }
  winAnimationPlayed = true;
  playWinMatchedAnimation();
}

function playWinMatchedAnimation() {
  for (const i of matchIndices) {
    const row = scratchGrid.children[i];
    const gridImg = row?.querySelector("img");
    gridImg?.classList.add("win-matched-animate");
  }
  prizeImage.classList.add("win-matched-animate");
}

/** 全刮完後：飄字動畫大致結束再重新整理 */
const ROUND_RESTART_MS = 2400;
const ROUND_RESTART_MS_REDUCED = 1300;

function showPayoutLine(delta, nMatch) {
  if (!payoutFlash) return;
  payoutFlash.classList.toggle("is-zero", delta <= 0);
  if (delta <= 0) {
    payoutFlash.textContent = "本局與中獎圖無相同格，獎金 +0 元";
    return;
  }
  let detail = `（場上 ${nMatch} 張與中獎相同`;
  if (nMatch >= 3) detail += "，×2.5）";
  else if (nMatch === 2) detail += "，×2）";
  else detail += "）";
  payoutFlash.textContent = `本局獲得 +${delta} 元${detail}`;
}

function showFloatingPayoutAnimation(delta) {
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  const directionClass = Math.random() < 0.5 ? "float-from-left" : "float-from-right";
  const resultClass = delta > 0 ? "is-win" : "is-lose";
  const face = delta > 0 ? "ദ്ദി ˉ͈̀꒳ˉ͈́ )✧" : "(>﹏<)";
  el.className = `floating-payout ${directionClass} ${resultClass}`;
  el.textContent = `${face} +${delta}`;
  document.body.appendChild(el);
  const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.setTimeout(() => el.remove(), rm ? 1200 : 2200);
}

let roundFullyHandled = false;

function checkRoundComplete() {
  if (roundFullyHandled) return;
  if (!prizeState.revealed) return;
  if (!gridStates.length || !gridStates.every((s) => s.revealed)) return;

  roundFullyHandled = true;

  const delta = payoutForMatchCount(prizeMatchCount);
  balance += delta;
  saveBalance();
  renderBalance();
  showPayoutLine(delta, prizeMatchCount);
  showFloatingPayoutAnimation(delta);

  const restartMs = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? ROUND_RESTART_MS_REDUCED
    : ROUND_RESTART_MS;
  window.setTimeout(() => {
    window.location.reload();
  }, restartMs);
}

function onAnyScratchRevealed() {
  tryWinAnimation();
  checkRoundComplete();
}

const gridStates = [];

function attachScratch(canvas, cellState, lw, lh, brushR, hint, revealAfter) {
  const ctx = canvas.getContext("2d", { alpha: true });
  cellState.revealAfter = revealAfter;

  function startDraw(e) {
    if (cellState.revealed) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    cellState.isDrawing = true;
    const pos = getPointerPosition(canvas, e, lw, lh);
    cellState.lastX = pos.x;
    cellState.lastY = pos.y;
    scratchAt(ctx, cellState, cellState.lastX, cellState.lastY);
  }

  function draw(e) {
    if (!cellState.isDrawing || cellState.revealed) return;
    e.preventDefault();
    const pos = getPointerPosition(canvas, e, lw, lh);
    const x = pos.x;
    const y = pos.y;

    if (!Number.isFinite(cellState.lastX) || !Number.isFinite(cellState.lastY)) {
      cellState.lastX = x;
      cellState.lastY = y;
      scratchAt(ctx, cellState, x, y);
      return;
    }

    scratchStroke(ctx, cellState, cellState.lastX, cellState.lastY, x, y);
    cellState.lastX = x;
    cellState.lastY = y;
  }

  function endDraw(e) {
    if (e && typeof e.pointerId === "number" && canvas.hasPointerCapture(e.pointerId)) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
    cellState.isDrawing = false;
    cellState.lastX = NaN;
    cellState.lastY = NaN;
  }

  canvas.addEventListener("pointerdown", startDraw);
  canvas.addEventListener("pointermove", draw);
  canvas.addEventListener("pointerup", endDraw);
  canvas.addEventListener("pointercancel", endDraw);

  initCellMask(canvas, ctx, cellState, lw, lh, brushR, hint);
}

function buildGrid() {
  scratchGrid.innerHTML = "";
  gridStates.length = 0;

  for (let i = 0; i < 6; i++) {
    const cell = document.createElement("div");
    cell.className = "scratch-cell";

    const img = document.createElement("img");
    img.alt = `格子 ${i + 1}`;
    img.src = gridCats[i];
    img.addEventListener("error", () => {
      img.style.display = "none";
      cell.style.background = "#e8d5ef";
    });

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-label", `刮除區 ${i + 1}`);

    cell.appendChild(img);
    cell.appendChild(canvas);
    scratchGrid.appendChild(cell);

    const cellState = {};
    gridStates.push(cellState);
    cellState.onRevealed = onAnyScratchRevealed;
    attachScratch(canvas, cellState, CELL_W, CELL_H, brushRadiusCell, "刮開", revealAfterCell);
  }
}

const prizeState = {};
let prizeMaskInited = false;

function replacePrizeCanvas() {
  const old = document.getElementById("prizeCanvas");
  if (!old?.parentNode) return;
  const neu = document.createElement("canvas");
  neu.id = "prizeCanvas";
  neu.setAttribute("aria-label", "刮開中獎區");
  old.replaceWith(neu);
  prizeCanvas = neu;
}

function initPrizeMaskOnce() {
  if (prizeMaskInited) return;
  prizeMaskInited = true;
  prizeState.onRevealed = onAnyScratchRevealed;
  attachScratch(prizeCanvas, prizeState, PRIZE_W, PRIZE_H, brushRadiusPrize, "刮開", revealAfterPrize);
}

function setupPrize() {
  console.log("本次中獎圖（刮開右欄可見）:", prizeSrc);

  prizeImage.addEventListener("load", initPrizeMaskOnce, { once: true });

  prizeImage.addEventListener(
    "error",
    () => {
      prizeImage.alt = "圖片載入失敗";
      if (prizeMaskInited) return;
      prizeMaskInited = true;
      prizeState.onRevealed = onAnyScratchRevealed;
      attachScratch(prizeCanvas, prizeState, PRIZE_W, PRIZE_H, brushRadiusPrize, "載入失敗", revealAfterPrize);
    },
    { once: true }
  );

  prizeImage.src = prizeSrc;
  if (prizeImage.complete && prizeImage.naturalHeight > 0) {
    queueMicrotask(initPrizeMaskOnce);
  }
}

function initScratchGame() {
  winAnimationPlayed = false;
  roundFullyHandled = false;
  prizeMaskInited = false;
  pickRound();
  if (payoutFlash) {
    payoutFlash.textContent = "";
    payoutFlash.classList.remove("is-zero");
  }
  replacePrizeCanvas();
  prizeImage.classList.remove("win-matched-animate");
  buildGrid();
  setupPrize();
  renderBalance();
}

(function setupScreens() {
  const screenHome = document.getElementById("screen-home");
  const screenGame = document.getElementById("screen-game");
  const screenMemory = document.getElementById("screen-memory");
  const btnStart = document.getElementById("btnStartGame");
  const btnBack = document.getElementById("btnBackHome");
  const btnBackMemory = document.getElementById("btnBackMemory");
  if (!screenHome || !screenGame || !btnBack) return;

  function goToScratchGame() {
    if (screenMemory) screenMemory.hidden = true;
    screenHome.hidden = true;
    screenGame.hidden = false;
    initScratchGame();
  }

  window.demo3GoToScratchGame = goToScratchGame;

  if (btnStart) {
    btnStart.addEventListener("click", goToScratchGame);
  }

  btnBack.addEventListener("click", () => {
    screenGame.hidden = true;
    screenHome.hidden = false;
  });

  if (screenMemory && btnBackMemory) {
    function goToMemoryGame() {
      screenGame.hidden = true;
      screenHome.hidden = true;
      screenMemory.hidden = false;
    }

    window.demo3GoToMemoryGame = goToMemoryGame;

    btnBackMemory.addEventListener("click", () => {
      screenMemory.hidden = true;
      screenHome.hidden = false;
    });
  }
})();

/**
 * 側邊選單 HOME → demo5 主頁房間畫面（index.html#room-home，與圖二場景相同）
 */
(function setupSideMenuHome() {
  function mainRoomPageUrl() {
    try {
      return new URL("index.html#room-home", window.location.href).href;
    } catch {
      return "/index.html#room-home";
    }
  }

  const link = document.getElementById("sideMenuHome");
  if (!link) return;
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const target = mainRoomPageUrl();
    if (window.opener && !window.opener.closed) {
      try {
        window.opener.location.href = target;
        window.opener.focus();
      } catch {
        try {
          window.opener.focus();
        } catch {
          /* 跨網域時可能失敗 */
        }
      }
      window.close();
      return;
    }
    window.location.href = target;
  });
})();
