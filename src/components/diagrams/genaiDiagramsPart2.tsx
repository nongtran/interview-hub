import type { SystemDesignDiagramSpec } from "./systemDesignTypes";

export const GENAI_DIAGRAMS_PART_2: SystemDesignDiagramSpec[] = [
  // ===================== L5: RAG ETL & ONLINE QUERY PIPELINE =====================
  {
    id: "lesson-genai-rag-ingestion-chunking",
    badge: "RAG Pipeline • Two-Plane Architecture",
    title: "Decoupled Offline Idempotent ETL & Online RetrievalAugmentationAdvisor Pipeline",
    caption:
      "Separate offline incremental ingestion (parse -> structure/parent-child split -> atomic sourceId replace) from online query handling (rewrite follow-ups -> hybrid retrieve -> cross-encoder rerank -> grounded generate).",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* TOP PLANE: OFFLINE ETL */}
        <rect x="14" y="14" width="732" height="122" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="380" y="33" textAnchor="middle" fill="#fcd34d" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          OFFLINE INGESTION PLANE (SPRING AI ETL — EVENT-DRIVEN / IDEMPOTENT)
        </text>

        <rect x="28" y="46" width="144" height="76" rx="8" fill="#11192d" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="100" y="65" textAnchor="middle" fill="#7dd3fc" fontSize="9" fontWeight="800">
          1. DocumentReader
        </text>
        <text x="100" y="82" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          PDF / MD / Wiki
        </text>
        <text x="100" y="99" textAnchor="middle" fill="#94a3b8" fontSize="8">
          Layout &amp; table aware
        </text>
        <text x="100" y="112" textAnchor="middle" fill="#94a3b8" fontSize="8">
          contentHash diff
        </text>

        <line x1="172" y1="84" x2="196" y2="84" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />

        <rect x="200" y="46" width="166" height="76" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="283" y="65" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="800">
          2. DocumentTransformer
        </text>
        <text x="283" y="82" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          Parent-Child / Semantic
        </text>
        <text x="283" y="99" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          250-tok child -&gt; 1k parent
        </text>
        <text x="283" y="112" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Heading breadcrumb prefix
        </text>

        <line x1="366" y1="84" x2="390" y2="84" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />

        <rect x="394" y="46" width="154" height="76" rx="8" fill="#1f1a0d" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="471" y="65" textAnchor="middle" fill="#fcd34d" fontSize="9" fontWeight="800">
          3. Metadata Stamp
        </text>
        <text x="471" y="82" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          Governance &amp; ACLs
        </text>
        <text x="471" y="99" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          sourceId • tenantId
        </text>
        <text x="471" y="112" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          accessRole • updatedAt
        </text>

        <line x1="548" y1="84" x2="572" y2="84" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="576" y="46" width="156" height="76" rx="8" fill="#0d2320" stroke="#34d399" strokeWidth="1.5" />
        <text x="654" y="65" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontWeight="800">
          4. VectorStore Writer
        </text>
        <text x="654" y="82" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          Idempotent Upsert
        </text>
        <text x="654" y="99" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Delete stale sourceId
        </text>
        <text x="654" y="112" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Batch embed -&gt; pgvector
        </text>

        {/* BOTTOM PLANE: ONLINE QUERY */}
        <rect x="14" y="156" width="732" height="134" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="380" y="176" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          ONLINE QUERY PLANE (RETRIEVALAUGMENTATIONADVISOR — SUB-SECOND RETRIEVAL)
        </text>

        <rect x="28" y="190" width="144" height="86" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="100" y="210" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="800">
          1. Query Rewrite
        </text>
        <text x="100" y="228" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          Resolve Pronouns
        </text>
        <text x="100" y="245" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          &ldquo;Cost for it?&rdquo; -&gt;
        </text>
        <text x="100" y="259" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          &ldquo;Pro tier pricing&rdquo;
        </text>

        <line x1="172" y1="233" x2="196" y2="233" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        <rect x="200" y="190" width="166" height="86" rx="8" fill="#111e38" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="283" y="210" textAnchor="middle" fill="#7dd3fc" fontSize="9" fontWeight="800">
          2. Hybrid Retrieve
        </text>
        <text x="283" y="228" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          Top-20 Candidates
        </text>
        <text x="283" y="245" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          pgvector HNSW + BM25
        </text>
        <text x="283" y="259" textAnchor="middle" fill="#fcd34d" fontSize="8" fontWeight="700">
          Tenant + ACL Pre-Filter
        </text>

        <line x1="366" y1="233" x2="390" y2="233" stroke="#f472b6" strokeWidth="1.6" markerEnd={m.pink} />

        <rect x="394" y="190" width="154" height="86" rx="8" fill="#211226" stroke="#f472b6" strokeWidth="1.4" />
        <text x="471" y="210" textAnchor="middle" fill="#f9a8d4" fontSize="9" fontWeight="800">
          3. Cross-Encoder
        </text>
        <text x="471" y="228" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          Rerank Top-20 -&gt; 5
        </text>
        <text x="471" y="245" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Joint (query, chunk)
        </text>
        <text x="471" y="259" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          + Expand to Parent block
        </text>

        <line x1="548" y1="233" x2="572" y2="233" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="576" y="190" width="156" height="86" rx="8" fill="#0d2320" stroke="#34d399" strokeWidth="1.5" />
        <text x="654" y="210" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontWeight="800">
          4. Grounded Answer
        </text>
        <text x="654" y="228" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          Strict Citations
        </text>
        <text x="654" y="245" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          allowEmptyContext=false
        </text>
        <text x="654" y="259" textAnchor="middle" fill="#6ee7b7" fontSize="8" fontWeight="700">
          Abstains if ungrounded
        </text>
      </g>
    ),
  },

  // ===================== L6: CHAT MEMORY, TOOL CALLING & MCP =====================
  {
    id: "lesson-genai-memory-tools-mcp",
    badge: "Stateful & Tools • Memory + MCP",
    title: "Multi-Pod Chat Memory, Server-Secured @Tool Execution & MCP Topology",
    caption:
      "Externalize chat memory to PostgreSQL (JdbcChatMemoryRepository), enforce user/tenant identity out-of-band via ToolContext (never LLM-supplied @ToolParam), and connect external systems via Spring AI MCP Client.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Spring Boot Host */}
        <rect x="14" y="16" width="444" height="272" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="236" y="36" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          SPRING BOOT AI HOST (STATELESS HORIZONTAL K8S PODS)
        </text>

        {/* Security Context */}
        <rect x="28" y="48" width="176" height="60" rx="8" fill="#211226" stroke="#f472b6" strokeWidth="1.4" />
        <text x="116" y="67" textAnchor="middle" fill="#f9a8d4" fontSize="9" fontWeight="800">
          Spring Security JWT
        </text>
        <text x="116" y="83" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          ToolContext (Out-of-Band)
        </text>
        <text x="116" y="99" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          tenantId + userId (LLM blind)
        </text>

        {/* ChatClient */}
        <rect x="238" y="48" width="204" height="60" rx="8" fill="#111e38" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="340" y="67" textAnchor="middle" fill="#7dd3fc" fontSize="9.2" fontWeight="800">
          ChatClient Orchestrator
        </text>
        <text x="340" y="83" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          Memory + Tools + MCP
        </text>
        <text x="340" y="99" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          CONVERSATION_ID scoped
        </text>

        <line x1="204" y1="78" x2="234" y2="78" stroke="#f472b6" strokeWidth="1.5" markerEnd={m.pink} />

        {/* Chat Memory Repo */}
        <rect x="28" y="132" width="194" height="64" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="125" y="151" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="800">
          MessageWindowChatMemory
        </text>
        <text x="125" y="168" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          JdbcChatMemoryRepository
        </text>
        <text x="125" y="184" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          PostgreSQL / Redis shared state
        </text>

        {/* Local @Tool Beans */}
        <rect x="242" y="132" width="200" height="64" rx="8" fill="#0d2320" stroke="#34d399" strokeWidth="1.4" />
        <text x="342" y="151" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontWeight="800">
          Local Java @Tool Beans
        </text>
        <text x="342" y="168" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          OrderTools / BillingTools
        </text>
        <text x="342" y="184" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Compact DTOs • Zero IDOR
        </text>

        <line x1="290" y1="108" x2="180" y2="128" stroke="#a78bfa" strokeWidth="1.5" markerEnd={m.violet} />
        <line x1="342" y1="108" x2="342" y2="128" stroke="#34d399" strokeWidth="1.5" markerEnd={m.green} />

        {/* Spring AI MCP Client */}
        <rect x="28" y="214" width="414" height="58" rx="8" fill="#1f1a0d" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="235" y="233" textAnchor="middle" fill="#fcd34d" fontSize="9.2" fontWeight="800">
          Spring AI MCP Client (SyncMcpToolCallbackProvider)
        </text>
        <text x="235" y="249" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          Scoped Toolkits (5–10 tools/domain) • JSON-RPC 2.0
        </text>
        <text x="235" y="263" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Stdio (local) or Streamable HTTP (remote enterprise servers)
        </text>

        <line x1="342" y1="196" x2="342" y2="210" stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="3 2" markerEnd={m.amber} />

        {/* Right Side: LLM Provider */}
        <line x1="458" y1="78" x2="508" y2="78" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />
        <line x1="508" y1="96" x2="458" y2="96" stroke="#34d399" strokeWidth="1.7" strokeDasharray="4 3" markerEnd={m.green} />
        <text x="483" y="70" textAnchor="middle" fill="#7dd3fc" fontSize="7.6" fontWeight="700">
          Schemas
        </text>
        <text x="483" y="110" textAnchor="middle" fill="#6ee7b7" fontSize="7.6" fontWeight="700">
          ToolCall
        </text>

        <rect x="512" y="34" width="232" height="96" rx="10" fill="#111e38" stroke="#38bdf8" strokeWidth="1.7" />
        <text x="628" y="56" textAnchor="middle" fill="#7dd3fc" fontSize="9.2" fontWeight="800" fontFamily="monospace">
          LLM REASONING ENGINE
        </text>
        <text x="628" y="76" textAnchor="middle" fill="#f8fafc" fontSize="10.2" fontWeight="700">
          Never Executes Code!
        </text>
        <text x="628" y="95" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          Emits structured tool call JSON;
        </text>
        <text x="628" y="110" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          Spring executes &amp; returns DTO
        </text>

        {/* Right Side: MCP Servers */}
        <line x1="458" y1="242" x2="508" y2="196" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />
        <line x1="458" y1="248" x2="508" y2="256" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />

        <rect x="512" y="156" width="232" height="58" rx="8" fill="#11192d" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="628" y="176" textAnchor="middle" fill="#fcd34d" fontSize="9.2" fontWeight="800">
          MCP Server: Ticketing / Jira
        </text>
        <text x="628" y="193" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          Tools • Resources • Prompts (HTTP)
        </text>
        <text x="628" y="206" textAnchor="middle" fill="#94a3b8" fontSize="7.8">
          Pinned manifest + OBO user token
        </text>

        <rect x="512" y="226" width="232" height="58" rx="8" fill="#11192d" stroke="#34d399" strokeWidth="1.4" />
        <text x="628" y="246" textAnchor="middle" fill="#6ee7b7" fontSize="9.2" fontWeight="800">
          MCP Server: Billing / GitHub
        </text>
        <text x="628" y="263" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          Spring AI MCP Server WebMVC Starter
        </text>
        <text x="628" y="276" textAnchor="middle" fill="#94a3b8" fontSize="7.8">
          Standardizes N×M enterprise plumbing
        </text>
      </g>
    ),
  },

  // ===================== L7: AI AGENTS & AGENTIC WORKFLOWS =====================
  {
    id: "lesson-genai-agents-workflows",
    badge: "Agentic Systems • Workflows vs. Loops",
    title: "Deterministic Spring AI Workflows vs. Bounded Autonomous ReAct Loops",
    caption:
      "Default to deterministic Java 21 workflows (Routing, Virtual-Thread Parallelization, Evaluator-Optimizer) for predictable SLAs; reserve ReAct loops for open-ended tasks with hard step/token caps and HITL write gates.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* LEFT PANEL: DETERMINISTIC WORKFLOWS */}
        <rect x="14" y="16" width="356" height="272" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
        <text x="192" y="36" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          1. DETERMINISTIC WORKFLOW (DEFAULT CHOICE)
        </text>

        {/* Router */}
        <rect x="122" y="48" width="140" height="40" rx="7" fill="#111e38" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="192" y="65" textAnchor="middle" fill="#7dd3fc" fontSize="9" fontWeight="800">
          Fast Router Client
        </text>
        <text x="192" y="80" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Java switch(RouteEnum)
        </text>

        {/* Fan-out */}
        <line x1="158" y1="88" x2="96" y2="114" stroke="#38bdf8" strokeWidth="1.5" markerEnd={m.sky} />
        <line x1="226" y1="88" x2="288" y2="114" stroke="#38bdf8" strokeWidth="1.5" markerEnd={m.sky} />

        <rect x="28" y="118" width="146" height="50" rx="7" fill="#171d38" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="101" y="137" textAnchor="middle" fill="#c4b5fd" fontSize="8.8" fontWeight="800">
          Virtual Thread A
        </text>
        <text x="101" y="154" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Draft / SQL Generator
        </text>

        <rect x="210" y="118" width="146" height="50" rx="7" fill="#171d38" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="283" y="137" textAnchor="middle" fill="#c4b5fd" fontSize="8.8" fontWeight="800">
          Virtual Thread B
        </text>
        <text x="283" y="154" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Policy / Guardrail Check
        </text>

        <line x1="101" y1="168" x2="164" y2="194" stroke="#a78bfa" strokeWidth="1.5" markerEnd={m.violet} />
        <line x1="283" y1="168" x2="220" y2="194" stroke="#a78bfa" strokeWidth="1.5" markerEnd={m.violet} />

        {/* Verifier / Evaluator-Optimizer */}
        <rect x="52" y="198" width="280" height="46" rx="8" fill="#0d2320" stroke="#34d399" strokeWidth="1.5" />
        <text x="192" y="217" textAnchor="middle" fill="#6ee7b7" fontSize="9.2" fontWeight="800">
          Deterministic Verifier + Critic (max 3 retries)
        </text>
        <text x="192" y="233" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          Postgres EXPLAIN / Schema Check / Unit Gate
        </text>

        <text x="192" y="266" textAnchor="middle" fill="#6ee7b7" fontSize="8.6" fontWeight="700">
          Predictable p99 latency • Easy JUnit testing • High reliability
        </text>

        {/* RIGHT PANEL: BOUNDED AUTONOMOUS AGENT */}
        <rect x="390" y="16" width="356" height="272" rx="10" fill="#0f172a" stroke="#f472b6" strokeWidth="1.6" />
        <text x="568" y="36" textAnchor="middle" fill="#f9a8d4" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          2. BOUNDED REACT AGENT (OPEN-ENDED TASKS ONLY)
        </text>

        {/* Budget Banner */}
        <rect x="408" y="48" width="320" height="32" rx="6" fill="#211226" stroke="#f472b6" strokeWidth="1.3" />
        <text x="568" y="68" textAnchor="middle" fill="#f9a8d4" fontSize="8.5" fontWeight="800">
          HARD BUDGET: maxSteps &lt;= 8 • maxTokens &lt;= 30k • deadline 30s
        </text>

        {/* ReAct Nodes */}
        <rect x="408" y="96" width="136" height="54" rx="8" fill="#111e38" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="476" y="116" textAnchor="middle" fill="#7dd3fc" fontSize="9" fontWeight="800">
          1. Reason (LLM)
        </text>
        <text x="476" y="134" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          internalToolExec=false
        </text>

        <line x1="544" y1="123" x2="588" y2="123" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        <rect x="592" y="96" width="136" height="54" rx="8" fill="#1f1a0d" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="660" y="116" textAnchor="middle" fill="#fcd34d" fontSize="9" fontWeight="800">
          2. Policy &amp; HITL Gate
        </text>
        <text x="660" y="134" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Read: Auto | Write: Pause
        </text>

        <line x1="660" y1="150" x2="660" y2="176" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />

        <rect x="408" y="180" width="320" height="54" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="568" y="199" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="800">
          3. Idempotent Tool Execution + Postgres Checkpoint
        </text>
        <text x="568" y="216" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          Keyed by (runId, stepIdx) • Compact observation -&gt; Loop back
        </text>

        <path
          d="M 408 207 L 398 207 L 398 123 L 404 123"
          fill="none"
          stroke="#a78bfa"
          strokeWidth="1.5"
          markerEnd={m.violet}
        />

        <text x="568" y="266" textAnchor="middle" fill="#fcd34d" fontSize="8.6" fontWeight="700">
          Compounding math: 0.93^10 ≈ 48% -&gt; verify every step!
        </text>
      </g>
    ),
  },

  // ===================== L8: AI SECURITY, EVALS & OBSERVABILITY =====================
  {
    id: "lesson-genai-security-evals-obs",
    badge: "Production AI • Defense + Evals + OTel",
    title: "GenAI Defense-in-Depth Security, CI Eval Gates & OpenTelemetry gen_ai.* Mesh",
    caption:
      "Enforce security outside the prompt (PII redaction, ACL pre-filters, ToolContext RBAC), gate prompt/model changes with Spring AI Evaluators in CI, and export privacy-safe OTel gen_ai.* telemetry.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* TOP: SECURITY REQUEST FLOW */}
        <rect x="14" y="14" width="732" height="128" rx="10" fill="#0f172a" stroke="#f472b6" strokeWidth="1.5" />
        <text x="380" y="34" textAnchor="middle" fill="#f9a8d4" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          RUNTIME DEFENSE-IN-DEPTH (OWASP LLM TOP 10 — ENFORCED OUTSIDE THE PROMPT)
        </text>

        <rect x="28" y="48" width="144" height="78" rx="8" fill="#211226" stroke="#f472b6" strokeWidth="1.4" />
        <text x="100" y="67" textAnchor="middle" fill="#f9a8d4" fontSize="9" fontWeight="800">
          1. Input Guard
        </text>
        <text x="100" y="84" textAnchor="middle" fill="#f8fafc" fontSize="9.1" fontWeight="700">
          PII Redact + WAF
        </text>
        <text x="100" y="101" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Scrub SSN/Keys before
        </text>
        <text x="100" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          ZDR provider egress
        </text>

        <line x1="172" y1="87" x2="196" y2="87" stroke="#f472b6" strokeWidth="1.6" markerEnd={m.pink} />

        <rect x="200" y="48" width="160" height="78" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="280" y="67" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="800">
          2. Scoped Access
        </text>
        <text x="280" y="84" textAnchor="middle" fill="#f8fafc" fontSize="9.1" fontWeight="700">
          RAG ACL + ToolContext
        </text>
        <text x="280" y="101" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Pre-filter tenantId/role
        </text>
        <text x="280" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          OBO user RBAC + HITL
        </text>

        <line x1="360" y1="87" x2="384" y2="87" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        <rect x="388" y="48" width="154" height="78" rx="8" fill="#111e38" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="465" y="67" textAnchor="middle" fill="#7dd3fc" fontSize="9" fontWeight="800">
          3. LLM Runtime
        </text>
        <text x="465" y="84" textAnchor="middle" fill="#f8fafc" fontSize="9.1" fontWeight="700">
          Spring AI ChatClient
        </text>
        <text x="465" y="101" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Zero Data Retention
        </text>
        <text x="465" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Least-privilege tools
        </text>

        <line x1="542" y1="87" x2="566" y2="87" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="570" y="48" width="162" height="78" rx="8" fill="#0d2320" stroke="#34d399" strokeWidth="1.4" />
        <text x="651" y="67" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontWeight="800">
          4. Output Policy
        </text>
        <text x="651" y="84" textAnchor="middle" fill="#f8fafc" fontSize="9.1" fontWeight="700">
          DLP &amp; Citation Check
        </text>
        <text x="651" y="101" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Block PII / unsafe URLs
        </text>
        <text x="651" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          Verify grounded chunk IDs
        </text>

        {/* BOTTOM LEFT: CI EVAL PIPELINE */}
        <rect x="14" y="160" width="356" height="130" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
        <text x="192" y="180" textAnchor="middle" fill="#6ee7b7" fontSize="9.4" fontWeight="800" fontFamily="monospace">
          CI / OFFLINE QUALITY GATES (GOLDEN SET)
        </text>

        <rect x="28" y="192" width="156" height="84" rx="8" fill="#11192d" stroke="#34d399" strokeWidth="1.3" />
        <text x="106" y="211" textAnchor="middle" fill="#6ee7b7" fontSize="8.8" fontWeight="800">
          Tier 1: Deterministic
        </text>
        <text x="106" y="228" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          • Valid JSON Schema
        </text>
        <text x="106" y="243" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          • Zero SSN/PII regex
        </text>
        <text x="106" y="258" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          • Latency &amp; step caps
        </text>

        <rect x="200" y="192" width="156" height="84" rx="8" fill="#11192d" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="278" y="211" textAnchor="middle" fill="#c4b5fd" fontSize="8.8" fontWeight="800">
          Tier 2: Spring Evaluators
        </text>
        <text x="278" y="228" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          • RelevancyEvaluator
        </text>
        <text x="278" y="243" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          • FactCheckingEvaluator
        </text>
        <text x="278" y="258" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          • Recall vs Faithfulness
        </text>

        {/* BOTTOM RIGHT: OTEL OBSERVABILITY */}
        <rect x="390" y="160" width="356" height="130" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="568" y="180" textAnchor="middle" fill="#fcd34d" fontSize="9.4" fontWeight="800" fontFamily="monospace">
          MICROMETER + OPENTELEMETRY GEN_AI.*
        </text>

        <rect x="404" y="192" width="156" height="84" rx="8" fill="#11192d" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="482" y="211" textAnchor="middle" fill="#7dd3fc" fontSize="8.8" fontWeight="800">
          Distributed Spans
        </text>
        <text x="482" y="228" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          HTTP -&gt; RAG -&gt; LLM -&gt; Tool
        </text>
        <text x="482" y="243" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          gen_ai.usage.* tokens
        </text>
        <text x="482" y="258" textAnchor="middle" fill="#f9a8d4" fontSize="8" fontWeight="700">
          log-prompt = false!
        </text>

        <rect x="576" y="192" width="156" height="84" rx="8" fill="#11192d" stroke="#fbbf24" strokeWidth="1.3" />
        <text x="654" y="211" textAnchor="middle" fill="#fcd34d" fontSize="8.8" fontWeight="800">
          Golden Signals
        </text>
        <text x="654" y="228" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          • TTFT / TPOT p99
        </text>
        <text x="654" y="243" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          • Prompt Cache Hit %
        </text>
        <text x="654" y="258" textAnchor="middle" fill="#cbd5e1" fontSize="8.1">
          • $ / Resolved Task
        </text>

        {/* Telemetry tap arrow */}
        <line x1="465" y1="126" x2="465" y2="156" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4 3" markerEnd={m.amber} />
      </g>
    ),
  },
];
