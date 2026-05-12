import "./style.css";
import { animate, set, splitText, stagger } from "animejs";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * 圖檔請放在 public/（Vite 以根路徑 / 提供）
 * 層級：第一層＝room-character-layer1.png（z10，須蓋住瞳孔）｜第二層＝HTML 眼球（z1）｜第三層底圖（z0）
 * 底圖檔名含括號時用 encodeURIComponent 較穩；layer1 缺檔會自動隱藏。
 */
const roomCharacterBaseUrl = `/${encodeURIComponent("room-character(2).png")}`;
const roomCharacterLayer1Url = "/room-character-layer1.png";

/** 信件：點擊開啟 `letter.html`。沙發圖示為內嵌 SVG（無 JPG 白邊）。 */
function resolveLetterDemoNavUrl() {
  const fromEnv = import.meta.env.VITE_LETTER_DEMO_URL && String(import.meta.env.VITE_LETTER_DEMO_URL).trim();
  if (fromEnv) return fromEnv;

  return new URL("letter.html", window.location.href).href;
}

gsap.registerPlugin(ScrollTrigger);

/** 手機同頁導向網址：VITE_DEMO3_CAT_URL > 同專案內建的 cat.html */
function resolveCatScratchNavUrl() {
  const fromEnv = import.meta.env.VITE_DEMO3_CAT_URL && String(import.meta.env.VITE_DEMO3_CAT_URL).trim();
  if (fromEnv) return fromEnv;

  return new URL("cat.html", window.location.href).href;
}

/**
 * Demo7：`d:\\my project\\demo7`，請先在該目錄 `npm run dev`（預設 3000），否則 `/demo7-dev` 會 **502**。
 * - `vite dev`：同源 `/demo7-dev/`（vite 反向代理），相機 **另開新分頁**；Demo7 HOME 會關閉該分頁並回到房主頁。
 * - `vite preview`／靜態：`http://localhost:3000/`。
 * 覆寫：`.env` 的 `VITE_DEMO7_URL`。代理埠號：`vite.config.js` 的 `DEMO7_DEV_PORT` / `DEMO7_DEV_ORIGIN`。
 */
function resolveDemo7NavUrl() {
  const fromEnv = import.meta.env.VITE_DEMO7_URL && String(import.meta.env.VITE_DEMO7_URL).trim();
  if (fromEnv) return fromEnv;

  return import.meta.env.DEV ? "/demo7-dev" : "http://localhost:3000/";
}

/** 合併回 Demo5 房主頁（第三章錨點），供 Demo7 `Demo5AwareHomeLink` 讀取 */
function buildDemo7EntryUrlWithReturn() {
  const base = resolveDemo7NavUrl();
  const demo5Home = new URL("index.html#room-home", window.location.href).href;
  try {
    const u = new URL(base, window.location.href);
    u.searchParams.set("demo5_home", demo5Home);
    return u.href;
  } catch {
    return base;
  }
}

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

function forceScrollToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}

/** 從 cat.html HOME：index.html#room-home 直達房間主畫面（需在 #app 注入完成後呼叫） */
function scrollToRoomHomeIfNeeded() {
  if (window.location.hash !== "#room-home") return;
  const el = document.getElementById("room-home");
  if (!el) return;
  const top = el.offsetTop;
  window.scrollTo({ top, left: 0, behavior: "auto" });
}

if (window.location.hash !== "#room-home") {
  forceScrollToTop();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      forceScrollToTop();
    });
  });
}
window.addEventListener("pageshow", () => {
  if (window.location.hash === "#room-home") {
    scrollToRoomHomeIfNeeded();
    return;
  }
  forceScrollToTop();
  requestAnimationFrame(() => {
    forceScrollToTop();
  });
});
window.addEventListener("beforeunload", () => {
  window.scrollTo(0, 0);
});

const CLOCK_END_PROGRESS = 0.85;
/* 尾段滿版轉場：數值愈大、覆蓋完成愈快（同距離內 opacity 爬升更陡） */
const FILL_START_PROGRESS = 0.91;

/** 開場鐘底下的句子：對齊刻度逐步「露字」（splitText chars + wrap:clip）；見 https://animejs.com/documentation/text/splittext/split-parameters/wrap */
const OPENING_HINT_MESSAGE = "Happy birthday to you!!!!";
const OPENING_REDUCED_MOTION =
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function birthdayLenFromMinuteStep(step) {
  if (step <= 0) return 0;
  return Math.min(
    OPENING_HINT_MESSAGE.length,
    Math.ceil((step / 12) * OPENING_HINT_MESSAGE.length)
  );
}

const marks = Array.from({ length: 12 })
  .map(
    (_, index) =>
      `<span class="tick" data-index="${index}" style="--index:${index};"><span class="tick-core"></span></span>`
  )
  .join("");
const dialRomans = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
const dialRomanMarks = dialRomans
  .map(
    (value, index) => {
      const revealMinute = index === 0 ? 60 : index * 5;
      return `<span class="dial-roman" data-index="${index}" data-reveal-minute="${revealMinute}" style="--index:${index};"><span class="dial-roman-text">${value}</span></span>`;
    }
  )
  .join("");
const cloudShapes = {
  puffy:
    "M21 78c0-16 14-29 31-29 8-16 24-26 43-26 24 0 43 15 48 36 4-1 9-2 14-2 21 0 37 14 37 32s-18 33-41 33H58c-22 0-39-13-39-32 0-4 1-8 2-10z",
  long:
    "M15 82c0-12 11-22 25-22 7-20 26-34 50-34 24 0 45 13 54 32 4-1 8-1 12-1 21 0 38 13 38 30s-18 30-40 30H48c-18 0-33-11-33-26 0-3 0-6 0-9z",
  compact:
    "M36 84c0-10 9-19 20-19 5-12 16-20 29-20 15 0 27 9 31 22 3-1 6-1 9-1 14 0 25 9 25 21s-12 22-27 22H59c-13 0-23-8-23-19 0-2 0-4 0-6z",
  layered:
    "M14 80c0-13 11-24 26-24 8-19 28-31 52-31 22 0 41 10 51 26 5-2 11-3 17-3 22 0 40 14 40 31 0 19-20 33-45 33H49c-19 0-35-11-35-27 0-2 0-4 0-5z",
};

