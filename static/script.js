const form = document.getElementById("form");
const box = document.getElementById("msg");
const count = document.getElementById("count");
const composer = document.getElementById("composer");
const verdict = document.getElementById("verdict");
const slip = document.getElementById("slip");
const stamp = document.getElementById("stamp");
const sentence = document.getElementById("sentence");
const fill = document.getElementById("fill");
const pct = document.getElementById("pct");
const burst = document.getElementById("burst");
const pipe = document.getElementById("pipe");
const errText = document.getElementById("errtext");
const checkBtn = document.getElementById("check");

const SPAM_EX = "Congratulations! You have won a free prize of 1000 pounds. " +
                "Call 09061701461 now to claim. Reply STOP to opt out.";
const HAM_EX = "Hey, are we still meeting for lunch tomorrow at 1? " +
               "Let me know if you want to change the place.";
const STATIC_PLACEHOLDER = box.placeholder;

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let busy = false;

/* ---------- states ---------- */

function setState(state) {
  verdict.dataset.state = state;
}

function showError(message) {
  errText.textContent = message;
  setState("error");
}

function restart(el, className) {
  el.classList.remove(className);
  void el.offsetWidth;                 // lets the animation play again
  el.classList.add(className);
}

/* ---------- number that counts up ---------- */

function countUp(target) {
  const decimals = (String(target).split(".")[1] || "").length;
  if (reduceMotion) { pct.textContent = target.toFixed(decimals); return; }
  const start = performance.now();
  const duration = 900;
  function frame(now) {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    pct.textContent = (target * eased).toFixed(decimals);
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ---------- burst of pieces around the stamp ---------- */

function celebrate(isSpam) {
  burst.innerHTML = "";
  if (reduceMotion) return;
  const colors = isSpam ? ["#A31D2F", "#C9A55C", "#0E1A32"] : ["#0F6B4F", "#C9A55C", "#DDBF7E"];

  const rings = isSpam ? 2 : 1;
  for (let r = 0; r < rings; r++) {
    const ring = document.createElement("b");
    ring.style.setProperty("--c", colors[0]);
    ring.style.setProperty("--rd", (r * 0.18) + "s");
    burst.appendChild(ring);
  }

  const pieces = isSpam ? 10 : 20;
  for (let i = 0; i < pieces; i++) {
    const angle = (Math.PI * 2 * i) / pieces + Math.random() * 0.5;
    const dist = 70 + Math.random() * 70;
    const piece = document.createElement("i");
    piece.style.setProperty("--dx", Math.cos(angle) * dist + "px");
    piece.style.setProperty("--dy", Math.sin(angle) * dist + "px");
    piece.style.setProperty("--r", (Math.random() * 360 - 180) + "deg");
    piece.style.setProperty("--s", (5 + Math.random() * 6) + "px");
    piece.style.setProperty("--c", colors[i % colors.length]);
    burst.appendChild(piece);
  }
  setTimeout(() => { burst.innerHTML = ""; }, 1300);
}

function showResult(data) {
  const p = data.spam_probability;
  verdict.dataset.result = data.is_spam ? "spam" : "ham";
  stamp.textContent = data.is_spam ? "SPAM" : "NOT SPAM";

  let text = "chance this is spam. That is " + (data.is_spam ? "above" : "below") + " the 50% cut-off.";
  if (!data.is_spam && p >= 20) text += " It is fairly close, so treat it with care.";
  sentence.textContent = text;

  setState("result");
  restart(stamp, "thud");
  restart(slip, data.is_spam ? "pop-spam" : "pop-ham");
  celebrate(data.is_spam);
  countUp(p);
  requestAnimationFrame(() => requestAnimationFrame(() => fill.style.setProperty("--p", p + "%")));
}

/* ---------- the three steps shown while checking ---------- */

async function runPipeline() {
  const steps = Array.from(pipe.children);
  steps.forEach((li) => li.classList.remove("on", "done"));
  if (reduceMotion) return;
  for (const li of steps) {
    li.classList.add("on");
    await sleep(430);
    li.classList.remove("on");
    li.classList.add("done");
  }
  await sleep(120);
}

async function predict(message) {
  try {
    const res = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });
    const data = await res.json();
    return { ok: res.ok, data };
  } catch (e) {
    return { ok: false, data: { error: "Could not reach the server. Check that the app is running." } };
  }
}

