import { animate, stagger, scrambleText } from "animejs";

const STORAGE_KEY = "demo5_letter_demo_unlock";
/** 對應：密碼為 (0513) */
const SECRET_RAW = "0513";

/**
 * scrambleText：`chars` 可用 named preset（見 anime.js 文件）
 * https://animejs.com/documentation/text/scrambletext/scrambletext-parameters/chars
 */
const SCRAMBLE_CHARS = "braille";

function normalize(value) {
  let s = String(value || "").trim();
  s = s.replace(/^\(+/, "").replace(/\)+$/, "");
  return s.replace(/\D/g, "");
}

function playLetterScramble() {
  if (typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const body = document.querySelector(".letter-body");
  if (!body) return;

  const paragraphs = [...body.querySelectorAll(":scope > p")];
  const footer = body.querySelector(":scope > footer");
  const targets = footer ? paragraphs.concat([footer]) : paragraphs;
  if (!targets.length) return;

  const snapshots = targets.map((el) => el.textContent);

  targets.forEach((el) => {
    el.innerHTML = "";
  });

  animate(targets, {
    innerHTML: scrambleText({
      chars: SCRAMBLE_CHARS,
      text: (_, i) => snapshots[i],
      revealRate: 40,
      ease: "out(3)",
      override: "",
      settleDuration: 320,
      cursor: "_",
    }),
    delay: stagger(130),
  });
}

function scrollTopSoon() {
  requestAnimationFrame(() => {
    window.scrollTo(0, 0);
  });
}

function unlock() {
  const gate = document.getElementById("letter-gate");
  const main = document.getElementById("letter-main");
  const err = document.getElementById("letter-gate-err");

  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch (_) {}

  document.body.classList.add("letter-unlocked");
  if (gate) gate.setAttribute("hidden", "hidden");
  if (main) {
    main.hidden = false;
    main.removeAttribute("aria-hidden");
  }
  if (err) err.hidden = true;

  scrollTopSoon();
  playLetterScramble();
}

function deny() {
  const err = document.getElementById("letter-gate-err");
  const input = document.getElementById("letter-pw");
  if (err) err.hidden = false;
  if (input) {
    input.value = "";
    input.focus();
  }
}

function initLetterGate() {
  const gate = document.getElementById("letter-gate");
  const main = document.getElementById("letter-main");
  const form = document.getElementById("letter-gate-form");
  const input = document.getElementById("letter-pw");

  if (!(gate && main && form && input)) return;

  try {
    if (sessionStorage.getItem(STORAGE_KEY) === "1") {
      unlock();
    }
  } catch (_) {}

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    if (normalize(input.value) === normalize(SECRET_RAW)) {
      unlock();
    } else {
      deny();
    }
  });
}

document.addEventListener("DOMContentLoaded", initLetterGate);