const cloudPositions = [
  { cls: "c1", size: 220, shape: "layered" },
  { cls: "c2", size: 190, shape: "puffy" },
  { cls: "c3", size: 250, shape: "long" },
  { cls: "c4", size: 180, shape: "compact" },
  { cls: "c5", size: 240, shape: "layered" },
  { cls: "c6", size: 160, shape: "compact" },
  { cls: "c7", size: 210, shape: "puffy" },
  { cls: "c8", size: 170, shape: "compact" },
  { cls: "c9", size: 230, shape: "long" },
  { cls: "c10", size: 185, shape: "puffy" },
  { cls: "c11", size: 205, shape: "layered" },
  { cls: "c12", size: 175, shape: "compact" },
];
const cloudMarkup = cloudPositions
  .map(
    ({ cls, size, shape }) => `
      <div class="cloud ${cls}" style="--cloud-size:${size}px;">
        <svg viewBox="0 0 220 120" aria-hidden="true">
          <path d="${cloudShapes[shape]}"/>
        </svg>
      </div>
    `
  )
  .join("");
const speedLineMarkup = Array.from({ length: 28 })
  .map((_, index) => {
    const left = 4 + Math.random() * 92;
    const top = Math.random() * 300;
    const height = 16 + Math.random() * 74;
    const factor = 0.72 + Math.random() * 0.7;
    return `<span class="speed-line" style="--line-left:${left.toFixed(2)}%;--line-top:${top.toFixed(2)}vh;--line-h:${height.toFixed(0)}px;--line-factor:${factor.toFixed(3)};--line-color:#ffffff;"></span>`;
  })
  .join("");

/** 沙發信件：上緣水平、下端收尖Ｖ，四角摺線引向中央紅心（向量無白底） */
const sofaLetterSvgMarkup = `
  <svg class="sofa-letter__svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 84" aria-hidden="true">
    <defs>
      <linearGradient id="sl-paper" x1="50" y1="24" x2="50" y2="78" gradientUnits="userSpaceOnUse">
        <stop stop-color="#fdfaf6"/>
        <stop offset="0.35" stop-color="#f7f0e6"/>
        <stop offset="1" stop-color="#e9dfcf"/>
      </linearGradient>
      <linearGradient id="sl-pocket" x1="50" y1="74" x2="50" y2="54" gradientUnits="userSpaceOnUse">
        <stop stop-color="#d8cdc0" stop-opacity="0"/>
        <stop offset="1" stop-color="#cbbfb2" stop-opacity="0.45"/>
      </linearGradient>
      <linearGradient id="sl-heart" x1="50" y1="45" x2="50" y2="53" gradientUnits="userSpaceOnUse">
        <stop stop-color="#ff6b61"/>
        <stop offset="1" stop-color="#b91818"/>
      </linearGradient>
      <filter id="sl-soft" x="-22%" y="-22%" width="144%" height="144%">
        <feDropShadow dx="0" dy="1.75" stdDeviation="1.85" flood-color="#140a06" flood-opacity="0.19"/>
      </filter>
    </defs>
    <g filter="url(#sl-soft)" stroke-linejoin="round">
      <path
        fill="url(#sl-paper)"
        stroke="#ab9989"
        stroke-width="1.05"
        d="M 12.92 26.15 H87.08 L92.02 53.55 49.94 76.28 8.06 53.55 12.92 26.15 z"
      />
      <!-- 底尖附近略深，凸顯向下的 V -->
      <path fill="url(#sl-pocket)" stroke="none"
        d="M 49.94 76.06 L92.02 53.48 L8.02 53.48 Z"/>
      <!-- 側邊與頂角的細摺線匯於蠟封口 -->
      <path fill="none" stroke="#c9bab0" stroke-width="0.72" opacity="0.68"
        d="M12.93 53.58 H87.03"/>
      <path fill="none" stroke="#a69485" stroke-width="0.5" opacity="0.44"
        d="M12.92 53.58 49.96 53.94 M92.02 53.58 49.96 53.94 M12.92 26.15 49.96 53.94 M87.08 26.15 49.96 53.94"/>
      <g transform="translate(49.94 53.94) scale(0.59) translate(-11 -11)">
        <path
          fill="url(#sl-heart)"
          stroke="#801414"
          stroke-width="0.38"
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        />
      </g>
    </g>
  </svg>
`;

