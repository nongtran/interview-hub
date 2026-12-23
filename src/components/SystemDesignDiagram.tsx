import React from "react";
import { Layers } from "lucide-react";

interface SystemDesignDiagramSpec {
  id: string;
  badge: string;
  title: string;
  caption: string;
  viewBox?: string;
  render: () => React.ReactNode;
}

const SYSTEM_DESIGN_DIAGRAMS: SystemDesignDiagramSpec[] = [
  // ===================== L4: LOAD BALANCING L4/L7 & 5-LAYER CACHING =====================
  {
    id: "lesson-sd-basic-lb-caching",
    badge: "Foundations • L4/L7 & Caching",
    title: "Load Balancing (L4 vs L7) & 5-Layer Caching Pipeline",
    caption:
      "Requests stop at the earliest cache tier (Browser → CDN → Reverse Proxy → Redis → DB Buffer Pool), while Layer 7 LBs route dynamically across healthy stateless pods.",
    viewBox: "0 0 760 300",
    render: () => (
      <g>
        {/* Top Row: 5 Cache Tiers + LB Flow */}
        {/* Tier 1: Client */}
        <rect x="18" y="34" width="114" height="74" rx="10" fill="#11192d" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="75" y="54" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="700" fontFamily="monospace">
          TIER 1 CACHE
        </text>
        <text x="75" y="72" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="700">
          Browser / App
        </text>
        <text x="75" y="90" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
          Cache-Control / ETag
        </text>

        {/* Arrow 1 -> 2 */}
        <line x1="132" y1="71" x2="158" y2="71" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#sd-arrow-sky)" />

        {/* Tier 2: CDN Edge */}
        <rect x="162" y="34" width="114" height="74" rx="10" fill="#11192d" stroke="#34d399" strokeWidth="1.6" />
        <text x="219" y="54" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="700" fontFamily="monospace">
          TIER 2 CACHE
        </text>
        <text x="219" y="72" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="700">
          CDN Edge PoP
        </text>
        <text x="219" y="90" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
          Static Media / HTML
        </text>

        {/* Arrow 2 -> 3 */}
        <line x1="276" y1="71" x2="302" y2="71" stroke="#34d399" strokeWidth="1.8" markerEnd="url(#sd-arrow-green)" />

        {/* Tier 3: LB + Reverse Proxy */}
        <rect x="306" y="24" width="142" height="94" rx="10" fill="#17203a" stroke="#a78bfa" strokeWidth="2" />
        <text x="377" y="44" textAnchor="middle" fill="#c4b5fd" fontSize="9.5" fontWeight="700" fontFamily="monospace">
          TIER 3 • LB + PROXY
        </text>
        <text x="377" y="63" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="800">
          L4 / L7 Load Balancer
        </text>
        <text x="377" y="81" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
          TLS Term • Health Checks
        </text>
        <text x="377" y="98" textAnchor="middle" fill="#a78bfa" fontSize="9" fontFamily="monospace">
          RR | Least Conn | Path
        </text>

        {/* Arrow 3 -> 4 */}
        <line x1="448" y1="71" x2="474" y2="71" stroke="#a78bfa" strokeWidth="1.8" markerEnd="url(#sd-arrow-violet)" />

        {/* Tier 4: App Cluster + Redis */}
        <rect x="478" y="24" width="132" height="94" rx="10" fill="#11192d" stroke="#fbbf24" strokeWidth="1.6" />
        <text x="544" y="44" textAnchor="middle" fill="#fcd34d" fontSize="9.5" fontWeight="700" fontFamily="monospace">
          TIER 4 CACHE
        </text>
        <text x="544" y="63" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="700">
          App Pods + Redis
        </text>
        <text x="544" y="81" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
          L1 Caffeine + L2 RAM
        </text>
        <text x="544" y="98" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace">
          &lt; 1ms hit rate 95%+
        </text>

        {/* Arrow 4 -> 5 */}
        <line x1="610" y1="71" x2="634" y2="71" stroke="#fbbf24" strokeWidth="1.8" markerEnd="url(#sd-arrow-amber)" />

        {/* Tier 5: DB Buffer Pool */}
        <rect x="638" y="34" width="106" height="74" rx="10" fill="#11192d" stroke="#f472b6" strokeWidth="1.6" />
        <text x="691" y="54" textAnchor="middle" fill="#f9a8d4" fontSize="9.5" fontWeight="700" fontFamily="monospace">
          TIER 5 CACHE
        </text>
        <text x="691" y="72" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="700">
          Primary DB
        </text>
        <text x="691" y="90" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
          Buffer Pool + Disk
        </text>

        {/* Divider */}
        <line x1="18" y1="142" x2="742" y2="142" stroke="#1e293b" strokeWidth="1.5" strokeDasharray="5 4" />

        {/* Bottom Left: Layer 4 vs Layer 7 Comparison Box */}
        <rect x="18" y="160" width="348" height="122" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="34" y="182" fill="#c4b5fd" fontSize="10.5" fontWeight="800" fontFamily="monospace">
          LAYER 4 vs. LAYER 7 LOAD BALANCING
        </text>
        <rect x="34" y="194" width="150" height="74" rx="8" fill="#111c33" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="109" y="213" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="700">
          Layer 4 (Transport)
        </text>
        <text x="109" y="231" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
          IP + TCP/UDP Port only
        </text>
        <text x="109" y="247" textAnchor="middle" fill="#94a3b8" fontSize="9">
          Ultra-fast • No HTTP inspect
        </text>
        <text x="109" y="261" textAnchor="middle" fill="#38bdf8" fontSize="8.8" fontFamily="monospace">
          NLB • Games • VPN
        </text>

        <rect x="198" y="194" width="154" height="74" rx="8" fill="#1a1636" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="275" y="213" textAnchor="middle" fill="#c4b5fd" fontSize="10.5" fontWeight="700">
          Layer 7 (Application)
        </text>
        <text x="275" y="231" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
          URL, Header, Cookie, TLS
        </text>
        <text x="275" y="247" textAnchor="middle" fill="#94a3b8" fontSize="9">
          /video/720p vs /api/v1
        </text>
        <text x="275" y="261" textAnchor="middle" fill="#a78bfa" fontSize="8.8" fontFamily="monospace">
          ALB • NGINX • Envoy
        </text>

        {/* Bottom Right: 5 Cache Update Strategies Summary Box */}
        <rect x="382" y="160" width="360" height="122" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="398" y="182" fill="#fcd34d" fontSize="10.5" fontWeight="800" fontFamily="monospace">
          CACHE UPDATE STRATEGIES (TRADE-OFF SPECTRUM)
        </text>
        <text x="398" y="204" fill="#34d399" fontSize="10" fontWeight="700">
          • Cache-Aside:
        </text>
        <text x="484" y="204" fill="#cbd5e1" fontSize="9.8">
          Lazy load on miss; invalidate key on DB write (default)
        </text>
        <text x="398" y="223" fill="#38bdf8" fontSize="10" fontWeight="700">
          • Write-Through:
        </text>
        <text x="496" y="223" fill="#cbd5e1" fontSize="9.8">
          Sync write to Cache + DB (fresh reads, slower writes)
        </text>
        <text x="398" y="242" fill="#fb923c" fontSize="10" fontWeight="700">
          • Write-Back:
        </text>
        <text x="480" y="242" fill="#cbd5e1" fontSize="9.8">
          RAM first + async DB batch flush (fast, RAM loss risk)
        </text>
        <text x="398" y="261" fill="#c4b5fd" fontSize="10" fontWeight="700">
          • Refresh-Ahead / Write-Around:
        </text>
        <text x="568" y="261" fill="#cbd5e1" fontSize="9.8">
          Pre-TTL warmup / bypass cache
        </text>
      </g>
    ),
  },

  // ===================== L7: CAP THEOREM VENN DIAGRAM =====================
  {
    id: "lesson-sd-int-distributed-reliability",
    badge: "Distributed Core • CAP Theorem",
    title: "CAP Theorem Trade-Offs Under Network Partitions",
    caption:
      "In real distributed networks, Partitions (P) always happen eventually—forcing each subsystem to choose CP (strong consistency) or AP (high availability with eventual convergence).",
    viewBox: "0 0 760 310",
    render: () => (
      <g>
        {/* Left Venn Diagram centered around x=245, y=160 */}
        {/* Circle C (Top) */}
        <circle cx="245" cy="112" r="82" fill="#38bdf8" fillOpacity="0.16" stroke="#38bdf8" strokeWidth="2.2" />
        {/* Circle A (Bottom Left) */}
        <circle cx="192" cy="198" r="82" fill="#34d399" fillOpacity="0.16" stroke="#34d399" strokeWidth="2.2" />
        {/* Circle P (Bottom Right) */}
        <circle cx="298" cy="198" r="82" fill="#f472b6" fillOpacity="0.16" stroke="#f472b6" strokeWidth="2.2" />

        {/* Circle Labels */}
        <text x="245" y="68" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontWeight="800">
          Consistency (C)
        </text>
        <text x="245" y="84" textAnchor="middle" fill="#cbd5e1" fontSize="9.2">
          Every read sees latest write
        </text>

        <text x="150" y="220" textAnchor="middle" fill="#6ee7b7" fontSize="12.5" fontWeight="800">
          Availability (A)
        </text>
        <text x="150" y="236" textAnchor="middle" fill="#cbd5e1" fontSize="9">
          Every node responds
        </text>

        <text x="338" y="220" textAnchor="middle" fill="#f9a8d4" fontSize="12" fontWeight="800">
          Partition
        </text>
        <text x="338" y="235" textAnchor="middle" fill="#f9a8d4" fontSize="12" fontWeight="800">
          Tolerance (P)
        </text>

        {/* Intersection Badges */}
        {/* CA */}
        <rect x="172" y="132" width="40" height="24" rx="6" fill="#0f172a" fillOpacity="0.9" stroke="#94a3b8" strokeWidth="1.2" />
        <text x="192" y="148" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="800" fontFamily="monospace">
          CA
        </text>

        {/* CP */}
        <rect x="278" y="132" width="40" height="24" rx="6" fill="#0f172a" fillOpacity="0.95" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="298" y="148" textAnchor="middle" fill="#38bdf8" fontSize="11.5" fontWeight="800" fontFamily="monospace">
          CP
        </text>

        {/* AP */}
        <rect x="225" y="214" width="40" height="24" rx="6" fill="#0f172a" fillOpacity="0.95" stroke="#34d399" strokeWidth="1.6" />
        <text x="245" y="230" textAnchor="middle" fill="#34d399" fontSize="11.5" fontWeight="800" fontFamily="monospace">
          AP
        </text>

        {/* Center impossible marker */}
        <circle cx="245" cy="172" r="14" fill="#1e293b" stroke="#fb7185" strokeWidth="1.5" strokeDasharray="3 2" />
        <text x="245" y="176" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="800">
          ✕
        </text>

        {/* Right Side: Practical Split Guide */}
        <rect x="424" y="26" width="316" height="258" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
        <text x="442" y="50" fill="#f8fafc" fontSize="11" fontWeight="800" fontFamily="monospace">
          WHEN A NETWORK PARTITION (P) STRIKES:
        </text>

        {/* CP Card */}
        <rect x="442" y="64" width="280" height="72" rx="8" fill="#0c1f38" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="456" y="84" fill="#38bdf8" fontSize="11" fontWeight="800">
          CP — Prioritize Consistency
        </text>
        <text x="456" y="102" fill="#cbd5e1" fontSize="9.8">
          Pause/reject ambiguous writes until sync heals.
        </text>
        <text x="456" y="120" fill="#7dd3fc" fontSize="9.2" fontFamily="monospace">
          Banking • Ledgers • Seat Booking • Raft/SQL
        </text>

        {/* AP Card */}
        <rect x="442" y="148" width="280" height="72" rx="8" fill="#0a2620" stroke="#34d399" strokeWidth="1.3" />
        <text x="456" y="168" fill="#34d399" fontSize="11" fontWeight="800">
          AP — Prioritize Availability
        </text>
        <text x="456" y="186" fill="#cbd5e1" fontSize="9.8">
          Keep serving both sides; converge later (Eventual).
        </text>
        <text x="456" y="204" fill="#6ee7b7" fontSize="9.2" fontFamily="monospace">
          Social Feeds • Reviews • Cassandra • DynamoDB
        </text>

        {/* CA note */}
        <text x="442" y="244" fill="#fbbf24" fontSize="9.8" fontWeight="700">
          Why CA is theoretical at distributed scale:
        </text>
        <text x="442" y="261" fill="#94a3b8" fontSize="9.3">
          Cables cut &amp; switches fail—only single-node DBs avoid P.
        </text>
        <text x="442" y="275" fill="#94a3b8" fontSize="9.3">
          Design CP vs AP per subsystem, not across a whole app!
        </text>
      </g>
    ),
  },

  // ===================== L16: CORE DOMAIN VS INFRASTRUCTURE BOUNDARY =====================
  {
    id: "lesson-sd-int-clean-core-domain",
    badge: "Web Architecture • Core vs Infrastructure",
    title: "Separating Core Domain Code from Infrastructure via Dependency Inversion",
    caption:
      "Core code runs purely in memory with zero DB, HTTP, or Spring dependencies; outer Infrastructure adapters depend inward on Domain interfaces.",
    viewBox: "0 0 760 285",
    render: () => (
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
        <text x="163" y="232" textAnchor="middle" fill="#94a3b8" fontSize="9.2">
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
        <line x1="290" y1="88" x2="430" y2="88" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#sd-arrow-sky)" />
        <line x1="290" y1="154" x2="430" y2="178" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 3" markerEnd="url(#sd-arrow-amber)" />
        <line x1="290" y1="219" x2="430" y2="196" stroke="#34d399" strokeWidth="1.8" strokeDasharray="5 3" markerEnd="url(#sd-arrow-green)" />

        {/* Right Box: Core Domain (Inner) */}
        <rect x="424" y="24" width="318" height="236" rx="12" fill="#0c1f38" stroke="#38bdf8" strokeWidth="2" />
        <text x="583" y="46" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="800" fontFamily="monospace">
          CORE DOMAIN LAYER (PURE JAVA • 0 I/O)
        </text>

        <rect x="442" y="62" width="282" height="82" rx="8" fill="#112746" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="583" y="83" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="800">
          Order (Entity) + EmailAddress / Money (VOs)
        </text>
        <text x="583" y="102" textAnchor="middle" fill="#cbd5e1" fontSize="9.8">
          Enforces Invariants in Constructor (qty &gt; 0, email)
        </text>
        <text x="583" y="120" textAnchor="middle" fill="#7dd3fc" fontSize="9.3" fontFamily="monospace">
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
    render: () => (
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
        <text x="96" y="93" textAnchor="middle" fill="#94a3b8" fontSize="9">
          Thin Controller
        </text>

        <line x1="160" y1="81" x2="184" y2="81" stroke="#38bdf8" strokeWidth="1.7" markerEnd="url(#sd-arrow-sky)" />

        <rect x="188" y="52" width="150" height="58" rx="8" fill="#172542" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="263" y="74" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="700" fontFamily="monospace">
          PlaceOrderCommand
        </text>
        <text x="263" y="93" textAnchor="middle" fill="#cbd5e1" fontSize="9">
          Immutable Intent DTO
        </text>

        <line x1="338" y1="81" x2="362" y2="81" stroke="#a78bfa" strokeWidth="1.7" markerEnd="url(#sd-arrow-violet)" />

        <rect x="366" y="52" width="174" height="58" rx="8" fill="#0f253c" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="453" y="74" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="800">
          PlaceOrderService
        </text>
        <text x="453" y="93" textAnchor="middle" fill="#7dd3fc" fontSize="9">
          Orchestrates Order Entity
        </text>

        <line x1="540" y1="81" x2="564" y2="81" stroke="#38bdf8" strokeWidth="1.7" markerEnd="url(#sd-arrow-sky)" />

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
        <text x="96" y="219" textAnchor="middle" fill="#94a3b8" fontSize="9">
          Thin Controller
        </text>

        <line x1="160" y1="209" x2="188" y2="209" stroke="#34d399" strokeWidth="1.7" markerEnd="url(#sd-arrow-green)" />

        <rect x="192" y="178" width="194" height="62" rx="8" fill="#102b25" stroke="#34d399" strokeWidth="1.5" />
        <text x="289" y="201" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="800">
          OrderListViewRepository
        </text>
        <text x="289" y="219" textAnchor="middle" fill="#6ee7b7" fontSize="9">
          Lean SQL JOIN / Read Replica
        </text>

        <line x1="386" y1="209" x2="414" y2="209" stroke="#34d399" strokeWidth="1.7" markerEnd="url(#sd-arrow-green)" />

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
    render: () => (
      <g>
        {/* Left Header: Primary / Driving Adapters */}
        <text x="108" y="26" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          PRIMARY / DRIVING ADAPTERS
        </text>

        {/* Left Adapter 1: REST */}
        <rect x="18" y="42" width="180" height="54" rx="8" fill="#0f2622" stroke="#34d399" strokeWidth="1.5" />
        <text x="108" y="64" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          OrderRestController
        </text>
        <text x="108" y="81" textAnchor="middle" fill="#94a3b8" fontSize="9.2">
          HTTP / JSON Web UI
        </text>

        {/* Left Adapter 2: CLI */}
        <rect x="18" y="114" width="180" height="54" rx="8" fill="#0f2622" stroke="#34d399" strokeWidth="1.5" />
        <text x="108" y="136" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          ImportOrderCsvCommand
        </text>
        <text x="108" y="153" textAnchor="middle" fill="#94a3b8" fontSize="9.2">
          CLI Batch Channel
        </text>

        {/* Left Adapter 3: Automated Tests */}
        <rect x="18" y="186" width="180" height="54" rx="8" fill="#0f2622" stroke="#34d399" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="108" y="208" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">
          JUnit 5 Test Harness
        </text>
        <text x="108" y="225" textAnchor="middle" fill="#94a3b8" fontSize="9.2">
          Direct Core Execution
        </text>

        {/* Center Outer Hexagon (Application Core + Ports) */}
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

        {/* Inner Hexagon (Domain Core) */}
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

        {/* Input Arrows: Left Adapters -> Hexagon Input Ports */}
        <line x1="198" y1="69" x2="284" y2="96" stroke="#34d399" strokeWidth="1.8" markerEnd="url(#sd-arrow-green)" />
        <line x1="198" y1="141" x2="255" y2="141" stroke="#34d399" strokeWidth="1.8" markerEnd="url(#sd-arrow-green)" />
        <line x1="198" y1="213" x2="284" y2="188" stroke="#34d399" strokeWidth="1.8" markerEnd="url(#sd-arrow-green)" />

        {/* Right Header: Secondary / Driven Adapters */}
        <text x="652" y="26" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="800" fontFamily="monospace">
          SECONDARY / DRIVEN ADAPTERS
        </text>

        {/* Right Adapter 1: Persistence */}
        <rect x="562" y="42" width="180" height="54" rx="8" fill="#21190e" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="652" y="64" textAnchor="middle" fill="#f8fafc" fontSize="10.8" fontWeight="700">
          Jpa / InMemory Repo
        </text>
        <text x="652" y="81" textAnchor="middle" fill="#fcd34d" fontSize="9">
          impl OrderRepository
        </text>

        {/* Right Adapter 2: Notifications */}
        <rect x="562" y="114" width="180" height="54" rx="8" fill="#21190e" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="652" y="136" textAnchor="middle" fill="#f8fafc" fontSize="10.8" fontWeight="700">
          SMTP / SMS / FakeLog
        </text>
        <text x="652" y="153" textAnchor="middle" fill="#fcd34d" fontSize="9">
          impl OrderNotification
        </text>

        {/* Right Adapter 3: Bounded Context */}
        <rect x="562" y="186" width="180" height="54" rx="8" fill="#21190e" stroke="#f472b6" strokeWidth="1.5" />
        <text x="652" y="208" textAnchor="middle" fill="#f8fafc" fontSize="10.8" fontWeight="700">
          CustomerHttpAdapter
        </text>
        <text x="652" y="225" textAnchor="middle" fill="#f9a8d4" fontSize="9">
          impl CustomerContextPort
        </text>

        {/* Output Port Dependency Arrows: Right Adapters IMPLEMENT Hexagon Ports (Inward!) */}
        <line x1="562" y1="69" x2="476" y2="96" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 3" markerEnd="url(#sd-arrow-amber)" />
        <line x1="562" y1="141" x2="506" y2="141" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 3" markerEnd="url(#sd-arrow-amber)" />
        <line x1="562" y1="213" x2="476" y2="188" stroke="#f472b6" strokeWidth="1.8" strokeDasharray="5 3" markerEnd="url(#sd-arrow-pink)" />

        {/* Bottom Dependency Rule Banner */}
        <rect x="90" y="268" width="580" height="34" rx="8" fill="#0f172a" stroke="#334155" strokeWidth="1.3" />
        <text x="380" y="289" textAnchor="middle" fill="#38bdf8" fontSize="10.2" fontWeight="800" fontFamily="monospace">
          DEPENDENCY RULE:   Driving Adapters ──▶ Core Ports ◀── Driven Adapters (1-to-N Swappable)
        </text>
      </g>
    ),
  },
];

const DIAGRAM_MAP: Record<string, SystemDesignDiagramSpec> =
  SYSTEM_DESIGN_DIAGRAMS.reduce(
    (acc, spec) => {
      acc[spec.id] = spec;
      return acc;
    },
    {} as Record<string, SystemDesignDiagramSpec>
  );

interface SystemDesignDiagramProps {
  lessonId: string;
}

export function SystemDesignDiagram({ lessonId }: SystemDesignDiagramProps) {
  const spec = DIAGRAM_MAP[lessonId];
  if (!spec) return null;

  return (
    <figure className="rounded-2xl border-2 border-slate-800 bg-[#0b1120] text-slate-100 shadow-sm overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-800/90 bg-[#11192d]">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-4 h-4 text-sky-400 shrink-0" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
            Architecture Blueprint • {spec.badge}
          </span>
          <span className="hidden sm:inline text-xs font-semibold text-slate-400 truncate">
            — {spec.title}
          </span>
        </div>

        {/* Compact Legend */}
        <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-3 border-t-2 border-sky-400" />
            flow
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-3 border-t-2 border-dashed border-amber-400" />
            implements port
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-3 border-t-2 border-emerald-400" />
            read / input
          </span>
        </div>
      </div>

      {/* Responsive SVG Canvas */}
      <div className="p-3 sm:p-4 overflow-x-auto bg-[#0b1120]">
        <svg
          viewBox={spec.viewBox || "0 0 760 300"}
          role="img"
          aria-label={spec.title}
          className="w-full min-w-[580px] h-auto block select-none"
        >
          <defs>
            <pattern
              id="sd-dot-grid"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1" fill="#1e293b" />
            </pattern>
            <marker
              id="sd-arrow-sky"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
            </marker>
            <marker
              id="sd-arrow-green"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
            </marker>
            <marker
              id="sd-arrow-amber"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
            </marker>
            <marker
              id="sd-arrow-violet"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#a78bfa" />
            </marker>
            <marker
              id="sd-arrow-pink"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f472b6" />
            </marker>
          </defs>
          <rect width="100%" height="100%" fill="url(#sd-dot-grid)" />
          {spec.render()}
        </svg>
      </div>

      {/* Caption Footer */}
      <figcaption className="px-4 py-2.5 border-t border-slate-800/90 bg-[#0f172a] text-xs text-slate-300 leading-relaxed">
        {spec.caption}
      </figcaption>
    </figure>
  );
}
