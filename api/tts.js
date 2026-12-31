// Zero-dependency Vercel Serverless Function for Groq Orpheus English TTS.
// Enforces <= 190 chars per call (Groq Orpheus max is 200 chars) and 40 req / 10 min per IP.

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 40;
const MAX_TTS_CHARS = 190;
const ipHits = new Map();

function getClientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length > 0) return fwd.split(",")[0].trim();
  return req.socket?.remoteAddress || "unknown";
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    ipHits.set(ip, { windowStart: now, count: 1 });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) return false;
  entry.count += 1;
  return true;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Content-Type", "application/json");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    res.setHeader("Content-Type", "application/json");
    return res.status(429).json({ error: "TTS rate limit exceeded (40 req / 10 min)" });
  }

  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) {
    res.setHeader("Content-Type", "application/json");
    return res.status(503).json({ error: "GROQ_API_KEY not configured" });
  }

  const rawBody = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  let text = typeof rawBody.text === "string" ? rawBody.text.replace(/\s+/g, " ").trim() : "";
  if (!text) {
    res.setHeader("Content-Type", "application/json");
    return res.status(400).json({ error: "Missing text" });
  }
  if (text.length > MAX_TTS_CHARS) {
    text = text.slice(0, MAX_TTS_CHARS).trimEnd();
  }

  const voice = typeof rawBody.voice === "string" && rawBody.voice.trim()
    ? rawBody.voice.trim().slice(0, 32)
    : "troy";

  try {
    const resp = await fetch("https://api.groq.com/openai/v1/audio/speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqKey}`
      },
      body: JSON.stringify({
        model: "canopylabs/orpheus-v1-english",
        voice,
        input: text,
        response_format: "wav"
      })
    });

    if (!resp.ok) {
      res.setHeader("Content-Type", "application/json");
      return res.status(502).json({ error: `Groq TTS HTTP ${resp.status}` });
    }

    const audioBuffer = Buffer.from(await resp.arrayBuffer());
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.status(200).send(audioBuffer);
  } catch (err) {
    res.setHeader("Content-Type", "application/json");
    return res.status(502).json({ error: err.message || "Upstream TTS error" });
  }
};