document.querySelector("#app").innerHTML = `
  <section class="opening" id="demo5">
    <div class="scene">
      <div class="clock">
        <div class="ticks">${marks}</div>
        <div class="dial-romans">${dialRomanMarks}</div>
        <div class="hand hour-hand"></div>
        <div class="hand minute-hand"></div>
        <div class="center-dot"></div>
      </div>
      <p class="hint birthday-opening" aria-live="polite"></p>
    </div>
    <div class="white-fade"></div>
  </section>

  <section class="after" aria-label="cloud scene">
    <div class="speed-lines" aria-hidden="true">${speedLineMarkup}</div>
    ${cloudMarkup}
  </section>

  <div class="cream-fade" aria-hidden="true"></div>

  <section class="final is-colored" id="room-home" aria-label="final scene">
    <div class="room">
      <div class="lamp" aria-describedby="lamp-hover-tip">
        <div class="lamp-tooltip" id="lamp-hover-tip" role="tooltip">
          <span class="lamp-tooltip-text" id="lamp-tip-label">ON</span>
        </div>
        <span class="lamp-beam" aria-hidden="true"></span>
        <span class="lamp-head"></span>
        <span class="lamp-pole"></span>
        <span class="lamp-pull">
          <span class="lamp-pull-cord"></span>
          <span class="lamp-pull-knob"></span>
        </span>
        <span class="lamp-base-hit" aria-hidden="true"></span>
      </div>

      <figure class="room-character" aria-label="房間角色">
        <div class="room-character-frame">
          <img
            class="room-character__img room-character__img--base"
            src="${roomCharacterBaseUrl}"
            width="400"
            height="560"
            alt="房間角色"
            decoding="async"
          />
          <div class="room-character-eyes" aria-hidden="true">
            <div class="room-character-eye-left">
              <span class="room-character-eyeball"></span>
            </div>
            <div class="room-character-eye-right">
              <span class="room-character-eyeball"></span>
            </div>
          </div>
          <img
            class="room-character__img room-character__img--layer1"
            src="${roomCharacterLayer1Url}"
            width="400"
            height="560"
            alt=""
            decoding="async"
            aria-hidden="true"
          />
        </div>
      </figure>

      <div class="cabinet">
        <span class="cabinet-top"></span>
        <span class="cabinet-door left"></span>
        <span class="cabinet-door right"></span>
        <span class="cabinet-handle left"></span>
        <span class="cabinet-handle right"></span>
      </div>

      <div class="sofa">
        <span class="sofa-back"></span>
        <span class="sofa-seat"></span>
        <span class="sofa-arm left" aria-hidden="true">
          <svg class="sofa-arm-scroll" viewBox="0 0 40 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M34 38C10 38 3 22 16 12c8-6 18-2 14 10"
              stroke="currentColor"
              stroke-width="3.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </span>
        <span class="sofa-arm right" aria-hidden="true">
          <svg class="sofa-arm-scroll" viewBox="0 0 40 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M34 38C10 38 3 22 16 12c8-6 18-2 14 10"
              stroke="currentColor"
              stroke-width="3.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </span>
        <button type="button" class="sofa-letter" aria-label="沙發上的信件（開啟信件 Demo）">
          ${sofaLetterSvgMarkup}
        </button>
      </div>

      <div
        class="camera"
        role="button"
        tabindex="0"
        aria-label="拍立得相機（滑鼠移入閃光預覽；點擊另開新分頁進入 Demo7）。請先在本機 demo7 資料夾執行 npm run dev"
      >
        <span class="camera-snap-flash" aria-hidden="true"></span>
        <span class="camera-sparkle-outer camera-sparkle-outer--1" aria-hidden="true"></span>
        <span class="camera-sparkle-outer camera-sparkle-outer--2" aria-hidden="true"></span>
        <span class="camera-sparkle-outer camera-sparkle-outer--3" aria-hidden="true"></span>
        <div class="camera-chassis">
          <div class="camera-silver">
            <span class="camera-flash"></span>
            <span class="camera-af"></span>
            <span class="camera-shutter"></span>
            <span class="camera-fn"></span>
            <span class="camera-logo"></span>
          </div>
          <div class="camera-leather">
            <span class="camera-model">instax mini</span>
            <div class="camera-lens-barrel">
              <span class="camera-lens-ring"></span>
              <span class="camera-lens"></span>
              <span class="camera-lens-glow" aria-hidden="true"></span>
              <span class="camera-lens-sparkle camera-lens-sparkle--a" aria-hidden="true"></span>
              <span class="camera-lens-sparkle camera-lens-sparkle--b" aria-hidden="true"></span>
              <span class="camera-lens-sparkle camera-lens-sparkle--c" aria-hidden="true"></span>
              <span class="camera-lens-sparkle camera-lens-sparkle--d" aria-hidden="true"></span>
            </div>
            <span class="camera-dial"></span>
          </div>
        </div>
      </div>

      <div
        class="phone"
        role="button"
        tabindex="0"
        aria-label="手機（滑鼠移入或點擊顯示來電；點擊機身前往 Demo3 刮刮樂專案；移開停止。鍵盤：Enter 或空白鍵切換來電）"
        aria-pressed="false"
      >
        <div class="phone-shake">
          <div class="phone-vibe-arcs phone-vibe-arcs--tl" aria-hidden="true">
            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 48 A36 36 0 0 1 48 12"
                stroke="currentColor"
                stroke-width="3.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M18 48 A30 30 0 0 1 48 18"
                stroke="currentColor"
                stroke-width="3.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
          <div class="phone-vibe-arcs phone-vibe-arcs--br" aria-hidden="true">
            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <g transform="matrix(-1 0 0 -1 48 48)">
                <path
                  d="M12 48 A36 36 0 0 1 48 12"
                  stroke="currentColor"
                  stroke-width="3.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <path
                  d="M18 48 A30 30 0 0 1 48 18"
                  stroke="currentColor"
                  stroke-width="3.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <path
                  d="M24 48 A24 24 0 0 1 48 24"
                  stroke="currentColor"
                  stroke-width="3.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </g>
            </svg>
          </div>
          <div class="phone-solid">
            <div class="phone-face-side" aria-hidden="true"></div>
            <div class="phone-face-top">
              <div class="phone-body">
                <div class="phone-screen" aria-hidden="true">
                  <div class="phone-call-ui" aria-hidden="true">
                    <span class="phone-call-avatar"></span>
                    <div class="phone-call-actions">
                      <span class="phone-call-btn phone-call-decline"></span>
                      <span class="phone-call-btn phone-call-accept"></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
`;

/** 第一層圖載入失敗時隱藏並啟用 --no-mask（眼眶裁切），避免瞳孔疊在膚色上 */
(function initRoomCharacterImages() {
  const frame = document.querySelector(".room-character-frame");
  const layer1 = document.querySelector(".room-character__img--layer1");
  if (layer1 && frame) {
    const onLayer1Ok = () => {
      frame.classList.remove("room-character-frame--no-mask");
    };
    const onLayer1Fail = () => {
      layer1.style.display = "none";
      frame.classList.add("room-character-frame--no-mask");
    };
    layer1.addEventListener("load", onLayer1Ok);
    layer1.addEventListener("error", onLayer1Fail);
    if (layer1.complete) {
      if (layer1.naturalWidth > 0) onLayer1Ok();
      else onLayer1Fail();
    }
  }

  const base = document.querySelector(".room-character__img--base");
  if (!base) return;

  const fallbacks = [
    `/${encodeURIComponent("room-character(2).png")}`,
    "/room-character(2).png",
    "/room-character.png",
  ];
  let attempt = 0;
  base.addEventListener("error", () => {
    attempt += 1;
    if (attempt < fallbacks.length) {
      base.src = fallbacks[attempt];
    } else {
      base.style.display = "none";
    }
  });
})();

const scene = document.querySelector(".scene");
const opening = document.querySelector(".opening");
const clock = document.querySelector(".clock");
const minuteHand = document.querySelector(".minute-hand");
const hourHand = document.querySelector(".hour-hand");
const whiteFade = document.querySelector(".white-fade");
const hint = document.querySelector(".hint");
const tickNodes = Array.from(document.querySelectorAll(".tick"));
const dialRomanNodes = Array.from(document.querySelectorAll(".dial-roman"));
const tickByIndex = new Map(tickNodes.map((node) => [Number(node.dataset.index), node]));
const romanByIndex = new Map(dialRomanNodes.map((node) => [Number(node.dataset.index), node]));

let crossedHalf = false;
let reachedWhitePhase = false;
let lastStep = 0;
let appliedBirthdayOpeningSlice = "";
let openingHintSplitter = null;
/** 刻度切換時中斷中的字元動畫 */
let openingBirthdayRevealAnim = null;

function teardownOpeningBirthdayRevealAnim() {
  openingBirthdayRevealAnim?.revert?.();
  openingBirthdayRevealAnim = null;
}

function ensureBirthdayOpeningSplitWrapped() {
  if (openingHintSplitter || !hint) return;
  hint.textContent = OPENING_HINT_MESSAGE;
  openingHintSplitter = splitText(hint, {
    chars: { wrap: "clip" },
    accessible: false,
  });
  const { chars } = openingHintSplitter;
  if (!chars?.length) return;
  /** 未進入刻度前：全文先藏在 clip 包裝下 */
  set(chars, { y: "92%" });
}

/**
 * 路徑不連貫時（甚少發生）：整段 split 砍掉重來，對齊目標已顯示字數
 */
