import type { SystemDesignDiagramSpec } from "./systemDesignTypes";

export const SD_WEB_STAFF_DIAGRAMS: SystemDesignDiagramSpec[] = [
  // ===================== L16: CORE DOMAIN VS INFRASTRUCTURE BOUNDARY =====================
  {
    id: "lesson-sd-int-clean-core-domain",
    badge: "Web Architecture • Core vs Infrastructure",
    title: "Separating Core Domain Code from Infrastructure via Dependency Inversion",
    caption:
      "Core code runs purely in memory with zero DB, HTTP, or Spring dependencies; outer Infrastructure adapters depend inward on Domain interfaces.",
    viewBox: "0 0 760 285",
    render: (m) => (
      <g>
        {/* Left Box: Infrastructure (Outer) */}
        <rect x="18" y="24" width="290" height="236" rx="12" fill="#181224" stroke="#f472b6" strokeWidth="1.8" strokeDasharray="6 4" />
        <text x="163" y="46" textAnchor="middle" fill="#f9a8d4" fontSize="10.5" fontWeight="800" fontFamily="monospace">
          INFRASTRUCTURE LAYER (OUTER I/O)
        </text>

        <rect x="36" y="62" width="254" height="52" rx="8" fill="#1f172e" stroke="#f472b6" strokeWidth="1.3" />
        <text x="163" y="83" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="700">
          OrderController (@RestController)
        </text>
        <text x="163" y="101" textAnchor="middle" fill="#cbd5e1" fontSize="9.3">
          Parses HTTP Request • Calls Core • Returns JSON
        </text>

        <rect x="36" y="128" width="254" height="52" rx="8" fill="#1f172e" stroke="#fbbf24" strokeWidth="1.3" />
        <text x="163" y="149" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="700">
          JdbcOrderRepository (Prod SQL)
        </text>
        <text x="163" y="167" textAnchor="middle" fill="#cbd5e1" fontSize="9.3">
          SQL INSERT/SELECT • PostgreSQL / JPA Mapping
        </text>

        <rect x="36" y="194" width="254" height="50" rx="8" fill="#0f2622" stroke="#34d399" strokeWidth="1.3" strokeDasharray="4 3" />
        <text x="163" y="215" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">
          InMemoryOrderRepository (Test Fake)
        </text>
        <text x="163" y="232" textAnchor="middle" fill="#cbd5e1" fontSize="9.2">
          HashMap in RAM • Runs Unit Tests in &lt;5ms!
        </text>

        {/* Boundary Wall */}
        <line x1="364" y1="18" x2="364" y2="266" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="7 5" />
        <rect x="316" y="122" width="96" height="40" rx="8" fill="#0c1f38" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="364" y="139" textAnchor="middle" fill="#7dd3fc" fontSize="9.2" fontWeight="800" fontFamily="monospace">
          DIP BOUNDARY
        </text>
        <text x="364" y="153" textAnchor="middle" fill="#38bdf8" fontSize="9.2" fontWeight="700">
          Deps Inward →
        </text>

        {/* Arrows crossing boundary (all pointing RIGHT into Core!) */}
        <line x1="290" y1="88" x2="430" y2="88" stroke="#38bdf8" strokeWidth="1.8" markerEnd={m.sky} />
        <line x1="290" y1="154" x2="430" y2="178" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 3" markerEnd={m.amber} />
        <line x1="290" y1="219" x2="430" y2="196" stroke="#34d399" strokeWidth="1.8" strokeDasharray="5 3" markerEnd={m.green} />

        {/* Right Box: Core Domain (Inner) */}
        <rect x="424" y="24" width="318" height="236" rx="12" fill="#0c1f38" stroke="#38bdf8" strokeWidth="2" />
        <text x="583" y="46" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="800" fontFamily="monospace">
          CORE DOMAIN LAYER (PURE JAVA • 0 I/O)
        </text>

        <rect x="442" y="62" width="282" height="82" rx="8" fill="#112746" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="583" y="83" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="800">
          Order (Entity) + EmailAddress / Money (VOs)
        </text>
        <text x="583" y="102" textAnchor="middle" fill="#cbd5e1" fontSize="9.6">
          Enforces Invariants in Constructor (qty &gt; 0, email)
        </text>
        <text x="583" y="120" textAnchor="middle" fill="#7dd3fc" fontSize="9.2" fontFamily="monospace">
          total = qty * price • Pure CPU + RAM only
        </text>
        <text x="583" y="135" textAnchor="middle" fill="#34d399" fontSize="8.8" fontFamily="monospace">
          Zero SQL • Zero HTTP • Zero Spring Imports
        </text>

        <rect x="442" y="160" width="282" height="74" rx="8" fill="#13223b" stroke="#a78bfa" strokeWidth="1.6" />
        <text x="583" y="180" textAnchor="middle" fill="#c4b5fd" fontSize="9.5" fontWeight="700" fontFamily="monospace">
          &lt;&lt;interface&gt;&gt; DOMAIN PORT
        </text>
        <text x="583" y="199" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="800">
          OrderRepository
        </text>
        <text x="583" y="218" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
          save(Order): long  |  getById(long): Order
        </text>
      </g>
    ),
  },

  // ===================== L17: CQRS READ/VIEW MODELS & APPLICATION SERVICES =====================
  {
    id: "lesson-sd-int-cqrs-read-models-commands",
    badge: "Web Architecture • Pragmatic CQRS",
    title: "Command Write Path vs. Read/View Model Query Path",
    caption:
      "Write commands mutate Domain Entities through Application Services to protect invariants, while Read queries project lean immutable ViewModels directly for UI/JSON.",
    viewBox: "0 0 760 280",
    render: (m) => (
      <g>
        {/* TOP LANE: WRITE / COMMAND PATH */}
        <rect x="16" y="20" width="728" height="106" rx="10" fill="#11192d" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="40" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          WRITE PATH (COMMANDS — PROTECT INVARIANTS)
        </text>

        <rect x="32" y="52" width="128" height="58" rx="8" fill="#172542" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="96" y="75" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="700">
          POST /api/orders
        </text>
        <text x="96" y="93" textAnchor="middle" fill="#cbd5e1" fontSize="9">
          Thin Controller
        </text>

        <line x1="160" y1="81" x2="184" y2="81" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        <rect x="188" y="52" width="150" height="58" rx="8" fill="#172542" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="263" y="74" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="700" fontFamily="monospace">
          PlaceOrderCommand
        </text>
        <text x="263" y="93" textAnchor="middle" fill="#cbd5e1" fontSize="9">
          Immutable Intent DTO
        </text>

        <line x1="338" y1="81" x2="362" y2="81" stroke="#a78bfa" strokeWidth="1.7" markerEnd={m.violet} />

        <rect x="366" y="52" width="174" height="58" rx="8" fill="#0f253c" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="453" y="74" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="800">
          PlaceOrderService
        </text>
        <text x="453" y="93" textAnchor="middle" fill="#7dd3fc" fontSize="9">
          Orchestrates Order Entity
        </text>

        <line x1="540" y1="81" x2="564" y2="81" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        <rect x="568" y="52" width="160" height="58" rx="8" fill="#1f172e" stroke="#f472b6" strokeWidth="1.4" />
        <text x="648" y="74" textAnchor="middle" fill="#f9a8d4" fontSize="10.5" fontWeight="700">
          OrderRepository
        </text>
        <text x="648" y="93" textAnchor="middle" fill="#cbd5e1" fontSize="9">
          ACID Write → Primary DB
        </text>

        {/* BOTTOM LANE: READ / QUERY PATH */}
        <rect x="16" y="146" width="728" height="112" rx="10" fill="#0c1f1c" stroke="#34d399" strokeWidth="1.5" />
        <text x="32" y="166" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          READ PATH (QUERIES — FAST IMMUTABLE PROJECTIONS, NO WRITE ENTITY LEAK)
        </text>

        <rect x="32" y="178" width="128" height="62" rx="8" fill="#102b25" stroke="#34d399" strokeWidth="1.2" />
        <text x="96" y="201" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="700">
          GET /orders/recent
        </text>
        <text x="96" y="219" textAnchor="middle" fill="#cbd5e1" fontSize="9">
          Thin Controller
        </text>

        <line x1="160" y1="209" x2="188" y2="209" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />

        <rect x="192" y="178" width="194" height="62" rx="8" fill="#102b25" stroke="#34d399" strokeWidth="1.5" />
        <text x="289" y="201" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="800">
          OrderListViewRepository
        </text>
        <text x="289" y="219" textAnchor="middle" fill="#6ee7b7" fontSize="9">
          Lean SQL JOIN / Read Replica
        </text>

        <line x1="386" y1="209" x2="414" y2="209" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />

        <rect x="418" y="178" width="310" height="62" rx="8" fill="#132e27" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="573" y="199" textAnchor="middle" fill="#fcd34d" fontSize="10.5" fontWeight="800" fontFamily="monospace">
          OrderListViewModel (Java Record DTO)
        </text>
        <text x="573" y="218" textAnchor="middle" fill="#cbd5e1" fontSize="9.3">
          orderId, orderDate, customerName, formattedTotal
        </text>
        <text x="573" y="232" textAnchor="middle" fill="#34d399" fontSize="8.8">
          Immutable • Zero state-mutating methods exposed!
        </text>
      </g>
    ),
  },

  // ===================== L18: HEXAGONAL ARCHITECTURE (PORTS & ADAPTERS) =====================
  {
    id: "lesson-sd-adv-layered-hexagonal-architecture",
    badge: "Web Architecture • Ports & Adapters",
    title: "Hexagonal Architecture (Primary Driving vs. Secondary Driven Adapters)",
    caption:
      "Every external channel and I/O dependency plugs into the application core through explicit Ports and swappable 1-to-N Adapters while dependencies point strictly inward.",
    viewBox: "0 0 760 320",
    render: (m) => (
      <g>
        <text x="108" y="26" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          PRIMARY / DRIVING ADAPTERS
        </text>

        <rect x="18" y="42" width="180" height="54" rx="8" fill="#0f2622" stroke="#34d399" strokeWidth="1.5" />
        <text x="108" y="64" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          OrderRestController
        </text>
        <text x="108" y="81" textAnchor="middle" fill="#cbd5e1" fontSize="9.2">
          HTTP / JSON Web UI
        </text>

        <rect x="18" y="114" width="180" height="54" rx="8" fill="#0f2622" stroke="#34d399" strokeWidth="1.5" />
        <text x="108" y="136" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          ImportOrderCsvCommand
        </text>
        <text x="108" y="153" textAnchor="middle" fill="#cbd5e1" fontSize="9.2">
          CLI Batch Channel
        </text>

        <rect x="18" y="186" width="180" height="54" rx="8" fill="#0f2622" stroke="#34d399" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="108" y="208" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">
          JUnit 5 Test Harness
        </text>
        <text x="108" y="225" textAnchor="middle" fill="#cbd5e1" fontSize="9.2">
          Direct Core Execution
        </text>

        <polygon
          points="318,40 442,40 502,142 442,244 318,244 258,142"
          fill="#131c36"
          stroke="#a78bfa"
          strokeWidth="2.4"
        />
        <text x="380" y="66" textAnchor="middle" fill="#c4b5fd" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          APPLICATION LAYER
        </text>
        <text x="380" y="82" textAnchor="middle" fill="#cbd5e1" fontSize="9.2">
          PlaceOrderHandler • Commands
        </text>

        <polygon
          points="344,98 416,98 450,152 416,206 344,206 310,152"
          fill="#0c2340"
          stroke="#38bdf8"
          strokeWidth="2"
        />
        <text x="380" y="138" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          DOMAIN CORE
        </text>
        <text x="380" y="156" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="800">
          Order Entity
        </text>
        <text x="380" y="173" textAnchor="middle" fill="#cbd5e1" fontSize="9">
          VOs • Events • Rules
        </text>
        <text x="380" y="229" textAnchor="middle" fill="#a78bfa" fontSize="8.8" fontFamily="monospace">
          PORTS (INTERFACES)
        </text>

        <line x1="198" y1="69" x2="284" y2="96" stroke="#34d399" strokeWidth="1.8" markerEnd={m.green} />
        <line x1="198" y1="141" x2="255" y2="141" stroke="#34d399" strokeWidth="1.8" markerEnd={m.green} />
        <line x1="198" y1="213" x2="284" y2="188" stroke="#34d399" strokeWidth="1.8" markerEnd={m.green} />

        <text x="652" y="26" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="800" fontFamily="monospace">
          SECONDARY / DRIVEN ADAPTERS
        </text>

        <rect x="562" y="42" width="180" height="54" rx="8" fill="#21190e" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="652" y="64" textAnchor="middle" fill="#f8fafc" fontSize="10.8" fontWeight="700">
          Jpa / InMemory Repo
        </text>
        <text x="652" y="81" textAnchor="middle" fill="#fcd34d" fontSize="9">
          impl OrderRepository
        </text>

        <rect x="562" y="114" width="180" height="54" rx="8" fill="#21190e" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="652" y="136" textAnchor="middle" fill="#f8fafc" fontSize="10.8" fontWeight="700">
          SMTP / SMS / FakeLog
        </text>
        <text x="652" y="153" textAnchor="middle" fill="#fcd34d" fontSize="9">
          impl OrderNotification
        </text>

        <rect x="562" y="186" width="180" height="54" rx="8" fill="#21190e" stroke="#f472b6" strokeWidth="1.5" />
        <text x="652" y="208" textAnchor="middle" fill="#f8fafc" fontSize="10.8" fontWeight="700">
          CustomerHttpAdapter
        </text>
        <text x="652" y="225" textAnchor="middle" fill="#f9a8d4" fontSize="9">
          impl CustomerContextPort
        </text>

        <line x1="562" y1="69" x2="476" y2="96" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 3" markerEnd={m.amber} />
        <line x1="562" y1="141" x2="506" y2="141" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 3" markerEnd={m.amber} />
        <line x1="562" y1="213" x2="476" y2="188" stroke="#f472b6" strokeWidth="1.8" strokeDasharray="5 3" markerEnd={m.pink} />

        <rect x="90" y="268" width="580" height="34" rx="8" fill="#0f172a" stroke="#334155" strokeWidth="1.3" />
        <text x="380" y="289" textAnchor="middle" fill="#38bdf8" fontSize="10.2" fontWeight="800" fontFamily="monospace">
          DEPENDENCY RULE:   Driving Adapters ──▶ Core Ports ◀── Driven Adapters (1-to-N Swappable)
        </text>
      </g>
    ),
  },

  // ===================== L19: MULTI-REGION TOPOLOGIES & 5-PHASE ZERO-DOWNTIME MIGRATION =====================
  {
    id: "lesson-sd-staff-tradeoffs-migrations",
    badge: "Staff+ Strategy • Migrations & DR",
    title: "Multi-Region DR Topologies & 5-Phase Zero-Downtime CDC Migration",
    caption:
      "Choose Active-Passive vs. Geo-Pinned Active-Active explicitly on RPO/RTO/cost, and execute live 50TB migrations via Expand → Debezium CDC → Shadow Parity → Cutover (+ Reverse CDC) → Contract.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top Row: 5-Phase Live Migration Dance */}
        <rect x="16" y="18" width="728" height="114" rx="10" fill="#10182d" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="38" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          5-PHASE ZERO-DOWNTIME LIVE MIGRATION PLAYBOOK (INSTANT ROLLBACK)
        </text>

        {[
          { x: 28, c: "#38bdf8", t: "1. Expand", s1: "Additive schema", s2: "Back-compatible" },
          { x: 172, c: "#a78bfa", t: "2. CDC + Fill", s1: "Debezium WAL", s2: "Throttled backfill" },
          { x: 316, c: "#fbbf24", t: "3. Parity", s1: "Shadow reads", s2: "0.000% diff 72h" },
          { x: 460, c: "#34d399", t: "4. Cutover", s1: "1→10→100% flag", s2: "+ Reverse CDC" },
          { x: 604, c: "#f472b6", t: "5. Contract", s1: "Drop legacy", s2: "After bake window" },
        ].map((p, idx) => (
          <g key={p.t}>
            <rect x={p.x} y="52" width="128" height="66" rx="8" fill="#16213c" stroke={p.c} strokeWidth="1.4" />
            <text x={p.x + 64} y="73" textAnchor="middle" fill={p.c} fontSize="10" fontWeight="800">
              {p.t}
            </text>
            <text x={p.x + 64} y="91" textAnchor="middle" fill="#f8fafc" fontSize="8.8">
              {p.s1}
            </text>
            <text x={p.x + 64} y="106" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
              {p.s2}
            </text>
            {idx < 4 && (
              <line x1={p.x + 128} y1="85" x2={p.x + 141} y2="85" stroke="#94a3b8" strokeWidth="1.5" markerEnd={m.sky} />
            )}
          </g>
        ))}

        {/* Bottom Panel: 3 Multi-Region Topologies */}
        <rect x="16" y="148" width="728" height="130" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="169" fill="#fcd34d" fontSize="10" fontWeight="800" fontFamily="monospace">
          MULTI-REGION TOPOLOGY TRADE-OFF MATRIX (RPO • RTO • WRITE LATENCY • COST)
        </text>

        <rect x="30" y="182" width="222" height="82" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="141" y="201" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800">
          Active-Passive (Warm)
        </text>
        <text x="141" y="219" textAnchor="middle" fill="#e2e8f0" fontSize="8.8">
          RPO: secs | RTO: 2–5 min
        </text>
        <text x="141" y="236" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          ~1.5x cost • Simple 1-writer
        </text>
        <text x="141" y="253" textAnchor="middle" fill="#6ee7b7" fontSize="8.3" fontFamily="monospace">
          Default for FinTech / SaaS
        </text>

        <rect x="268" y="182" width="222" height="82" rx="8" fill="#0d2420" stroke="#34d399" strokeWidth="1.3" />
        <text x="379" y="201" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800">
          Active-Active (Geo-Pinned)
        </text>
        <text x="379" y="219" textAnchor="middle" fill="#e2e8f0" fontSize="8.8">
          RPO: ~0 | RTO: &lt;1 min
        </text>
        <text x="379" y="236" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          ~2x cost • Home-region cells
        </text>
        <text x="379" y="253" textAnchor="middle" fill="#fcd34d" fontSize="8.3" fontFamily="monospace">
          Ideal for EU GDPR residency
        </text>

        <rect x="506" y="182" width="222" height="82" rx="8" fill="#241321" stroke="#f472b6" strokeWidth="1.3" />
        <text x="617" y="201" textAnchor="middle" fill="#f9a8d4" fontSize="10" fontWeight="800">
          Global Consensus (Spanner)
        </text>
        <text x="617" y="219" textAnchor="middle" fill="#e2e8f0" fontSize="8.8">
          RPO: 0 | RTO: &lt;10s auto
        </text>
        <text x="617" y="236" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          ~3x cost • 70–150ms WAN RTT
        </text>
        <text x="617" y="253" textAnchor="middle" fill="#f9a8d4" fontSize="8.3" fontFamily="monospace">
          Global auth / settlement
        </text>
      </g>
    ),
  },

  // ===================== L20: PRINCIPAL RFC & ADR DECISION LOOP =====================
  {
    id: "lesson-sd-staff-rfc-defense",
    badge: "Staff+ Strategy • Principal RFCs",
    title: "Principal Architecture Defense: Constraints → Options → Reversibility → Trigger",
    caption:
      "Principal panels grade intellectual honesty and organizational judgment: frame business stakes, name the rejected runner-up, classify One-Way vs. Two-Way Door reversibility, and set explicit revisit triggers.",
    viewBox: "0 0 760 285",
    render: (m) => (
      <g>
        {/* Top Row: 5-Minute Executive Pitch Flow */}
        <rect x="16" y="18" width="728" height="118" rx="10" fill="#10182d" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="32" y="38" fill="#c4b5fd" fontSize="10" fontWeight="800" fontFamily="monospace">
          THE 5-MINUTE PRINCIPAL PROJECT DEEP-DIVE &amp; RFC STRUCTURE
        </text>

        {[
          { x: 28, c: "#38bdf8", t: "1. Stakes (45s)", s1: "Scale, SLO, $$", s2: "Constraints" },
          { x: 172, c: "#a78bfa", t: "2. Scope (30s)", s1: "What YOU drove", s2: "vs. team exec" },
          { x: 316, c: "#fbbf24", t: "3. Trade-Off (2m)", s1: "2–3 Options +", s2: "Rejected runner-up" },
          { x: 460, c: "#f472b6", t: "4. Align (1m)", s1: "RFC / Prototype", s2: "Edge case fix" },
          { x: 604, c: "#34d399", t: "5. Impact (45s)", s1: "p99, -$180k/yr", s2: "Revisit trigger" },
        ].map((step, i) => (
          <g key={step.t}>
            <rect x={step.x} y="54" width="128" height="66" rx="8" fill="#17203a" stroke={step.c} strokeWidth="1.4" />
            <text x={step.x + 64} y="75" textAnchor="middle" fill={step.c} fontSize="9.6" fontWeight="800">
              {step.t}
            </text>
            <text x={step.x + 64} y="93" textAnchor="middle" fill="#f8fafc" fontSize="8.8">
              {step.s1}
            </text>
            <text x={step.x + 64} y="108" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
              {step.s2}
            </text>
            {i < 4 && (
              <line x1={step.x + 128} y1="87" x2={step.x + 141} y2="87" stroke="#94a3b8" strokeWidth="1.5" markerEnd={m.violet} />
            )}
          </g>
        ))}

        {/* Bottom Left: One-Way vs Two-Way Door */}
        <rect x="16" y="152" width="356" height="114" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="173" fill="#fcd34d" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          REVERSIBILITY FRAMING (ADR DECISION MATRIX)
        </text>
        <rect x="32" y="186" width="156" height="66" rx="7" fill="#241321" stroke="#f472b6" strokeWidth="1.2" />
        <text x="110" y="206" textAnchor="middle" fill="#f9a8d4" fontSize="9.8" fontWeight="800">
          One-Way Door
        </text>
        <text x="110" y="224" textAnchor="middle" fill="#e2e8f0" fontSize="8.6">
          Public API, DB engine,
        </text>
        <text x="110" y="239" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          Auth model → Deep RFC
        </text>

        <rect x="200" y="186" width="156" height="66" rx="7" fill="#0d2420" stroke="#34d399" strokeWidth="1.2" />
        <text x="278" y="206" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          Two-Way Door
        </text>
        <text x="278" y="224" textAnchor="middle" fill="#e2e8f0" fontSize="8.6">
          Cache TTL, internal lib,
        </text>
        <text x="278" y="239" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          feature flag → Ship fast
        </text>

        {/* Bottom Right: Handling Pushback */}
        <rect x="388" y="152" width="356" height="114" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="404" y="173" fill="#6ee7b7" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          DEFENDING TRADE-OFFS UNDER PANEL PUSHBACK
        </text>
        <text x="404" y="196" fill="#e2e8f0" fontSize="9.2">
          1. Own the constraint honestly (timeline, team size, Conway&apos;s Law)
        </text>
        <text x="404" y="216" fill="#e2e8f0" fontSize="9.2">
          2. Cite the tracked ADR &amp; exact downside you knowingly accepted
        </text>
        <text x="404" y="236" fill="#7dd3fc" fontSize="9.2" fontWeight="700">
          3. Name the quantitative revisit trigger:
        </text>
        <text x="404" y="253" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
          &quot;At &gt;10x writes or &gt;30 engineers, extract Module X via Outbox&quot;
        </text>
      </g>
    ),
  },
];
