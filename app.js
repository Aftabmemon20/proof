(() => {
  'use strict';

  // Replaced by bundler for Canvas preview
  const DEFAULT_VIDEO_URL = './CouncilExec_Launch_Demo.mp4';
  const DEFAULT_PDF_URL = './CouncilExec_v2_HLD_LLD_Architecture.pdf';
  const IS_CANVAS_PREVIEW = false;

  // =========================================================
  // 1. NAVIGATION & THEME
  // =========================================================
  const viewPanels = document.querySelectorAll('.view-panel');
  const navTriggers = document.querySelectorAll('[data-view]');

  function switchView(viewId) {
    viewPanels.forEach((p) => p.classList.toggle('active', p.id === `view-${viewId}`));
    navTriggers.forEach((b) => b.classList.toggle('active', b.dataset.view === viewId));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navTriggers.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.jump));
  });

  const themeToggle = document.getElementById('themeToggle');
  try {
    if (localStorage.getItem('ce_pow_theme') === 'light') {
      document.documentElement.classList.add('light');
    }
  } catch (_) {}

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.documentElement.classList.toggle('light');
      try {
        localStorage.setItem(
          'ce_pow_theme',
          document.documentElement.classList.contains('light') ? 'light' : 'dark'
        );
      } catch (_) {}
    });
  }

  // =========================================================
  // 2. ACTUAL DEMO VIDEO PLAYER & CHAPTER MARKERS
  // =========================================================
  const CHAPTERS = [
    {
      sec: 0,
      badge: 'Chapter 01 / 04',
      time: '00:00 – 00:08',
      title: 'Prompt & Free-Tier Constraints',
      desc: 'Runs "$0 AI webhook processor with FastAPI, Render Free, and Neon Postgres" with 3 hard constraints ($0 free tier, Render 512 MB cap, Neon 100 CU-hr/mo), Web Grounding, and GitHub Gist enabled.'
    },
    {
      sec: 8,
      badge: 'Chapter 02 / 04',
      time: '00:08 – 00:19',
      title: 'Blinded Critic + Parallel Web Grounding',
      desc: 'Streams intent_router (gemini-3.5-flash-lite) → architect_v1 → anon_critic (Groq openai/gpt-oss-120b, blinded) → Tavily/Jina web grounding → architect_rebuttal over live SSE.'
    },
    {
      sec: 19,
      badge: 'Chapter 03 / 04',
      time: '00:19 – 00:42',
      title: 'HITL Gate 1 Checkpoint & Neutral Judge',
      desc: 'Pauses in Neon Postgres for 3 human steering decisions (External Keep-Alive Ping, Neon Free Tier, Multi-Provider Fallback), then resumes neutral_judge (OpenRouter ernie-5.5-flash) + Python Verifier (100% grounded, 6/6 sources).'
    },
    {
      sec: 42,
      badge: 'Chapter 04 / 04',
      time: '00:42 – 01:31',
      title: 'Mermaid Blueprint, Audit & Public Share',
      desc: 'Inspects Gate 2 GitHub Secret Gist approval (X-Idempotency-Key + Dry Run), interactive SVG Mermaid diagram, per-node token/latency telemetry, and one-click /share/[token] public SSR page.'
    }
  ];

  const demoVideo = document.getElementById('demoVideo');
  const demoIframe = document.getElementById('demoIframe');
  const videoFallback = document.getElementById('videoFallback');
  const videoFileInput = document.getElementById('videoFileInput');

  function activateVideoSrc(src) {
    if (!src) return;
    demoIframe.classList.add('hidden');
    demoIframe.src = '';
    demoVideo.src = src;
    demoVideo.classList.remove('hidden');
    videoFallback.classList.add('hidden');
    demoVideo.load();
  }

  if (DEFAULT_VIDEO_URL) {
    demoVideo.addEventListener('error', () => {
      demoVideo.classList.add('hidden');
      videoFallback.classList.remove('hidden');
    });
    activateVideoSrc(DEFAULT_VIDEO_URL);
  }

  if (videoFileInput) {
    videoFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const objUrl = URL.createObjectURL(file);
      activateVideoSrc(objUrl);
      demoVideo.play().catch(() => {});
    });
  }

  document.querySelectorAll('.chapter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx || 0);
      const ch = CHAPTERS[idx] || CHAPTERS[0];
      document.getElementById('fbChapterBadge').textContent = ch.badge;
      document.getElementById('fbTimeBadge').textContent = ch.time;
      document.getElementById('fbTitle').textContent = ch.title;
      document.getElementById('fbDesc').textContent = ch.desc;
      if (!demoVideo.classList.contains('hidden')) {
        demoVideo.currentTime = ch.sec;
        demoVideo.play().catch(() => {});
      }
    });
  });

  const btnScrollDemo = document.getElementById('btnScrollDemo');
  if (btnScrollDemo) {
    btnScrollDemo.addEventListener('click', () => {
      document.getElementById('demoSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (!demoVideo.classList.contains('hidden')) {
        demoVideo.play().catch(() => {});
      }
    });
  }

  // Embed URL Modal
  const urlModal = document.getElementById('urlModal');
  const videoUrlInput = document.getElementById('videoUrlInput');
  document.getElementById('btnEmbedUrl').addEventListener('click', () => urlModal.classList.add('open'));
  document.getElementById('closeUrlModal').addEventListener('click', () => urlModal.classList.remove('open'));
  document.getElementById('cancelUrlModal').addEventListener('click', () => urlModal.classList.remove('open'));
  document.getElementById('applyUrlModal').addEventListener('click', () => {
    const val = (videoUrlInput.value || '').trim();
    if (!val) return;
    if (/\.(mp4|webm)(\?|$)/i.test(val)) {
      activateVideoSrc(val);
    } else {
      demoVideo.classList.add('hidden');
      videoFallback.classList.add('hidden');
      demoIframe.src = val;
      demoIframe.classList.remove('hidden');
    }
    urlModal.classList.remove('open');
  });

  // PDF Reference Modal / Direct Open
  const pdfModal = document.getElementById('pdfModal');
  function openPdfRef() {
    if (!IS_CANVAS_PREVIEW && DEFAULT_PDF_URL) {
      window.open(DEFAULT_PDF_URL, '_blank', 'noopener,noreferrer');
    } else {
      pdfModal.classList.add('open');
    }
  }
  ['btnOpenPdfOverview', 'btnOpenPdfCard', 'btnOpenPdfV2'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', openPdfRef);
  });
  document.getElementById('closePdfModal').addEventListener('click', () => pdfModal.classList.remove('open'));
  document.getElementById('closePdfModalBtn').addEventListener('click', () => pdfModal.classList.remove('open'));

  // =========================================================
  // 3. ARCHITECTURE STRESS-TEST QUIZ (OVERVIEW)
  // =========================================================
  const QUIZ = [
    {
      q: 'Why does Render Free (512 MB) crash if 8 users stream SSE at once?',
      opts: [
        'Each active council holds ~75 MB → exceeds 512 MB RAM → OOM Kill (Exit 137)',
        'FastAPI only allows 1 TCP socket per worker',
        'Neon Postgres rejects more than 2 connections'
      ],
      ans: 0,
      why: 'Correct — asyncio.Semaphore(3) caps live SSE streams to 3 and returns 503 + Retry-After: 30 on the 4th, keeping RSS safely under 512 MB.'
    },
    {
      q: 'Where do BYOK API keys and GitHub write PATs live during a run?',
      opts: [
        'Encrypted in Neon Postgres run_steps JSONB',
        'Strictly in React memory + request-scoped Python ContextVar',
        'Browser localStorage for persistence'
      ],
      ans: 1,
      why: 'Correct — ADR-07 keeps credentials strictly in request-scoped Python ContextVar so secrets are never serialized into Postgres checkpoints or logs.'
    },
    {
      q: 'What happens when a visitor opens a public /share/[token] link?',
      opts: [
        'It wakes up Render Free and re-runs the Judge',
        'Vercel SSR reads Neon Postgres directly via partial index (0 backend wake)',
        'It calls GitHub Gist API on every page load'
      ],
      ans: 1,
      why: 'Correct — Next.js SSR queries Neon directly via idx_reports_public_share, bypassing Render cold starts completely.'
    },
    {
      q: 'What structural flaw in v1 motivated v2 Adversarial Claim Court?',
      opts: [
        'Mermaid diagrams failed to render in dark mode',
        'architect_rebuttal produced 0.0% Pushback Rate (4 ACC · 0 PUSH)',
        'Neon Postgres ran out of storage'
      ],
      ans: 1,
      why: 'Correct — Live dogfooding revealed 0% pushback in v1. v2 fixes this with parallel Advocates, typed claims (c1..c8), and anti-sycophancy gating (85.7% pushback).'
    }
  ];

  let qIdx = 0;
  let qScore = 0;
  let qAnswered = false;

  function renderQuiz() {
    const item = QUIZ[qIdx];
    qAnswered = false;
    document.getElementById('quizCounter').textContent = `${qIdx + 1} of ${QUIZ.length}`;
    document.getElementById('quizQuestion').textContent = item.q;
    document.getElementById('quizScore').textContent = `Score: ${qScore} / ${QUIZ.length}`;
    const fb = document.getElementById('quizFeedback');
    fb.classList.add('hidden');
    fb.textContent = '';

    const container = document.getElementById('quizOptions');
    container.innerHTML = '';
    item.opts.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'w-full text-left px-4 py-3 rounded-2xl text-xs sm:text-[13px] font-semibold transition cursor-pointer border-0';
      btn.style.background = 'rgba(255,255,255,0.68)';
      btn.style.color = '#071226';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        if (qAnswered) return;
        qAnswered = true;
        const buttons = container.querySelectorAll('button');
        buttons.forEach((b, bi) => {
          if (bi === item.ans) {
            b.style.background = '#071226';
            b.style.color = '#ffffff';
          } else if (bi === i) {
            b.style.background = 'rgba(224,52,87,0.85)';
            b.style.color = '#ffffff';
          }
        });
        if (i === item.ans) qScore += 1;
        document.getElementById('quizScore').textContent = `Score: ${qScore} / ${QUIZ.length}`;
        fb.textContent = item.why;
        fb.classList.remove('hidden');
      });
      container.appendChild(btn);
    });
  }

  document.getElementById('quizNext').addEventListener('click', () => {
    qIdx = (qIdx + 1) % QUIZ.length;
    if (qIdx === 0) qScore = 0;
    renderQuiz();
  });
  renderQuiz();

  // =========================================================
  // 4. INTERACTIVE v1 HLD GRAPH & NODE INSPECTOR
  // =========================================================
  const NODES = {
    nextjs: {
      zone: 'VERCEL · FRONTEND',
      file: 'frontend/src/app/page.tsx',
      title: 'Next.js 16 Studio (/)',
      desc: 'Floating Glass Dock studio with cursor-reactive dot canvas, independent 440px left timeline & 1fr right artifact canvas, TradeoffStepper wizard, and Mermaid v11 renderer.',
      bullets: [
        'Streams typed SSE directly from FastAPI',
        'Supports ?run=<id> zero-token reload recovery',
        'Live at https://councilexec.vercel.app'
      ],
      invariant: 'Zero client-side LLM keys in localStorage; BYOK lives in React memory only.'
    },
    oauth: {
      zone: 'VERCEL · AUTH',
      file: 'frontend/src/app/api/auth/*',
      title: 'Native Node crypto GitHub OAuth',
      desc: '4 tiny Next.js Route Handlers (/github, /callback/github, /session, /logout) signing HS256 JWTs with Node built-in crypto — zero next-auth bloat.',
      bullets: [
        'Shares AUTH_SECRET with FastAPI backend/app/auth.py',
        'Mints HttpOnly ce_session cookie',
        'Minimal attack surface & strict AUTH_MODE=jwt'
      ],
      invariant: 'HS256(sub=github_id, exp) verified statelessly in <1ms.'
    },
    ssr: {
      zone: 'VERCEL · SSR',
      file: 'frontend/src/app/share/[token]/page.tsx',
      title: 'Direct Neon SSR Share View',
      desc: 'Public shared specs render server-side on Vercel by reading Neon Postgres directly — zero Render backend wake and zero LLM tokens.',
      bullets: [
        'Uses partial index idx_reports_public_share',
        'Toggled via PATCH /api/reports/{id}/share',
        'Instant load even when Render Free is asleep'
      ],
      invariant: 'SELECT ... FROM reports WHERE share_token=$1 AND is_public=true'
    },
    ingress: {
      zone: 'RENDER · SECURITY',
      file: 'backend/app/auth.py + main.py',
      title: '4-Layer Cheapest-First Ingress',
      desc: 'Drops abusive or over-capacity traffic in order of ascending cost before touching Neon or any LLM provider.',
      bullets: [
        'Gate 2: OrderedDict IP limiter (25 req/min, max 10k IPs, 0.1ms)',
        'Gate 3: Stateless PyJWT HS256 verification',
        'Gate 4: 3 free runs/day in Neon (bypassed by valid BYOK) + Sem(3)'
      ],
      invariant: '4th concurrent SSE stream fails fast with HTTP 503 + Retry-After: 30.'
    },
    langgraph: {
      zone: 'RENDER · ORCHESTRATOR',
      file: 'backend/app/graph/workflow.py',
      title: 'LangGraph v1 Live Pipeline',
      desc: 'Executes intent_router → architect_v1 → anon_critic → research_grounding → architect_rebuttal → hitl_steer → neutral_judge → deterministic_verify → hitl_write_gate.',
      bullets: [
        'Zero-broker direct astream(stream_mode="updates") over HTTP SSE',
        'Checkpoints every node into Neon AsyncPostgresSaver',
        'v1 budget: max_llm_calls=8, max_searches=3, node timeout=60s'
      ],
      invariant: 'No Redis/Celery worker needed — keeps container RSS well below 512 MB.'
    },
    router: {
      zone: 'RENDER · RESILIENCE',
      file: 'backend/app/llm_router.py',
      title: 'Multi-Provider LLMRouter + Breakers',
      desc: 'Per-(provider, model) resilience with hard asyncio.wait_for timeouts (18s Gemini/Groq, 40s OpenRouter) and 1-shot JSON repair.',
      bullets: [
        'HTTP 503: 15s cooldown + same-provider rotate (e.g. gemini-2.5-flash)',
        'HTTP 429/5xx/timeout: 60s cooldown (clamped Retry-After 5–300s)',
        'HTTP 401/403/404: 600s cooldown (0ms fast-skip)'
      ],
      invariant: 'Caps reasoning tokens: OpenRouter minimal/exclude + Groq reasoning_effort=low.'
    },
    verifier: {
      zone: 'RENDER · VERIFICATION',
      file: 'backend/app/verifiers.py',
      title: 'Deterministic Python Verifier',
      desc: 'Pure-Python allowlist & sanitizer that eliminates hallucinated URLs and broken dark-mode Mermaid charts without burning extra LLM calls.',
      bullets: [
        'Allowlists cited URLs against actual fetched_tool_urls',
        'Parses [1, 2] & [[1]], drops invalid indices, reindexes [1..N]',
        'Auto-quotes pipe edge labels & normalizes pastel fills → #141722'
      ],
      invariant: '100% Verified Citation Rate & 100% Valid Mermaid Syntax across eval suite.'
    },
    contextvar: {
      zone: 'RENDER · PRIVACY',
      file: 'backend/app/graph/state.py',
      title: 'ContextVar Ephemeral Credentials',
      desc: 'Header-only BYOK keys (AIza/AQ./gsk_/sk-or-/sk-ant-) and GitHub write PATs live exclusively in a per-request Python ContextVar.',
      bullets: [
        'Validated via is_plausible_byok_key() (prefix + len >= 16)',
        'Never written into CouncilState or Neon checkpoints',
        'Garbage-collected the instant the HTTP request ends'
      ],
      invariant: 'Zero secret persistence in Postgres, logs, or browser storage.'
    },
    neon: {
      zone: 'DATA PLANE · POSTGRES',
      file: 'backend/app/db.py',
      title: 'Neon Serverless Postgres (6 Tables)',
      desc: 'Shared psycopg_pool.AsyncConnectionPool (min=1, max=5, prepare_threshold=0, max_idle=240) tuned for Neon PgBouncer auto-suspend.',
      bullets: [
        '6 tables: users, runs, run_steps, reports, tool_cache, idempotency_keys',
        'Shares pool with LangGraph AsyncPostgresSaver',
        '7-day tool_cache & checkpoint retention purge'
      ],
      invariant: 'prepare_threshold=0 prevents PgBouncer transaction-mode prepared-statement crashes.'
    },
    llms: {
      zone: 'EXTERNAL · MODELS',
      file: 'backend/app/llm_router.py',
      title: '3+ Competing AI Providers',
      desc: 'Cross-company provider diversity ensures the Critic and Judge never share the Architect provider.',
      bullets: [
        'Co 1 Gemini: gemini-3.5-flash-lite → gemini-2.5-flash',
        'Co 2 Groq: openai/gpt-oss-120b → gpt-oss-20b → qwen3.8-27b → llama-3.3-70b',
        'Co 3 OpenRouter: ernie-5.5-flash-preview:free, nemotron-3.5-lightning:free'
      ],
      invariant: 'OpenRouter failover tries Gemini before Groq; BYOK adds Claude 4.5 & GPT-4o-mini.'
    },
    tools: {
      zone: 'EXTERNAL · GROUNDING',
      file: 'backend/app/tools.py + context_guard.py',
      title: 'Web Grounding & SSRF Guard',
      desc: 'Tavily / DuckDuckGo search + Jina Reader deep fetch + GitHub Read with strict 10s tool timeout.',
      bullets: [
        'SSRF guard blocks private/loopback/link-local/metadata IPs',
        'Truncates external text BEFORE wrapping in <untrusted_source>',
        'Neutralizes embedded closing tags as [blocked_tag]'
      ],
      invariant: 'Every external snippet is treated as untrusted data, never instructions.'
    },
    gist: {
      zone: 'EXTERNAL · WRITE GATE',
      file: 'backend/app/main.py',
      title: 'GitHub Secret Gist (HITL Gate 2)',
      desc: 'Explicit human approval gate before any external write, with Dry Run mode and idempotency enforcement.',
      bullets: [
        'Requires X-Idempotency-Key stored in idempotency_keys table',
        'Supports editable title & Dry Run simulation without writing',
        'GitHub PAT passed ephemerally via ContextVar'
      ],
      invariant: 'Replaying an approve request never creates duplicate Secret Gists.'
    }
  };

  const FLOWS = {
    happy: {
      caption: 'Happy Path (v1): Next.js Studio → 4-Layer Ingress → LangGraph v1 Pipeline → 3 Competing Providers + Tavily/Jina → Deterministic Verifier → Neon Checkpoints.',
      edges: ['edge-studio-ingress', 'edge-ingress-graph', 'edge-graph-router', 'edge-router-llms', 'edge-graph-tools', 'edge-graph-verify', 'edge-graph-neon'],
      color: '#60b8ff'
    },
    sem: {
      caption: '512MB RAM Protection: 3 active SSE streams fill asyncio.Semaphore(3); the 4th stream fails fast at Ingress with HTTP 503 + Retry-After: 30 before spawning a LangGraph run.',
      edges: ['edge-studio-ingress', 'edge-ingress-graph'],
      color: '#ffb547'
    },
    breaker: {
      caption: '3-Tier Circuit Breakers: HTTP 503 rotates within provider (15s), HTTP 429/timeout fails over across companies (60s), and HTTP 401/403/404 fast-skips in 0ms (600s).',
      edges: ['edge-graph-router', 'edge-router-llms'],
      color: '#ffb547'
    },
    oauth: {
      caption: 'Native OAuth + BYOK: 4 Next.js Node crypto routes mint HS256 ce_session cookie; header-only BYOK keys bypass Gate 4 daily quota and live strictly in Python ContextVar.',
      edges: ['edge-oauth-ingress', 'edge-studio-ingress'],
      color: '#2ee59d'
    },
    hitl: {
      caption: 'HITL + Zero-Wake Public Share: Gate 1/2 pause durably in Neon; public /share/[token] links read Neon directly from Vercel SSR with 0 Render wake.',
      edges: ['edge-graph-neon', 'edge-verify-gist', 'edge-ssr-neon'],
      color: '#2ee59d'
    }
  };

  function selectNode(id) {
    const n = NODES[id];
    if (!n) return;
    document.querySelectorAll('.svg-node').forEach((el) => el.classList.toggle('selected', el.dataset.node === id));
    document.getElementById('inspZone').textContent = n.zone;
    document.getElementById('inspFile').textContent = n.file;
    document.getElementById('inspTitle').textContent = n.title;
    document.getElementById('inspDesc').textContent = n.desc;
    document.getElementById('inspInvariant').textContent = n.invariant;
    const ul = document.getElementById('inspBullets');
    ul.innerHTML = n.bullets
      .map((b) => `<div class="text-xs flex items-start gap-2"><span style="color:var(--sky)">▸</span><span>${b}</span></div>`)
      .join('');
  }

  function applyFlow(flowKey) {
    const f = FLOWS[flowKey] || FLOWS.happy;
    document.getElementById('flowCaption').textContent = f.caption;
    document.querySelectorAll('.flow-mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.flow === flowKey));
    document.querySelectorAll('.flow-path').forEach((p) => {
      const on = f.edges.includes(p.id);
      p.classList.toggle('active', on);
      p.setAttribute('stroke', on ? f.color : '#334155');
      p.setAttribute('stroke-opacity', on ? '1' : '0.35');
      p.setAttribute('stroke-width', on ? '2.6' : '1.6');
    });
  }

  document.querySelectorAll('.svg-node').forEach((el) => {
    el.addEventListener('click', () => selectNode(el.dataset.node));
  });
  document.querySelectorAll('.flow-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyFlow(btn.dataset.flow));
  });
  selectNode('nextjs');
  applyFlow('happy');

  // =========================================================
  // 5. 6 FOCUSED CONCEPT LABS & LLD
  // =========================================================
  let semState = { active: 2, rejected: 0, guardOn: true, crashed: false, limit: 3 };
  let breakerState = { gemini: 0, groq: 0, openrouter: 0, log: 'All 3 providers healthy (0ms overhead).' };
  let hitlState = { stage: 'paused', decision: 'External Keep-Alive Ping', dryRun: true, gistCreated: false };

  const LABS = {
    sem: {
      path: 'backend/app/main.py + config.py',
      code: `# Hard guardrail in backend/app/config.py
max_concurrent_runs: int = 3  # Render Free 512MB RAM cap
_run_semaphore = asyncio.Semaphore(settings.max_concurrent_runs)

@app.get("/api/runs/{run_id}/stream")
async def stream_run(run_id: str):
    if _run_semaphore.locked():
        raise HTTPException(
            status_code=503,
            detail="Council capacity full (3/3 active)",
            headers={"Retry-After": "30"},
        )
    async with _run_semaphore:
        return StreamingResponse(
            sse_generator(run_id),
            media_type="text/event-stream",
        )`,
      render(root) {
        const limit = semState.limit || 3;
        const baseMb = 140;
        const perRunMb = 78;
        const ram = baseMb + semState.active * perRunMb;
        const pct = Math.min(100, Math.round((ram / 512) * 100));
        const barColor = ram > 512 ? 'var(--rose)' : ram > 380 ? 'var(--amber)' : 'var(--emerald)';
        root.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="font-display font-bold text-lg">Render Free 512MB OOM vs asyncio.Semaphore(${limit})</h3>
              <p class="text-xs" style="color:var(--text-muted)">Spawn concurrent SSE councils with the guard ON vs OFF to trigger Linux OOM Killer (Exit 137).</p>
            </div>
            <button id="semToggle" class="px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer border-0 text-white" style="background:${semState.guardOn ? 'var(--emerald)' : 'var(--rose)'};color:#071226;">
              Semaphore(${limit}): ${semState.guardOn ? 'ON' : 'OFF'}
            </button>
          </div>
          <div class="bento-card p-4 space-y-3">
            <div class="flex justify-between text-xs font-mono-code">
              <span>Container RSS: <strong>${ram} MB / 512 MB</strong> (${semState.active} active runs)</span>
              <span style="color:${barColor}">${semState.crashed ? 'OOM KILLED (EXIT 137)' : pct + '% RAM'}</span>
            </div>
            <div class="w-full h-3 rounded-full overflow-hidden bg-slate-800">
              <div style="width:${pct}%;background:${barColor};height:100%;transition:width 0.25s ease;"></div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button id="semAdd" class="px-3.5 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer border-0" style="background:var(--cobalt);">+ Spawn SSE Run</button>
              <button id="semFinish" class="px-3.5 py-1.5 rounded-full text-xs font-semibold bento-sub cursor-pointer" style="color:var(--text);">- Finish 1 Run</button>
              <button id="semReset" class="px-3.5 py-1.5 rounded-full text-xs font-semibold bento-sub cursor-pointer" style="color:var(--text-muted);">Reset</button>
            </div>
            <div class="text-xs font-mono-code p-2.5 rounded-xl bg-[#080c17] text-blue-200/90">
              ${semState.crashed
                ? 'FATAL: Container exceeded 512 MB RSS → Render OOM Killer sent SIGKILL (Exit 137). All active SSE streams dropped!'
                : semState.rejected > 0
                  ? `Protected: Rejected ${semState.rejected} overflow request(s) with HTTP 503 + Retry-After: 30. Zero OOM crashes.`
                  : 'Healthy: Each active FastAPI + LangGraph SSE stream holds ~78 MB above 140 MB base RSS.'}
            </div>
          </div>`;
        root.querySelector('#semToggle').addEventListener('click', () => {
          semState.guardOn = !semState.guardOn;
          semState.crashed = false;
          renderLab('sem');
        });
        root.querySelector('#semAdd').addEventListener('click', () => {
          if (semState.crashed) return;
          const cap = semState.limit || 3;
          if (semState.guardOn && semState.active >= cap) {
            semState.rejected += 1;
          } else {
            semState.active += 1;
            if (140 + semState.active * 78 > 512) semState.crashed = true;
          }
          renderLab('sem');
        });
        root.querySelector('#semFinish').addEventListener('click', () => {
          if (semState.active > 0) semState.active -= 1;
          semState.crashed = 140 + semState.active * 78 > 512;
          renderLab('sem');
        });
        root.querySelector('#semReset').addEventListener('click', () => {
          semState = { active: 2, rejected: 0, guardOn: true, crashed: false, limit: 3 };
          renderLab('sem');
        });
      }
    },

    oauth: {
      path: 'backend/app/auth.py + graph/state.py',
      code: `# Request-scoped ephemeral creds (NEVER checkpointed)
_byok_ctx: ContextVar[dict[str, str]] = ContextVar("byok", default={})

VALID_PREFIXES = ("sk-ant-", "sk-", "AIza", "AQ.", "gsk_", "sk-or-")

def is_plausible_byok_key(raw: str | None) -> bool:
    if not raw or len(raw.strip()) < 16:
        return False
    return raw.strip().startswith(VALID_PREFIXES)

# Native Node crypto HS256 cookie verified in FastAPI:
payload = jwt.decode(token, settings.auth_secret, algorithms=["HS256"])`,
      render(root) {
        root.innerHTML = `
          <h3 class="font-display font-bold text-lg">Native GitHub OAuth + BYOK Prefix Auto-Detector</h3>
          <p class="text-xs" style="color:var(--text-muted)">Type a sample key prefix to test <code class="font-mono-code">is_plausible_byok_key()</code> &amp; see how it bypasses Gate 4's 3-run daily quota without touching Postgres.</p>
          <input id="byokTestInput" type="text" value="gsk_live_example_key_9921" class="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono-code bento-card outline-none" style="color:var(--text);" />
          <div id="byokResult" class="bento-card p-4 text-xs space-y-2"></div>
          <div class="flex flex-wrap gap-2">
            <button class="byok-sample px-3 py-1 rounded-full text-[11px] font-mono-code bento-card cursor-pointer" data-k="AIzaSyD-gemini-sample-9981">Gemini (AIza)</button>
            <button class="byok-sample px-3 py-1 rounded-full text-[11px] font-mono-code bento-card cursor-pointer" data-k="gsk_groq_sample_key_8842">Groq (gsk_)</button>
            <button class="byok-sample px-3 py-1 rounded-full text-[11px] font-mono-code bento-card cursor-pointer" data-k="sk-or-v1-openrouter-7712">OpenRouter (sk-or-)</button>
            <button class="byok-sample px-3 py-1 rounded-full text-[11px] font-mono-code bento-card cursor-pointer" data-k="bad_key_123">Invalid Key</button>
          </div>`;
        const inp = root.querySelector('#byokTestInput');
        const out = root.querySelector('#byokResult');
        function evalKey() {
          const v = inp.value.trim();
          const map = [
            ['sk-ant-', 'Anthropic (claude-sonnet-4-5)'],
            ['sk-or-', 'OpenRouter (:free / paid)'],
            ['sk-', 'OpenAI (gpt-4o-mini)'],
            ['AIza', 'Google Gemini'],
            ['AQ.', 'Google Gemini (AQ.)'],
            ['gsk_', 'Groq']
          ];
          const hit = map.find(([p]) => v.startsWith(p));
          const ok = Boolean(hit && v.length >= 16);
          out.innerHTML = ok
            ? `<div style="color:var(--emerald)" class="font-semibold">✓ Valid BYOK Key → ${hit[1]}</div>
               <div style="color:var(--text-muted)">Gate 4 Quota: <strong>Bypassed</strong> · Storage: <strong>Python ContextVar only</strong> (0 bytes in Neon checkpoints).</div>`
            : `<div style="color:var(--rose)" class="font-semibold">✕ Rejected by is_plausible_byok_key()</div>
               <div style="color:var(--text-muted)">Requires valid prefix &amp; length ≥ 16. Falls back to Gate 4 Neon quota (3 free runs/day).</div>`;
        }
        inp.addEventListener('input', evalKey);
        root.querySelectorAll('.byok-sample').forEach((b) => {
          b.addEventListener('click', () => { inp.value = b.dataset.k; evalKey(); });
        });
        evalKey();
      }
    },

    breaker: {
      path: 'backend/app/llm_router.py',
      code: `# Separate cooldowns by failure class (ADR-08)
if status_code == 503:
    cooldown = 15   # Transient overload → rotate within provider
elif status_code in (401, 403, 404):
    cooldown = 600  # Bad key / missing model → 0ms fast-skip
else:
    cooldown = clamp(retry_after or 60, 5, 300)  # 429 / 5xx / timeout

breaker_until[(provider, model)] = time.monotonic() + cooldown`,
      render(root) {
        root.innerHTML = `
          <h3 class="font-display font-bold text-lg">3-Tier Per-(Provider, Model) Circuit Breakers</h3>
          <p class="text-xs" style="color:var(--text-muted)">Trigger real HTTP error classes to see why 503 (15s), 429 (60s), and 401 (600s) use distinct cooldowns.</p>
          <div class="grid grid-cols-3 gap-2.5 text-center">
            <div class="bento-card p-3">
              <div class="text-[10px] font-mono-code" style="color:var(--text-soft)">Co 1 · Gemini</div>
              <div class="font-display font-bold text-base mt-1" style="color:${breakerState.gemini ? 'var(--amber)' : 'var(--emerald)'}">${breakerState.gemini ? breakerState.gemini + 's OPEN' : 'CLOSED'}</div>
            </div>
            <div class="bento-card p-3">
              <div class="text-[10px] font-mono-code" style="color:var(--text-soft)">Co 2 · Groq</div>
              <div class="font-display font-bold text-base mt-1" style="color:${breakerState.groq ? 'var(--rose)' : 'var(--emerald)'}">${breakerState.groq ? breakerState.groq + 's OPEN' : 'CLOSED'}</div>
            </div>
            <div class="bento-card p-3">
              <div class="text-[10px] font-mono-code" style="color:var(--text-soft)">Co 3 · OpenRouter</div>
              <div class="font-display font-bold text-base mt-1" style="color:${breakerState.openrouter ? 'var(--rose)' : 'var(--emerald)'}">${breakerState.openrouter ? breakerState.openrouter + 's OPEN' : 'CLOSED'}</div>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <button id="brk503" class="px-3 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer border-0" style="background:var(--amber);color:#071226;">Inject Gemini 503 (15s)</button>
            <button id="brk429" class="px-3 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer border-0" style="background:var(--cobalt);">Inject Groq 429 (60s)</button>
            <button id="brk401" class="px-3 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer border-0" style="background:var(--rose);">Inject OpenRouter 401 (600s)</button>
            <button id="brkReset" class="px-3 py-1.5 rounded-full text-xs font-semibold bento-card cursor-pointer" style="color:var(--text);">Reset All</button>
          </div>
          <div class="text-xs font-mono-code p-3 rounded-xl bg-[#080c17] text-blue-200/90">${breakerState.log}</div>`;
        root.querySelector('#brk503').addEventListener('click', () => {
          breakerState.gemini = 15;
          breakerState.log = 'HTTP 503 on gemini-3.5-flash-lite → 15s breaker, immediately rotated within Gemini to gemini-2.5-flash.';
          renderLab('breaker');
        });
        root.querySelector('#brk429').addEventListener('click', () => {
          breakerState.groq = 60;
          breakerState.log = 'HTTP 429 on Groq gpt-oss-120b → 60s breaker, failed over to Gemini/OpenRouter without burning wait time.';
          renderLab('breaker');
        });
        root.querySelector('#brk401').addEventListener('click', () => {
          breakerState.openrouter = 600;
          breakerState.log = 'HTTP 401 on OpenRouter → 600s auth breaker (0ms fast-skip). Failover priority tries Gemini before Groq.';
          renderLab('breaker');
        });
        root.querySelector('#brkReset').addEventListener('click', () => {
          breakerState = { gemini: 0, groq: 0, openrouter: 0, log: 'All 3 providers healthy (0ms overhead).' };
          renderLab('breaker');
        });
      }
    },

    verify: {
      path: 'backend/app/verifiers.py',
      code: `# Citation allowlist + [1..N] reindex + Mermaid sanitizer
def verify_citations(md: str, fetched_urls: list[str]) -> tuple[str, dict]:
    # Parses [1, 2] & [[1]], drops indices > len(fetched_urls), reindexes [1..N]
    cleaned, cited = reindex_allowlisted_citations(md, fetched_urls)
    return cleaned, {"verified": len(cited), "total": len(fetched_urls)}

def sanitize_mermaid(code: str) -> str:
    # Auto-quotes pipe labels containing ()[]{}<>:;& and darkens pastel fills
    quoted = quote_special_pipe_labels(code)
    return normalize_light_fills(quoted, fill="#141722", color="#FAFAFA")`,
      render(root) {
        root.innerHTML = `
          <h3 class="font-display font-bold text-lg">Deterministic Citation Gate &amp; Mermaid Sanitizer</h3>
          <p class="text-xs" style="color:var(--text-muted)">Edit the draft with broken citations (<code class="font-mono-code">[[2]]</code>, <code class="font-mono-code">[99]</code>) or light Mermaid fills and run the 0-LLM Python verifier.</p>
          <textarea id="verInput" rows="3" class="w-full p-3 rounded-xl text-xs font-mono-code bento-card outline-none" style="color:var(--text);">Render Free sleeps after 15m [[2]], [2], [99]. Neon gives 100 CU-hr [1].
style DB fill:#e6f4ff,stroke:#3b82f6</textarea>
          <button id="verRun" class="px-4 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer border-0" style="background:var(--cobalt);">Run Python Verifier</button>
          <div id="verOut" class="code-box text-[11px]"></div>`;
        const inp = root.querySelector('#verInput');
        const out = root.querySelector('#verOut');
        function runVerify() {
          let txt = inp.value;
          const dropped = [];
          txt = txt.replace(/\[\[(\d+)\]\]/g, '[$1]');
          txt = txt.replace(/\[(\d+)\]/g, (m, n) => {
            const num = Number(n);
            if (num < 1 || num > 2) { dropped.push(m); return ''; }
            return `[${num}]`;
          });
          txt = txt.replace(/(\[\d+\])(\s*,\s*\1)+/g, '$1');
          txt = txt.replace(/fill:#e6f4ff/gi, 'fill:#141722,color:#FAFAFA');
          out.textContent = `VERIFIED OUTPUT (100% Grounded · Dropped: ${dropped.join(', ') || 'none'}):\n${txt}`;
        }
        root.querySelector('#verRun').addEventListener('click', runVerify);
        runVerify();
      }
    },

    hitl: {
      path: 'backend/app/graph/nodes.py + main.py',
      code: `# Replay-safe LangGraph interrupt() persisted in Neon AsyncPostgresSaver
def hitl_steer_node(state: CouncilState):
    # Zero pre-interrupt side effects!
    decision = interrupt({"gate": 1, "questions": state["tradeoff_questions"]})
    return {"human_decisions": decision["answers"]}

# Gate 2: Idempotent Secret Gist write
POST /api/runs/{id}/approve  (Header: X-Idempotency-Key: uuid)`,
      render(root) {
        root.innerHTML = `
          <h3 class="font-display font-bold text-lg">Durable HITL interrupt() &amp; Gate 2 Idempotency</h3>
          <p class="text-xs" style="color:var(--text-muted)">Simulate pausing in Neon Postgres (survives Render 15m sleep) and approving Gate 2 with <code class="font-mono-code">X-Idempotency-Key</code>.</p>
          <div class="bento-card p-4 space-y-3 text-xs">
            <div class="flex items-center justify-between">
              <span class="font-mono-code" style="color:var(--sky)">CHECKPOINT STATE</span>
              <span class="chip font-mono-code" style="background:rgba(46,229,157,0.16);color:var(--emerald);">${hitlState.stage.toUpperCase()}</span>
            </div>
            <div class="flex flex-wrap gap-2">
              <button id="hitlSteer" class="px-3.5 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer border-0" style="background:var(--cobalt);">1. Resume Gate 1 (Keep-Alive Ping)</button>
              <button id="hitlApprove" class="px-3.5 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer border-0" style="background:var(--emerald);color:#071226;">2. Approve Gate 2 (Idempotent Gist)</button>
              <button id="hitlReset" class="px-3 py-1.5 rounded-full text-xs font-semibold bento-sub cursor-pointer" style="color:var(--text-muted);">Reset</button>
            </div>
            <div class="code-box text-[11px]">${
              hitlState.stage === 'paused'
                ? 'PAUSED IN NEON: thread_id saved in checkpoints. Refreshing ?run=<id> hydrates full state in 0 LLM tokens.'
                : hitlState.stage === 'judged'
                  ? 'RESUMED → neutral_judge bound to "External Keep-Alive Ping" as BINDING USER DIRECTIVE. Ready for Gate 2.'
                  : 'GATE 2 COMPLETE: X-Idempotency-Key recorded in idempotency_keys. Re-clicking Approve returns cached Gist URL with zero duplicates.'
            }</div>
          </div>`;
        root.querySelector('#hitlSteer').addEventListener('click', () => { hitlState.stage = 'judged'; renderLab('hitl'); });
        root.querySelector('#hitlApprove').addEventListener('click', () => { hitlState.stage = 'approved'; renderLab('hitl'); });
        root.querySelector('#hitlReset').addEventListener('click', () => { hitlState.stage = 'paused'; renderLab('hitl'); });
      }
    },

    ingress: {
      path: 'backend/app/auth.py',
      code: `# Cheapest-first ingress order (0.1ms -> 1ms -> Neon -> Sem(3))
1. IP Limiter:   OrderedDict sliding window (25/min, max 10k IPs, 0 DB calls)
2. HS256 JWT:    PyJWT stateless signature & exp check
3. Gate 4 Quota: idx_runs_user_day (3 free/day, bypassed by valid BYOK)
4. Sem(3):       asyncio.Semaphore(3) before SSE stream starts`,
      render(root) {
        root.innerHTML = `
          <h3 class="font-display font-bold text-lg">4-Layer Cheapest-First Request Waterfall</h3>
          <p class="text-xs" style="color:var(--text-muted)">Every request passes 4 gates ordered by latency &amp; cost so abuse never touches Neon Postgres or LLM quotas.</p>
          <div class="space-y-2.5 text-xs">
            <div class="bento-card p-3 flex justify-between items-center"><span><strong>Gate 2 · IP Limiter</strong> (OrderedDict, 25/min)</span><span class="font-mono-code" style="color:var(--emerald)">0.1 ms · 0 DB</span></div>
            <div class="bento-card p-3 flex justify-between items-center"><span><strong>Gate 3 · HS256 JWT</strong> (PyJWT stateless)</span><span class="font-mono-code" style="color:var(--emerald)">0.8 ms · 0 DB</span></div>
            <div class="bento-card p-3 flex justify-between items-center"><span><strong>Gate 4 · Daily Quota / BYOK</strong> (3/day or valid key)</span><span class="font-mono-code" style="color:var(--sky)">~12 ms · 1 Index</span></div>
            <div class="bento-card p-3 flex justify-between items-center"><span><strong>RAM Guard · asyncio.Semaphore(3)</strong> (503 on 4th)</span><span class="font-mono-code" style="color:var(--amber)">0.01 ms · 512MB Safe</span></div>
          </div>`;
      }
    }
  };

  function renderLab(key) {
    const lab = LABS[key] || LABS.sem;
    document.querySelectorAll('.lab-tab').forEach((b) => b.classList.toggle('active', b.dataset.lab === key));
    document.getElementById('labCodePath').textContent = lab.path;
    document.getElementById('labCodeBox').textContent = lab.code;
    const stage = document.getElementById('labInteractive');
    stage.innerHTML = '';
    lab.render(stage);
  }

  document.querySelectorAll('.lab-tab').forEach((btn) => {
    btn.addEventListener('click', () => renderLab(btn.dataset.lab));
  });

  document.getElementById('btnCopyLabCode').addEventListener('click', () => {
    const text = document.getElementById('labCodeBox').textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      ta.remove();
    }
    const btn = document.getElementById('btnCopyLabCode');
    btn.textContent = 'Copied ✓';
    setTimeout(() => { btn.textContent = 'Copy Code'; }, 1200);
  });
  renderLab('sem');

  // =========================================================
  // 6. ALL 10 ADRs (FILTERABLE BY v1 LIVE vs v2 COMING SOON)
  // =========================================================
  const ADRS = [
    { id: 'ADR-01', scope: 'v2', title: 'Additive Dual-Version Graph (v1 + v2)', body: 'Host both v1 and v2 lanes inside one StateGraph branched via council_version so 3-way A/B benchmarks run with zero duplicated FastAPI/checkpointer boilerplate.' },
    { id: 'ADR-02', scope: 'v2', title: 'Typed Claim Ledger Over Prose Bullets', body: 'Replace loose string lists with Claim, ClaimAttack, ClaimDefense, and ClaimRuling Pydantic models (c1..c4 vs c5..c8) to prevent parallel ID collisions.' },
    { id: 'ADR-03', scope: 'v2', title: 'Fold Position Splitting into intent_router_v2', body: 'Emit position_a & position_b inside intent_router instead of a separate node — saves 1 full LLM call and latency round-trip on every run.' },
    { id: 'ADR-04', scope: 'v2', title: 'Parallel Barrier Fan-In + 6 State Reducers', body: 'Run Advocates A & B concurrently with list-source barriers and 6 custom reducers (_merge_claims, _merge_attacks, _merge_defenses, _merge_ledger, _last_write_wins, _or_bool).' },
    { id: 'ADR-05', scope: 'v2', title: 'Anti-Sycophancy Gate & Judge Budget Reserve', body: 'Require verified URLs or concrete failure proof to accept a concede; reserve ≥1 LLM call for neutral_judge inside max_llm_calls=10.' },
    { id: 'ADR-06', scope: 'v1', title: 'Zero DB DDL Migrations via JSONB Extensibility', body: 'Persist evolving run/report fields inside existing Neon JSONB columns (config_json, payload_json, verification_summary) for instant backwards compatibility.' },
    { id: 'ADR-07', scope: 'v1', title: 'Zero-Persistence Credentials in ContextVar', body: 'Keep BYOK keys & GitHub write PATs exclusively in React memory + request-scoped Python ContextVar — never in Postgres checkpoints or localStorage.' },
    { id: 'ADR-08', scope: 'v1', title: 'Separate 503 (15s) vs 429 (60s) vs 401 (600s) Breakers', body: 'Short 15s same-provider rotation on transient 503, 60s on 429/timeout, and 600s 0ms fast-skip on bad keys (401/403/404).' },
    { id: 'ADR-09', scope: 'v1', title: 'Native Node crypto GitHub OAuth (No next-auth)', body: '4 tiny Next.js Route Handlers signing HS256 JWTs with Node built-in crypto sharing AUTH_SECRET with FastAPI — zero extra auth dependencies.' },
    { id: 'ADR-10', scope: 'v1', title: 'Dual-Layer Mermaid Sanitizer (Backend + Frontend)', body: 'Run sanitize_mermaid before both lint_mermaid and browser mermaid.render() to quote pipe labels and darken pastel fills to #141722 at 0 LLM cost.' }
  ];

  function renderAdrs(filter) {
    document.querySelectorAll('.adr-filter').forEach((b) => b.classList.toggle('active', b.dataset.filter === filter));
    const list = filter === 'all' ? ADRS : ADRS.filter((a) => a.scope === filter);
    document.getElementById('adrGrid').innerHTML = list.map((a) => `
      <div class="bento-sub p-4 space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono-code text-xs font-bold" style="color:var(--sky)">${a.id}</span>
          <span class="chip font-mono-code" style="${a.scope === 'v1' ? 'background:rgba(46,229,157,0.14);color:var(--emerald);' : 'background:rgba(255,181,71,0.16);color:var(--amber);'}">
            ${a.scope === 'v1' ? 'v1 LIVE' : 'v2 COMING SOON'}
          </span>
        </div>
        <div class="font-display font-bold text-sm">${a.title}</div>
        <p class="text-xs leading-relaxed" style="color:var(--text-muted)">${a.body}</p>
      </div>`).join('');
  }

  document.querySelectorAll('.adr-filter').forEach((btn) => {
    btn.addEventListener('click', () => renderAdrs(btn.dataset.filter));
  });
  renderAdrs('all');

  // =========================================================
  // 7. v2 ADVERSARIAL CLAIM COURT SIMULATOR (FROM PDF)
  // =========================================================
  let v2Phase = 0;
  let forceHollowConcede = true;

  function renderV2Sim() {
    document.querySelectorAll('.v2-phase-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.phase) === v2Phase));
    const stage = document.getElementById('v2SimStage');

    const phases = [
      // Phase 0: Parallel Open
      () => `
        <div class="text-xs" style="color:var(--text-muted)">
          <strong>intent_router_v2</strong> splits two mutually exclusive stances in 0 extra LLM calls. Both Advocates open in parallel with non-colliding typed claim IDs (<code class="font-mono-code">c1..c4</code> vs <code class="font-mono-code">c5..c8</code>). Hedging ("it depends") is forbidden.
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="bento-sub p-4 space-y-2" style="border-color:rgba(96,184,255,0.35)">
            <div class="flex justify-between items-center"><span class="font-display font-bold text-sm" style="color:var(--sky)">Advocate A · Co 1 (Gemini)</span><span class="chip status-open font-mono-code">c1..c2 OPEN</span></div>
            <div class="text-xs p-2.5 rounded-xl bg-black/20"><strong>c1 (blocker):</strong> Direct FastAPI + Neon Postgres handles webhook ingestion inside 512MB RAM with zero broker overhead.</div>
            <div class="text-xs p-2.5 rounded-xl bg-black/20"><strong>c2 (major):</strong> External 10-min cron ping eliminates Render Free 15-min idle cold starts at $0/mo.</div>
          </div>
          <div class="bento-sub p-4 space-y-2" style="border-color:rgba(157,123,255,0.4)">
            <div class="flex justify-between items-center"><span class="font-display font-bold text-sm" style="color:var(--violet)">Advocate B · Co 2 (Groq)</span><span class="chip status-open font-mono-code">c5..c6 OPEN</span></div>
            <div class="text-xs p-2.5 rounded-xl bg-black/20"><strong>c5 (blocker):</strong> Synchronous webhook ingestion drops bursts when upstream LLMs hit 429/timeout; a durable queue (Upstash/SQS) is mandatory.</div>
            <div class="text-xs p-2.5 rounded-xl bg-black/20"><strong>c6 (major):</strong> Free cron keep-alive pings risk Render Free 750-hr/mo cap exhaustion across multiple services.</div>
          </div>
        </div>`,

      // Phase 1: Blinded Cross-Exam
      () => `
        <div class="text-xs" style="color:var(--text-muted)">
          <strong>cross_exam_r1_a / b</strong> run in parallel, blinded to opponent provider identity. Each emits typed <code class="font-mono-code">ClaimAttack</code> objects targeting exact <code class="font-mono-code">target_claim_id</code>s plus weaponized <code class="font-mono-code">search_query</code> falsification ammo.
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div class="bento-sub p-4 space-y-2">
            <div class="font-mono-code" style="color:var(--sky)">A → attacks c5 (constraint_violation)</div>
            <p style="color:var(--text-muted)">Adding Upstash/SQS violates the strict zero-extra-infra constraint when Postgres <code class="font-mono-code">webhook_events</code> already provides durable idempotent queueing.</p>
            <div class="font-mono-code text-[11px] p-2 rounded bg-[#080c17] text-emerald-300">search_query: "Neon Postgres free tier 100 CU-hr limits"</div>
          </div>
          <div class="bento-sub p-4 space-y-2">
            <div class="font-mono-code" style="color:var(--violet)">B → attacks c2 (failure_mode)</div>
            <p style="color:var(--text-muted)">Single free Render web service gets 750 hrs/mo (31.25 days), but if a second service shares the workspace, keep-alive pings exhaust quota before month-end.</p>
            <div class="font-mono-code text-[11px] p-2 rounded bg-[#080c17] text-emerald-300">search_query: "Render free tier 750 hours 15 minute spin down"</div>
          </div>
        </div>`,

      // Phase 2: Weaponized Grounding
      () => `
        <div class="text-xs" style="color:var(--text-muted)">
          <strong>weaponized_grounding (0 LLM calls)</strong> ranks attacks by severity (<code class="font-mono-code">blocker &gt; major &gt; minor</code>), executes up to <code class="font-mono-code">max_searches=4</code> via Tavily/DDG + Jina Reader, and transitions attacked claims to <span class="chip status-challenged font-mono-code">challenged</span>.
        </div>
        <div class="bento-sub p-4 space-y-2 text-xs font-mono-code">
          <div class="flex justify-between"><span>[1] render.com/docs/free · 750 instance hrs/mo + 15m idle sleep</span><span style="color:var(--emerald)">FETCHED (cache_hit)</span></div>
          <div class="flex justify-between"><span>[2] neon.com/docs/plans · 100 CU-hrs/mo + 0.5 GB storage</span><span style="color:var(--emerald)">FETCHED (410ms)</span></div>
          <div class="pt-2 border-t text-[11px]" style="border-color:var(--border);color:var(--amber)">Claim Status Update: c1 → challenged · c2 → challenged · c5 → challenged</div>
        </div>`,

      // Phase 3: Anti-Sycophancy Eval
      () => `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs" style="color:var(--text-muted)">
            <strong>rebuttal_eval (0 LLM pure Python)</strong> enforces anti-sycophancy: a <code class="font-mono-code">concede</code> requires a verified URL or concrete failure proof, otherwise <code class="font-mono-code">sycophancy_flagged=True → deadlocked</code>!
          </div>
          <button id="toggleHollow" class="px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer border-0 text-white" style="background:${forceHollowConcede ? 'var(--rose)' : 'var(--emerald)'};color:#071226;">
            Test Hollow Concede: ${forceHollowConcede ? 'TRIGGERED' : 'EVIDENCE-BACKED'}
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div class="bento-sub p-4 space-y-2">
            <div class="flex justify-between items-center">
              <span class="font-mono-code font-bold">Claim c5 (Queue vs Postgres)</span>
              <span class="chip ${forceHollowConcede ? 'status-deadlocked' : 'status-conceded'} font-mono-code">${forceHollowConcede ? 'DEADLOCKED (SYCOPHANCY)' : 'CONCEDED'}</span>
            </div>
            <p style="color:var(--text-muted)">${
              forceHollowConcede
                ? 'Advocate B wrote "Good point, I agree with Advocate A" with 0 verified URLs → Python gate rejects hollow concession, sets sycophancy_flagged=True, and escalates c5 to Gate 1!'
                : 'Advocate B cited verified Neon [2] durability docs to formally concede c5 with evidence_urls populated.'
            }</p>
          </div>
          <div class="bento-sub p-4 space-y-2">
            <div class="flex justify-between items-center">
              <span class="font-mono-code font-bold">Budget Reserve Invariant</span>
              <span class="chip status-upheld font-mono-code">JUDGE SAFE</span>
            </div>
            <div class="code-box text-[11px]">(total_calls + active_sides + 1) &lt;= 10
# Always reserves ≥ 1 LLM call for neutral_judge</div>
          </div>
        </div>`,

      // Phase 4: Gate 1 Deadlock Tie-Breaker + 3rd-Co Judge Ruling Table & Minority Report
      () => `
        <div class="text-xs" style="color:var(--text-muted)">
          <strong>hitl_steer (Gate 1)</strong> surfaces exact deadlocked claims side-by-side (Option 1 = A, Option 2 = B). Then <strong>neutral_judge (Co 3 — excludes A &amp; B)</strong> emits the winning spec + <strong>Claim Ruling Table</strong> + <strong>Minority Report</strong>.
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div class="bento-sub p-4 space-y-2">
            <div class="font-mono-code font-bold" style="color:var(--emerald)">Judge Claim Ruling Table (Co 3 · OpenRouter)</div>
            <div class="flex justify-between py-1 border-b" style="border-color:var(--border)"><span><strong>c1</strong> · Postgres webhook ledger</span><span class="chip status-upheld font-mono-code">A · UPHELD</span></div>
            <div class="flex justify-between py-1 border-b" style="border-color:var(--border)"><span><strong>c2</strong> · 10-min external keep-alive</span><span class="chip status-upheld font-mono-code">A · UPHELD</span></div>
            <div class="flex justify-between py-1"><span><strong>c5</strong> · Separate Redis/SQS broker</span><span class="chip status-refuted font-mono-code">A · REFUTED</span></div>
          </div>
          <div class="bento-sub p-4 space-y-2" style="border-color:rgba(255,181,71,0.4)">
            <div class="font-mono-code font-bold" style="color:var(--amber)">Minority Report (Explicit Dissent)</div>
            <p style="color:var(--text-muted)">
              "Advocate B's dissent stands as a scaling trigger: if webhook volume exceeds 200 req/min or Neon CU-hours approach 80% monthly burn, decouple ingestion into an async queue before worker saturation."
            </p>
          </div>
        </div>`
    ];

    stage.innerHTML = phases[v2Phase]();
    const toggleBtn = stage.querySelector('#toggleHollow');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        forceHollowConcede = !forceHollowConcede;
        renderV2Sim();
      });
    }
  }

  document.querySelectorAll('.v2-phase-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      v2Phase = Number(btn.dataset.phase);
      renderV2Sim();
    });
  });
  document.getElementById('btnV2Prev').addEventListener('click', () => {
    v2Phase = Math.max(0, v2Phase - 1);
    renderV2Sim();
  });
  document.getElementById('btnV2Next').addEventListener('click', () => {
    v2Phase = Math.min(4, v2Phase + 1);
    renderV2Sim();
  });
  document.getElementById('btnV2Reset').addEventListener('click', () => {
    v2Phase = 0;
    forceHollowConcede = true;
    renderV2Sim();
  });
  renderV2Sim();

  // =========================================================
  // 8. DETERMINISTIC PAGE CONTROLLER (EXPOSED FOR CO-PILOT)
  // =========================================================
  let tourTimer = null;
  let tourActive = false;
  let tourEndCb = null;

  function highlightElement(selector) {
    const el = document.querySelector(selector);
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const inView = rect.top >= 0 && rect.bottom <= window.innerHeight;
    if (!inView) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    el.classList.remove('copilot-highlight');
    void el.offsetWidth;
    el.classList.add('copilot-highlight');
    setTimeout(() => el.classList.remove('copilot-highlight'), 2000);
    return true;
  }

  function stopGuidedTour(reason) {
    if (tourTimer) {
      clearTimeout(tourTimer);
      tourTimer = null;
    }
    if (!tourActive) return;
    tourActive = false;
    window.removeEventListener('wheel', onUserInterruptTour);
    window.removeEventListener('touchmove', onUserInterruptTour);
    if (typeof tourEndCb === 'function') {
      const cb = tourEndCb;
      tourEndCb = null;
      cb(reason || 'stopped');
    }
  }

  function onUserInterruptTour() {
    stopGuidedTour('interrupted');
  }

  function runGuidedTour(onStep, onEnd) {
    stopGuidedTour('restarted');
    const steps = [
      { viewId: 'overview', selector: '#demoSection', caption: 'Overview: 91.3s CouncilExec launch demo & architecture quiz.' },
      { viewId: 'hld', selector: '#hldSvg', caption: 'v1 HLD Graph: Next.js 16 Studio, FastAPI + LangGraph, and Neon Postgres.' },
      { viewId: 'labs', selector: '#labInteractive', caption: '6 Concept Labs: Semaphore OOM guard, OAuth, Circuit Breakers & HITL.' },
      { viewId: 'tradeoffs', selector: '#adrGrid', caption: 'Trade-offs: 10 Architecture Decision Records (v1 live vs v2 upcoming).' },
      { viewId: 'v2', selector: '#v2SimStage', caption: 'v2 Coming Soon: Adversarial Claim Court with anti-sycophancy gate.' }
    ];
    tourActive = true;
    tourEndCb = onEnd || null;
    window.addEventListener('wheel', onUserInterruptTour, { passive: true, once: true });
    window.addEventListener('touchmove', onUserInterruptTour, { passive: true, once: true });

    let idx = 0;
    function nextStep() {
      if (!tourActive) return;
      if (idx >= steps.length) {
        stopGuidedTour('completed');
        return;
      }
      const step = steps[idx++];
      switchView(step.viewId);
      highlightElement(step.selector);
      if (typeof onStep === 'function') onStep(step, idx, steps.length);
      tourTimer = setTimeout(nextStep, 3200);
    }
    nextStep();
  }

  function configureSemaphore(opts = {}) {
    switchView('labs');
    renderLab('sem');
    if (opts.reset) {
      semState = { active: 2, rejected: 0, guardOn: true, crashed: false, limit: 3 };
    }
    if (typeof opts.limit === 'number' && Number.isFinite(opts.limit)) {
      semState.limit = Math.max(1, Math.min(10, Math.round(opts.limit)));
    }
    if (typeof opts.guardOn === 'boolean') {
      semState.guardOn = opts.guardOn;
      semState.crashed = false;
    }
    renderLab('sem');
    highlightElement('#labInteractive');

    const runs = typeof opts.addRuns === 'number' ? Math.max(0, Math.min(8, Math.round(opts.addRuns))) : 0;
    if (runs === 0) return Promise.resolve({ ...semState });

    return new Promise((resolve) => {
      let remaining = runs;
      function stepAdd() {
        if (remaining <= 0) {
          resolve({ ...semState });
          return;
        }
        remaining -= 1;
        const btn = document.getElementById('semAdd');
        if (btn) btn.click();
        if (remaining > 0) {
          setTimeout(stepAdd, 400);
        } else {
          resolve({ ...semState });
        }
      }
      setTimeout(stepAdd, 400);
    });
  }

  window.powController = {
    switchView: (viewId) => {
      switchView(viewId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    openLab: (labKey) => {
      switchView('labs');
      renderLab(labKey);
      highlightElement('#labInteractive');
    },
    configureSemaphore,
    highlightElement,
    runGuidedTour,
    stopGuidedTour,
    isTourActive: () => tourActive
  };
})();
