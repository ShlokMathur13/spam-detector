const form = document.getElementById("form");
const box = document.getElementById("msg");
const count = document.getElementById("count");
const verdict = document.getElementById("verdict");
const stamp = document.getElementById("stamp");
const sentence = document.getElementById("sentence");
const fill = document.getElementById("fill");
const errText = document.getElementById("errtext");
const checkBtn = document.getElementById("check");

const SPAM_EX = "Congratulations! You have won a free prize of 1000 pounds. " +
                "Call 09061701461 now to claim. Reply STOP to opt out.";
const HAM_EX = "Hey, are we still meeting for lunch tomorrow at 1? " +
               "Let me know if you want to change the place.";

function setState(state) {
  verdict.dataset.state = state;
}

function showError(message) {
  errText.textContent = message;
  setState("error");
}

function showResult(data) {
  const p = data.spam_probability;
  verdict.dataset.result = data.is_spam ? "spam" : "ham";
  stamp.textContent = data.is_spam ? "SPAM" : "NOT SPAM";
  fill.style.setProperty("--p", p + "%");

  let text = p + "% chance this is spam. That is " +
             (data.is_spam ? "above" : "below") + " the 50% cut-off.";
  if (!data.is_spam && p >= 20) {
    text += " It is fairly close, so treat it with care.";
  }
  sentence.textContent = text;

  setState("result");
  stamp.classList.remove("thud");
  void stamp.offsetWidth;          // restart the stamp animation
  stamp.classList.add("thud");
}

async function check() {
  const message = box.value.trim();
  if (!message) {
    showError("Type or paste a message first.");
    return;
  }
  setState("loading");
  checkBtn.disabled = true;
  try {
    const res = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });
    const data = await res.json();
    if (!res.ok) {
      showError(data.error || "Something went wrong. Try again.");
      return;
    }
    showResult(data);
  } catch (e) {
    showError("Could not reach the server. Check that the app is running.");
  } finally {
    checkBtn.disabled = false;
  }
}

form.addEventListener("submit", (e) => { e.preventDefault(); check(); });
box.addEventListener("input", () => { count.textContent = box.value.length + " / 2000"; });
box.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); check(); }
});

function useExample(text) {
  box.value = text;
  count.textContent = text.length + " / 2000";
  check();
}
document.getElementById("spamEx").addEventListener("click", () => useExample(SPAM_EX));
document.getElementById("hamEx").addEventListener("click", () => useExample(HAM_EX));
