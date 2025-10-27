const MOODS = {
  Happy: {
    gradient: "linear-gradient(135deg,#FFDEE9,#B5FFFC)",
    color: "#333",
    quotes: [
      "Keep shining — your smile matters! ✨",
      "Happiness looks good on you! 😄",
      "Joy is contagious — spread it!"
    ]
  },
  Calm: {
    gradient: "linear-gradient(135deg,#a8edea,#fed6e3)",
    color: "#333",
    quotes: [
      "Take a deep breath — you got this 💙",
      "Peace begins with a calm mind 🌿",
      "Relax, recharge, repeat."
    ]
  },
  Sad: {
    gradient: "linear-gradient(135deg,#434343,#000000)",
    color: "#fff",
    quotes: [
      "Storms pass — here for the rainbow 🌧️➡️🌈"
    ]
  },
  Energetic: {
    gradient: "linear-gradient(135deg,#f6d365,#fda085)",
    color: "#000000ff",
    quotes: [
      "Go smash it — energy on full! ⚡",
      "Unstoppable vibes only! 💥",
      "Fuel your fire and shine!"
    ]
  }
};

// ---- DOM ----
const quoteEl = document.getElementById("quote");
const serverStatusEl = document.getElementById("serverStatus");
const gptStatusEl = document.getElementById("gptStatus");
const gptToggle = document.getElementById("gptToggle");
const serverUrlInput = document.getElementById("serverUrl");
const randomBtn = document.getElementById("randomBtn");
const moodButtons = document.querySelectorAll(".mood-btn");
const userMoodInput = document.getElementById("userMoodInput");
const generateAiBtn = document.getElementById("generateAiBtn");

// helper: apply mood locally and request GPT quote optionally
async function applyMood(mood) {
  const info = MOODS[mood];
  if (!info) return;
  document.body.style.background = info.gradient;
  document.body.style.color = info.color;
  quoteEl.textContent = info.quotes[Math.floor(Math.random() * info.quotes.length)];
  localStorage.setItem("lastMood", mood);

  gptStatusEl.textContent = gptToggle.checked ? "on" : "off";
  if (gptToggle.checked) {
    await fetchQuoteAndGradient(mood);
  } else {
    serverStatusEl.textContent = "off";
  }
}

// helper: fetch AI-generated gradient & quote
async function fetchQuoteAndGradient(promptText) {
  const serverUrl = (serverUrlInput.value || "").trim();
  if (!serverUrl) {
    serverStatusEl.textContent = "no server";
    return;
  }

  serverStatusEl.textContent = "checking...";
  try {
    const res = await fetch(new URL("/generate-gradient", serverUrl).toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: promptText })
    });

    if (!res.ok) {
      serverStatusEl.textContent = `server error (${res.status})`;
      return;
    }

    const data = await res.json();
    if (data?.gradient) {
      document.body.style.transition = "background 1s ease";
      document.body.style.background = data.gradient;
    }
    if (data?.quote) {
      quoteEl.textContent = data.quote;
    }
    serverStatusEl.textContent = "ok";
  } catch (err) {
    serverStatusEl.textContent = "unreachable";
    console.warn("Server fetch failed:", err);
  }
}

// attach events
moodButtons.forEach(btn => {
  btn.addEventListener("click", () => applyMood(btn.dataset.mood));
});
randomBtn.addEventListener("click", () => {
  const keys = Object.keys(MOODS);
  const rnd = keys[Math.floor(Math.random() * keys.length)];
  applyMood(rnd);
});
generateAiBtn.addEventListener("click", async () => {
  const userInput = userMoodInput.value.trim();
  if (!userInput) return alert("Please enter a mood or theme!");
  gptStatusEl.textContent = "on";
  await fetchQuoteAndGradient(userInput);
});

// load last mood on start
window.addEventListener("load", () => {
  const last = localStorage.getItem("lastMood");
  if (last && MOODS[last]) applyMood(last);
  gptStatusEl.textContent = gptToggle.checked ? "on" : "off";
  serverStatusEl.textContent = serverUrlInput.value ? "unknown" : "no server";
});
