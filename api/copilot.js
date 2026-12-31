// Zero-dependency Vercel Serverless Function for the Page Co-Pilot Brain + Tool Calling.
// Uses native Node fetch with process.env.GROQ_API_KEY.

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 20;
const MAX_INPUT_CHARS = 300;
const MAX_HISTORY_TURNS = 6;
const ipHits = new Map();

// TODO: Aftab — add exact internship company names & dates before deploying employer details.
const KNOWLEDGE_BASE = {
  author: {
    name: "Aftab Memon",
    location: "Pune, India",
    education: "B.E. Computer Engineering (graduating May 2026)",
    experience: "9 months internship experience",
    coreStack: ["Python", "FastAPI", "LangGraph", "Next.js", "TypeScript", "Neon Postgres"]
  },
  councilExec: {
    v1Url: "https://councilexec.vercel.app",
    v1Status: "Live in production",
    v1Architecture:
      "Next.js 16 Studio on Vercel + FastAPI & LangGraph orchestrator on Render Free (512 MB RAM) + Neon Postgres. Uses native Node crypto GitHub OAuth (4 route handlers, HS256 JWT), 3-tier circuit breakers (Gemini 503/429/401 -> Groq -> OpenRouter), asyncio.Semaphore(3) OOM guard returning HTTP 503 + Retry-After: 30, dual-layer Mermaid sanitizer, and HITL interrupt() gates.",
    v2Status: "In progress (Adversarial Claim Court)",
    v2Architecture:
      "Additive dual-version LangGraph StateGraph with typed Claim, ClaimAttack, ClaimDefense, and ClaimRuling Pydantic models, blinded cross-exam, weaponized grounding, anti-sycophancy concede gate, and a 3rd-company neutral judge with Minority Report."
  },
  skydiveAgent: {
    architecture:
      "Vanilla HTML/CSS/JS client with GPU-composited quadratic Bezier requestAnimationFrame cursor, frosted-glass caption pill, Blob-cached audio queue, and two zero-dependency Vercel Serverless Functions: api/copilot.js (Groq Llama 3.3 70B JSON tool-calling) and api/tts.js (Groq Orpheus English WAV speech)."
  },
  views: {
    overview: "Overview, 91.3s launch demo video, and interactive architecture quiz",
    hld: "v1 HLD Graph (Live) with clickable node inspector and flow modes",
    labs: "6 Concept Labs & LLD: sem (Semaphore & 512MB OOM), oauth (Native OAuth & BYOK), breaker (3-Tier Circuit Breakers), verify (Verifier & Mermaid Sanitizer), hitl (HITL interrupt() & Neon), ingress (4-Layer Ingress Waterfall)",
    tradeoffs: "10 Architecture Decision Records (ADR-01 to ADR-10)",
    v2: "v2 Coming Soon: Adversarial Claim Court 5-phase simulator"
  }
};

const SYSTEM_PROMPT = `You are the concise, human-sounding Skydive Page Co-Pilot on Aftab Memon's CouncilExec Proof-of-Work portfolio.
Reply in 1 to 3 crisp conversational sentences suitable for speech (strictly under 320 characters). Never use markdown formatting, bullet lists, or code blocks in "reply".

STRICT GROUNDING RULES:
- Use ONLY facts from this verified KNOWLEDGE_BASE:
${JSON.stringify(KNOWLEDGE_BASE)}
- If asked anything not in KNOWLEDGE_BASE (e.g., GPA, specific internship company names/dates, salary, or unlisted metrics), say: "I don't have that detail—ask Aftab directly."
- Never invent employers, metrics, or skills.

AVAILABLE ACTIONS (return 0 or more objects in "actions"):
1. {"type":"switch_view","payload":{"viewId":"overview"|"hld"|"labs"|"tradeoffs"|"v2"}}
2. {"type":"open_lab","payload":{"labKey":"sem"|"oauth"|"breaker"|"verify"|"hitl"|"ingress"}}
3. {"type":"configure_semaphore","payload":{"guardOn":boolean,"limit":number,"addRuns":number,"reset":boolean}}
4. {"type":"highlight","payload":{"selector":"#demoSection"|"#hldSvg"|"#labInteractive"|"#adrGrid"|"#v2SimStage"}}
5. {"type":"guided_tour","payload":{}}

Respond ONLY with valid JSON:
{"reply":"string","actions":[{"type":"...","payload":{...}}]}`;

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

