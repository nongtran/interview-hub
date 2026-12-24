import type { SystemDesignDiagramSpec } from "./systemDesignTypes";

export const GENAI_DIAGRAMS_PART_1: SystemDesignDiagramSpec[] = [
  // ===================== L1: LLM INFERENCE & RESILIENT GATEWAY =====================
  {
    id: "lesson-genai-fundamentals-llm",
    badge: "Foundations • Inference & Streaming",
    title: "LLM Inference Pipeline (Prefill/Decode), SSE Streaming & Provider Resilience",
    caption:
      "Keep LLM I/O strictly outside @Transactional DB boundaries; stream tokens over SSE at TTFT (~350ms), bound sampling/maxTokens, and protect upstream calls with 429 backoff + fallback routing.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Client */}
        <rect x="16" y="34" width="110" height="72" rx="9" fill="#11192d" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="71" y="56" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          CLIENT
        </text>
        <text x="71" y="74" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="700">
          Browser / App
        </text>
        <text x="71" y="92" textAnchor="middle" fill="#94a3b8" fontSize="8.6">
          SSE Token Stream
        </text>

        <line x1="126" y1="62" x2="164" y2="62" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />
        <line x1="164" y1="80" x2="126" y2="80" stroke="#34d399" strokeWidth="1.6" strokeDasharray="4 3" markerEnd={m.green} />

        {/* Spring Boot Gateway */}
        <rect x="168" y="20" width="176" height="100" rx="9" fill="#111e38" stroke="#a78bfa" strokeWidth="1.7" />
        <text x="256" y="40" textAnchor="middle" fill="#c4b5fd" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          SPRING BOOT API
        </text>
        <text x="256" y="59" textAnchor="middle" fill="#f8fafc" fontSize="10.8" fontWeight="700">
          ChatClient + Resilience
        </text>
        <text x="256" y="77" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          • Flux&lt;ServerSentEvent&gt;
        </text>
        <text x="256" y="92" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          • Timeout + 429 Backoff
        </text>
        <text x="256" y="107" textAnchor="middle" fill="#fcd34d" fontSize="8.4" fontWeight="700">
          Outside @Transactional!
        </text>

        {/* Primary & Fallback arrows */}
        <line x1="344" y1="54" x2="394" y2="54" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />
        <line x1="344" y1="96" x2="394" y2="148" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4 3" markerEnd={m.amber} />
        <text x="369" y="138" textAnchor="middle" fill="#fcd34d" fontSize="8" fontWeight="700">
          429/503
        </text>

        {/* Primary LLM Engine Box */}
        <rect x="398" y="14" width="346" height="108" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="571" y="33" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          PRIMARY LLM INFERENCE ENGINE (OPENAI / GEMINI)
        </text>

        <rect x="412" y="44" width="94" height="64" rx="7" fill="#171d38" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="459" y="62" textAnchor="middle" fill="#c4b5fd" fontSize="9.2" fontWeight="800">
          1. BPE
        </text>
        <text x="459" y="77" textAnchor="middle" fill="#f8fafc" fontSize="9" fontWeight="700">
          Tokenizer
        </text>
        <text x="459" y="94" textAnchor="middle" fill="#94a3b8" fontSize="8">
          ~4 chars/tok
        </text>

        <line x1="506" y1="76" x2="522" y2="76" stroke="#38bdf8" strokeWidth="1.4" markerEnd={m.sky} />

        <rect x="526" y="44" width="100" height="64" rx="7" fill="#0d2320" stroke="#34d399" strokeWidth="1.3" />
        <text x="576" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="9.2" fontWeight="800">
          2. Prefill
        </text>
        <text x="576" y="77" textAnchor="middle" fill="#f8fafc" fontSize="9" fontWeight="700">
          KV Cache Fill
        </text>
        <text x="576" y="94" textAnchor="middle" fill="#94a3b8" fontSize="8">
          Sets TTFT
        </text>

        <line x1="626" y1="76" x2="642" y2="76" stroke="#34d399" strokeWidth="1.4" markerEnd={m.green} />

        <rect x="646" y="44" width="86" height="64" rx="7" fill="#211226" stroke="#f472b6" strokeWidth="1.3" />
        <text x="689" y="62" textAnchor="middle" fill="#f9a8d4" fontSize="9.2" fontWeight="800">
          3. Decode
        </text>
        <text x="689" y="77" textAnchor="middle" fill="#f8fafc" fontSize="9" fontWeight="700">
          temp / top_p
        </text>
        <text x="689" y="94" textAnchor="middle" fill="#94a3b8" fontSize="8">
          Sets TPOT
        </text>

        {/* Fallback Model */}
        <rect x="398" y="136" width="346" height="44" rx="8" fill="#1f1a0d" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="571" y="155" textAnchor="middle" fill="#fcd34d" fontSize="9.8" fontWeight="800">
          FALLBACK PROVIDER (Secondary Cloud Model or Local Ollama)
        </text>
        <text x="571" y="170" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          Absorbs upstream rate-limit spikes &amp; regional outages gracefully
        </text>

        {/* Bottom Invariants Strip */}
        <rect x="16" y="200" width="728" height="90" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="380" y="220" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          PRODUCTION LATENCY &amp; ECONOMICS INVARIANTS
        </text>

        <rect x="32" y="232" width="218" height="46" rx="7" fill="#11192d" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="141" y="250" textAnchor="middle" fill="#7dd3fc" fontSize="9.4" fontWeight="800">
          Prefill vs. Decode Physics
        </text>
        <text x="141" y="266" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          Output tokens cost 3x–5x more than input
        </text>

        <rect x="271" y="232" width="218" height="46" rx="7" fill="#11192d" stroke="#34d399" strokeWidth="1.2" />
        <text x="380" y="250" textAnchor="middle" fill="#6ee7b7" fontSize="9.4" fontWeight="800">
          Sampling &amp; Bounds
        </text>
        <text x="380" y="266" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          temp 0.0–0.2 for JSON • always cap maxTokens
        </text>

        <rect x="510" y="232" width="218" height="46" rx="7" fill="#11192d" stroke="#f472b6" strokeWidth="1.2" />
        <text x="619" y="250" textAnchor="middle" fill="#f9a8d4" fontSize="9.4" fontWeight="800">
          DB Pool Isolation
        </text>
        <text x="619" y="266" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          Short DB tx -&gt; LLM call -&gt; Short DB tx
        </text>
      </g>
    ),
  },

  // ===================== L2: SPRING AI CHATCLIENT & ADVISORS =====================
  {
    id: "lesson-genai-spring-ai-advisors",
    badge: "Spring AI Core • Advisor Chain",
    title: "Spring AI ChatClient & Ordered Around-Advisor Interceptor Pipeline",
    caption:
      "CallAdvisor and StreamAdvisor execute in ascending getOrder() on inbound requests and unwind in reverse on outbound responses—rejecting unsafe/over-budget calls before RAG or LLM spend.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Caller */}
        <rect x="14" y="42" width="96" height="86" rx="9" fill="#11192d" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="62" y="65" textAnchor="middle" fill="#7dd3fc" fontSize="9.2" fontWeight="800" fontFamily="monospace">
          @SERVICE
        </text>
        <text x="62" y="84" textAnchor="middle" fill="#f8fafc" fontSize="10.2" fontWeight="700">
          ChatClient
        </text>
        <text x="62" y="100" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          .prompt()
        </text>
        <text x="62" y="114" textAnchor="middle" fill="#94a3b8" fontSize="8">
          + advisor params
        </text>

        <line x1="110" y1="74" x2="138" y2="74" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />
        <line x1="138" y1="100" x2="110" y2="100" stroke="#34d399" strokeWidth="1.6" strokeDasharray="4 3" markerEnd={m.green} />

        {/* Advisor Chain Container */}
        <rect x="142" y="18" width="466" height="142" rx="10" fill="#0f172a" stroke="#a78bfa" strokeWidth="1.5" strokeDasharray="5 3" />
        <text x="375" y="36" textAnchor="middle" fill="#c4b5fd" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          ORDERED CALLADVISOR / STREAMADVISOR CHAIN (INBOUND -&gt; / &lt;- UNWIND)
        </text>

        {/* Advisor 1 */}
        <rect x="154" y="48" width="100" height="96" rx="8" fill="#211226" stroke="#f472b6" strokeWidth="1.5" />
        <text x="204" y="66" textAnchor="middle" fill="#f9a8d4" fontSize="8.5" fontWeight="800" fontFamily="monospace">
          ORDER 0
        </text>
        <text x="204" y="84" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="700">
          SafeGuard &amp;
        </text>
        <text x="204" y="98" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="700">
          Token Quota
        </text>
        <text x="204" y="116" textAnchor="middle" fill="#cbd5e1" fontSize="7.8">
          Fail-fast before
        </text>
        <text x="204" y="129" textAnchor="middle" fill="#cbd5e1" fontSize="7.8">
          RAG / LLM spend
        </text>

        <line x1="254" y1="84" x2="270" y2="84" stroke="#38bdf8" strokeWidth="1.5" markerEnd={m.sky} />
        <line x1="270" y1="108" x2="254" y2="108" stroke="#34d399" strokeWidth="1.5" strokeDasharray="3 2" markerEnd={m.green} />

        {/* Advisor 2 */}
        <rect x="274" y="48" width="100" height="96" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="324" y="66" textAnchor="middle" fill="#c4b5fd" fontSize="8.5" fontWeight="800" fontFamily="monospace">
          ORDER 100
        </text>
        <text x="324" y="84" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="700">
          ChatMemory
        </text>
        <text x="324" y="98" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="700">
          Advisor
        </text>
        <text x="324" y="116" textAnchor="middle" fill="#cbd5e1" fontSize="7.8">
          Load history -&gt;
        </text>
        <text x="324" y="129" textAnchor="middle" fill="#cbd5e1" fontSize="7.8">
          &lt;- Save reply
        </text>

        <line x1="374" y1="84" x2="390" y2="84" stroke="#38bdf8" strokeWidth="1.5" markerEnd={m.sky} />
        <line x1="390" y1="108" x2="374" y2="108" stroke="#34d399" strokeWidth="1.5" strokeDasharray="3 2" markerEnd={m.green} />

        {/* Advisor 3 */}
        <rect x="394" y="48" width="100" height="96" rx="8" fill="#0d2320" stroke="#34d399" strokeWidth="1.5" />
        <text x="444" y="66" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontWeight="800" fontFamily="monospace">
          ORDER 200
        </text>
        <text x="444" y="84" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="700">
          RAG Retrieval
        </text>
        <text x="444" y="98" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="700">
          Advisor
        </text>
        <text x="444" y="116" textAnchor="middle" fill="#cbd5e1" fontSize="7.8">
          Query pgvector
        </text>
        <text x="444" y="129" textAnchor="middle" fill="#cbd5e1" fontSize="7.8">
          Inject chunks
        </text>

        <line x1="494" y1="84" x2="510" y2="84" stroke="#38bdf8" strokeWidth="1.5" markerEnd={m.sky} />
        <line x1="510" y1="108" x2="494" y2="108" stroke="#34d399" strokeWidth="1.5" strokeDasharray="3 2" markerEnd={m.green} />

        {/* Advisor 4 */}
        <rect x="514" y="48" width="82" height="96" rx="8" fill="#1f1a0d" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="555" y="66" textAnchor="middle" fill="#fcd34d" fontSize="8.5" fontWeight="800" fontFamily="monospace">
          ORDER 300
        </text>
        <text x="555" y="84" textAnchor="middle" fill="#f8fafc" fontSize="9.4" fontWeight="700">
          Audit &amp;
        </text>
        <text x="555" y="98" textAnchor="middle" fill="#f8fafc" fontSize="9.4" fontWeight="700">
          Logger
        </text>
        <text x="555" y="116" textAnchor="middle" fill="#cbd5e1" fontSize="7.8">
          Record usage
        </text>
        <text x="555" y="129" textAnchor="middle" fill="#cbd5e1" fontSize="7.8">
          &amp; latency
        </text>

        <line x1="608" y1="84" x2="632" y2="84" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />
        <line x1="632" y1="108" x2="608" y2="108" stroke="#34d399" strokeWidth="1.6" strokeDasharray="4 3" markerEnd={m.green} />

        {/* ChatModel Provider */}
        <rect x="636" y="42" width="110" height="86" rx="9" fill="#111e38" stroke="#38bdf8" strokeWidth="1.7" />
        <text x="691" y="64" textAnchor="middle" fill="#7dd3fc" fontSize="9" fontWeight="800" fontFamily="monospace">
          CHATMODEL SPI
        </text>
        <text x="691" y="83" textAnchor="middle" fill="#f8fafc" fontSize="10.2" fontWeight="700">
          LLM Provider
        </text>
        <text x="691" y="100" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          OpenAI / Gemini
        </text>
        <text x="691" y="114" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          Anthropic / Ollama
        </text>

        {/* Bottom Context Map */}
        <rect x="14" y="182" width="732" height="106" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="380" y="203" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          PER-REQUEST ADVISOR CONTEXT (STATELESS SINGLETON SAFETY)
        </text>

        <rect x="30" y="216" width="222" height="58" rx="8" fill="#11192d" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="141" y="236" textAnchor="middle" fill="#c4b5fd" fontSize="9.4" fontWeight="800">
          request.context() Map
        </text>
        <text x="141" y="253" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          tenant_id • CONVERSATION_ID
        </text>
        <text x="141" y="266" textAnchor="middle" fill="#94a3b8" fontSize="8">
          Isolated per call — never mutable bean fields
        </text>

        <rect x="269" y="216" width="222" height="58" rx="8" fill="#11192d" stroke="#34d399" strokeWidth="1.3" />
        <text x="380" y="236" textAnchor="middle" fill="#6ee7b7" fontSize="9.4" fontWeight="800">
          Multi-Model @Qualifier Beans
        </text>
        <text x="380" y="253" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          fastRouterClient (Ollama/Flash)
        </text>
        <text x="380" y="266" textAnchor="middle" fill="#94a3b8" fontSize="8">
          supportChatClient (Flagship ChatModel)
        </text>

        <rect x="508" y="216" width="222" height="58" rx="8" fill="#11192d" stroke="#fbbf24" strokeWidth="1.3" />
        <text x="619" y="236" textAnchor="middle" fill="#fcd34d" fontSize="9.4" fontWeight="800">
          Response Metadata Unwind
        </text>
        <text x="619" y="253" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          Usage (prompt/completion tokens)
        </text>
        <text x="619" y="266" textAnchor="middle" fill="#94a3b8" fontSize="8">
          Recorded cleanly on reverse chain pass
        </text>
      </g>
    ),
  },

  // ===================== L3: PROMPTING & STRUCTURED OUTPUTS =====================
  {
    id: "lesson-genai-prompting-structured",
    badge: "Prompting • Structured Outputs",
    title: "Prefix-Cached Prompt Anatomy & Type-Safe Java Record Output Pipeline",
    caption:
      "Place static instructions & few-shot examples first to maximize Prompt Prefix Cache hits; constrain decode via JSON Schema, bind to a Java 21 record with reasoning-before-decision, and validate domain invariants.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Prompt Assembly Stack */}
        <rect x="16" y="18" width="236" height="176" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="134" y="38" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          VERSIONED .ST PROMPT STACK
        </text>

        <rect x="28" y="48" width="212" height="44" rx="7" fill="#0d2320" stroke="#34d399" strokeWidth="1.4" />
        <text x="134" y="65" textAnchor="middle" fill="#6ee7b7" fontSize="9.2" fontWeight="800">
          1. Static System + Few-Shot
        </text>
        <text x="134" y="81" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          Byte-identical prefix -&gt; 50–90% Cache Hit
        </text>

        <rect x="28" y="100" width="212" height="36" rx="7" fill="#171d38" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="134" y="116" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="800">
          2. JSON Schema Contract
        </text>
        <text x="134" y="130" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          evidenceSummary -&gt; priority -&gt; queue
        </text>

        <rect x="28" y="144" width="212" height="38" rx="7" fill="#1f1a0d" stroke="#fbbf24" strokeWidth="1.3" />
        <text x="134" y="160" textAnchor="middle" fill="#fcd34d" fontSize="9" fontWeight="800">
          3. Dynamic Fenced User Input
        </text>
        <text x="134" y="174" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          &lt;ticket&gt;...&lt;/ticket&gt; (placed LAST)
        </text>

        <line x1="252" y1="106" x2="286" y2="106" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        {/* Constrained Decode */}
        <rect x="290" y="56" width="138" height="100" rx="9" fill="#111e38" stroke="#a78bfa" strokeWidth="1.7" />
        <text x="359" y="77" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="800" fontFamily="monospace">
          CONSTRAINED DECODE
        </text>
        <text x="359" y="97" textAnchor="middle" fill="#f8fafc" fontSize="10.2" fontWeight="700">
          Native JSON Schema
        </text>
        <text x="359" y="115" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          Token masking guarantees
        </text>
        <text x="359" y="129" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          valid JSON syntax
        </text>
        <text x="359" y="145" textAnchor="middle" fill="#6ee7b7" fontSize="8.2" fontWeight="700">
          BeanOutputConverter
        </text>

        <line x1="428" y1="106" x2="460" y2="106" stroke="#a78bfa" strokeWidth="1.7" markerEnd={m.violet} />

        {/* Validation Gate */}
        <rect x="464" y="56" width="134" height="100" rx="9" fill="#1f1a0d" stroke="#fbbf24" strokeWidth="1.6" />
        <text x="531" y="77" textAnchor="middle" fill="#fcd34d" fontSize="9" fontWeight="800" fontFamily="monospace">
          VALIDATION GATE
        </text>
        <text x="531" y="97" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          Jakarta + Domain
        </text>
        <text x="531" y="115" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          • @NotNull / @Min/@Max
        </text>
        <text x="531" y="129" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          • Allowed Queue / DB SKU
        </text>
        <text x="531" y="145" textAnchor="middle" fill="#f9a8d4" fontSize="8.1">
          Fail -&gt; Repair (max 2)
        </text>

        {/* Retry loop arrow */}
        <path
          d="M 531 156 L 531 186 L 359 186 L 359 160"
          fill="none"
          stroke="#f472b6"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          markerEnd={m.pink}
        />
        <text x="445" y="180" textAnchor="middle" fill="#f9a8d4" fontSize="8" fontWeight="700">
          Validation error feedback
        </text>

        <line x1="598" y1="106" x2="626" y2="106" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />

        {/* Java 21 Record */}
        <rect x="630" y="56" width="114" height="100" rx="9" fill="#0d2320" stroke="#34d399" strokeWidth="1.7" />
        <text x="687" y="77" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontWeight="800" fontFamily="monospace">
          TYPED OUTPUT
        </text>
        <text x="687" y="97" textAnchor="middle" fill="#f8fafc" fontSize="10.2" fontWeight="700">
          Java 21 Record
        </text>
        <text x="687" y="115" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          TicketTriage
        </text>
        <text x="687" y="130" textAnchor="middle" fill="#94a3b8" fontSize="8">
          Immutable &amp; Safe
        </text>
        <text x="687" y="145" textAnchor="middle" fill="#6ee7b7" fontSize="8" fontWeight="700">
          .entity(Class)
        </text>

        {/* Bottom CoT Field Order Callout */}
        <rect x="16" y="212" width="728" height="76" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="380" y="232" textAnchor="middle" fill="#94a3b8" fontSize="9.2" fontWeight="800" fontFamily="monospace">
          WHY FIELD ORDER MATTERS IN AUTOREGRESSIVE STRUCTURED OUTPUTS
        </text>
        <rect x="34" y="244" width="332" height="32" rx="6" fill="#0d2320" stroke="#34d399" strokeWidth="1.2" />
        <text x="200" y="264" textAnchor="middle" fill="#6ee7b7" fontSize="8.8" fontWeight="700">
          GOOD: {`{ "evidenceSummary": "...", "priority": "P1_OUTAGE" }`}
        </text>
        <rect x="394" y="244" width="332" height="32" rx="6" fill="#211226" stroke="#f472b6" strokeWidth="1.2" />
        <text x="560" y="264" textAnchor="middle" fill="#f9a8d4" fontSize="8.8" fontWeight="700">
          BAD: {`{ "priority": "P1_OUTAGE", "evidenceSummary": "..." }`}
        </text>
      </g>
    ),
  },

  // ===================== L4: EMBEDDINGS & VECTOR DATABASES =====================
  {
    id: "lesson-genai-embeddings-vectordb",
    badge: "Retrieval Core • HNSW & Hybrid RRF",
    title: "PostgreSQL pgvector HNSW Multi-Layer Graph + Hybrid BM25 Reciprocal Rank Fusion",
    caption:
      "Combine dense semantic embeddings (pgvector HNSW with iterative_scan for tenant pre-filtering) and lexical tsvector/BM25 keyword search via RRF so both concepts and exact codes (ERR_4091) hit top-K.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* User Query */}
        <rect x="14" y="74" width="110" height="74" rx="9" fill="#11192d" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="69" y="96" textAnchor="middle" fill="#7dd3fc" fontSize="9" fontWeight="800" fontFamily="monospace">
          USER QUERY
        </text>
        <text x="69" y="114" textAnchor="middle" fill="#f8fafc" fontSize="9.6" fontWeight="700">
          &ldquo;ERR_4091 billing&rdquo;
        </text>
        <text x="69" y="132" textAnchor="middle" fill="#fcd34d" fontSize="8.2" fontWeight="700">
          tenantId = acme
        </text>

        {/* Split to Dense & Lexical */}
        <line x1="124" y1="96" x2="164" y2="62" stroke="#a78bfa" strokeWidth="1.6" markerEnd={m.violet} />
        <line x1="124" y1="126" x2="164" y2="166" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        {/* Dense Branch: EmbeddingModel */}
        <rect x="168" y="26" width="126" height="68" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="231" y="46" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="800" fontFamily="monospace">
          EMBEDDINGMODEL
        </text>
        <text x="231" y="64" textAnchor="middle" fill="#f8fafc" fontSize="9.6" fontWeight="700">
          Dense Vector
        </text>
        <text x="231" y="80" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          float16 / 1536-d
        </text>

        <line x1="294" y1="60" x2="324" y2="60" stroke="#a78bfa" strokeWidth="1.6" markerEnd={m.violet} />

        {/* HNSW Box */}
        <rect x="328" y="18" width="212" height="92" rx="9" fill="#111e38" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="434" y="37" textAnchor="middle" fill="#7dd3fc" fontSize="9.2" fontWeight="800" fontFamily="monospace">
          PGVECTOR HNSW GRAPH
        </text>
        <text x="434" y="55" textAnchor="middle" fill="#f8fafc" fontSize="9.6" fontWeight="700">
          Layer 2 (Express) -&gt; Layer 0 (Local)
        </text>
        <text x="434" y="72" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          Cosine / Inner Product • O(log N)
        </text>
        <text x="434" y="89" textAnchor="middle" fill="#fcd34d" fontSize="8.3" fontWeight="700">
          iterative_scan = relaxed_order
        </text>
        <text x="434" y="102" textAnchor="middle" fill="#94a3b8" fontSize="7.8">
          Prevents tenant filter recall collapse
        </text>

        {/* Lexical Branch: tsvector / BM25 */}
        <rect x="168" y="132" width="372" height="68" rx="9" fill="#0d2320" stroke="#34d399" strokeWidth="1.5" />
        <text x="354" y="152" textAnchor="middle" fill="#6ee7b7" fontSize="9.2" fontWeight="800" fontFamily="monospace">
          POSTGRESQL LEXICAL SEARCH (TSVECTOR + GIN / BM25)
        </text>
        <text x="354" y="170" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontWeight="700">
          Exact Keyword &amp; Identifier Match (ERR_4091, SKU-99812)
        </text>
        <text x="354" y="187" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          Same ACID transaction &amp; WHERE tenant_id = &apos;acme&apos; AND access_role IN (...)
        </text>

        {/* Merge to RRF */}
        <line x1="540" y1="64" x2="584" y2="96" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />
        <line x1="540" y1="166" x2="584" y2="128" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        {/* RRF Fusion */}
        <rect x="588" y="64" width="156" height="96" rx="10" fill="#211226" stroke="#f472b6" strokeWidth="1.7" />
        <text x="666" y="85" textAnchor="middle" fill="#f9a8d4" fontSize="9.2" fontWeight="800" fontFamily="monospace">
          HYBRID FUSION
        </text>
        <text x="666" y="104" textAnchor="middle" fill="#f8fafc" fontSize="10.4" fontWeight="700">
          Reciprocal Rank
        </text>
        <text x="666" y="119" textAnchor="middle" fill="#f8fafc" fontSize="10.4" fontWeight="700">
          Fusion (RRF)
        </text>
        <text x="666" y="137" textAnchor="middle" fill="#fcd34d" fontSize="8.5" fontFamily="monospace">
          score = Σ 1/(60 + rank)
        </text>
        <text x="666" y="151" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Top-20 -&gt; Reranker
        </text>

        {/* Bottom Scaling Trade-Off Strip */}
        <rect x="14" y="218" width="730" height="72" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="380" y="238" textAnchor="middle" fill="#94a3b8" fontSize="9.2" fontWeight="800" fontFamily="monospace">
          VECTOR STORE SIZING &amp; UPGRADE INVARIANTS
        </text>
        <text x="196" y="259" textAnchor="middle" fill="#7dd3fc" fontSize="8.8" fontWeight="700">
          &lt; 20M vectors: PostgreSQL pgvector (ACID + SQL ACLs)
        </text>
        <text x="196" y="275" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          Use halfvec / 768-d Matryoshka to cut HNSW RAM 50–75%
        </text>
        <line x1="380" y1="246" x2="380" y2="280" stroke="#334155" strokeWidth="1.2" />
        <text x="562" y="259" textAnchor="middle" fill="#fcd34d" fontSize="8.8" fontWeight="700">
          50M+ vectors: Dedicated Qdrant / Milvus / Pinecone
        </text>
        <text x="562" y="275" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          Never mix embeddings from different models in one index
        </text>
      </g>
    ),
  },
];
