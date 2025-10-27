import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static("public"));

const GROQ_API_KEY = process.env.GROQ_API_KEY || null;
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions"; 

// ========================================================
// 🧠 1️⃣ AI QUOTE GENERATION (same as your original)
// ========================================================
app.post("/generate-quote", async (req, res) => {
  const { mood } = req.body || {};
  if (!mood) return res.status(400).json({ error: "Missing mood" });

  if (!GROQ_API_KEY) {
    return res.status(501).json({ error: "No API key configured for Groq" });
  }

  const system = `You are a creative assistant. Produce one unique, short motivational sentence for the given mood.`;
  const user = `Mood: ${mood}. Write a new, positive and short motivational quote (<=20 words).`;

  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user }
        ],
        max_tokens: 40,
        temperature: 0.9
      })
    });

    if (!response.ok) {
      const txt = await response.text();
      console.error("Groq API error:", response.status, txt);
      return res.status(500).json({ error: "Groq API call failed" });
    }

    const data = await response.json();
    const quote = data.choices?.[0]?.message?.content?.trim();
    return res.json({ quote });
  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({ error: "server error" });
  }
});

// ========================================================
// 🎨 2️⃣ AI GRADIENT GENERATION (new)
// ========================================================
app.post("/generate-gradient", async (req, res) => {
  const { prompt } = req.body || {};
  if (!prompt) return res.status(400).json({ error: "Missing prompt" });

  if (!GROQ_API_KEY) {
    // fallback random if no key
    const colors = ["#ff9a9e", "#fad0c4", "#a1c4fd", "#c2e9fb", "#fbc2eb", "#a6c0fe", "#d4fc79", "#96e6a1"];
    const c1 = colors[Math.floor(Math.random() * colors.length)];
    const c2 = colors[Math.floor(Math.random() * colors.length)];
    return res.json({
      gradient: `linear-gradient(135deg, ${c1}, ${c2})`,
      quote: `Mood: ${prompt} — random soothing colors 🎨`
    });
  }

  const system = `You are a color mood generator. Given a user prompt or mood, return two colors that best fit that feeling in HEX format.`;
  const user = `Prompt: ${prompt}. Give 2 HEX colors only, comma separated. Example: #a1c4fd, #c2e9fb`;

  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user }
        ],
        max_tokens: 40,
        temperature: 0.7
      })
    });

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content?.trim();
    const matches = raw.match(/#[0-9A-Fa-f]{6}/g) || ["#ff9a9e", "#fad0c4"];
    const [c1, c2] = matches;

    return res.json({
      gradient: `linear-gradient(135deg, ${c1}, ${c2})`,
      quote: `AI blended ${c1} and ${c2} for "${prompt}" mood 💫`
    });
  } catch (err) {
    console.error("Error in /generate-gradient:", err);
    res.status(500).json({ error: "Failed to generate gradient" });
  }
});

// ========================================================
// ⚡ SERVER START
// ========================================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