function reinstallBirthdayOpeningSplitAtLength(visibleLen) {
  teardownOpeningBirthdayRevealAnim();
  openingHintSplitter?.revert?.();
  openingHintSplitter = null;
  if (!hint) return;
  if (visibleLen <= 0) {
    hint.textContent = "";
    return;
  }
  hint.textContent = OPENING_HINT_MESSAGE;
  openingHintSplitter = splitText(hint, {
    chars: { wrap: "clip" },
    accessible: false,
  });
  const { chars } = openingHintSplitter;
  if (!chars?.length) return;
  set(chars.slice(0, visibleLen), { y: "0%" });
  set(chars.slice(visibleLen), { y: "92%" });
}

function animateBirthdayRevealRange(prevLen, nextLen, instant) {
  const chars = openingHintSplitter?.chars;
  if (!chars?.length) return;
  const fullLen = OPENING_HINT_MESSAGE.length;
  const a = Math.min(fullLen, Math.max(0, prevLen));
  const b = Math.min(fullLen, Math.max(0, nextLen));
  if (b > a) {
    const batch = chars.slice(a, b);
    if (!batch.length) return;
    if (instant) {
      set(batch, { y: "0%" });
    } else {
      set(batch, { y: "92%" });
      const reveal = animate(batch, {
        y: ["92%", "0%"],
        duration: 560,
        ease: "out(3)",
        delay: stagger(34, { from: "start" }),
      });
      openingBirthdayRevealAnim = reveal;
      reveal.then(() => {
        set(batch, { y: "0%" });
        if (openingBirthdayRevealAnim === reveal) openingBirthdayRevealAnim = null;
      });
    }
  } else if (b < a) {
    openingBirthdayRevealAnim?.revert?.();
    openingBirthdayRevealAnim = null;
    const batch = chars.slice(b, a);
    if (!batch.length) return;
    if (instant) {
      set(batch, { y: "92%" });
    } else {
      const hide = animate(batch, {
        y: ["0%", "92%"],
        duration: 280,
        ease: "in(2)",
        delay: stagger(16, { from: "last" }),
      });
      openingBirthdayRevealAnim = hide;
      hide.then(() => {
        set(batch, { y: "92%" });
        if (openingBirthdayRevealAnim === hide) openingBirthdayRevealAnim = null;
      });
    }
  }
}
function resetOpeningState() {
  crossedHalf = false;
  reachedWhitePhase = false;
  lastStep = 0;
  appliedBirthdayOpeningSlice = "";
  teardownOpeningBirthdayRevealAnim();
  openingHintSplitter?.revert?.();
  openingHintSplitter = null;
  hint.textContent = "";
  gsap.set(minuteHand, { rotation: 0 });
  gsap.set(hourHand, { rotation: -30 });
  gsap.set(whiteFade, { opacity: 0 });
  dialRomanNodes.forEach((node) => node.classList.remove("active"));
}

function initCloudScrollEffects() {
  const afterSection = document.querySelector(".after");
  const creamFade = document.querySelector(".cream-fade");
  const cloudElements = Array.from(document.querySelectorAll(".after .cloud"));
  const lineElements = Array.from(document.querySelectorAll(".after .speed-line"));
  if (!afterSection || cloudElements.length === 0) return;
  let cloudMaxProgress = 0;
  let wheelOffsetY = 0;
  let wheelOffsetX = 0;
  let lineOffsetY = 0;

  gsap.set(cloudElements, { opacity: 1 });

  afterSection.addEventListener(
    "wheel",
    (event) => {
      const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
      wheelOffsetY = clamp(wheelOffsetY - event.deltaY * 0.3, -1900, 260);
      wheelOffsetX = clamp(wheelOffsetX + event.deltaY * 0.03, -320, 320);
      // Scroll down => lines move downward (top to bottom).
      lineOffsetY = clamp(lineOffsetY - event.deltaY * 0.58, -260, 3400);
    },
    { passive: true }
  );

  ScrollTrigger.create({
    trigger: afterSection,
    start: "top bottom",
    end: "bottom top",
    scrub: true,
    onUpdate(self) {
      cloudMaxProgress = Math.max(cloudMaxProgress, self.progress);
      const lineVisible = cloudMaxProgress >= 0.05 ? 1 : 0;
      const fadeStart = 250 / 300;
      const fadeProgress = gsap.utils.clamp(0, 1, (cloudMaxProgress - fadeStart) / (1 - fadeStart));
      // 與第一頁 white-fade 相同節奏：尾段（FILL_START_PROGRESS 之後）全畫面覆蓋，色系改奶油（見 .cream-fade）
      if (creamFade) {
        const creamFillProgress = gsap.utils.clamp(
          0,
          1,
          (self.progress - FILL_START_PROGRESS) / (1 - FILL_START_PROGRESS)
        );
        gsap.set(creamFade, { opacity: creamFillProgress });
      }
      gsap.set(cloudElements, { opacity: 1 - fadeProgress });
      gsap.set(lineElements, { opacity: lineVisible });

      const baseLift = -960 * cloudMaxProgress;
      gsap.set(cloudElements, {
        x: (index) => {
          const laneOffset = (index % 4) * 88 - 132;
          const dir = index % 2 === 0 ? 1 : -1;
          return laneOffset + wheelOffsetX * (0.42 + index * 0.02) + dir * cloudMaxProgress * 36;
        },
        y: (index) => baseLift - index * 28 + wheelOffsetY * (0.18 + index * 0.012),
      });

      gsap.set(lineElements, {
        y: (index) => {
          const factor = Number(lineElements[index].style.getPropertyValue("--line-factor")) || 1;
          return cloudMaxProgress * 1450 * factor + lineOffsetY * factor;
        },
      });
    },
  });
}

function loadAnimeFromCdn() {
  if (window.anime) return Promise.resolve(window.anime);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/animejs@3.2.2/lib/anime.min.js";
    script.async = true;
    script.onload = () => {
      if (window.anime) resolve(window.anime);
      else reject(new Error("Anime.js loaded but window.anime is missing."));
    };
    script.onerror = () => reject(new Error("Failed to load Anime.js from CDN."));
    document.head.append(script);
  });
}

function playLampPullAnimation(anime) {
  const cord = document.querySelector(".lamp-pull-cord");
  const knob = document.querySelector(".lamp-pull-knob");
  if (!anime || !cord || !knob) return;

  anime.remove([cord, knob]);

  const clearPullInline = () => {
    cord.style.removeProperty("transform");
    cord.style.removeProperty("height");
    knob.style.removeProperty("transform");
  };

  const cordH = cord.offsetHeight || 52;

  // 繩子改拉「高度」：flex 下圓球會跟著繩尾一起走，視覺上始終相接；再補一點圓球延遲晃動，像軟繩末端
  anime
    .timeline({ complete: clearPullInline })
    .add(
      {
        targets: cord,
        keyframes: [
          { height: cordH + 8, duration: 210, easing: "easeOutSine" },
          { height: cordH, duration: 580, easing: "easeOutElastic(1, 0.78)" },
        ],
      },
      0
    )
    .add(
      {
        targets: knob,
        keyframes: [
          { translateY: 8, duration: 220, easing: "easeOutSine" },
          { translateY: 0, duration: 560, easing: "easeOutElastic(1, 0.72)" },
        ],
      },
      52
    );
}

