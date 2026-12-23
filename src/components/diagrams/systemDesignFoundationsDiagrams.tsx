import type { SystemDesignDiagramSpec } from "./systemDesignTypes";

export const SD_FOUNDATIONS_DIAGRAMS: SystemDesignDiagramSpec[] = [
  // ===================== L1: 7 CORE BUILDING BLOCKS & LATENCY SCALE =====================
  {
    id: "lesson-sd-basic-scaling",
    badge: "Foundations • 7 Core Blocks",
    title: "7 Fundamental Architecture Components & Latency Hierarchy",
    caption:
      "Every scalable web system composes 7 building blocks while matching read/write paths to hardware latency orders of magnitude (RAM 100ns → SSD 100µs → Redis 1ms → Cross-Region 150ms).",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Top Architecture Flow */}
        <rect x="16" y="24" width="96" height="68" rx="9" fill="#11192d" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="64" y="47" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          CLIENT
        </text>
        <text x="64" y="64" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="700">
          Web / Mobile
        </text>
        <text x="64" y="80" textAnchor="middle" fill="#94a3b8" fontSize="8.8">
          302 Redirect
        </text>

        {/* Split to CDN and LB */}
        <line x1="112" y1="45" x2="148" y2="38" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />
        <line x1="112" y1="68" x2="148" y2="96" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        {/* Block 1: CDN */}
        <rect x="152" y="16" width="128" height="44" rx="8" fill="#0d2320" stroke="#34d399" strokeWidth="1.5" />
        <text x="216" y="34" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800">
          1. CDN Edge
        </text>
        <text x="216" y="49" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Static Assets / Geo PoP
        </text>

        {/* Block 2: Load Balancer */}
        <rect x="152" y="72" width="128" height="54" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.7" />
        <text x="216" y="94" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="800">
          2. Load Balancer
        </text>
        <text x="216" y="111" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Horizontal Scale + HA
        </text>

        <line x1="280" y1="99" x2="314" y2="99" stroke="#a78bfa" strokeWidth="1.7" markerEnd={m.violet} />

        {/* Block 3 & 4: Web + App Server */}
        <rect x="318" y="64" width="154" height="70" rx="9" fill="#111e38" stroke="#38bdf8" strokeWidth="1.8" />
        <text x="395" y="84" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          3. WEB + 4. APP TIER
        </text>
        <text x="395" y="102" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          Stateless API Pods
        </text>
        <text x="395" y="119" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Base62 IDs • Business Logic
        </text>

        {/* Fan-out to Cache, DB, MQ */}
        <line x1="472" y1="78" x2="526" y2="42" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />
        <line x1="472" y1="99" x2="526" y2="99" stroke="#f472b6" strokeWidth="1.6" markerEnd={m.pink} />
        <line x1="472" y1="120" x2="526" y2="154" stroke="#34d399" strokeWidth="1.6" strokeDasharray="4 3" markerEnd={m.green} />

        {/* Block 5: Cache */}
        <rect x="530" y="16" width="212" height="46" rx="8" fill="#1f1a0d" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="636" y="35" textAnchor="middle" fill="#fcd34d" fontSize="10.2" fontWeight="800">
          5. Distributed Cache (Redis)
        </text>
        <text x="636" y="51" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          &lt;1ms Hot Reads • Absorbs 95%+ Load
        </text>

        {/* Block 6: Database */}
        <rect x="530" y="74" width="212" height="48" rx="8" fill="#211226" stroke="#f472b6" strokeWidth="1.5" />
        <text x="636" y="94" textAnchor="middle" fill="#f9a8d4" fontSize="10.2" fontWeight="800">
          6. Primary DB + Read Replicas
        </text>
        <text x="636" y="110" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Durable Storage • Reliability + Integrity
        </text>

        {/* Block 7: Message Queue */}
        <rect x="530" y="134" width="212" height="46" rx="8" fill="#0d2320" stroke="#34d399" strokeWidth="1.5" />
        <text x="636" y="153" textAnchor="middle" fill="#6ee7b7" fontSize="10.2" fontWeight="800">
          7. Message Queue (Kafka / SQS)
        </text>
        <text x="636" y="169" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Async Click Events • Spike Buffering
        </text>

        {/* Bottom Panel: Latency Numbers & Capacity Math Bar */}
        <rect x="16" y="198" width="726" height="90" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="218" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          LATENCY ORDERS OF MAGNITUDE &amp; CAPACITY ANCHORS (1M REQ/DAY ≈ 12 QPS • PEAK = 3–5x)
        </text>

        <rect x="32" y="229" width="154" height="46" rx="7" fill="#0c2620" stroke="#34d399" strokeWidth="1.2" />
        <text x="109" y="248" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="800" fontFamily="monospace">
          RAM ~100 ns
        </text>
        <text x="109" y="264" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          In-process memory
        </text>

        <rect x="200" y="229" width="158" height="46" rx="7" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="279" y="248" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="800" fontFamily="monospace">
          NVMe SSD ~100 µs
        </text>
        <text x="279" y="264" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          1,000x slower than RAM
        </text>

        <rect x="372" y="229" width="166" height="46" rx="7" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.2" />
        <text x="455" y="248" textAnchor="middle" fill="#fcd34d" fontSize="10.5" fontWeight="800" fontFamily="monospace">
          Same-AZ Redis ~1 ms
        </text>
        <text x="455" y="264" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Shared cache / RPC hop
        </text>

        <rect x="552" y="229" width="174" height="46" rx="7" fill="#261224" stroke="#f472b6" strokeWidth="1.2" />
        <text x="639" y="248" textAnchor="middle" fill="#f9a8d4" fontSize="10.5" fontWeight="800" fontFamily="monospace">
          Cross-Region ~150 ms
        </text>
        <text x="639" y="264" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          1,500,000x slower than RAM
        </text>
      </g>
    ),
  },

  // ===================== L2: NETWORKING, APIS & REAL-TIME UPDATES =====================
  {
    id: "lesson-sd-basic-networking-apis",
    badge: "Foundations • Networking & APIs",
    title: "Request Journey (DNS → TLS → WAF → Proxy) & Real-Time Patterns",
    caption:
      "Every mobile/web tap traverses DNS, Transport/TLS (TCP vs QUIC), Edge Defense (DDoS + WAF), and Reverse Proxy before entering REST/GraphQL/gRPC or real-time push channels.",
    viewBox: "0 0 760 300",
    render: (m) => (
      <g>
        {/* Top Row: Request Hops */}
        <rect x="16" y="26" width="114" height="72" rx="9" fill="#11192d" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="73" y="48" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          1. DNS LOOKUP
        </text>
        <text x="73" y="66" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="700">
          GeoDNS → IP
        </text>
        <text x="73" y="83" textAnchor="middle" fill="#94a3b8" fontSize="8.8">
          Nearest Edge PoP
        </text>

        <line x1="130" y1="62" x2="156" y2="62" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        <rect x="160" y="26" width="134" height="72" rx="9" fill="#11192d" stroke="#34d399" strokeWidth="1.5" />
        <text x="227" y="48" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          2. TRANSPORT
        </text>
        <text x="227" y="66" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="700">
          TLS 1.3 / QUIC
        </text>
        <text x="227" y="83" textAnchor="middle" fill="#94a3b8" fontSize="8.8">
          HTTP/3 avoids HOL block
        </text>

        <line x1="294" y1="62" x2="320" y2="62" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />

        <rect x="324" y="26" width="136" height="72" rx="9" fill="#241321" stroke="#f472b6" strokeWidth="1.6" />
        <text x="392" y="48" textAnchor="middle" fill="#f9a8d4" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          3. EDGE DEFENSE
        </text>
        <text x="392" y="66" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="700">
          DDoS + WAF
        </text>
        <text x="392" y="83" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Drops bots &amp; SQLi/XSS
        </text>

        <line x1="460" y1="62" x2="486" y2="62" stroke="#f472b6" strokeWidth="1.7" markerEnd={m.pink} />

        <rect x="490" y="26" width="252" height="72" rx="9" fill="#171d38" stroke="#a78bfa" strokeWidth="1.8" />
        <text x="616" y="48" textAnchor="middle" fill="#c4b5fd" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          4. REVERSE PROXY / API GATEWAY
        </text>
        <text x="616" y="66" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          NGINX / Envoy (TLS Term + Routing)
        </text>
        <text x="616" y="83" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Public REST/GraphQL  •  Internal gRPC + Protobuf
        </text>

        {/* Bottom Left: API Styles */}
        <rect x="16" y="124" width="356" height="156" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="146" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          API STYLES (EDGE vs. INTERNAL MESH)
        </text>

        <rect x="32" y="158" width="324" height="32" rx="6" fill="#111f36" stroke="#38bdf8" strokeWidth="1.1" />
        <text x="44" y="178" fill="#7dd3fc" fontSize="9.8" fontWeight="800">
          REST (HTTP/JSON):
        </text>
        <text x="150" y="178" fill="#cbd5e1" fontSize="9.3">
          Stateless public APIs, caching, loose coupling
        </text>

        <rect x="32" y="198" width="324" height="32" rx="6" fill="#1b1636" stroke="#a78bfa" strokeWidth="1.1" />
        <text x="44" y="218" fill="#c4b5fd" fontSize="9.8" fontWeight="800">
          GraphQL + DataLoader:
        </text>
        <text x="168" y="218" fill="#cbd5e1" fontSize="9.3">
          Exact UI fields in 1 call; batch N+1
        </text>

        <rect x="32" y="238" width="324" height="32" rx="6" fill="#0d2420" stroke="#34d399" strokeWidth="1.1" />
        <text x="44" y="258" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          gRPC (HTTP/2 Binary):
        </text>
        <text x="162" y="258" fill="#cbd5e1" fontSize="9.3">
          Fast internal services (5–10x smaller)
        </text>

        {/* Bottom Right: Real-Time Push Matrix */}
        <rect x="388" y="124" width="354" height="156" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="404" y="146" fill="#fcd34d" fontSize="10" fontWeight="800" fontFamily="monospace">
          REAL-TIME &amp; ASYNC COMMUNICATION
        </text>

        <rect x="404" y="158" width="322" height="32" rx="6" fill="#211b0d" stroke="#fbbf24" strokeWidth="1.1" />
        <text x="416" y="178" fill="#fcd34d" fontSize="9.8" fontWeight="800">
          SSE (1-Way):
        </text>
        <text x="492" y="178" fill="#cbd5e1" fontSize="9.3">
          Waiting-room queue &amp; LLM token streams
        </text>

        <rect x="404" y="198" width="322" height="32" rx="6" fill="#0d2420" stroke="#34d399" strokeWidth="1.1" />
        <text x="416" y="218" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          WebSockets + PubSub:
        </text>
        <text x="536" y="218" fill="#cbd5e1" fontSize="9.3">
          Live seat maps &amp; chat across pods
        </text>

        <rect x="404" y="238" width="322" height="32" rx="6" fill="#241321" stroke="#f472b6" strokeWidth="1.1" />
        <text x="416" y="258" fill="#f9a8d4" fontSize="9.8" fontWeight="800">
          Signed Webhooks:
        </text>
        <text x="516" y="258" fill="#cbd5e1" fontSize="9.3">
          Stripe async callbacks (HMAC + idem)
        </text>
      </g>
    ),
  },

  // ===================== L3: POLYGLOT STORAGE, INDEXING & S3 PRESIGNED URLS =====================
  {
    id: "lesson-sd-basic-storage-performance",
    badge: "Foundations • Storage & Indexing",
    title: "Polyglot Storage Selection, Composite B-Tree Cursor & S3 Presigned URLs",
    caption:
      "Match each data shape to the right engine (SQL, KV, Document, Graph/OLAP, S3), use composite B-Tree cursor pagination O(log n), and keep heavy files off API servers via S3 Presigned URLs.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Top Row: 5 Polyglot Storage Engines */}
        <text x="20" y="24" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          POLYGLOT PERSISTENCE — PICK THE RIGHT STORE PER DATA SHAPE
        </text>

        {[
          { x: 18, color: "#38bdf8", bg: "#0e2238", title: "SQL (OLTP)", sub: "Postgres / MySQL", note: "ACID • JOINs • Orders" },
          { x: 164, color: "#fbbf24", bg: "#211b0d", title: "Key-Value", sub: "Redis / DynamoDB", note: "Sub-ms Sessions/Cart" },
          { x: 310, color: "#34d399", bg: "#0d2420", title: "Document", sub: "MongoDB", note: "Flexible JSON / Logs" },
          { x: 456, color: "#a78bfa", bg: "#1a1636", title: "Graph / OLAP", sub: "Neo4j / ClickHouse", note: "Social / Analytics" },
          { x: 602, color: "#f472b6", bg: "#241321", title: "Object Store", sub: "AWS S3 / GCS", note: "PDFs, Images, Video" },
        ].map((item) => (
          <g key={item.title}>
            <rect x={item.x} y="34" width="138" height="72" rx="8" fill={item.bg} stroke={item.color} strokeWidth="1.5" />
            <text x={item.x + 69} y="55" textAnchor="middle" fill={item.color} fontSize="10.5" fontWeight="800">
              {item.title}
            </text>
            <text x={item.x + 69} y="73" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="600">
              {item.sub}
            </text>
            <text x={item.x + 69} y="92" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
              {item.note}
            </text>
          </g>
        ))}

        {/* Bottom Left: Composite B-Tree & Cursor Pagination */}
        <rect x="18" y="126" width="358" height="160" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="34" y="148" fill="#fcd34d" fontSize="10" fontWeight="800" fontFamily="monospace">
          COMPOSITE B-TREE &amp; CURSOR PAGINATION
        </text>
        <rect x="34" y="160" width="326" height="46" rx="7" fill="#1e1320" stroke="#fb7185" strokeWidth="1.2" />
        <text x="46" y="179" fill="#fda4af" fontSize="9.5" fontWeight="800">
          ✕ OFFSET 100000:
        </text>
        <text x="150" y="179" fill="#cbd5e1" fontSize="9.2">
          Scans &amp; discards 100k rows — O(N)
        </text>
        <text x="46" y="196" fill="#94a3b8" fontSize="8.8">
          Drifts/duplicates items when new rows insert!
        </text>

        <rect x="34" y="214" width="326" height="58" rx="7" fill="#0d2420" stroke="#34d399" strokeWidth="1.3" />
        <text x="46" y="233" fill="#6ee7b7" fontSize="9.5" fontWeight="800">
          ✓ Cursor Keyset:
        </text>
        <text x="144" y="233" fill="#f8fafc" fontSize="9.2" fontFamily="monospace">
          WHERE (starts_at, id) &gt; (?, ?)
        </text>
        <text x="46" y="250" fill="#cbd5e1" fontSize="8.9">
          Seeks composite B-Tree index in O(log N) disk reads.
        </text>
        <text x="46" y="264" fill="#7dd3fc" fontSize="8.6">
          Leftmost prefix: (cat, price) serves cat &amp; cat+price, NOT price!
        </text>

        {/* Bottom Right: Direct-to-S3 Presigned URL Flow */}
        <rect x="392" y="126" width="350" height="160" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="408" y="148" fill="#f9a8d4" fontSize="10" fontWeight="800" fontFamily="monospace">
          DIRECT-TO-S3 PRESIGNED URL (ZERO API BLOAT)
        </text>

        <rect x="408" y="166" width="84" height="44" rx="7" fill="#111e38" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="450" y="186" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          Client App
        </text>
        <text x="450" y="201" textAnchor="middle" fill="#94a3b8" fontSize="8.5">
          50MB File
        </text>

        <line x1="492" y1="188" x2="546" y2="188" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />
        <text x="519" y="179" textAnchor="middle" fill="#7dd3fc" fontSize="8.2" fontFamily="monospace">
          1. Ask URL
        </text>

        <rect x="550" y="166" width="176" height="44" rx="7" fill="#171d38" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="638" y="186" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="700">
          API Server (AuthZ)
        </text>
        <text x="638" y="201" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          Returns 5-min Signed URL
        </text>

        <line x1="450" y1="210" x2="450" y2="250" stroke="#f472b6" strokeWidth="1.6" />
        <line x1="450" y1="250" x2="546" y2="250" stroke="#f472b6" strokeWidth="1.6" markerEnd={m.pink} />
        <text x="498" y="242" textAnchor="middle" fill="#f9a8d4" fontSize="8.3" fontFamily="monospace">
          2. Direct PUT
        </text>

        <rect x="550" y="228" width="176" height="44" rx="7" fill="#241321" stroke="#f472b6" strokeWidth="1.4" />
        <text x="638" y="248" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          Private AWS S3 Bucket
        </text>
        <text x="638" y="263" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          Zero binary bytes hit API pods
        </text>
      </g>
    ),
  },

  // ===================== L4: LOAD BALANCING L4/L7 & 5-LAYER CACHING (POLISHED) =====================
  {
    id: "lesson-sd-basic-lb-caching",
    badge: "Foundations • L4/L7 & Caching",
    title: "Load Balancing (L4 vs L7) & 5-Layer Caching Pipeline",
    caption:
      "Requests stop at the earliest cache tier (Browser → CDN → Reverse Proxy → Redis → DB Buffer Pool), while Layer 7 LBs route dynamically across healthy stateless pods.",
    viewBox: "0 0 760 300",
    render: (m) => (
      <g>
        {/* Top Row: 5 Cache Tiers + LB Flow */}
        <rect x="18" y="30" width="114" height="76" rx="10" fill="#11192d" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="75" y="50" textAnchor="middle" fill="#7dd3fc" fontSize="9.2" fontWeight="700" fontFamily="monospace">
          TIER 1 CACHE
        </text>
        <text x="75" y="69" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          Browser / App
        </text>
        <text x="75" y="88" textAnchor="middle" fill="#94a3b8" fontSize="9">
          Cache-Control / ETag
        </text>

        <line x1="132" y1="68" x2="158" y2="68" stroke="#38bdf8" strokeWidth="1.8" markerEnd={m.sky} />

        <rect x="162" y="30" width="114" height="76" rx="10" fill="#11192d" stroke="#34d399" strokeWidth="1.6" />
        <text x="219" y="50" textAnchor="middle" fill="#6ee7b7" fontSize="9.2" fontWeight="700" fontFamily="monospace">
          TIER 2 CACHE
        </text>
        <text x="219" y="69" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          CDN Edge PoP
        </text>
        <text x="219" y="88" textAnchor="middle" fill="#94a3b8" fontSize="9">
          Static Media / HTML
        </text>

        <line x1="276" y1="68" x2="302" y2="68" stroke="#34d399" strokeWidth="1.8" markerEnd={m.green} />

        <rect x="306" y="20" width="144" height="96" rx="10" fill="#17203a" stroke="#a78bfa" strokeWidth="2" />
        <text x="378" y="40" textAnchor="middle" fill="#c4b5fd" fontSize="9.2" fontWeight="700" fontFamily="monospace">
          TIER 3 • LB + PROXY
        </text>
        <text x="378" y="60" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="800">
          L4 / L7 Load Balancer
        </text>
        <text x="378" y="79" textAnchor="middle" fill="#cbd5e1" fontSize="9.2">
          TLS Term • Health Checks
        </text>
        <text x="378" y="98" textAnchor="middle" fill="#a78bfa" fontSize="8.8" fontFamily="monospace">
          RR | Least Conn | Path
        </text>

        <line x1="450" y1="68" x2="474" y2="68" stroke="#a78bfa" strokeWidth="1.8" markerEnd={m.violet} />

        <rect x="478" y="20" width="132" height="96" rx="10" fill="#11192d" stroke="#fbbf24" strokeWidth="1.6" />
        <text x="544" y="40" textAnchor="middle" fill="#fcd34d" fontSize="9.2" fontWeight="700" fontFamily="monospace">
          TIER 4 CACHE
        </text>
        <text x="544" y="60" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          App Pods + Redis
        </text>
        <text x="544" y="79" textAnchor="middle" fill="#cbd5e1" fontSize="9.2">
          L1 Caffeine + L2 RAM
        </text>
        <text x="544" y="98" textAnchor="middle" fill="#fbbf24" fontSize="8.8" fontFamily="monospace">
          &lt; 1ms • 95%+ hit rate
        </text>

        <line x1="610" y1="68" x2="634" y2="68" stroke="#fbbf24" strokeWidth="1.8" markerEnd={m.amber} />

        <rect x="638" y="30" width="106" height="76" rx="10" fill="#11192d" stroke="#f472b6" strokeWidth="1.6" />
        <text x="691" y="50" textAnchor="middle" fill="#f9a8d4" fontSize="9.2" fontWeight="700" fontFamily="monospace">
          TIER 5 CACHE
        </text>
        <text x="691" y="69" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          Primary DB
        </text>
        <text x="691" y="88" textAnchor="middle" fill="#94a3b8" fontSize="9">
          Buffer Pool + Disk
        </text>

        <line x1="18" y1="138" x2="742" y2="138" stroke="#1e293b" strokeWidth="1.5" strokeDasharray="5 4" />

        {/* Bottom Left: L4 vs L7 */}
        <rect x="18" y="154" width="336" height="128" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="34" y="176" fill="#c4b5fd" fontSize="10" fontWeight="800" fontFamily="monospace">
          LAYER 4 vs. LAYER 7 LOAD BALANCING
        </text>
        <rect x="34" y="188" width="146" height="80" rx="8" fill="#111c33" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="107" y="208" textAnchor="middle" fill="#7dd3fc" fontSize="10.2" fontWeight="700">
          Layer 4 (Transport)
        </text>
        <text x="107" y="226" textAnchor="middle" fill="#cbd5e1" fontSize="9.2">
          IP + TCP/UDP Port only
        </text>
        <text x="107" y="242" textAnchor="middle" fill="#94a3b8" fontSize="8.8">
          Fastest • No HTTP read
        </text>
        <text x="107" y="258" textAnchor="middle" fill="#38bdf8" fontSize="8.6" fontFamily="monospace">
          NLB • Games • VPN
        </text>

        <rect x="192" y="188" width="148" height="80" rx="8" fill="#1a1636" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="266" y="208" textAnchor="middle" fill="#c4b5fd" fontSize="10.2" fontWeight="700">
          Layer 7 (Application)
        </text>
        <text x="266" y="226" textAnchor="middle" fill="#cbd5e1" fontSize="9.2">
          URL, Header, Cookie, TLS
        </text>
        <text x="266" y="242" textAnchor="middle" fill="#94a3b8" fontSize="8.8">
          /video/720p vs /api/v1
        </text>
        <text x="266" y="258" textAnchor="middle" fill="#a78bfa" fontSize="8.6" fontFamily="monospace">
          ALB • NGINX • Envoy
        </text>

        {/* Bottom Right: 5 Cache Update Strategies (tightened so zero overflow) */}
        <rect x="368" y="154" width="374" height="128" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="384" y="176" fill="#fcd34d" fontSize="10" fontWeight="800" fontFamily="monospace">
          5 CACHE UPDATE STRATEGIES (CONSISTENCY vs. WRITE SPEED)
        </text>
        <text x="384" y="198" fill="#34d399" fontSize="9.6" fontWeight="700">
          • Cache-Aside:
        </text>
        <text x="468" y="198" fill="#cbd5e1" fontSize="9.3">
          Load DB on miss; invalidate on write (default)
        </text>
        <text x="384" y="218" fill="#38bdf8" fontSize="9.6" fontWeight="700">
          • Write-Through:
        </text>
        <text x="480" y="218" fill="#cbd5e1" fontSize="9.3">
          Sync write Cache + DB (fresh, slower write)
        </text>
        <text x="384" y="238" fill="#fb923c" fontSize="9.6" fontWeight="700">
          • Write-Back:
        </text>
        <text x="464" y="238" fill="#cbd5e1" fontSize="9.3">
          RAM first + async flush (fast, RAM loss risk)
        </text>
        <text x="384" y="258" fill="#c4b5fd" fontSize="9.6" fontWeight="700">
          • Refresh-Ahead / Write-Around:
        </text>
        <text x="556" y="258" fill="#cbd5e1" fontSize="9.3">
          Pre-TTL warm / DB-only write
        </text>
      </g>
    ),
  },
];
