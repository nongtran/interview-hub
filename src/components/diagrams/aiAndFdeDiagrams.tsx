import type { LessonDiagramSpec } from "../LessonDiagram";

export const AI_AND_FDE_DIAGRAMS: LessonDiagramSpec[] = [
  // ===================== AI AGENTS (4) =====================
  {
    id: "lesson-agent-patterns-workflows",
    badge: "AI Agents • Workflows vs. ReAct",
    accent: "indigo",
    eyebrowPrefix: "Agentic Blueprint",
    title: "Autonomy vs. Reliability Spectrum & Bounded ReAct Execution Loop",
    caption:
      "Prefer deterministic workflows (Chaining, Routing, Parallelization, Evaluator-Optimizer) when task structure is known. Reserve open-ended ReAct loops for unpredictable tasks—always wrapped in hard step, token, and deadline budgets.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Top: Spectrum */}
        <rect x="16" y="16" width="728" height="114" rx="10" fill="#0f172a" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="32" y="36" fill="#c4b5fd" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          ANTHROPIC COMPOSABLE SPECTRUM (LOWEST RISK → HIGHEST AUTONOMY)
        </text>
        {[
          { x: 28, w: 162, t: "1. Augmented LLM", s: "Retrieval + Tools", c: "#34d399" },
          { x: 208, w: 166, t: "2. Routing / Parallel", s: "Deterministic Code", c: "#38bdf8" },
          { x: 392, w: 166, t: "3. Eval-Optimizer", s: "Test/Compiler Gate", c: "#fbbf24" },
          { x: 576, w: 156, t: "4. ReAct Agent", s: "Model Control Flow", c: "#f472b6" },
        ].map((b, i) => (
          <g key={i}>
            <rect x={b.x} y="50" width={b.w} height="62" rx="8" fill="#11192d" stroke={b.c} strokeWidth="1.4" />
            <text x={b.x + b.w / 2} y="75" textAnchor="middle" fill={b.c} fontSize="9.6" fontWeight="800">
              {b.t}
            </text>
            <text x={b.x + b.w / 2} y="95" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
              {b.s}
            </text>
          </g>
        ))}
        <line x1="190" y1="81" x2="206" y2="81" stroke="#34d399" strokeWidth="1.5" markerEnd={m.green} />
        <line x1="374" y1="81" x2="390" y2="81" stroke="#38bdf8" strokeWidth="1.5" markerEnd={m.sky} />
        <line x1="558" y1="81" x2="574" y2="81" stroke="#fbbf24" strokeWidth="1.5" markerEnd={m.amber} />

        {/* Bottom: Bounded ReAct Loop */}
        <rect x="16" y="146" width="728" height="142" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="166" fill="#7dd3fc" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          BOUNDED PRODUCTION REACT LOOP (0.95^10 = 59.8% WITHOUT VERIFIERS!)
        </text>
        <rect x="32" y="182" width="144" height="58" rx="8" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="104" y="205" textAnchor="middle" fill="#fcd34d" fontSize="9.6" fontWeight="800">
          Budget Guard
        </text>
        <text x="104" y="223" textAnchor="middle" fill="#fef3c7" fontSize="8.3" fontFamily="monospace">
          maxSteps • tokens • ms
        </text>

        <line x1="176" y1="211" x2="210" y2="211" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />

        <rect x="214" y="182" width="150" height="58" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="289" y="205" textAnchor="middle" fill="#c4b5fd" fontSize="9.6" fontWeight="800">
          LLM Reason / Plan
        </text>
        <text x="289" y="223" textAnchor="middle" fill="#cbd5e1" fontSize="8.3" fontFamily="monospace">
          Tool calls OR final answer
        </text>

        <line x1="364" y1="211" x2="398" y2="211" stroke="#a78bfa" strokeWidth="1.6" markerEnd={m.violet} />

        <rect x="402" y="182" width="156" height="58" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="480" y="205" textAnchor="middle" fill="#7dd3fc" fontSize="9.6" fontWeight="800">
          Parallel Safe Tools
        </text>
        <text x="480" y="223" textAnchor="middle" fill="#e0f2fe" fontSize="8.3" fontFamily="monospace">
          Timeout + Clean ACI Errors
        </text>

        <line x1="558" y1="211" x2="592" y2="211" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="596" y="182" width="132" height="58" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.4" />
        <text x="662" y="205" textAnchor="middle" fill="#6ee7b7" fontSize="9.6" fontWeight="800">
          Observe / Done
        </text>
        <text x="662" y="223" textAnchor="middle" fill="#a7f3d0" fontSize="8.3" fontFamily="monospace">
          Append or Return
        </text>

        <path d="M 662 240 V 264 H 104 V 243" fill="none" stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="4 3" markerEnd={m.sky} />
        <text x="380" y="276" textAnchor="middle" fill="#94a3b8" fontSize="8.4" fontFamily="monospace">
          Loop continues only while toolCalls.length &gt; 0 and budget remains
        </text>
      </g>
    ),
  },
  {
    id: "lesson-agent-runtime-mcp-memory",
    badge: "AI Agents • Stateful Runtime & MCP",
    accent: "violet",
    eyebrowPrefix: "Agentic Blueprint",
    title: "Durable Checkpointed Agent Graph, 3-Tier Memory & Scoped MCP Protocol",
    caption:
      "Persist typed state to Postgres after every node so HITL approvals pause without holding compute. Standardize tool plumbing via MCP while using scoped toolkits or sandboxed code execution to prevent schema bloat.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Top: Durable State Machine */}
        <rect x="16" y="16" width="440" height="154" rx="10" fill="#0f172a" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="32" y="36" fill="#c4b5fd" fontSize="9.6" fontWeight="800" fontFamily="monospace">
          DURABLE CYCLIC GRAPH (LANGGRAPH / WORKFLOW)
        </text>
        <rect x="30" y="52" width="104" height="52" rx="7" fill="#171d38" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="82" y="75" textAnchor="middle" fill="#7dd3fc" fontSize="9.4" fontWeight="800">Plan Node</text>
        <text x="82" y="92" textAnchor="middle" fill="#cbd5e1" fontSize="8">Step 1</text>

        <line x1="134" y1="78" x2="162" y2="78" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        <rect x="166" y="52" width="128" height="52" rx="7" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="230" y="74" textAnchor="middle" fill="#fcd34d" fontSize="9.4" fontWeight="800">HITL interrupt()</text>
        <text x="230" y="91" textAnchor="middle" fill="#fef3c7" fontSize="8">Pause hours/days</text>

        <line x1="294" y1="78" x2="322" y2="78" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="326" y="52" width="116" height="52" rx="7" fill="#0c2620" stroke="#34d399" strokeWidth="1.3" />
        <text x="384" y="74" textAnchor="middle" fill="#6ee7b7" fontSize="9.4" fontWeight="800">Idemp. Tool</text>
        <text x="384" y="91" textAnchor="middle" fill="#a7f3d0" fontSize="8">keyed side-effect</text>

        <rect x="30" y="120" width="412" height="36" rx="7" fill="#1e1338" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="236" y="142" textAnchor="middle" fill="#ede9fe" fontSize="9" fontWeight="700" fontFamily="monospace">
          Postgres Checkpointer (ACID Snapshot After Every Node)
        </text>

        {/* Top Right: 3-Tier Memory */}
        <rect x="472" y="16" width="272" height="154" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="488" y="36" fill="#7dd3fc" fontSize="9.6" fontWeight="800" fontFamily="monospace">
          3-TIER AGENT MEMORY
        </text>
        <rect x="488" y="48" width="240" height="32" rx="6" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="608" y="68" textAnchor="middle" fill="#e0f2fe" fontSize="8.8">1. Working Context (Compacted Window)</text>
        <rect x="488" y="88" width="240" height="32" rx="6" fill="#171d38" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="608" y="108" textAnchor="middle" fill="#ede9fe" fontSize="8.8">2. Episodic Memory (Past Traces/Lessons)</text>
        <rect x="488" y="128" width="240" height="32" rx="6" fill="#0c2620" stroke="#34d399" strokeWidth="1.2" />
        <text x="608" y="148" textAnchor="middle" fill="#d1fae5" fontSize="8.8">3. Semantic Memory (ACL Vector/Graph)</text>

        {/* Bottom: MCP & A2A Protocols */}
        <rect x="16" y="186" width="728" height="104" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
        <text x="32" y="206" fill="#6ee7b7" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          OPEN PROTOCOLS: MCP (AGENT ↔ TOOLS/DATA) &amp; A2A (AGENT ↔ AGENT)
        </text>
        <rect x="32" y="220" width="218" height="54" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.3" />
        <text x="141" y="242" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="800">MCP Primitives</text>
        <text x="141" y="260" textAnchor="middle" fill="#d1fae5" fontSize="8.4" fontFamily="monospace">Tools • Resources • Prompts</text>

        <rect x="270" y="220" width="222" height="54" rx="8" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.3" />
        <text x="381" y="242" textAnchor="middle" fill="#fcd34d" fontSize="9.5" fontWeight="800">Anti-Bloat Scaling</text>
        <text x="381" y="260" textAnchor="middle" fill="#fef3c7" fontSize="8.4" fontFamily="monospace">Scoped Kits / Lazy Load / Code</text>

        <rect x="512" y="220" width="216" height="54" rx="8" fill="#211226" stroke="#f472b6" strokeWidth="1.3" />
        <text x="620" y="242" textAnchor="middle" fill="#f9a8d4" fontSize="9.5" fontWeight="800">A2A Interop</text>
        <text x="620" y="260" textAnchor="middle" fill="#fdf4ff" fontSize="8.4" fontFamily="monospace">Agent Cards &amp; Async Tasks</text>
      </g>
    ),
  },
  {
    id: "lesson-agent-evals-observability",
    badge: "AI Agents • Evals & Unit Economics",
    accent: "emerald",
    eyebrowPrefix: "Eval Blueprint",
    title: "3-Tier Agent Evaluation Pyramid, OTel Tracing & Tiered Cost Routing",
    caption:
      "Gate every PR with fast deterministic trajectory assertions, run human-calibrated binary LLM-as-a-Judge suites on 100+ golden cases nightly, and cut inference spend 50–90% with prefix caching and tiered Flash/Frontier routing.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Left: 3-Tier Eval Pyramid */}
        <rect x="16" y="16" width="424" height="272" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
        <text x="32" y="38" fill="#6ee7b7" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          3-TIER PRODUCTION AGENT EVAL PYRAMID
        </text>
        <rect x="76" y="54" width="304" height="58" rx="8" fill="#211226" stroke="#f472b6" strokeWidth="1.4" />
        <text x="228" y="76" textAnchor="middle" fill="#f9a8d4" fontSize="9.8" fontWeight="800">
          Tier 3: Online Prod Sampling (5–10%)
        </text>
        <text x="228" y="95" textAnchor="middle" fill="#fdf4ff" fontSize="8.4">
          OTel Traces → Axial Error Analysis → New Golden Cases
        </text>

        <rect x="50" y="126" width="356" height="62" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="228" y="149" textAnchor="middle" fill="#c4b5fd" fontSize="9.8" fontWeight="800">
          Tier 2: Offline Golden Trajectory Eval (Nightly)
        </text>
        <text x="228" y="169" textAnchor="middle" fill="#ede9fe" fontSize="8.4">
          100–500 Real Cases • Binary Pass/Fail Calibrated Judge
        </text>

        <rect x="30" y="202" width="396" height="68" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.5" />
        <text x="228" y="226" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800">
          Tier 1: Deterministic PR Assertions (&lt; 30s, $0)
        </text>
        <text x="228" y="246" textAnchor="middle" fill="#d1fae5" fontSize="8.5" fontFamily="monospace">
          JSON Schema • Expected Tool Called • Step Cap • PII Regex
        </text>

        {/* Right: Cost & Latency Levers */}
        <rect x="456" y="16" width="288" height="272" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="472" y="38" fill="#fcd34d" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          COST &amp; LATENCY ENGINEERING
        </text>

        <rect x="472" y="54" width="256" height="62" rx="8" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.3" />
        <text x="600" y="76" textAnchor="middle" fill="#fcd34d" fontSize="9.6" fontWeight="800">
          Prompt Prefix Caching
        </text>
        <text x="600" y="96" textAnchor="middle" fill="#fef3c7" fontSize="8.4">
          Static prefix first → -50–90% input cost
        </text>

        <line x1="600" y1="116" x2="600" y2="132" stroke="#fbbf24" strokeWidth="1.5" markerEnd={m.amber} />

        <rect x="472" y="136" width="256" height="62" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="600" y="158" textAnchor="middle" fill="#7dd3fc" fontSize="9.6" fontWeight="800">
          Tiered Model Router
        </text>
        <text x="600" y="178" textAnchor="middle" fill="#e0f2fe" fontSize="8.4">
          80% Flash/Mini • 20% Frontier Planner
        </text>

        <line x1="600" y1="198" x2="600" y2="214" stroke="#38bdf8" strokeWidth="1.5" markerEnd={m.sky} />

        <rect x="472" y="218" width="256" height="54" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.3" />
        <text x="600" y="240" textAnchor="middle" fill="#6ee7b7" fontSize="9.6" fontWeight="800">
          OTel Unit Economics
        </text>
        <text x="600" y="258" textAnchor="middle" fill="#d1fae5" fontSize="8.4" fontFamily="monospace">
          $/Resolved Task • TTFT • Cache Hit %
        </text>
      </g>
    ),
  },
  {
    id: "lesson-agent-security-sandboxing",
    badge: "AI Security • OWASP + Sandboxing",
    accent: "rose",
    eyebrowPrefix: "Security Blueprint",
    title: "Breaking the Lethal Trifecta: Deterministic PreToolUse Gate & MicroVM Sandbox",
    caption:
      "System prompts are never a security boundary. Enforce invoking-user RBAC, tenant isolation, HITL approvals, and ephemeral Firecracker/gVisor sandboxing with egress allowlists outside the LLM.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top: Untrusted Flow -> Policy Gate -> Sandbox */}
        <rect x="16" y="20" width="150" height="122" rx="9" fill="#260b14" stroke="#fb7185" strokeWidth="1.5" />
        <text x="91" y="46" textAnchor="middle" fill="#fda4af" fontSize="9.6" fontWeight="800">
          Untrusted Input
        </text>
        <text x="91" y="68" textAnchor="middle" fill="#fecdd3" fontSize="8.4">
          PDFs • Emails • Web
        </text>
        <text x="91" y="88" textAnchor="middle" fill="#fda4af" fontSize="8.2" fontFamily="monospace">
          Indirect Prompt
        </text>
        <text x="91" y="104" textAnchor="middle" fill="#fda4af" fontSize="8.2" fontFamily="monospace">
          Injection Risk!
        </text>

        <line x1="166" y1="81" x2="196" y2="81" stroke="#fb7185" strokeWidth="1.6" markerEnd={m.pink} />

        <rect x="200" y="20" width="136" height="122" rx="9" fill="#171d38" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="268" y="54" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="800">
          LLM Planner
        </text>
        <text x="268" y="76" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          Untrusted Control
        </text>
        <text x="268" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          Emits Tool Call
        </text>
        <text x="268" y="118" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">
          Zero Admin Creds!
        </text>

        <line x1="336" y1="81" x2="366" y2="81" stroke="#a78bfa" strokeWidth="1.6" markerEnd={m.violet} />

        <rect x="370" y="20" width="184" height="122" rx="9" fill="#0c2620" stroke="#34d399" strokeWidth="1.8" />
        <text x="462" y="44" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          PRETOOLUSE GATE
        </text>
        <text x="462" y="66" textAnchor="middle" fill="#ecfdf5" fontSize="8.6">
          1. Invoking User OBO RBAC
        </text>
        <text x="462" y="86" textAnchor="middle" fill="#ecfdf5" fontSize="8.6">
          2. Tenant ID Boundary Check
        </text>
        <text x="462" y="106" textAnchor="middle" fill="#fcd34d" fontSize="8.6">
          3. Mutating/Egress → HITL
        </text>
        <text x="462" y="126" textAnchor="middle" fill="#a7f3d0" fontSize="8" fontFamily="monospace">
          100% Deterministic Code
        </text>

        <line x1="554" y1="81" x2="584" y2="81" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="588" y="20" width="156" height="122" rx="9" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="666" y="46" textAnchor="middle" fill="#7dd3fc" fontSize="9.6" fontWeight="800">
          MicroVM Sandbox
        </text>
        <text x="666" y="68" textAnchor="middle" fill="#e0f2fe" fontSize="8.4">
          Firecracker / gVisor
        </text>
        <text x="666" y="88" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          No Host ~/.aws Keys
        </text>
        <text x="666" y="108" textAnchor="middle" fill="#6ee7b7" fontSize="8.2" fontFamily="monospace">
          Egress Allowlist Only
        </text>

        {/* Bottom: Lethal Trifecta Warning */}
        <rect x="16" y="164" width="728" height="110" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="380" y="186" textAnchor="middle" fill="#fcd34d" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          DEFENSE-IN-DEPTH CONTROLS AGAINST OWASP AGENTIC TOP 10
        </text>
        <rect x="32" y="200" width="222" height="58" rx="7" fill="#11192d" stroke="#fb7185" strokeWidth="1.2" />
        <text x="143" y="223" textAnchor="middle" fill="#fda4af" fontSize="9.2" fontWeight="800">Break Lethal Trifecta</text>
        <text x="143" y="243" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">No secrets + untrusted + egress</text>
        <rect x="268" y="200" width="222" height="58" rx="7" fill="#11192d" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="379" y="223" textAnchor="middle" fill="#c4b5fd" fontSize="9.2" fontWeight="800">Pin MCP Manifests</text>
        <text x="379" y="243" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">Block tool-poisoning rug pulls</text>
        <rect x="504" y="200" width="224" height="58" rx="7" fill="#11192d" stroke="#34d399" strokeWidth="1.2" />
        <text x="616" y="223" textAnchor="middle" fill="#6ee7b7" fontSize="9.2" fontWeight="800">Strict UI CSP</text>
        <text x="616" y="243" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">Block Markdown image exfil</text>
      </g>
    ),
  },

  // ===================== AI SDLC (4) =====================
  {
    id: "lesson-aisdlc-dora-aifsd",
    badge: "AI-SDLC • DORA & Bottlenecks",
    accent: "sky",
    eyebrowPrefix: "AI-SDLC Blueprint",
    title: "Theory of Constraints in AI-First Software Delivery & DORA Metrics",
    caption:
      "AI coding agents multiply raw code output 2–3x, shifting the organizational bottleneck to PR review and CI verification. Measure DORA Four Keys + 14-day Rework Rate—never vanity lines of code.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Pipeline stages */}
        {[
          { x: 16, w: 158, t: "1. Spec & Design", s: "Upstream Clarity", b: "High Leverage", c: "#38bdf8", bg: "#0e2238" },
          { x: 196, w: 166, t: "2. AI Code Gen", s: "2–3x Faster Output", b: "No Longer Bottleneck", c: "#34d399", bg: "#0c2620" },
          { x: 384, w: 176, t: "3. PR Review & CI", s: "THE BOTTLENECK!", b: "Enforce <400 LOC PRs", c: "#fb7185", bg: "#260b14" },
          { x: 582, w: 162, t: "4. Canary Deploy", s: "Feature Flags", b: "Auto-Rollback on CFR", c: "#a78bfa", bg: "#171d38" },
        ].map((p, i) => (
          <g key={i}>
            <rect x={p.x} y="24" width={p.w} height="114" rx="10" fill={p.bg} stroke={p.c} strokeWidth="1.6" />
            <text x={p.x + p.w / 2} y="50" textAnchor="middle" fill={p.c} fontSize="9.8" fontWeight="800">
              {p.t}
            </text>
            <text x={p.x + p.w / 2} y="76" textAnchor="middle" fill="#f8fafc" fontSize="9.4" fontWeight="700">
              {p.s}
            </text>
            <text x={p.x + p.w / 2} y="102" textAnchor="middle" fill="#cbd5e1" fontSize="8.4" fontFamily="monospace">
              {p.b}
            </text>
          </g>
        ))}
        <line x1="174" y1="81" x2="194" y2="81" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />
        <line x1="362" y1="81" x2="382" y2="81" stroke="#fb7185" strokeWidth="1.8" markerEnd={m.pink} />
        <line x1="560" y1="81" x2="580" y2="81" stroke="#a78bfa" strokeWidth="1.6" markerEnd={m.violet} />

        {/* Bottom: DORA Four Keys + Rework */}
        <rect x="16" y="160" width="728" height="116" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="32" y="182" fill="#fcd34d" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          PRINCIPAL OUTCOME METRICS (REJECT VANITY &quot;LINES OF CODE GENERATED&quot;)
        </text>
        {[
          { x: 32, t: "Lead Time", s: "Idea → Prod", c: "#38bdf8" },
          { x: 210, t: "Deploy Freq", s: "Small Batches", c: "#34d399" },
          { x: 388, t: "Change Fail %", s: "Prod Incidents", c: "#fb7185" },
          { x: 566, t: "14d Rework %", s: "AI Slop Detector", c: "#fbbf24" },
        ].map((k, i) => (
          <g key={i}>
            <rect x={k.x} y="196" width="160" height="62" rx="8" fill="#11192d" stroke={k.c} strokeWidth="1.3" />
            <text x={k.x + 80} y="222" textAnchor="middle" fill={k.c} fontSize="10" fontWeight="800">
              {k.t}
            </text>
            <text x={k.x + 80} y="242" textAnchor="middle" fill="#cbd5e1" fontSize="8.6" fontFamily="monospace">
              {k.s}
            </text>
          </g>
        ))}
      </g>
    ),
  },
  {
    id: "lesson-aisdlc-spec-driven-dev",
    badge: "AI-SDLC • Spec-Driven Dev",
    accent: "emerald",
    eyebrowPrefix: "AI-SDLC Blueprint",
    title: "Spec-Anchored Development & OpenAPI 3.1 Contract-Locked Parallel Agents",
    caption:
      "Lock a concise 1–2 page Git-versioned spec + OpenAPI 3.1 contract before implementation so Spring Boot backend agents and React/TypeScript frontend agents execute in parallel with zero DTO drift.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Wave 0: Spec & Contract Lock */}
        <rect x="16" y="34" width="194" height="132" rx="10" fill="#171d38" stroke="#a78bfa" strokeWidth="1.6" />
        <text x="113" y="58" textAnchor="middle" fill="#c4b5fd" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          WAVE 0: CONTRACT LOCK
        </text>
        <text x="113" y="84" textAnchor="middle" fill="#f8fafc" fontSize="9.6" fontWeight="700">
          1. Change Spec (Invariants)
        </text>
        <text x="113" y="106" textAnchor="middle" fill="#e0f2fe" fontSize="9">
          2. OpenAPI 3.1 Delta
        </text>
        <text x="113" y="128" textAnchor="middle" fill="#6ee7b7" fontSize="8.6" fontFamily="monospace">
          3. Human Approval Gate
        </text>
        <text x="113" y="150" textAnchor="middle" fill="#94a3b8" fontSize="8">
          + Explicit Non-Goals
        </text>

        <line x1="210" y1="74" x2="262" y2="54" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />
        <line x1="210" y1="126" x2="262" y2="146" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        {/* Wave 1: Parallel BE & FE */}
        <rect x="266" y="18" width="234" height="74" rx="9" fill="#0c2620" stroke="#34d399" strokeWidth="1.5" />
        <text x="383" y="42" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          Wave 1A: Backend Agent (Spring)
        </text>
        <text x="383" y="62" textAnchor="middle" fill="#d1fae5" fontSize="8.6" fontFamily="monospace">
          Record DTOs • @WebMvcTest TDD
        </text>
        <text x="383" y="78" textAnchor="middle" fill="#94a3b8" fontSize="8">
          Validated against locked OpenAPI
        </text>

        <rect x="266" y="110" width="234" height="74" rx="9" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="383" y="134" textAnchor="middle" fill="#7dd3fc" fontSize="9.8" fontWeight="800">
          Wave 1B: Frontend Agent (React/TS)
        </text>
        <text x="383" y="154" textAnchor="middle" fill="#e0f2fe" fontSize="8.6" fontFamily="monospace">
          Generated TS Types • openapi-fetch
        </text>
        <text x="383" y="170" textAnchor="middle" fill="#94a3b8" fontSize="8">
          Zero hand-copied DTO drift!
        </text>

        <line x1="500" y1="55" x2="546" y2="86" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />
        <line x1="500" y1="147" x2="546" y2="116" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        {/* Wave 2: Merge & Spec Sync */}
        <rect x="550" y="46" width="194" height="110" rx="10" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.6" />
        <text x="647" y="72" textAnchor="middle" fill="#fcd34d" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          WAVE 2: VERIFY &amp; SYNC
        </text>
        <text x="647" y="96" textAnchor="middle" fill="#fef3c7" fontSize="9">
          Contract Drift Check = 0
        </text>
        <text x="647" y="116" textAnchor="middle" fill="#fef3c7" fontSize="9">
          Merge Delta → Living Spec
        </text>
        <text x="647" y="138" textAnchor="middle" fill="#6ee7b7" fontSize="8.4" fontFamily="monospace">
          Spec-Anchored Truth
        </text>

        {/* Bottom Taxonomy Bar */}
        <rect x="16" y="206" width="728" height="70" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="380" y="228" textAnchor="middle" fill="#7dd3fc" fontSize="9.6" fontWeight="800" fontFamily="monospace">
          MARTIN FOWLER&apos;S SDD MATURITY SPECTRUM
        </text>
        <text x="380" y="254" textAnchor="middle" fill="#e2e8f0" fontSize="9.2">
          Spec-First (discarded after gen) → ★ Spec-Anchored (Git living contract) → Spec-as-Source (code = build artifact)
        </text>
      </g>
    ),
  },
  {
    id: "lesson-aisdlc-harness-tdd-guardrails",
    badge: "AI-SDLC • Harness Engineering",
    accent: "amber",
    eyebrowPrefix: "AI-SDLC Blueprint",
    title: "Deterministic Harness Engineering: Agentic TDD & Structural Prevention Ladder",
    caption:
      "Never fix recurring AI mistakes with chat reminders alone. Pair probabilistic coding agents with Red-Green-Refactor TDD and promote every recurring defect into permanent CI guards (ESLint, ArchUnit, OpenAPI diff).",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Left: Agentic TDD Loop */}
        <rect x="16" y="18" width="336" height="258" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
        <text x="32" y="40" fill="#6ee7b7" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          PRAGMATIC SLICE TDD LOOP
        </text>
        <rect x="40" y="58" width="288" height="50" rx="8" fill="#260b14" stroke="#fb7185" strokeWidth="1.4" />
        <text x="184" y="80" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="800">1. RED — Failing Slice Test First</text>
        <text x="184" y="98" textAnchor="middle" fill="#fecdd3" fontSize="8.4">@WebMvcTest / JUnit 5 / Vitest fails for right reason</text>

        <line x1="184" y1="108" x2="184" y2="128" stroke="#fb7185" strokeWidth="1.6" markerEnd={m.pink} />

        <rect x="40" y="132" width="288" height="50" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.4" />
        <text x="184" y="154" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800">2. GREEN — Minimal Passing Code</text>
        <text x="184" y="172" textAnchor="middle" fill="#d1fae5" fontSize="8.4">Scoped diff strictly matching approved spec</text>

        <line x1="184" y1="182" x2="184" y2="202" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="40" y="206" width="288" height="50" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="184" y="228" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800">3. REFACTOR + Fresh Verification</text>
        <text x="184" y="246" textAnchor="middle" fill="#e0f2fe" fontSize="8.4">Observe fresh exit code 0 on final git diff</text>

        {/* Right: Prevention Escalation Ladder */}
        <rect x="372" y="18" width="372" height="258" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="388" y="40" fill="#fcd34d" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          MISTAKE → PERMANENT GUARD LADDER
        </text>
        {[
          { y: 58, t: "Layer 4: Contract & Integration CI", s: "OpenAPI diff + Testcontainers (Strongest)", c: "#34d399", bg: "#0c2620" },
          { y: 112, t: "Layer 3: Architecture Fitness Tests", s: "ArchUnit: ban @Entity in @RestController", c: "#38bdf8", bg: "#0e2238" },
          { y: 166, t: "Layer 2: Static Lint & Strict Types", s: "tsc --noEmit + ESLint restricted-imports", c: "#a78bfa", bg: "#171d38" },
          { y: 220, t: "Layer 1: Concise Repo Memory", s: "AGENTS.md (<200L) + lessons.md (Advisory)", c: "#fbbf24", bg: "#211a0c" },
        ].map((l, i) => (
          <g key={i}>
            <rect x="388" y={l.y} width="340" height="44" rx="8" fill={l.bg} stroke={l.c} strokeWidth="1.3" />
            <text x="558" y={l.y + 18} textAnchor="middle" fill={l.c} fontSize="9.4" fontWeight="800">
              {l.t}
            </text>
            <text x="558" y={l.y + 34} textAnchor="middle" fill="#e2e8f0" fontSize="8.3" fontFamily="monospace">
              {l.s}
            </text>
          </g>
        ))}
      </g>
    ),
  },
  {
    id: "lesson-aisdlc-principal-leadership-governance",
    badge: "AI-SDLC • Governance & Paved Roads",
    accent: "violet",
    eyebrowPrefix: "Leadership Blueprint",
    title: "90-Day Enterprise AI-SDLC Rollout, ZDR Gateway & Risk-Tiered Review Zones",
    caption:
      "Replace Shadow AI bans with a secure Zero-Data-Retention paved road: roll out in 3 phases (Gateway → Lighthouse Pilots → Platform Scale) with Green/Yellow/Red review zones.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top: 3-Phase Rollout */}
        {[
          { x: 16, w: 226, t: "Phase 1 (Wks 1–4): Foundation", s1: "Enterprise ZDR LLM Gateway", s2: "SSO + Secret Redaction + Budgets", c: "#38bdf8", bg: "#0e2238" },
          { x: 268, w: 224, t: "Phase 2 (Wks 5–8): Lighthouses", s1: "2–3 Volunteer Pilot Teams", s2: "Baseline DORA + Rework + ArchUnit", c: "#fbbf24", bg: "#211a0c" },
          { x: 518, w: 226, t: "Phase 3 (Wks 9–12+): Scale", s1: "IDP Paved Roads & Templates", s2: "Vetted MCP Registry + Champions", c: "#34d399", bg: "#0c2620" },
        ].map((p, i) => (
          <g key={i}>
            <rect x={p.x} y="18" width={p.w} height="114" rx="10" fill={p.bg} stroke={p.c} strokeWidth="1.5" />
            <text x={p.x + p.w / 2} y="44" textAnchor="middle" fill={p.c} fontSize="9.6" fontWeight="800">
              {p.t}
            </text>
            <text x={p.x + p.w / 2} y="74" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
              {p.s1}
            </text>
            <text x={p.x + p.w / 2} y="98" textAnchor="middle" fill="#cbd5e1" fontSize="8.4" fontFamily="monospace">
              {p.s2}
            </text>
          </g>
        ))}
        <line x1="242" y1="75" x2="266" y2="75" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />
        <line x1="492" y1="75" x2="516" y2="75" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />

        {/* Bottom: Risk-Tiered Governance Zones */}
        <rect x="16" y="150" width="728" height="128" rx="10" fill="#0f172a" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="32" y="172" fill="#c4b5fd" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          RISK-TIERED AI CODE REVIEW ZONES (ONE-WAY VS. TWO-WAY DOORS)
        </text>
        <rect x="32" y="188" width="222" height="74" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.4" />
        <text x="143" y="210" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">GREEN ZONE</text>
        <text x="143" y="230" textAnchor="middle" fill="#d1fae5" fontSize="8.5">Tests, Docs, UI Boilerplate</text>
        <text x="143" y="248" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">1 Peer + Fast CI Gate</text>

        <rect x="268" y="188" width="224" height="74" rx="8" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="380" y="210" textAnchor="middle" fill="#fcd34d" fontSize="9.8" fontWeight="800">YELLOW ZONE</text>
        <text x="380" y="230" textAnchor="middle" fill="#fef3c7" fontSize="8.5">Core Business Logic &amp; APIs</text>
        <text x="380" y="248" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">Senior + Contract/Slice Tests</text>

        <rect x="506" y="188" width="222" height="74" rx="8" fill="#260b14" stroke="#fb7185" strokeWidth="1.4" />
        <text x="617" y="210" textAnchor="middle" fill="#fda4af" fontSize="9.8" fontWeight="800">RED ZONE</text>
        <text x="617" y="230" textAnchor="middle" fill="#fecdd3" fontSize="8.5">Auth, Crypto, DB Migrations</text>
        <text x="617" y="248" textAnchor="middle" fill="#fda4af" fontSize="8" fontFamily="monospace">Mandatory Staff+ &amp; Security</text>
      </g>
    ),
  },

  // ===================== FDE (4) =====================
  {
    id: "lesson-fde-palantir-decomp-lifecycle",
    badge: "FDE • Palantir Decomp & V1",
    accent: "emerald",
    eyebrowPrefix: "FDE Blueprint",
    title: "Palantir 6-Step MECE Decomposition & 4-Week Vertical Slice V1",
    caption:
      "Never boil the ocean with a 6-month data lake across 12 systems. Decompose frontline operational pain MECE, pick ONE high-leverage wedge across 2 essential sources, and close the loop with operator write-back in 4 weeks.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Top: 6-Step Decomp Flow */}
        <rect x="16" y="16" width="728" height="114" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="36" fill="#7dd3fc" fontSize="9.6" fontWeight="800" fontFamily="monospace">
          PALANTIR 6-STEP DECOMP CADENCE (45-MINUTE INTERVIEW RUBRIC)
        </text>
        {[
          { x: 26, t: "1. Clarify", s: "Shadow ops", c: "#38bdf8" },
          { x: 146, t: "2. MECE Tree", s: "Root causes", c: "#a78bfa" },
          { x: 266, t: "3. Prioritize", s: "1 Wedge KPI", c: "#fbbf24" },
          { x: 386, t: "4. 4-Wk V1", s: "2 Systems", c: "#34d399" },
          { x: 506, t: "5. Adoption", s: "Save 10m/shift", c: "#38bdf8" },
          { x: 626, t: "6. Trade-Offs", s: "10x & Core", c: "#f472b6" },
        ].map((s, i) => (
          <g key={i}>
            <rect x={s.x} y="50" width="108" height="62" rx="7" fill="#11192d" stroke={s.c} strokeWidth="1.3" />
            <text x={s.x + 54} y="75" textAnchor="middle" fill={s.c} fontSize="9.2" fontWeight="800">{s.t}</text>
            <text x={s.x + 54} y="95" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">{s.s}</text>
          </g>
        ))}

        {/* Bottom: Vertical Slice vs Boiling the Ocean */}
        <rect x="16" y="146" width="728" height="142" rx="10" fill="#0c2620" stroke="#34d399" strokeWidth="1.5" />
        <text x="32" y="168" fill="#6ee7b7" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          4-WEEK VERTICAL SLICE ON REAL MESSY DATA (CLOSED-LOOP ACTION)
        </text>
        <rect x="32" y="186" width="154" height="62" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="109" y="210" textAnchor="middle" fill="#7dd3fc" fontSize="9.4" fontWeight="800">2 Mandatory Sources</text>
        <text x="109" y="229" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">EHR + Pharmacy (Skip 9)</text>

        <line x1="186" y1="217" x2="218" y2="217" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        <rect x="222" y="186" width="154" height="62" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="299" y="210" textAnchor="middle" fill="#c4b5fd" fontSize="9.4" fontWeight="800">Ontology Join</text>
        <text x="299" y="229" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">MRN + RxNorm Match</text>

        <line x1="376" y1="217" x2="408" y2="217" stroke="#a78bfa" strokeWidth="1.6" markerEnd={m.violet} />

        <rect x="412" y="186" width="152" height="62" rx="8" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.3" />
        <text x="488" y="210" textAnchor="middle" fill="#fcd34d" fontSize="9.4" fontWeight="800">Decision Queue</text>
        <text x="488" y="229" textAnchor="middle" fill="#fef3c7" fontSize="8.3">1-Click Clinician Action</text>

        <line x1="564" y1="217" x2="596" y2="217" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="600" y="186" width="128" height="62" rx="8" fill="#064e3b" stroke="#34d399" strokeWidth="1.4" />
        <text x="664" y="210" textAnchor="middle" fill="#6ee7b7" fontSize="9.4" fontWeight="800">Write-Back KPI</text>
        <text x="664" y="229" textAnchor="middle" fill="#d1fae5" fontSize="8.3">-40% Med Errors!</text>

        <text x="380" y="274" textAnchor="middle" fill="#a7f3d0" fontSize="8.5" fontFamily="monospace">
          a16z Lifecycle: Discover → Prototype on Real Data → Prove Metric Value → Harden → Transition
        </text>
      </g>
    ),
  },
  {
    id: "lesson-fde-learning-round-debugging",
    badge: "FDE • Learning Round Protocol",
    accent: "amber",
    eyebrowPrefix: "FDE Blueprint",
    title: "45-Minute FDE Learning Round & Undocumented API Boundary Hardening",
    caption:
      "Orient via tests and types first, verify ground-truth runtime behavior with a 5-line probe, narrate mental-model revisions aloud, and harden brittle customer APIs against HTTP 200 error envelopes and cursor loops.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top: 45-Minute Protocol */}
        {[
          { x: 16, w: 168, t: "0–8m: Orient", s: "Types, Tests, Fixtures", c: "#38bdf8", bg: "#0e2238" },
          { x: 202, w: 168, t: "8–18m: Probe", s: "Run 5-line Live Repro", c: "#fbbf24", bg: "#211a0c" },
          { x: 388, w: 168, t: "18–33m: Extend", s: "Hypothesis → Fix → Test", c: "#a78bfa", bg: "#171d38" },
          { x: 574, w: 170, t: "33–45m: Harden", s: "Timeouts, Zod, Retries", c: "#34d399", bg: "#0c2620" },
        ].map((p, i) => (
          <g key={i}>
            <rect x={p.x} y="20" width={p.w} height="92" rx="9" fill={p.bg} stroke={p.c} strokeWidth="1.5" />
            <text x={p.x + p.w / 2} y="52" textAnchor="middle" fill={p.c} fontSize="10" fontWeight="800">{p.t}</text>
            <text x={p.x + p.w / 2} y="78" textAnchor="middle" fill="#e2e8f0" fontSize="8.8">{p.s}</text>
          </g>
        ))}
        <line x1="184" y1="66" x2="200" y2="66" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />
        <line x1="370" y1="66" x2="386" y2="66" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />
        <line x1="556" y1="66" x2="572" y2="66" stroke="#a78bfa" strokeWidth="1.6" markerEnd={m.violet} />

        {/* Bottom: Boundary Hardening Pipeline */}
        <rect x="16" y="134" width="728" height="142" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.5" />
        <text x="32" y="156" fill="#fda4af" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          HARDENING AN UNDOCUMENTED LEGACY CUSTOMER API AT THE BOUNDARY
        </text>
        {[
          { x: 32, w: 158, t: "1. Timeout + Retry", s: "5s cap • 429/5xx jitter", c: "#38bdf8" },
          { x: 208, w: 162, t: "2. Envelope Check", s: "Catch HTTP 200 ERR!", c: "#fb7185" },
          { x: 388, w: 162, t: "3. Schema Guard", s: "Zod/Pydantic drift fail", c: "#fbbf24" },
          { x: 568, w: 160, t: "4. Cursor Loop Set", s: "Stop infinite pagination", c: "#34d399" },
        ].map((g, i) => (
          <g key={i}>
            <rect x={g.x} y="174" width={g.w} height="76" rx="8" fill="#11192d" stroke={g.c} strokeWidth="1.4" />
            <text x={g.x + g.w / 2} y="202" textAnchor="middle" fill={g.c} fontSize="9.5" fontWeight="800">{g.t}</text>
            <text x={g.x + g.w / 2} y="224" textAnchor="middle" fill="#cbd5e1" fontSize="8.4" fontFamily="monospace">{g.s}</text>
          </g>
        ))}
        <line x1="190" y1="212" x2="206" y2="212" stroke="#38bdf8" strokeWidth="1.5" markerEnd={m.sky} />
        <line x1="370" y1="212" x2="386" y2="212" stroke="#fb7185" strokeWidth="1.5" markerEnd={m.pink} />
        <line x1="550" y1="212" x2="566" y2="212" stroke="#fbbf24" strokeWidth="1.5" markerEnd={m.amber} />
      </g>
    ),
  },
  {
    id: "lesson-fde-enterprise-ai-architecture",
    badge: "FDE • 5-Layer Enterprise AI",
    accent: "indigo",
    eyebrowPrefix: "Enterprise AI Blueprint",
    title: "a16z 5-Layer Air-Gapped Enterprise AI Stack with ACL Pre-Filtering & HITL",
    caption:
      "The LLM is only 15% of enterprise AI production. Wrap VPC-private ZDR endpoints with canonical ontology ingestion, ACL-pre-filtered hybrid search, confidence-gated HITL queues, and customer golden evals.",
    viewBox: "0 0 760 310",
    render: (m) => (
      <g>
        <rect x="14" y="14" width="732" height="282" rx="12" fill="#0f172a" stroke="#a78bfa" strokeWidth="1.6" />
        <text x="30" y="34" fill="#c4b5fd" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          AIR-GAPPED CUSTOMER VPC (PRIVATELINK • CMEK KMS • ZERO DATA RETENTION • SIEM AUDIT)
        </text>
        {[
          { y: 46, l: "Layer 5: Continuous Customer Evals & OTel", d: "100–300 SME Golden Cases in CI • Priority Queue + 429 Fallback", c: "#34d399", bg: "#0c2620" },
          { y: 94, l: "Layer 4: Least-Privilege Action Tools", d: "OBO User Tokens • Idempotency Keys • Dry-Run ERP Write-Back", c: "#38bdf8", bg: "#0e2238" },
          { y: 142, l: "Layer 3: Bounded Orchestration & HITL Gate", d: "PrivateLink LLM • Confidence < 0.92 or > $10k → SME Review Queue", c: "#fbbf24", bg: "#211a0c" },
          { y: 190, l: "Layer 2: ACL-Pre-Filtered Hybrid Retrieval", d: "BM25 + Dense Vector + SQL • Filter User ACLs BEFORE Top-K Rank!", c: "#a78bfa", bg: "#171d38" },
          { y: 238, l: "Layer 1: Canonical Ontology & Lineage", d: "SAP CDC + SFTP CSV Quarantine DLQ → Watermarked Idempotent Upsert", c: "#f472b6", bg: "#211226" },
        ].map((row, i) => (
          <g key={i}>
            <rect x="30" y={row.y} width="700" height="40" rx="8" fill={row.bg} stroke={row.c} strokeWidth="1.3" />
            <text x="46" y={row.y + 17} fill={row.c} fontSize="9.6" fontWeight="800">{row.l}</text>
            <text x="46" y={row.y + 32} fill="#e2e8f0" fontSize="8.4" fontFamily="monospace">{row.d}</text>
          </g>
        ))}
        <line x1="712" y1="238" x2="712" y2="88" stroke="#34d399" strokeWidth="1.5" strokeDasharray="3 3" markerEnd={m.green} />
      </g>
    ),
  },
  {
    id: "lesson-fde-principal-productization",
    badge: "FDE • Two-Way Product Loop",
    accent: "emerald",
    eyebrowPrefix: "Strategy Blueprint",
    title: "Escaping the Consulting Trap: The Two-Way FDE ↔ Core Productization Loop",
    caption:
      "Isolate Customer 1's solution behind an Extension SDK boundary, validate repeatability across Customers 2–3, graduate the primitive into Core Platform, and retire the early fork so Time-to-Value drops for every new logo.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top Loop */}
        <rect x="16" y="24" width="214" height="122" rx="10" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="123" y="48" textAnchor="middle" fill="#7dd3fc" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          FIELD DISCOVERY (FDE)
        </text>
        <text x="123" y="74" textAnchor="middle" fill="#f8fafc" fontSize="9.4" fontWeight="700">
          1 Customer, Many Capabilities
        </text>
        <text x="123" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          Ship Customer 1 cleanly via
        </text>
        <text x="123" y="114" textAnchor="middle" fill="#7dd3fc" fontSize="8.4" fontFamily="monospace">
          Extension SDK (No Core Fork!)
        </text>

        <line x1="230" y1="74" x2="274" y2="74" stroke="#fbbf24" strokeWidth="1.8" markerEnd={m.amber} />

        <rect x="278" y="24" width="204" height="122" rx="10" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.6" />
        <text x="380" y="48" textAnchor="middle" fill="#fcd34d" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          RULE OF 2–3 SIGNALS
        </text>
        <text x="380" y="74" textAnchor="middle" fill="#fef3c7" fontSize="9.4" fontWeight="700">
          Validate Repeatability
        </text>
        <text x="380" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          Customers B &amp; C need same
        </text>
        <text x="380" y="114" textAnchor="middle" fill="#fcd34d" fontSize="8.4" fontFamily="monospace">
          primitive → Shared RFC
        </text>

        <line x1="482" y1="74" x2="526" y2="74" stroke="#34d399" strokeWidth="1.8" markerEnd={m.green} />

        <rect x="530" y="24" width="214" height="122" rx="10" fill="#0c2620" stroke="#34d399" strokeWidth="1.6" />
        <text x="637" y="48" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          CORE PRODUCT PLATFORM
        </text>
        <text x="637" y="74" textAnchor="middle" fill="#ecfdf5" fontSize="9.4" fontWeight="700">
          1 Capability, Many Customers
        </text>
        <text x="637" y="96" textAnchor="middle" fill="#d1fae5" fontSize="8.4">
          Ship Native Core Primitive
        </text>
        <text x="637" y="114" textAnchor="middle" fill="#6ee7b7" fontSize="8.4" fontFamily="monospace">
          1-Quarter Fork Retirement!
        </text>

        {/* Return arrow: Migrate Customer A & accelerate Customer N+1 */}
        <path d="M 637 146 V 176 H 123 V 149" fill="none" stroke="#34d399" strokeWidth="1.7" strokeDasharray="5 3" markerEnd={m.green} />
        <text x="380" y="169" textAnchor="middle" fill="#6ee7b7" fontSize="8.6" fontWeight="700" fontFamily="monospace">
          Migrate Customer 1 off bespoke adapter → Next deployment drops from 8 weeks to 5 days!
        </text>

        {/* Bottom Contrast */}
        <rect x="16" y="198" width="356" height="78" rx="9" fill="#260b14" stroke="#fb7185" strokeWidth="1.4" />
        <text x="194" y="222" textAnchor="middle" fill="#fda4af" fontSize="9.6" fontWeight="800">
          ❌ Consulting Trap
        </text>
        <text x="194" y="244" textAnchor="middle" fill="#fecdd3" fontSize="8.5">
          15 divergent customer forks • Shrinking gross margin
        </text>
        <text x="194" y="262" textAnchor="middle" fill="#94a3b8" fontSize="8">
          FDEs stuck on permanent account maintenance
        </text>

        <rect x="388" y="198" width="356" height="78" rx="9" fill="#0c2620" stroke="#34d399" strokeWidth="1.4" />
        <text x="566" y="222" textAnchor="middle" fill="#6ee7b7" fontSize="9.6" fontWeight="800">
          ✅ Compounding Platform Leverage
        </text>
        <text x="566" y="244" textAnchor="middle" fill="#d1fae5" fontSize="8.5">
          Core stays tenant-agnostic • Versioned Extension SDKs
        </text>
        <text x="566" y="262" textAnchor="middle" fill="#a7f3d0" fontSize="8">
          Compressing Time-to-Value + High Software Margin
        </text>
      </g>
    ),
  },
];