function initLampThemeToggle(anime) {
  const finalSection = document.querySelector(".final");
  if (!finalSection) return;

  const clickableParts = Array.from(
    document.querySelectorAll(".lamp-head, .lamp-pole, .lamp-pull, .lamp-pull-cord, .lamp-pull-knob, .lamp-base-hit")
  );
  if (clickableParts.length === 0) return;

  let isColored = true;
  const lampTipLabel = document.querySelector("#lamp-tip-label");

  const syncLampTooltipLabel = () => {
    if (lampTipLabel) lampTipLabel.textContent = isColored ? "ON" : "OFF";
  };

  const toggleTheme = () => {
    playLampPullAnimation(anime);

    isColored = !isColored;
    finalSection.classList.toggle("is-colored", isColored);
    syncLampTooltipLabel();

    // 僅清除燈罩/桿子行內 transform（拉繩由動畫專用，結束後保留或由動畫還原）
    document.querySelectorAll(".lamp-head, .lamp-pole").forEach((el) => {
      el.style.removeProperty("transform");
    });

    if (!anime) return;

    // 勿對燈罩/桿子/底座做 transform 動畫：Anime 行內 transform 會覆寫 CSS 的 translate，開燈後位置會跑掉。
    anime({
      targets: ".room",
      opacity: [0.92, 1],
      duration: 170,
      easing: "easeOutQuad",
    });
  };

  clickableParts.forEach((part) => {
    part.style.cursor = "pointer";
    part.addEventListener("click", toggleTheme);
  });

  syncLampTooltipLabel();
}

/** 同頁載入 Demo3「demo 3 CAT」（見 resolveCatScratchNavUrl），不另開分頁 */
function navigateToCatScratchPage() {
  const phone = document.querySelector(".phone");
  const shakeLayer = phone?.querySelector(".phone-shake");
  if (shakeLayer) {
    gsap.killTweensOf(shakeLayer);
    gsap.set(shakeLayer, { x: 0, y: 0, rotation: 0 });
  }
  if (phone) {
    phone.classList.remove("is-incoming");
    phone.setAttribute("aria-pressed", "false");
  }

  const url = resolveCatScratchNavUrl();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const go = () => {
    window.location.assign(url);
  };

  if (reduceMotion) {
    go();
    return;
  }

  const overlay = document.createElement("div");
  overlay.className = "page-transition-overlay";
  overlay.setAttribute("aria-hidden", "true");
  document.body.appendChild(overlay);
  gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.52, ease: "power2.inOut", onComplete: go });
}

function initSofaLetterNav() {
  const btn = document.querySelector(".sofa-letter");
  if (!btn) return;
  btn.addEventListener("click", () => {
    window.location.assign(resolveLetterDemoNavUrl());
  });
}

function initPhoneIncoming() {
  const phone = document.querySelector(".phone");
  const shakeLayer = phone?.querySelector(".phone-shake");
  if (!phone || !shakeLayer) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ringing = false;
  let shakeTl = null;

  const stopShake = () => {
    if (shakeTl) {
      shakeTl.kill();
      shakeTl = null;
    }
    gsap.set(shakeLayer, { x: 0, y: 0, rotation: 0 });
  };

  const startShake = () => {
    if (reduceMotion) return;
    stopShake();
    const steps = [
      { x: 3.2, y: -2.2, rotation: 1.15 },
      { x: -3.6, y: 2.1, rotation: -1.05 },
      { x: 2.8, y: 1.6, rotation: 0.85 },
      { x: -2.4, y: -1.7, rotation: -0.75 },
      { x: 2, y: -0.8, rotation: 0.55 },
      { x: -1.6, y: 1.1, rotation: -0.45 },
      { x: 1, y: 0.4, rotation: 0.25 },
      { x: -0.6, y: -0.3, rotation: -0.15 },
    ];
    shakeTl = gsap.timeline({ repeat: -1 });
    steps.forEach((s) => {
      shakeTl.to(shakeLayer, {
        x: s.x,
        y: s.y,
        rotation: s.rotation,
        duration: 0.048,
        ease: "none",
      });
    });
  };

  const startRinging = () => {
    if (ringing) return;
    ringing = true;
    phone.classList.add("is-incoming");
    phone.setAttribute("aria-pressed", "true");
    startShake();
  };

  const stopRinging = () => {
    if (!ringing) return;
    ringing = false;
    phone.classList.remove("is-incoming");
    phone.setAttribute("aria-pressed", "false");
    stopShake();
  };

  /** 觸控放手後會先 pointerleave 再觸發 click，用時間窗略過這次 click 避免剛停又重開 */
  let lastPointerLeaveAt = 0;

  phone.style.cursor = "pointer";
  /* 滑鼠移入、觸控碰觸（pointerenter）或點擊皆觸發；指標離開手機區域則停止 */
  phone.addEventListener("pointerenter", startRinging);
  phone.addEventListener("pointerleave", () => {
    lastPointerLeaveAt = performance.now();
    stopRinging();
  });
  phone.addEventListener("click", () => {
    if (performance.now() - lastPointerLeaveAt < 320) return;
    startRinging();
  });
  phone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (ringing) stopRinging();
      else startRinging();
    }
  });

  const phoneBody = phone.querySelector(".phone-body");
  if (phoneBody) {
    phoneBody.addEventListener("click", (event) => {
      event.stopPropagation();
      navigateToCatScratchPage();
    });
  }
}

