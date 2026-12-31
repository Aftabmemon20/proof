(() => {
  const STARTER_CHIPS = [
    "Continue Tour",
    "Crash Render (Semaphore OFF)",
    "Test Semaphore = 3",
    "Ask about Aftab"
  ];

  const INTERRUPT_MSG =
    "Got it — I'll pause here. Feel free to explore on your own, or click me anytime if you want me to continue or answer a question.";

  const TOUR_STEPS = [
    {
      viewId: "overview",
      navSelector: '.nav-pill[data-view="overview"]',
      highlightSelector: "#demoSection",
      caption: "Overview · 91.3s CouncilExec Launch Demo",
      speech: "Welcome to Aftab Memon's CouncilExec portfolio. Here is the ninety-one second launch demo of v1, live in production."
    },
    {
      viewId: "hld",
      navSelector: '.nav-pill[data-view="hld"]',
      highlightSelector: "#hldSvg",
      caption: "v1 HLD · Next.js, FastAPI & Neon Postgres",
      speech: "Next is the v1 High-Level Design: Next.js sixteen Studio talking to FastAPI and LangGraph on Render Free, backed by Neon Postgres."
    },
    {
      viewId: "labs",
      navSelector: '.nav-pill[data-view="labs"]',
      highlightSelector: "#labInteractive",
      caption: "Labs · Triggering 512MB OOM vs Semaphore(3)",
      speech: "Now let's test the five-twelve megabyte Render RAM guardrail. First with Semaphore off to trigger an OOM crash, then on at limit three.",
      semaphoreDemo: true
    },
    {
      viewId: "tradeoffs",
      navSelector: '.nav-pill[data-view="tradeoffs"]',
      highlightSelector: "#adrGrid",
      caption: "Trade-offs · 10 Architecture Decision Records",
      speech: "These ten Architecture Decision Records document every production trade-off across v1 and v2."
    },
    {
      viewId: "v2",
      navSelector: '.nav-pill[data-view="v2"]',
      highlightSelector: "#v2SimStage",
      caption: "v2 Preview · Adversarial Claim Court",
      speech: "Finally, v2 Adversarial Claim Court adds blinded cross-exam, anti-sycophancy gates, and a third-company neutral judge."
    }
  ];

  function deterministicFallback(rawText) {
    const q = rawText.toLowerCase();

    if (q.includes("continue") || q.includes("tour") || q.includes("walk")) {
      return {
        reply: "Continuing the guided tour across CouncilExec's architecture, live Semaphore lab, ADRs, and v2 Claim Court.",
        actions: [{ type: "guided_tour", payload: {} }]
      };
    }

    if (q.includes("crash") || (q.includes("semaphore") && (q.includes("off") || q.includes("oom") || q.includes("break")))) {
      return {
        reply: "Turning Semaphore OFF and spawning three concurrent SSE runs—watch container RSS cross 512 MB and trigger Exit 137.",
        actions: [{ type: "configure_semaphore", payload: { reset: true, guardOn: false, addRuns: 3 } }]
      };
    }

    if (q.includes("semaphore") || q.includes("test") || q.includes("limit") || q.includes("concurrency")) {
      const match = q.match(/=\s*(\d+)|limit\s*(\d+)|to\s*(\d+)/);
      const limit = match ? Math.max(1, Math.min(10, Number(match[1] || match[2] || match[3]))) : 3;
      return {
        reply: `Setting Semaphore to ${limit} and spawning three runs—overflow requests return HTTP 503 with zero OOM crashes.`,
        actions: [{ type: "configure_semaphore", payload: { reset: true, guardOn: true, limit, addRuns: 3 } }]
      };
    }

    if (q.includes("aftab") || q.includes("shipped") || q.includes("who") || q.includes("experience")) {
      return {
        reply: "Aftab Memon is a B.E. Computer Engineering student in Pune graduating May 2026 with 9 months of internship experience. He shipped CouncilExec v1 live at councilexec.vercel.app using Python, FastAPI, LangGraph, and Next.js.",
        actions: [{ type: "switch_view", payload: { viewId: "overview" } }, { type: "highlight", payload: { selector: "#demoSection" } }]
      };
    }

    if (q.includes("hld") || q.includes("graph") || q.includes("architecture")) {
      return {
        reply: "Opening the interactive v1 HLD Graph where you can inspect Next.js 16 Studio, FastAPI, LangGraph, and Neon Postgres.",
        actions: [{ type: "switch_view", payload: { viewId: "hld" } }, { type: "highlight", payload: { selector: "#hldSvg" } }]
      };
    }

    if (q.includes("oauth") || q.includes("byok")) {
      return {
        reply: "Opening Lab 02 showing native Node crypto GitHub OAuth and zero-persistence BYOK credentials.",
        actions: [{ type: "open_lab", payload: { labKey: "oauth" } }]
      };
    }

    if (q.includes("breaker") || q.includes("circuit")) {
      return {
        reply: "Opening Lab 03 for the 3-tier circuit breakers across Gemini, Groq, and OpenRouter.",
        actions: [{ type: "open_lab", payload: { labKey: "breaker" } }]
      };
    }

    if (q.includes("hitl") || q.includes("interrupt")) {
      return {
        reply: "Opening Lab 05 for durable LangGraph HITL interrupt and Neon checkpointing.",
        actions: [{ type: "open_lab", payload: { labKey: "hitl" } }]
      };
    }

    if (q.includes("v2") || q.includes("claim court")) {
      return {
        reply: "Opening v2 Coming Soon: the Adversarial Claim Court 5-phase simulator.",
        actions: [{ type: "switch_view", payload: { viewId: "v2" } }, { type: "highlight", payload: { selector: "#v2SimStage" } }]
      };
    }

    return {
      reply: "I don't have that detail—ask Aftab directly. Try one of the starter chips below to run the live labs or tour.",
      actions: []
    };
  }

  // Build Floating Co-Pilot DOM + Skydive Cursor & Frosted Caption Pill
  const root = document.createElement("div");
  root.id = "copilotRoot";
  root.innerHTML = `
    <div id="copilotCursor" class="copilot-cursor" aria-hidden="true">
      <div class="copilot-cursor-ripple"></div>
      <svg class="copilot-cursor-pointer" viewBox="0 0 24 24" fill="none">
        <path d="M4.5 3.2L19.2 10.6L12.6 12.9L10.3 19.5L4.5 3.2Z" fill="#ffffff" stroke="#0b142a" stroke-width="1.6" stroke-linejoin="round"/>
      </svg>
    </div>
    <div id="copilotCaption" class="copilot-caption" aria-hidden="true">
      <span class="copilot-caption-text"></span>
    </div>

    <div id="copilotPanel" class="copilot-panel" role="dialog" aria-label="Page Co-Pilot" hidden>
      <div class="copilot-header">
        <div>
          <div class="copilot-title">Guide Co-Pilot</div>
          <div class="copilot-sub">Voice tour, live lab control &amp; Q&amp;A</div>
        </div>
        <div class="copilot-header-actions">
          <button id="copilotMuteBtn" class="copilot-icon-btn active" type="button" aria-pressed="false" title="Mute or unmute voice">
            Voice: ON
          </button>
          <button id="copilotCloseBtn" class="copilot-icon-btn" type="button" aria-label="Close Co-Pilot">✕</button>
        </div>
      </div>

      <div id="copilotChips" class="copilot-chips"></div>

      <div id="copilotLog" class="copilot-log" aria-live="polite">
        <div class="copilot-msg copilot-msg-bot">
          Hi! I'm Aftab's Guide Co-Pilot. Click a chip below or ask about CouncilExec's architecture and labs.
        </div>
      </div>

      <div id="copilotTourBar" class="copilot-tour-bar" hidden>
        <span id="copilotTourStatus">Guided tour running...</span>
        <button id="copilotStopTourBtn" type="button">Take Over / Pause</button>
      </div>

      <form id="copilotForm" class="copilot-form">
        <input id="copilotInput" type="text" maxlength="300" placeholder="Ask about Aftab or run a lab..." autocomplete="off" />
        <button id="copilotSendBtn" type="submit">Ask</button>
      </form>
    </div>

    <button id="copilotVoicePill" class="copilot-voice-pill" type="button" hidden>
      Tap anywhere for voice
    </button>

    <button id="copilotFab" class="copilot-fab" type="button" aria-expanded="false" aria-controls="copilotPanel">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
      <span>Page Co-Pilot</span>
    </button>
  `;
  document.body.appendChild(root);

  const cursorEl = document.getElementById("copilotCursor");
  const cursorPtr = cursorEl.querySelector(".copilot-cursor-pointer");
  const cursorRipple = cursorEl.querySelector(".copilot-cursor-ripple");
  const captionEl = document.getElementById("copilotCaption");
  const captionTextEl = captionEl.querySelector(".copilot-caption-text");

  const fab = document.getElementById("copilotFab");
  const voicePill = document.getElementById("copilotVoicePill");
  const panel = document.getElementById("copilotPanel");
  const closeBtn = document.getElementById("copilotCloseBtn");
  const muteBtn = document.getElementById("copilotMuteBtn");
  const chipsEl = document.getElementById("copilotChips");
  const logEl = document.getElementById("copilotLog");
  const formEl = document.getElementById("copilotForm");
  const inputEl = document.getElementById("copilotInput");
  const sendBtn = document.getElementById("copilotSendBtn");
  const tourBar = document.getElementById("copilotTourBar");
  const tourStatus = document.getElementById("copilotTourStatus");
  const stopTourBtn = document.getElementById("copilotStopTourBtn");

  let muted = false;
  let audioUnlocked = false;
  let busy = false;
  let tourRunning = false;
  let tourCancelled = false;
  let isProgrammatic = false;
  const chatHistory = [];

  // =========================================================
  // CLIENT-SIDE AUDIO QUEUE & BLOB URL CACHE (/api/tts)
  // =========================================================
  const ttsCache = new Map();
  let activeAudio = null;
  let audioQueueToken = 0;
  let pendingSpeechText = "";

  function splitIntoTtsChunks(text) {
    const clean = (text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [];
    if (clean.length <= 180) return [clean];

    const sentences = clean.match(/[^.!?]+[.!?]*/g) || [clean];
    const chunks = [];
    let current = "";

    for (const s of sentences) {
      const piece = s.trim();
      if (!piece) continue;
      if (piece.length > 180) {
        if (current) {
          chunks.push(current);
          current = "";
        }
        for (let i = 0; i < piece.length; i += 180) {
          chunks.push(piece.slice(i, i + 180).trim());
        }
      } else if ((current + " " + piece).trim().length <= 180) {
        current = (current + " " + piece).trim();
      } else {
        if (current) chunks.push(current);
        current = piece;
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  function stopAudio() {
    audioQueueToken += 1;
    pendingSpeechText = "";
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    }
  }

  async function fetchTtsBlobUrl(chunk) {
    if (ttsCache.has(chunk)) return ttsCache.get(chunk);
    const resp = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: chunk, voice: "troy" })
    });
    if (!resp.ok) throw new Error(`TTS HTTP ${resp.status}`);
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    ttsCache.set(chunk, url);
    return url;
  }

  function showVoiceUnlockPill() {
    if (muted || audioUnlocked) return;
    voicePill.hidden = false;
  }

  function hideVoiceUnlockPill() {
    voicePill.hidden = true;
  }

  async function speakText(text) {
    if (muted || !text) return;
    const token = ++audioQueueToken;
    const chunks = splitIntoTtsChunks(text);

    for (const chunk of chunks) {
      if (token !== audioQueueToken || muted) return;
      try {
        const url = await fetchTtsBlobUrl(chunk);
        if (token !== audioQueueToken || muted) return;

        await new Promise((resolve) => {
          const audio = new Audio(url);
          activeAudio = audio;
          audio.onended = () => {
            if (activeAudio === audio) activeAudio = null;
            resolve();
          };
          audio.onerror = () => {
            if (activeAudio === audio) activeAudio = null;
            resolve();
          };
          const playPromise = audio.play();
          if (playPromise && typeof playPromise.then === "function") {
            playPromise
              .then(() => {
                audioUnlocked = true;
                hideVoiceUnlockPill();
              })
              .catch((err) => {
                if (activeAudio === audio) activeAudio = null;
                if (err && (err.name === "NotAllowedError" || err.name === "AbortError")) {
                  pendingSpeechText = text;
                  showVoiceUnlockPill();
                }
                resolve();
              });
          } else {
            audioUnlocked = true;
            hideVoiceUnlockPill();
          }
        });
      } catch (_) {
        // /api/tts unavailable or rate-limited -> fall back gracefully to captions-only
        return;
      }
    }
  }

  function handleFirstUserGesture(e) {
    if (e.target && (e.target === muteBtn || muteBtn.contains(e.target))) return;
    if (audioUnlocked) return;
    audioUnlocked = true;
    hideVoiceUnlockPill();
    if (pendingSpeechText && !muted) {
      const toSpeak = pendingSpeechText;
      pendingSpeechText = "";
      speakText(toSpeak);
    }
  }
  document.addEventListener("pointerdown", handleFirstUserGesture, { passive: true });
  document.addEventListener("keydown", handleFirstUserGesture, { passive: true });

  // =========================================================
  // SKYDIVE CURSOR ENGINE (60fps GPU transform: translate3d)
  // =========================================================
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let curX = window.innerWidth - 60;
  let curY = window.innerHeight - 50;
  let capX = curX;
  let capY = curY;
  let flightRaf = null;
  let captionRaf = null;
  let hideCursorTimer = null;
  let lastCaption = "";

  function setCaptionText(text) {
    if (!text) {
      captionEl.classList.remove("visible");
      lastCaption = "";
      return;
    }
    captionEl.classList.add("visible");
    if (text === lastCaption) return;
    lastCaption = text;
    if (reducedMotionQuery.matches) {
      captionTextEl.textContent = text;
      return;
    }
    captionEl.classList.add("is-swapping");
    setTimeout(() => {
      captionTextEl.textContent = text;
      captionEl.classList.remove("is-swapping");
    }, 100);
  }

  function startCaptionLagLoop() {
    if (captionRaf) return;
    function tick() {
      capX += (curX - capX) * 0.28;
      capY += (curY - capY) * 0.28;
      const offsetX = Math.min(window.innerWidth - 256, Math.max(12, capX + 18));
      const offsetY = Math.min(window.innerHeight - 44, Math.max(12, capY + 20));
      captionEl.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`;
      if (cursorEl.classList.contains("visible") || Math.abs(curX - capX) > 0.4 || Math.abs(curY - capY) > 0.4) {
        captionRaf = requestAnimationFrame(tick);
      } else {
        captionRaf = null;
      }
    }
    captionRaf = requestAnimationFrame(tick);
  }

  function triggerTapFeedback(targetEl) {
    cursorEl.classList.add("is-tapping");
    cursorRipple.classList.remove("active");
    void cursorRipple.offsetWidth;
    cursorRipple.classList.add("active");
    setTimeout(() => cursorEl.classList.remove("is-tapping"), 120);

    if (targetEl) {
      targetEl.classList.remove("copilot-spotlight");
      void targetEl.offsetWidth;
      targetEl.classList.add("copilot-spotlight");
      setTimeout(() => targetEl.classList.remove("copilot-spotlight"), 1600);
    }
  }

  function cancelFlight() {
    if (flightRaf) {
      cancelAnimationFrame(flightRaf);
      flightRaf = null;
    }
    cursorEl.classList.remove("is-flying", "is-tapping");
    cursorPtr.style.transform = "scale(1) rotate(0deg)";
  }

  function scheduleCursorHide(delayMs = 2200) {
    if (hideCursorTimer) clearTimeout(hideCursorTimer);
    hideCursorTimer = setTimeout(() => {
      cursorEl.classList.remove("visible", "is-flying");
      captionEl.classList.remove("visible");
    }, delayMs);
  }

  async function flyCursorTo(targetOrSelector, captionText, opts = {}) {
    const el = typeof targetOrSelector === "string"
      ? document.querySelector(targetOrSelector)
      : targetOrSelector;
    if (!el) return false;

    if (hideCursorTimer) clearTimeout(hideCursorTimer);
    cancelFlight();

    let rect = el.getBoundingClientRect();
    if (rect.top < 12 || rect.bottom > window.innerHeight - 12) {
      isProgrammatic = true;
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      await waitMs(220);
      isProgrammatic = false;
      rect = el.getBoundingClientRect();
    }

    const targetX = Math.min(window.innerWidth - 24, Math.max(16, rect.left + rect.width * 0.5));
    const targetY = Math.min(window.innerHeight - 24, Math.max(16, rect.top + rect.height * 0.5));

    if (!cursorEl.classList.contains("visible")) {
      const fabRect = fab.getBoundingClientRect();
      curX = fabRect.left + fabRect.width * 0.5;
      curY = fabRect.top + fabRect.height * 0.5;
      capX = curX;
      capY = curY;
    }

    cursorEl.classList.add("visible");
    setCaptionText(captionText || "");

    if (reducedMotionQuery.matches) {
      curX = targetX;
      curY = targetY;
      capX = targetX;
      capY = targetY;
      cursorEl.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      cursorPtr.style.transform = "scale(1)";
      const ox = Math.min(window.innerWidth - 256, Math.max(12, capX + 18));
      const oy = Math.min(window.innerHeight - 44, Math.max(12, capY + 20));
      captionEl.style.transform = `translate3d(${ox}px, ${oy}px, 0)`;
      if (opts.tap !== false) triggerTapFeedback(el);
      scheduleCursorHide();
      return Promise.resolve();
    }

    startCaptionLagLoop();

    const startX = curX;
    const startY = curY;
    const dx = targetX - startX;
    const dy = targetY - startY;
    const dist = Math.hypot(dx, dy);
    const duration = Math.round(Math.min(750, Math.max(420, 360 + dist * 0.42)));
    const arcLift = Math.min(76, Math.max(24, dist * 0.16));
    const ctrlX = startX + dx * 0.5 + (dx >= 0 ? -18 : 18);
    const ctrlY = Math.min(startY, targetY) - arcLift;

    cursorEl.classList.add("is-flying");

    return new Promise((resolve) => {
      const startTime = performance.now();
      let prevX = startX;

      function frame(now) {
        if (opts.abortIfTourCancelled && tourCancelled) {
          cancelFlight();
          resolve(false);
          return;
        }
        const rawT = Math.min(1, (now - startTime) / duration);
        const t = 1 - Math.pow(1 - rawT, 3.2);
        const inv = 1 - t;

        curX = inv * inv * startX + 2 * inv * t * ctrlX + t * t * targetX;
        curY = inv * inv * startY + 2 * inv * t * ctrlY + t * t * targetY;

        const vx = curX - prevX;
        prevX = curX;
        const tilt = Math.max(-14, Math.min(14, vx * 0.55));
        const liftScale = 1 + 0.18 * Math.sin(Math.PI * t);

        cursorEl.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
        cursorPtr.style.transform = `scale(${liftScale.toFixed(3)}) rotate(${tilt.toFixed(2)}deg)`;

        if (rawT < 1) {
          flightRaf = requestAnimationFrame(frame);
        } else {
          flightRaf = null;
          cursorEl.classList.remove("is-flying");
          cursorPtr.style.transform = "scale(1) rotate(0deg)";
          if (opts.tap !== false) triggerTapFeedback(el);
          scheduleCursorHide();
          resolve(true);
        }
      }
      flightRaf = requestAnimationFrame(frame);
    });
  }

  // =========================================================
  // TOUR ENGINE + NATURAL INTERRUPTION HANDLING
  // =========================================================
  function waitMs(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function interruptTour(reasonText) {
    if (!tourRunning) return;
    tourCancelled = true;
    tourRunning = false;
    tourBar.hidden = true;
    stopAudio();
    cancelFlight();

    flyCursorTo(fab, "Paused — click me anytime", { tap: false }).then(() => {
      scheduleCursorHide(2600);
    });

    const msg = reasonText || INTERRUPT_MSG;
    appendMessage(msg, "bot");
    if (audioUnlocked && !muted) {
      speakText(msg);
    }
  }

  // Detect real user interaction during tour (ignore programmatic actions & Co-Pilot UI)
  document.addEventListener("click", (e) => {
    if (!tourRunning || isProgrammatic || !e.isTrusted) return;
    if (root.contains(e.target)) return;
    if (e.target.closest(".nav-pill, .rail-btn, [data-jump], #labTabs, #labInteractive, .adr-filter, .v2-phase-btn")) {
      interruptTour();
    }
  }, true);

  window.addEventListener("wheel", (e) => {
    if (!tourRunning || isProgrammatic || !e.isTrusted) return;
    if (Math.abs(e.deltaY) > 18) interruptTour();
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (!tourRunning || isProgrammatic || !e.isTrusted) return;
    interruptTour();
  }, { passive: true });

  async function runSkydiveTour() {
    if (tourRunning) return;
    const ctrl = window.powController;
    if (!ctrl) return;

    tourRunning = true;
    tourCancelled = false;
    tourBar.hidden = false;

    for (let i = 0; i < TOUR_STEPS.length; i++) {
      if (tourCancelled) return;
      const step = TOUR_STEPS[i];
      tourStatus.textContent = `Step ${i + 1}/${TOUR_STEPS.length}: ${step.caption}`;

      const flew = await flyCursorTo(step.navSelector, step.caption, { abortIfTourCancelled: true });
      if (!flew || tourCancelled) return;

      isProgrammatic = true;
      ctrl.switchView(step.viewId);
      isProgrammatic = false;

      await waitMs(320);
      if (tourCancelled) return;

      isProgrammatic = true;
      ctrl.highlightElement(step.highlightSelector);
      isProgrammatic = false;

      if (step.speech) speakText(step.speech);

      if (step.semaphoreDemo) {
        await waitMs(900);
        if (tourCancelled) return;
        isProgrammatic = true;
        await ctrl.configureSemaphore({ reset: true, guardOn: false, addRuns: 3 });
        isProgrammatic = false;
        if (tourCancelled) return;
        setCaptionText("OOM Killed (Exit 137) — now enabling Semaphore(3)");
        await waitMs(1200);
        if (tourCancelled) return;
        isProgrammatic = true;
        await ctrl.configureSemaphore({ reset: true, guardOn: true, limit: 3, addRuns: 3 });
        isProgrammatic = false;
        setCaptionText("Protected: HTTP 503 + Retry-After: 30");
      }

      await waitMs(2800);
    }

    if (!tourCancelled) {
      tourRunning = false;
      tourBar.hidden = true;
      appendMessage("Tour complete! Click any tab or ask me a question below.", "bot");
      scheduleCursorHide(2000);
    }
  }

  // =========================================================
  // PANEL CONTROLS & CHAT
  // =========================================================
  STARTER_CHIPS.forEach((label) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copilot-chip";
    btn.textContent = label;
    btn.addEventListener("click", () => submitPrompt(label));
    chipsEl.appendChild(btn);
  });

  function setPanelOpen(open) {
    panel.hidden = !open;
    fab.setAttribute("aria-expanded", String(open));
    if (open) setTimeout(() => inputEl.focus(), 50);
  }

  fab.addEventListener("click", () => setPanelOpen(panel.hidden));
  closeBtn.addEventListener("click", () => setPanelOpen(false));

  muteBtn.addEventListener("click", () => {
    muted = !muted;
    muteBtn.textContent = muted ? "Voice: OFF" : "Voice: ON";
    muteBtn.setAttribute("aria-pressed", String(muted));
    muteBtn.classList.toggle("active", !muted);
    if (muted) {
      stopAudio();
      hideVoiceUnlockPill();
    }
  });

  stopTourBtn.addEventListener("click", () => interruptTour());

  voicePill.addEventListener("click", () => {
    audioUnlocked = true;
    hideVoiceUnlockPill();
    if (pendingSpeechText && !muted) {
      const toSpeak = pendingSpeechText;
      pendingSpeechText = "";
      speakText(toSpeak);
    }
  });

  function appendMessage(text, role) {
    const div = document.createElement("div");
    div.className = `copilot-msg ${role === "user" ? "copilot-msg-user" : "copilot-msg-bot"}`;
    div.textContent = text;
    logEl.appendChild(div);
    logEl.scrollTop = logEl.scrollHeight;
  }

  async function executeActions(actions) {
    const ctrl = window.powController;
    if (!ctrl || !Array.isArray(actions)) return;

    for (const act of actions) {
      if (!act || typeof act !== "object") continue;
      const p = act.payload && typeof act.payload === "object" ? act.payload : act;

      if (act.type === "switch_view" && p.viewId) {
        await flyCursorTo(`.nav-pill[data-view="${p.viewId}"]`, `Opening ${p.viewId}`);
        isProgrammatic = true;
        ctrl.switchView(p.viewId);
        isProgrammatic = false;
      } else if (act.type === "open_lab" && p.labKey) {
        await flyCursorTo('.nav-pill[data-view="labs"]', "Opening Labs");
        isProgrammatic = true;
        ctrl.openLab(p.labKey);
        isProgrammatic = false;
        await flyCursorTo(`.lab-tab[data-lab="${p.labKey}"]`, `Lab: ${p.labKey}`);
      } else if (act.type === "configure_semaphore") {
        await flyCursorTo('.nav-pill[data-view="labs"]', "Opening Semaphore Lab");
        isProgrammatic = true;
        ctrl.openLab("sem");
        isProgrammatic = false;
        if (typeof p.guardOn === "boolean") {
          await flyCursorTo("#semToggle", `Semaphore ${p.guardOn ? "ON" : "OFF"}`);
        }
        const addBtn = document.getElementById("semAdd");
        if (addBtn && p.addRuns > 0) {
          await flyCursorTo(addBtn, `Spawning ${p.addRuns} SSE runs...`);
        }
        isProgrammatic = true;
        await ctrl.configureSemaphore({
          guardOn: p.guardOn,
          limit: p.limit,
          addRuns: p.addRuns,
          reset: p.reset
        });
        isProgrammatic = false;
      } else if ((act.type === "highlight" || act.type === "highlight_element") && p.selector) {
        isProgrammatic = true;
        ctrl.highlightElement(p.selector);
        isProgrammatic = false;
        await flyCursorTo(p.selector, "Inspecting section", { tap: true });
      } else if (act.type === "guided_tour" || act.type === "run_guided_tour") {
        runSkydiveTour();
      }
    }
  }

  async function submitPrompt(raw) {
    const text = (raw || "").trim().slice(0, 300);
    if (!text || busy) return;

    if (tourRunning) {
      tourCancelled = true;
      tourRunning = false;
      tourBar.hidden = true;
    }

    busy = true;
    sendBtn.disabled = true;
    appendMessage(text, "user");
    inputEl.value = "";

    let payload = null;
    try {
      const resp = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: chatHistory.slice(-6) })
      });
      if (resp.ok) {
        payload = await resp.json();
      } else {
        const errData = await resp.json().catch(() => null);
        if (resp.status === 429 && errData?.reply) {
          payload = { reply: errData.reply, actions: deterministicFallback(text).actions };
        }
      }
    } catch (_) {
      // Static local preview or network error -> deterministic fallback
    }

    if (!payload || !payload.reply) {
      payload = deterministicFallback(text);
    }

    chatHistory.push({ role: "user", content: text });
    chatHistory.push({ role: "assistant", content: payload.reply });
    if (chatHistory.length > 6) chatHistory.splice(0, chatHistory.length - 6);

    appendMessage(payload.reply, "bot");
    speakText(payload.reply);
    await executeActions(payload.actions);

    busy = false;
    sendBtn.disabled = false;
  }

  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    submitPrompt(inputEl.value);
  });

  // =========================================================
  // AUTO-START ON FIRST SESSION VISIT (1.2s AFTER LOAD)
  // =========================================================
  window.addEventListener("load", () => {
    if (sessionStorage.getItem("ce_skydive_seen")) return;
    sessionStorage.setItem("ce_skydive_seen", "1");
    setTimeout(() => {
      if (!tourRunning && !busy) {
        runSkydiveTour();
      }
    }, 1200);
  });
})();
