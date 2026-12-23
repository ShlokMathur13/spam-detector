const box = document.getElementById("msg");
const out = document.getElementById("result");

const SPAM_EX = "Congratulations! You have won a free prize of 1000 pounds. " +
                "Call 09061701461 now to claim. Reply STOP to opt out.";
const HAM_EX = "Hey, are we still meeting for lunch tomorrow at 1? " +
               "Let me know if you want to change the place.";

function show(cls, html) {
  out.className = "result " + cls;
  out.innerHTML = html;
}

async function check() {
  const message = box.value.trim();
  if (!message) { show("err", "Please type or paste a message first."); return; }
  show("err", "Checking...");
  try {
    const res = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });
    const data = await res.json();
    if (!res.ok) { show("err", data.error || "Something went wrong."); return; }
    const icon = data.is_spam ? "&#9888;&#65039;" : "&#9989;";
    show(data.is_spam ? "spam" : "ham",
         `${icon} <b>${data.label}</b><br>Spam probability: ${data.spam_probability}%`);
  } catch (e) {
    show("err", "Could not reach the server. Is it running?");
  }
}

document.getElementById("check").onclick = check;
document.getElementById("spamEx").onclick = () => { box.value = SPAM_EX; check(); };
document.getElementById("hamEx").onclick = () => { box.value = HAM_EX; check(); };