function initCharacterEyeMicroMotion() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const frame = document.querySelector(".room-character-frame");
  const leftSocket = document.querySelector(".room-character-eye-left");
  const rightSocket = document.querySelector(".room-character-eye-right");
  const leftBall = leftSocket?.querySelector(".room-character-eyeball");
  const rightBall = rightSocket?.querySelector(".room-character-eyeball");
  if (!frame || !leftSocket || !rightSocket || !leftBall || !rightBall) return;

  /** 與 style 固定瞳孔 px 同步（改 .room-character-eye-* 的 --pupil-px 時一併改） */
  const PUPIL_PX_L = 12;
  const PUPIL_PX_R = 12;
  /** 滑鼠靈敏度（實際位移由下方橢圓邊界限制） */
  const FOLLOW_STRENGTH = 0.1;
  /** 瞳孔邊緣與橢圓遮罩邊界的安全距離（px） */
  const EDGE_PAD = 1.2;
  /** 可動範圍佔「理論半徑」比例：上方向較嚴，避免頂到遮罩變平頭（參考圖 2–4、不要圖 1） */
  const FRAC_X = 0.86;
  const FRAC_UP = 0.56;
  const FRAC_DOWN = 0.9;
  /** 左／右眼「往上」橢圓半軸 bUp 加乘（各自獨立；數值愈大可移得愈上） */
  const LEFT_EYE_B_UP_SCALE = 1.18;
  const RIGHT_EYE_B_UP_SCALE = 1.18;

  /** 橢圓可動半軸：水平 a、向上 bUp、向下 bDown（對齊遮罩內緣 × 係數） */
  const limitsFromMask = (sockW, sockH, pupilD) => {
    const mx = Math.max(0, (sockW - pupilD) / 2 - EDGE_PAD);
    const my = Math.max(0, (sockH - pupilD) / 2 - EDGE_PAD);
    return {
      a: mx * FRAC_X,
      bUp: my * FRAC_UP,
      bDown: my * FRAC_DOWN,
    };
  };

  /**
   * 限制在橢圓內：(x/a)² + (y/b)² ≤ 1；y<0 用 bUp、y>0 用 bDown（往上可較緊）
   */
  const clampToEllipse = (dx, dy, a, bUp, bDown) => {
    if (a <= 0) return { x: 0, y: 0 };
    const b = dy < 0 ? bUp : dy > 0 ? bDown : Math.max(bUp, bDown);
    if (b <= 0) return { x: 0, y: 0 };
    const nx = dx / a;
    const ny = dy / b;
    const distSq = nx * nx + ny * ny;
    if (distSq <= 1 || distSq === 0) return { x: dx, y: dy };
    const s = 1 / Math.sqrt(distSq);
    return { x: dx * s, y: dy * s };
  };

  const start = () => {
    gsap.set([leftBall, rightBall], {
      xPercent: -50,
      yPercent: -50,
      x: 0,
      y: 0,
      transformOrigin: "50% 50%",
    });

    if (reduceMotion) return;

    const xToL = gsap.quickTo(leftBall, "x", { duration: 0.22, ease: "power3.out" });
    const yToL = gsap.quickTo(leftBall, "y", { duration: 0.22, ease: "power3.out" });
    const xToR = gsap.quickTo(rightBall, "x", { duration: 0.22, ease: "power3.out" });
    const yToR = gsap.quickTo(rightBall, "y", { duration: 0.22, ease: "power3.out" });

    const reset = () => {
      xToL(0);
      yToL(0);
      xToR(0);
      yToR(0);
    };

    const onPointerMove = (e) => {
      const rL = leftSocket.getBoundingClientRect();
      const rR = rightSocket.getBoundingClientRect();
      if (rL.width < 2 || rR.width < 2) return;

      const limL = limitsFromMask(rL.width, rL.height, PUPIL_PX_L);
      limL.bUp *= LEFT_EYE_B_UP_SCALE;
      const limR = limitsFromMask(rR.width, rR.height, PUPIL_PX_R);
      limR.bUp *= RIGHT_EYE_B_UP_SCALE;
      const cxL = rL.left + rL.width / 2;
      const cyL = rL.top + rL.height / 2;
      const cxR = rR.left + rR.width / 2;
      const cyR = rR.top + rR.height / 2;

      const dL = clampToEllipse(
        (e.clientX - cxL) * FOLLOW_STRENGTH,
        (e.clientY - cyL) * FOLLOW_STRENGTH,
        limL.a,
        limL.bUp,
        limL.bDown
      );
      const dR = clampToEllipse(
        (e.clientX - cxR) * FOLLOW_STRENGTH,
        (e.clientY - cyR) * FOLLOW_STRENGTH,
        limR.a,
        limR.bUp,
        limR.bDown
      );

      xToL(dL.x);
      yToL(dL.y);
      xToR(dR.x);
      yToR(dR.y);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("blur", reset, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") reset();
    });
  };

  const imgs = Array.from(frame.querySelectorAll(".room-character__img"));
  if (imgs.length === 0) {
    start();
    return;
  }
  let pending = imgs.length;
  const tryStart = () => {
    pending -= 1;
    if (pending <= 0) start();
  };
  imgs.forEach((im) => {
    if (im.complete) tryStart();
    else {
      im.addEventListener("load", tryStart, { once: true });
      im.addEventListener("error", tryStart, { once: true });
    }
  });
}