async function check() {
  if (busy) return;
  const message = box.value.trim();
  if (!message) {
    showError("Type or paste a message first.");
    box.focus();
    return;
  }
  busy = true;
  checkBtn.disabled = true;
  fill.style.setProperty("--p", "0%");
  pct.textContent = "0";
  setState("loading");
  composer.classList.add("scanning");
  try {
    // the request and the step animation run together, so the steps are always seen
    const [res] = await Promise.all([predict(message), runPipeline()]);
    if (res.ok) showResult(res.data);
    else showError(res.data.error || "Something went wrong. Try again.");
  } finally {
    composer.classList.remove("scanning");
    checkBtn.disabled = false;
    busy = false;
  }
}

/* ---------- typing placeholder ---------- */

const SAMPLES = [
  "You have won a free prize! Call now to claim.",
  "Hey, are we still meeting for lunch at 1?",
  "URGENT: your account is blocked. Reply to verify.",
  "Reply STOP to opt out of weekly offers."
];
let typingToken = 0;

async function typeLoop(token) {
  let i = 0;
  while (token === typingToken) {
    const text = SAMPLES[i % SAMPLES.length];
    for (let c = 1; c <= text.length; c++) {
      if (token !== typingToken) return;
      box.placeholder = text.slice(0, c) + "\u258C";
      await sleep(42);
    }
    await sleep(1500);
    for (let c = text.length; c >= 0; c -= 2) {
      if (token !== typingToken) return;
      box.placeholder = text.slice(0, Math.max(c, 0)) + "\u258C";
      await sleep(16);
    }
    await sleep(250);
    i++;
  }
}

function startTyping() {
  if (reduceMotion || box.value) return;
  typingToken++;
  typeLoop(typingToken);
}

function stopTyping() {
  typingToken++;
  box.placeholder = STATIC_PLACEHOLDER;
}

/* ---------- events ---------- */

function updateCount() {
  count.textContent = box.value.length + " / 2000";
}

form.addEventListener("submit", (e) => { e.preventDefault(); check(); });
box.addEventListener("input", updateCount);
box.addEventListener("focus", stopTyping);
box.addEventListener("blur", startTyping);
box.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); check(); }
});

function useExample(text) {
  stopTyping();
  box.value = text;
  updateCount();
  check();
}
document.getElementById("spamEx").addEventListener("click", () => useExample(SPAM_EX));
document.getElementById("hamEx").addEventListener("click", () => useExample(HAM_EX));

updateCount();      // the browser may restore old text after a refresh
startTyping();

/* ---------- soft glow that follows the mouse ---------- */

const band = document.querySelector(".band");
if (band && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
  band.addEventListener("pointermove", (e) => {
    const r = band.getBoundingClientRect();
    band.style.setProperty("--mx", (e.clientX - r.left) + "px");
    band.style.setProperty("--my", (e.clientY - r.top) + "px");
  });
}

/* ---------- reveal on scroll, and scores that count up ---------- */

function countStat(el) {
  const dd = el.querySelector("dd");
  if (!dd || reduceMotion) return;
  const target = parseFloat(dd.textContent);
  if (isNaN(target)) return;
  const decimals = (dd.textContent.split(".")[1] || "").replace("%", "").length;
  const start = performance.now();
  function frame(now) {
    const t = Math.min((now - start) / 1100, 1);
    dd.textContent = (target * (1 - Math.pow(1 - t, 3))).toFixed(decimals) + "%";
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      if (entry.target.classList.contains("stat")) countStat(entry.target);
      io.unobserve(entry.target);
    });
  }, { threshold: 0.2 });
  revealItems.forEach((el) => io.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add("in"));
}