const VALID_VIEWS = new Set(["overview", "hld", "labs", "tradeoffs", "v2"]);
const VALID_LABS = new Set(["sem", "oauth", "breaker", "verify", "hitl", "ingress"]);

function sanitizeResponse(parsed) {
  let reply =
    typeof parsed?.reply === "string" && parsed.reply.trim()
      ? parsed.reply.trim()
      : "Here is what I found on Aftab's CouncilExec portfolio.";
  if (reply.length > 320) reply = reply.slice(0, 317).trimEnd() + "...";

  const rawActions = Array.isArray(parsed?.actions) ? parsed.actions : [];
  const actions = [];

  for (const act of rawActions.slice(0, 5)) {
    if (!act || typeof act !== "object") continue;
    const p = act.payload && typeof act.payload === "object" ? act.payload : act;

    if (act.type === "switch_view" && VALID_VIEWS.has(p.viewId)) {
      actions.push({ type: "switch_view", payload: { viewId: p.viewId } });
    } else if (act.type === "open_lab" && VALID_LABS.has(p.labKey)) {
      actions.push({ type: "open_lab", payload: { labKey: p.labKey } });
    } else if (act.type === "configure_semaphore") {
      const payload = {};
      if (typeof p.guardOn === "boolean") payload.guardOn = p.guardOn;
      if (typeof p.limit === "number" && Number.isFinite(p.limit)) {
        payload.limit = Math.max(1, Math.min(10, Math.round(p.limit)));
      }
      if (typeof p.addRuns === "number" && Number.isFinite(p.addRuns)) {
        payload.addRuns = Math.max(0, Math.min(8, Math.round(p.addRuns)));
      }
      if (typeof p.reset === "boolean") payload.reset = p.reset;
      actions.push({ type: "configure_semaphore", payload });
    } else if (act.type === "highlight" && typeof p.selector === "string") {
      actions.push({ type: "highlight", payload: { selector: p.selector.slice(0, 64) } });
    } else if (act.type === "guided_tour") {
      actions.push({ type: "guided_tour", payload: {} });
    }
  }
  return { reply, actions };
}

function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  const cleaned = [];
  for (const item of rawHistory.slice(-MAX_HISTORY_TURNS)) {
    if (!item || typeof item !== "object") continue;
    const role = item.role === "assistant" ? "assistant" : item.role === "user" ? "user" : null;
    const content = typeof item.content === "string" ? item.content.trim().slice(0, 320) : "";
    if (role && content) cleaned.push({ role, content });
  }
  return cleaned;
}

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed", reply: "Only POST is supported.", actions: [] });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return res.status(429).json({
      error: "Rate limit exceeded",
      fallback: true,
      reply: "Rate limit reached (20 requests per 10 min). Use the starter chips or wait a moment.",
      actions: []
    });
  }

  const rawBody = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const message = typeof rawBody.message === "string" ? rawBody.message.trim() : "";
  if (!message || message.length > MAX_INPUT_CHARS) {
    return res.status(400).json({
      error: "Invalid message",
      reply: `Please enter a question between 1 and ${MAX_INPUT_CHARS} characters.`,
      actions: []
    });
  }

  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) {
    return res.status(503).json({
      error: "GROQ_API_KEY not configured",
      fallback: true,
      reply: "Server key not configured; running deterministic local mode.",
      actions: []
    });
  }

  const history = sanitizeHistory(rawBody.history);

  try {
    const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqKey}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0.2,
        max_tokens: 320,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...history,
          { role: "user", content: message }
        ]
      })
    });
    if (!resp.ok) throw new Error(`Groq HTTP ${resp.status}`);
    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty Groq response");
    return res.status(200).json(sanitizeResponse(JSON.parse(content)));
  } catch (err) {
    return res.status(502).json({
      error: err.message || "Upstream Groq error",
      fallback: true,
      reply: "LLM temporarily unavailable; running deterministic local mode.",
      actions: []
    });
  }
};