/** 點擊畫面任意處：星星沿角色外側橢圓環分布，附放射線與環上裝飾線段（角色須在視窗內） */
function initClickCharacterSideStars() {
  const character = document.querySelector(".room-character");
  if (!character) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const STAR_CLASSIC_SVG = `
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        fill="#ffcc4d"
        stroke="#3e2723"
        stroke-width="0.95"
        stroke-linejoin="round"
        d="M12 2.6l2.65 5.37 5.93.86-4.29 4.18 1.01 5.9L12 16.55 6.7 18.91l1.01-5.9-4.29-4.18 5.93-.86L12 2.6z"
      />
    </svg>
  `;

  const STAR_DIAMOND_SVG = `
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" fill="#fff8e1" opacity="0.72" />
      <path fill="#ffffff" d="M12 3.2L20.8 12 12 20.8 3.2 12 12 3.2z" />
    </svg>
  `;

  const isCharacterInView = () => {
    const r = character.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
  };

  const shuffleInPlace = (arr) => {
    for (let k = arr.length - 1; k > 0; k -= 1) {
      const j = Math.floor(Math.random() * (k + 1));
      [arr[k], arr[j]] = [arr[j], arr[k]];
    }
    return arr;
  };

  const GADGET_SUPPRESS_SEL = ".lamp, .phone, .camera";

  /** 點在燈／手機／相機上時不觸發星星（兼顧 SVG、pointer-events 穿透與 composedPath） */
  const shouldSuppressStarFx = (event) => {
    const inGadgetSubtree = (el) =>
      el instanceof Element && typeof el.closest === "function" && el.closest(GADGET_SUPPRESS_SEL);

    if (typeof event.composedPath === "function") {
      for (const node of event.composedPath()) {
        if (inGadgetSubtree(node)) return true;
      }
    }

    if (inGadgetSubtree(event.target)) return true;

    const x = event.clientX;
    const y = event.clientY;
    if (Number.isFinite(x) && Number.isFinite(y)) {
      try {
        const stack = document.elementsFromPoint(x, y);
        for (const el of stack) {
          if (inGadgetSubtree(el)) return true;
        }
      } catch {
        /* ignore */
      }

      for (const sel of [".lamp", ".phone", ".camera"]) {
        const box = document.querySelector(sel);
        if (!box) continue;
        const r = box.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return true;
      }
    }

    return false;
  };

  window.addEventListener(
    "click",
    (event) => {
      if (shouldSuppressStarFx(event)) return;
      if (!isCharacterInView()) return;

      const rect = character.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const starHalf = Math.min(22, rect.width * 0.08 + 12);
      const margin = 2;
      const ringPad = 5 + Math.random() * 9;

      const rx = rect.width / 2 + starHalf + margin + ringPad;
      const ry = rect.height / 2 + starHalf + margin + ringPad * 0.94;

      const count = 7 + Math.floor(Math.random() * 2);
      const rot0 = Math.random() * Math.PI * 2;
      const step = (Math.PI * 2) / count;

      const delays = Array.from({ length: count }, (_, idx) => idx * 0.12);
      shuffleInPlace(delays);

      const startWithDiamond = Math.random() < 0.5;

      const tickCount = 9 + Math.floor(Math.random() * 4);
      for (let t = 0; t < tickCount; t += 1) {
        const angle = rot0 + ((t + 0.37 + Math.random() * 0.35) / tickCount) * Math.PI * 2;
        const rBand = 0.76 + Math.random() * 0.18;
        const mx = cx + Math.cos(angle) * rx * rBand;
        const my = cy + Math.sin(angle) * ry * rBand;
        const tick = document.createElement("span");
        tick.className = `character-orbit-tick${Math.random() < 0.42 ? " character-orbit-tick--fine" : ""}`;
        tick.setAttribute("aria-hidden", "true");
        tick.style.left = `${mx}px`;
        tick.style.top = `${my}px`;
        tick.style.transform = `rotate(${(angle * 180) / Math.PI}deg)`;
        document.body.appendChild(tick);

        gsap.set(tick, { opacity: 0, scaleX: 0.25 });
        gsap
          .timeline({
            delay: t * 0.045 + Math.random() * 0.06,
            onComplete: () => tick.remove(),
          })
          .to(tick, { opacity: 1, scaleX: 1, duration: 0.48, ease: "power2.out" })
          .to(tick, { opacity: 0, scaleX: 0.45, duration: 0.58, ease: "power1.in" }, "+=0.48");
      }

      for (let i = 0; i < count; i += 1) {
        const angle = rot0 + i * step + (Math.random() - 0.5) * step * 0.36;
        const rf = 0.93 + Math.random() * 0.11;
        const x = cx + Math.cos(angle) * rx * rf;
        const y = cy + Math.sin(angle) * ry * rf;

        const useDiamond = ((i + (startWithDiamond ? 1 : 0)) % 2) === 1;

        const piece = document.createElement("span");
        piece.className = "character-fx-piece";
        piece.style.left = `${x}px`;
        piece.style.top = `${y}px`;

        const star = document.createElement("span");
        star.className = `character-side-star ${useDiamond ? "character-side-star--diamond" : "character-side-star--classic"}`;
        star.setAttribute("aria-hidden", "true");
        star.innerHTML = useDiamond ? STAR_DIAMOND_SVG : STAR_CLASSIC_SVG;

        piece.appendChild(star);
        document.body.appendChild(piece);

        const dx = x - cx;
        const dy = y - cy;
        const dlen = Math.hypot(dx, dy) || 1;
        const ux = dx / dlen;
        const uy = dy / dlen;
        const dist = 11 + Math.random() * 20;
        const driftX = ux * dist - uy * ((Math.random() - 0.5) * 14);
        const driftY = uy * dist - (12 + Math.random() * 18);

        const rot = (Math.random() - 0.5) * (useDiamond ? 22 : 38);

        gsap.set(piece, { opacity: 0, scale: 0.35, rotation: rot * 0.35, x: 0, y: 0 });
        const tl = gsap.timeline({
          delay: delays[i],
          onComplete: () => piece.remove(),
        });
        tl.to(piece, {
          opacity: 1,
          scale: 1,
          rotation: rot,
          duration: 0.95,
          ease: "power2.out",
        }).to(
          piece,
          {
            opacity: 0,
            scale: 1.1,
            x: driftX,
            y: driftY,
            rotation: rot * 1.05,
            duration: 0.75,
            ease: "power2.in",
          },
          "+=0.4"
        );
      }
    },
    { capture: true }
  );
}

function initCameraSnapEffect() {
  const camera = document.querySelector(".camera");
  if (!camera) return;

  const SNAP_MS = 1200;
  let busy = false;
  let lastHoverSnap = 0;
  const HOVER_COOLDOWN_MS = 1050;

  const snap = (fromHover) => {
    if (busy) return;
    if (fromHover) {
      const t = Date.now();
      if (t - lastHoverSnap < HOVER_COOLDOWN_MS) return;
      lastHoverSnap = t;
    }
    busy = true;
    camera.classList.add("is-snapping");
    window.setTimeout(() => {
      camera.classList.remove("is-snapping");
      busy = false;
    }, SNAP_MS);
  };

  const openDemo7 = () => {
    let url = buildDemo7EntryUrlWithReturn();
    if (import.meta.env.DEV) {
      try {
        const u = new URL(url, window.location.href);
        u.searchParams.set("_cb", String(Date.now()));
        url = u.href;
      } catch {
        /* 略過 */
      }
    }
    /* 新分頁；勿加 noopener／noreferrer，Demo7 HOME 才可 window.close() + 復原房主頁 */
    window.open(url, "_blank");
  };

  camera.style.cursor = "pointer";
  camera.addEventListener("mouseenter", () => snap(true));

  /** 捕捉階段先處理：點鏡頭／任一子區塊都可靠進入 Demo7 */
  camera.addEventListener(
    "click",
    (event) => {
      if (!(event.target instanceof Node)) return;
      if (event.target !== camera && !camera.contains(event.target)) return;
      snap(false);
      queueMicrotask(openDemo7);
    },
    true
  );

  camera.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      snap(false);
      queueMicrotask(openDemo7);
    }
  });
}

function lockUpScrollOnFinalPage() {
  const finalSection = document.querySelector(".final");
  if (!finalSection) return;

  let lockEnabled = false;
  let lockY = finalSection.offsetTop;
  let touchStartY = 0;
  let canActivateLock = false;

  const refreshLockThreshold = () => {
    lockY = finalSection.offsetTop;
  };

  const updateLockState = () => {
    refreshLockThreshold();
    if (!canActivateLock && window.scrollY > 24) {
      canActivateLock = true;
    }
    if (!canActivateLock) return;
    if (!lockEnabled && window.scrollY >= lockY) {
      lockEnabled = true;
      window.scrollTo({ top: lockY });
    }
  };

  const clampScroll = () => {
    updateLockState();
    if (lockEnabled && window.scrollY < lockY) {
      window.scrollTo({ top: lockY });
    }
  };

  // Refresh page should start unlocked and require a fresh downward scroll.
  if (window.scrollY <= 2) {
    lockEnabled = false;
    canActivateLock = false;
  }

  window.addEventListener("scroll", clampScroll, { passive: true });
  window.addEventListener("resize", refreshLockThreshold);

  window.addEventListener(
    "wheel",
    (event) => {
      updateLockState();
      if (lockEnabled && event.deltaY < 0) {
        event.preventDefault();
        window.scrollTo({ top: lockY });
      }
    },
    { passive: false }
  );

  window.addEventListener(
    "touchstart",
    (event) => {
      touchStartY = event.touches[0]?.clientY ?? 0;
    },
    { passive: true }
  );

  window.addEventListener(
    "touchmove",
    (event) => {
      updateLockState();
      const currentY = event.touches[0]?.clientY ?? 0;
      const movingUp = currentY > touchStartY;
      if (lockEnabled && movingUp) {
        event.preventDefault();
        window.scrollTo({ top: lockY });
      }
    },
    { passive: false }
  );

  window.addEventListener("keydown", (event) => {
    updateLockState();
    if (!lockEnabled) return;
    const upKeys = ["ArrowUp", "PageUp", "Home"];
    if (upKeys.includes(event.key)) {
      event.preventDefault();
      window.scrollTo({ top: lockY });
    }
  });
}

function stepToClockIndex(step) {
  return step === 12 ? 0 : step;
}

function pulseMark(step) {
  if (step < 1 || step > 12) return;
  const index = stepToClockIndex(step);
  const tick = tickByIndex.get(index);
  const roman = romanByIndex.get(index);
  const tickCore = tick?.querySelector(".tick-core");
  const romanText = roman?.querySelector(".dial-roman-text");
  const targets = [tickCore, romanText].filter(Boolean);
  if (targets.length === 0) return;

  gsap.fromTo(
    targets,
    { y: 0, scale: 1 },
    {
      y: -8,
      scale: 1.18,
      duration: 0.12,
      yoyo: true,
      repeat: 1,
      ease: "power2.out",
      transformOrigin: "center center",
      overwrite: "auto",
    }
  );
}

resetOpeningState();
ScrollTrigger.clearScrollMemory();
ScrollTrigger.addEventListener("refreshInit", () => {
  forceScrollToTop();
  resetOpeningState();
});

ScrollTrigger.create({
  trigger: ".opening",
  start: "top top",
  end: "+=4300",
  scrub: true,
  pin: true,
  onUpdate(self) {
    const progress = self.progress;
    const clockProgress = gsap.utils.clamp(0, 1, progress / CLOCK_END_PROGRESS);
    const introReveal = gsap.utils.clamp(0, 1, progress / 0.12);
    const minuteRotation = clockProgress * 360;
    const hourRotation = -30 + clockProgress * 30;
    const fadeProgress = gsap.utils.clamp(
      0,
      1,
      (progress - FILL_START_PROGRESS) / (1 - FILL_START_PROGRESS)
    );
    const minuteValue = clockProgress * 60;
    const minuteStep = Math.floor(minuteValue / 5);

    gsap.set(minuteHand, { rotation: minuteRotation });
    gsap.set(hourHand, { rotation: hourRotation });
    gsap.set(whiteFade, { opacity: fadeProgress });
    gsap.set(scene, {
      opacity: 0.35 + introReveal * 0.65,
      scale: 0.9 + introReveal * 0.1,
      y: (1 - introReveal) * 26,
    });
    gsap.set(clock, {
      y: Math.sin(progress * Math.PI * 6) * 4,
    });

    const targetBirthdaySlice = OPENING_HINT_MESSAGE.slice(0, birthdayLenFromMinuteStep(minuteStep));
    if (targetBirthdaySlice !== appliedBirthdayOpeningSlice) {
      const prevLen = appliedBirthdayOpeningSlice.length;
      const nextLen = targetBirthdaySlice.length;
      const shrunk = nextLen < prevLen;
      const jumped = !(
        targetBirthdaySlice.startsWith(appliedBirthdayOpeningSlice) ||
        appliedBirthdayOpeningSlice.startsWith(targetBirthdaySlice)
      );
      const instant = OPENING_REDUCED_MOTION || shrunk || jumped;

      /** 往回／跳區／清零才 revert；往前累字時 revert 會把上一批字的 y 拉回 92% ──看起來像只剩尾巴幾個字 */
      if (nextLen === 0 || shrunk || jumped) {
        teardownOpeningBirthdayRevealAnim();
      }

      if (nextLen === 0) {
        openingHintSplitter?.revert?.();
        openingHintSplitter = null;
        hint.textContent = "";
      } else if (jumped) {
        reinstallBirthdayOpeningSplitAtLength(nextLen);
      } else {
        if (!openingHintSplitter) ensureBirthdayOpeningSplitWrapped();
        /** 接上一段 tween 前先鎖定已揭露的字，避免並行動畫與字型量測競態時位移跑掉 */
        if (openingHintSplitter?.chars?.length && prevLen > 0 && nextLen > prevLen && !instant) {
          set(openingHintSplitter.chars.slice(0, prevLen), { y: "0%" });
        }
        animateBirthdayRevealRange(prevLen, nextLen, instant);
      }

      appliedBirthdayOpeningSlice = targetBirthdaySlice;
    }

    dialRomanNodes.forEach((node) => {
      const revealMinute = Number(node.dataset.revealMinute);
      node.classList.toggle("active", minuteValue >= revealMinute);
    });

    if (minuteStep !== lastStep) {
      pulseMark(minuteStep);
      lastStep = minuteStep;
    }

    if (!crossedHalf && minuteValue >= 60 && self.direction > 0) {
      crossedHalf = true;
    }

    // A cycle is considered "completed" only when entering the color-fill phase.
    if (progress >= FILL_START_PROGRESS) {
      reachedWhitePhase = true;
    }

    // Rearm next cycle only after completion and returning near the top.
    if (progress < 0.02) {
      resetOpeningState();
    } else if (reachedWhitePhase && progress < 0.12) {
      crossedHalf = false;
      reachedWhitePhase = false;
    }
  },
});

lockUpScrollOnFinalPage();
initCharacterEyeMicroMotion();
initClickCharacterSideStars();
initSofaLetterNav();
initCameraSnapEffect();
initPhoneIncoming();
initCloudScrollEffects();
loadAnimeFromCdn()
  .then((anime) => initLampThemeToggle(anime))
  .catch(() => initLampThemeToggle(null));

window.addEventListener("load", () => {
  ScrollTrigger.refresh();
  if (window.location.hash === "#room-home") {
    scrollToRoomHomeIfNeeded();
  } else {
    forceScrollToTop();
  }
});

scrollToRoomHomeIfNeeded();
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    scrollToRoomHomeIfNeeded();
  });
});
