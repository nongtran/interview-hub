import type { SystemDesignDiagramSpec } from "./systemDesignTypes";

export const SD_SCALE_DIAGRAMS: SystemDesignDiagramSpec[] = [
  // ===================== L11: DOUBLE-ENTRY LEDGER & SINGLEFLIGHT CACHE STAMPEDE =====================
  {
    id: "lesson-sd-adv-consistency-cache",
    badge: "Scale & AI/ML • Ledgers & Cache",
    title: "Double-Entry Sub-Ledger Sharding & Singleflight Stampede Defense",
    caption:
      "Append-only double-entry rows + sub-ledger sharding eliminate hot-merchant lock contention, while singleflight coalescing and Debezium CDC stop flash-sale cache stampedes.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top Panel: Double-Entry Ledger + Sub-Ledger Sharding */}
        <rect x="16" y="18" width="728" height="128" rx="10" fill="#10182d" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="38" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          IMMUTABLE DOUBLE-ENTRY LEDGER (Σ DEBIT + CREDIT = 0) + HOT MERCHANT SHARDING
        </text>

        <rect x="32" y="52" width="166" height="78" rx="8" fill="#172542" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="115" y="72" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="800">
          Idempotency Guard
        </text>
        <text x="115" y="90" textAnchor="middle" fill="#f8fafc" fontSize="8.8" fontFamily="monospace">
          key + SHA256(body)
        </text>
        <text x="115" y="106" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          STARTED → COMPLETED
        </text>
        <text x="115" y="120" textAnchor="middle" fill="#fda4af" fontSize="8.2">
          Mismatch → HTTP 422
        </text>

        <line x1="198" y1="91" x2="230" y2="91" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        <rect x="234" y="52" width="234" height="78" rx="8" fill="#0d2420" stroke="#34d399" strokeWidth="1.4" />
        <text x="351" y="71" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800">
          ACID Ledger Entries (tx_901)
        </text>
        <text x="248" y="92" fill="#fda4af" fontSize="9.2" fontFamily="monospace">
          DEBIT  user_alice     -12,000¢
        </text>
        <text x="248" y="110" fill="#6ee7b7" fontSize="9.2" fontFamily="monospace">
          CREDIT merchant_sh07  +12,000¢
        </text>
        <text x="351" y="124" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          Append-only • Auditable • Never UPDATE in-place
        </text>

        <line x1="468" y1="91" x2="500" y2="91" stroke="#fbbf24" strokeWidth="1.7" markerEnd={m.amber} />

        <rect x="504" y="52" width="224" height="78" rx="8" fill="#211b0d" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="616" y="72" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="800">
          Sub-Ledger Shards (00..31)
        </text>
        <text x="616" y="90" textAnchor="middle" fill="#f8fafc" fontSize="9" fontFamily="monospace">
          hash(tx_id) % 32 buckets
        </text>
        <text x="616" y="107" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          32x parallel merchant credits
        </text>
        <text x="616" y="121" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          Async rollup / SUM on read
        </text>

        {/* Bottom Panel: Singleflight Stampede & CDC Invalidation */}
        <rect x="16" y="162" width="728" height="118" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="183" fill="#f9a8d4" fontSize="10" fontWeight="800" fontFamily="monospace">
          CACHE STAMPEDE (SINGLEFLIGHT) + BLOOM FILTER + DEBEZIUM CDC INVALIDATION
        </text>

        <rect x="32" y="198" width="144" height="64" rx="7" fill="#241321" stroke="#f472b6" strokeWidth="1.3" />
        <text x="104" y="219" textAnchor="middle" fill="#f9a8d4" fontSize="9.8" fontWeight="800">
          10,000 Misses
        </text>
        <text x="104" y="236" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          Hot key TTL expired
        </text>
        <text x="104" y="251" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          at 10:00:00 flash sale
        </text>

        <line x1="176" y1="230" x2="214" y2="230" stroke="#f472b6" strokeWidth="1.7" markerEnd={m.pink} />

        <rect x="218" y="198" width="194" height="64" rx="7" fill="#111e38" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="315" y="218" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800">
          Singleflight Coalescer
        </text>
        <text x="315" y="235" textAnchor="middle" fill="#f8fafc" fontSize="8.9">
          1 flight hits DB • 9,999 wait
        </text>
        <text x="315" y="251" textAnchor="middle" fill="#6ee7b7" fontSize="8.4">
          + Bloom Filter blocks fake IDs
        </text>

        <line x1="412" y1="230" x2="452" y2="230" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        <rect x="456" y="198" width="272" height="64" rx="7" fill="#0d2420" stroke="#34d399" strokeWidth="1.3" />
        <text x="592" y="218" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800">
          Postgres WAL → Debezium CDC → Kafka
        </text>
        <text x="592" y="236" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Invalidates US / EU / APAC Redis in &lt;500ms
        </text>
        <text x="592" y="252" textAnchor="middle" fill="#94a3b8" fontSize="8.3">
          Eliminates 5-min stale flash-sale prices
        </text>
      </g>
    ),
  },

  // ===================== L12: CLOUD-NATIVE K8S, EDGE WAITING ROOM & SERVERLESS =====================
  {
    id: "lesson-sd-adv-cloud-infra-events",
    badge: "Scale & AI/ML • Cloud & K8s",
    title: "100x Spike Blueprint: Edge Waiting Room, Pre-Warmed K8s & Serverless",
    caption:
      "Front scheduled drops with <10ms Edge Function waiting rooms, run core APIs on pre-warmed Kubernetes pods (Readiness/Liveness + CoreDNS + KEDA), and offload bursty jobs to Serverless.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top Row: Edge -> Gateway -> K8s -> Workers */}
        <rect x="16" y="24" width="152" height="86" rx="9" fill="#0d2420" stroke="#34d399" strokeWidth="1.6" />
        <text x="92" y="45" textAnchor="middle" fill="#6ee7b7" fontSize="9.3" fontWeight="800" fontFamily="monospace">
          EDGE COMPUTE (&lt;10ms)
        </text>
        <text x="92" y="64" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="700">
          Edge Waiting Room
        </text>
        <text x="92" y="81" textAnchor="middle" fill="#cbd5e1" fontSize="8.7">
          V8 Isolates • 100+ PoPs
        </text>
        <text x="92" y="97" textAnchor="middle" fill="#6ee7b7" fontSize="8.4">
          Issues queue JWT token
        </text>

        <line x1="168" y1="67" x2="198" y2="67" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />

        <rect x="202" y="20" width="286" height="96" rx="10" fill="#111e38" stroke="#38bdf8" strokeWidth="1.8" />
        <text x="345" y="40" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          KUBERNETES MULTI-AZ CLUSTER (PRE-WARMED)
        </text>
        <rect x="218" y="50" width="122" height="52" rx="7" fill="#172747" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="279" y="69" textAnchor="middle" fill="#c4b5fd" fontSize="9.5" fontWeight="800">
          Stateless API Pods
        </text>
        <text x="279" y="84" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          Readiness + Liveness
        </text>
        <text x="279" y="96" textAnchor="middle" fill="#94a3b8" fontSize="8">
          CoreDNS Service Disc.
        </text>

        <rect x="352" y="50" width="122" height="52" rx="7" fill="#172747" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="413" y="69" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800">
          HPA + KEDA Scaler
        </text>
        <text x="413" y="84" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          Scales on RPS &amp; Lag
        </text>
        <text x="413" y="96" textAnchor="middle" fill="#94a3b8" fontSize="8">
          Pre-scaled before 10AM
        </text>

        <line x1="488" y1="67" x2="520" y2="67" stroke="#fbbf24" strokeWidth="1.7" markerEnd={m.amber} />

        <rect x="524" y="24" width="218" height="86" rx="9" fill="#211b0d" stroke="#fbbf24" strokeWidth="1.6" />
        <text x="633" y="45" textAnchor="middle" fill="#fcd34d" fontSize="9.3" fontWeight="800" fontFamily="monospace">
          SERVERLESS (SCALE-TO-ZERO)
        </text>
        <text x="633" y="64" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="700">
          Kafka → Lambda Workers
        </text>
        <text x="633" y="81" textAnchor="middle" fill="#cbd5e1" fontSize="8.7">
          Ticket PDFs → S3 Presigned
        </text>
        <text x="633" y="97" textAnchor="middle" fill="#fcd34d" fontSize="8.4">
          Async Payment Webhooks
        </text>

        {/* Bottom Matrix: Compute Tier Selection */}
        <rect x="16" y="138" width="726" height="140" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="159" fill="#c4b5fd" fontSize="10" fontWeight="800" fontFamily="monospace">
          COMPUTE TIER SELECTION &amp; KUBERNETES HEALTH PROBES
        </text>

        <rect x="32" y="172" width="222" height="90" rx="8" fill="#101f38" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="143" y="192" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800">
          Containers (K8s / ECS)
        </text>
        <text x="143" y="211" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Always warm • Full control
        </text>
        <text x="143" y="228" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Steady APIs &amp; WebSockets
        </text>
        <text x="143" y="248" textAnchor="middle" fill="#6ee7b7" fontSize="8.3" fontFamily="monospace">
          Readiness = traffic gate
        </text>

        <rect x="268" y="172" width="222" height="90" rx="8" fill="#211b0d" stroke="#fbbf24" strokeWidth="1.2" />
        <text x="379" y="192" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="800">
          Serverless (Lambda)
        </text>
        <text x="379" y="211" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Pay per event • Cold starts
        </text>
        <text x="379" y="228" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          PDFs, thumbnails, webhooks
        </text>
        <text x="379" y="248" textAnchor="middle" fill="#fcd34d" fontSize="8.3" fontFamily="monospace">
          Never for stateful WS!
        </text>

        <rect x="504" y="172" width="222" height="90" rx="8" fill="#0d2420" stroke="#34d399" strokeWidth="1.2" />
        <text x="615" y="192" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800">
          Edge Functions
        </text>
        <text x="615" y="211" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Global PoPs • &lt;10ms latency
        </text>
        <text x="615" y="228" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Waiting rooms, JWT, geo-route
        </text>
        <text x="615" y="248" textAnchor="middle" fill="#f9a8d4" fontSize="8.3" fontFamily="monospace">
          Liveness = restart stuck pod
        </text>
      </g>
    ),
  },

  // ===================== L13: LSM-TREE VS B-TREE & VIDEO TRANSCODING DAG =====================
  {
    id: "lesson-sd-adv-storage-media-engines",
    badge: "Scale & AI/ML • Storage & Media",
    title: "LSM-Tree Write Path (WAL/MemTable/SSTable) & Parallel Video DAG",
    caption:
      "LSM-Trees convert random writes into sequential WAL + MemTable appends (Cassandra/RocksDB), while video platforms split uploads into parallel GOP transcode DAGs for HLS/DASH CDN delivery.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top Lane: LSM-Tree Storage Engine */}
        <rect x="16" y="18" width="728" height="122" rx="10" fill="#10182d" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="38" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          LSM-TREE STORAGE ENGINE (HIGH WRITE THROUGHPUT + TUNABLE QUORUM W + R &gt; N)
        </text>

        <rect x="32" y="54" width="118" height="68" rx="8" fill="#172542" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="91" y="76" textAnchor="middle" fill="#f8fafc" fontSize="10.2" fontWeight="700">
          PUT(k, v)
        </text>
        <text x="91" y="94" textAnchor="middle" fill="#7dd3fc" fontSize="8.8" fontFamily="monospace">
          1. Append WAL
        </text>
        <text x="91" y="110" textAnchor="middle" fill="#94a3b8" fontSize="8.3">
          Crash-safe disk log
        </text>

        <line x1="150" y1="88" x2="180" y2="88" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        <rect x="184" y="54" width="144" height="68" rx="8" fill="#0d2420" stroke="#34d399" strokeWidth="1.4" />
        <text x="256" y="76" textAnchor="middle" fill="#6ee7b7" fontSize="10.2" fontWeight="800">
          2. MemTable (RAM)
        </text>
        <text x="256" y="94" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Sorted Red-Black / SkipList
        </text>
        <text x="256" y="110" textAnchor="middle" fill="#94a3b8" fontSize="8.3">
          Fast sequential flush
        </text>

        <line x1="328" y1="88" x2="360" y2="88" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />

        <rect x="364" y="54" width="184" height="68" rx="8" fill="#211b0d" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="456" y="76" textAnchor="middle" fill="#fcd34d" fontSize="10.2" fontWeight="800">
          3. Immutable SSTables
        </text>
        <text x="456" y="94" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          + Bloom Filters speed reads
        </text>
        <text x="456" y="110" textAnchor="middle" fill="#fbbf24" fontSize="8.3">
          Async Compaction merges levels
        </text>

        <line x1="548" y1="88" x2="574" y2="88" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4 3" markerEnd={m.amber} />

        <rect x="578" y="54" width="150" height="68" rx="8" fill="#1a1636" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="653" y="75" textAnchor="middle" fill="#c4b5fd" fontSize="9.8" fontWeight="800">
          Quorum (N=3)
        </text>
        <text x="653" y="93" textAnchor="middle" fill="#f8fafc" fontSize="9.3" fontFamily="monospace">
          W=2, R=2 (4 &gt; 3)
        </text>
        <text x="653" y="110" textAnchor="middle" fill="#cbd5e1" fontSize="8.3">
          Survives 1 node down
        </text>

        {/* Bottom Lane: Video Transcoding DAG */}
        <rect x="16" y="156" width="728" height="122" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="177" fill="#f9a8d4" fontSize="10" fontWeight="800" fontFamily="monospace">
          PARALLEL VIDEO TRANSCODING DAG (YOUTUBE / NETFLIX HLS &amp; MPEG-DASH)
        </text>

        <rect x="32" y="194" width="136" height="64" rx="8" fill="#241321" stroke="#f472b6" strokeWidth="1.3" />
        <text x="100" y="216" textAnchor="middle" fill="#f9a8d4" fontSize="9.8" fontWeight="800">
          Resumable S3
        </text>
        <text x="100" y="233" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          Direct 4K Upload
        </text>
        <text x="100" y="248" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          Multipart Chunks
        </text>

        <line x1="168" y1="226" x2="198" y2="226" stroke="#f472b6" strokeWidth="1.7" markerEnd={m.pink} />

        <rect x="202" y="194" width="128" height="64" rx="8" fill="#172542" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="266" y="216" textAnchor="middle" fill="#7dd3fc" fontSize="9.8" fontWeight="800">
          GOP Splitter
        </text>
        <text x="266" y="233" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          2–6s independent
        </text>
        <text x="266" y="248" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          video segments
        </text>

        <line x1="330" y1="226" x2="362" y2="226" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        <rect x="366" y="190" width="176" height="72" rx="8" fill="#1a1636" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="454" y="210" textAnchor="middle" fill="#c4b5fd" fontSize="9.8" fontWeight="800">
          Parallel Transcode DAG
        </text>
        <text x="454" y="228" textAnchor="middle" fill="#f8fafc" fontSize="9" fontFamily="monospace">
          1080p | 720p | 480p | Audio
        </text>
        <text x="454" y="246" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          50 workers encode in minutes
        </text>

        <line x1="542" y1="226" x2="574" y2="226" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />

        <rect x="578" y="194" width="150" height="64" rx="8" fill="#0d2420" stroke="#34d399" strokeWidth="1.4" />
        <text x="653" y="216" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          HLS / DASH → CDN
        </text>
        <text x="653" y="233" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          Adaptive Bitrate
        </text>
        <text x="653" y="248" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          Viral video pre-pushed
        </text>
      </g>
    ),
  },

  // ===================== L14: 150ms ML SERVING FUNNEL & FEATURE STORE =====================
  {
    id: "lesson-sd-adv-ml-systems",
    badge: "Scale & AI/ML • ML Systems",
    title: "150ms Multi-Stage Recommendation Funnel & Unified Feature Store",
    caption:
      "Narrow 10M items to 20 ranked results within 150ms via Candidate Generation → Feature Hydration → Heavy Ranking → Re-Ranking, eliminating training-serving skew with a unified Feature Store.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top Row: 4-Stage Funnel */}
        <rect x="16" y="18" width="728" height="132" rx="10" fill="#10182d" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="32" y="38" fill="#c4b5fd" fontSize="10" fontWeight="800" fontFamily="monospace">
          ONLINE SERVING FUNNEL — STRICT &lt;150ms END-TO-END LATENCY BUDGET
        </text>

        <rect x="30" y="54" width="154" height="80" rx="8" fill="#111e38" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="107" y="73" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800">
          1. Retrieval (~20ms)
        </text>
        <text x="107" y="92" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="800" fontFamily="monospace">
          10M → 500 items
        </text>
        <text x="107" y="110" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          Two-Tower + ANN (HNSW)
        </text>
        <text x="107" y="124" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          High recall, ultra-fast
        </text>

        <line x1="184" y1="94" x2="208" y2="94" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        <rect x="212" y="54" width="154" height="80" rx="8" fill="#211b0d" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="289" y="73" textAnchor="middle" fill="#fcd34d" fontSize="9.5" fontWeight="800">
          2. Hydrate (~15ms)
        </text>
        <text x="289" y="92" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="800" fontFamily="monospace">
          500 Feature Vecs
        </text>
        <text x="289" y="110" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          Online Feature Store
        </text>
        <text x="289" y="124" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          Redis / DynamoDB batch
        </text>

        <line x1="366" y1="94" x2="390" y2="94" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />

        <rect x="394" y="54" width="154" height="80" rx="8" fill="#1a1636" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="471" y="73" textAnchor="middle" fill="#c4b5fd" fontSize="9.5" fontWeight="800">
          3. Ranker (~50ms)
        </text>
        <text x="471" y="92" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="800" fontFamily="monospace">
          500 → 50 items
        </text>
        <text x="471" y="110" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          Multi-Task Deep / GBDT
        </text>
        <text x="471" y="124" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          P(click), P(watch_time)
        </text>

        <line x1="548" y1="94" x2="572" y2="94" stroke="#a78bfa" strokeWidth="1.6" markerEnd={m.violet} />

        <rect x="576" y="54" width="154" height="80" rx="8" fill="#0d2420" stroke="#34d399" strokeWidth="1.4" />
        <text x="653" y="73" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="800">
          4. Re-Rank (~15ms)
        </text>
        <text x="653" y="92" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="800" fontFamily="monospace">
          50 → 20 feed
        </text>
        <text x="653" y="110" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          Diversity, Safety, Policy
        </text>
        <text x="653" y="124" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          + Heuristic fallback
        </text>

        {/* Bottom Panel: Feature Parity & Safe Rollout */}
        <rect x="16" y="166" width="368" height="112" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="187" fill="#fcd34d" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          UNIFIED FEATURE STORE (ZERO TRAINING-SERVING SKEW)
        </text>
        <text x="32" y="209" fill="#e2e8f0" fontSize="9.2">
          • Single Transformation Def → materializes BOTH stores:
        </text>
        <text x="44" y="228" fill="#7dd3fc" fontSize="9">
          Offline Store (Parquet / Warehouse) → Point-in-time Training
        </text>
        <text x="44" y="246" fill="#6ee7b7" fontSize="9">
          Online Store (Redis + Flink stream) → &lt;15ms Live Serving
        </text>
        <text x="32" y="266" fill="#94a3b8" fontSize="8.6">
          Clicks/Impressions → Kafka feedback loop updates session features
        </text>

        <rect x="400" y="166" width="344" height="112" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="416" y="187" fill="#f9a8d4" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          SAFE ROLLOUT &amp; DRIFT DETECTION
        </text>
        <text x="416" y="209" fill="#6ee7b7" fontSize="9.2" fontWeight="700">
          Shadow Mode → Canary (1–5%) → A/B Test
        </text>
        <text x="416" y="229" fill="#e2e8f0" fontSize="9">
          • Data Drift: Input feature distribution shifts (PSI / KS-test)
        </text>
        <text x="416" y="247" fill="#e2e8f0" fontSize="9">
          • Concept Drift: User behavior / label shifts (CTR drop)
        </text>
        <text x="416" y="266" fill="#fcd34d" fontSize="8.6">
          Align Offline (AUC / NDCG@k) ↔ Online (Retention / Revenue)
        </text>
      </g>
    ),
  },

  // ===================== L15: ENTERPRISE RAG & LLM SERVING PIPELINE =====================
  {
    id: "lesson-sd-adv-llm-rag-systems",
    badge: "Scale & AI/ML • Enterprise RAG",
    title: "Permission-Safe Enterprise RAG (ACL Pre-Filter) & vLLM Serving",
    caption:
      "Prevent data leaks and empty top-k results by enforcing tenant/ACL permissions as index pre-filters across Hybrid BM25 + Vector HNSW search, backed by Semantic Caching and vLLM streaming.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top Row: Query -> Guardrail/Cache -> Hybrid Retrieval -> Reranker */}
        <rect x="16" y="20" width="128" height="86" rx="9" fill="#241321" stroke="#f472b6" strokeWidth="1.5" />
        <text x="80" y="42" textAnchor="middle" fill="#f9a8d4" fontSize="9.3" fontWeight="800" fontFamily="monospace">
          1. GUARDRAILS
        </text>
        <text x="80" y="61" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          PII + Injection
        </text>
        <text x="80" y="79" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          + Scoped Semantic
        </text>
        <text x="80" y="93" textAnchor="middle" fill="#6ee7b7" fontSize="8.3">
          Cache (&lt;50ms, $0)
        </text>

        <line x1="144" y1="63" x2="170" y2="63" stroke="#f472b6" strokeWidth="1.7" markerEnd={m.pink} />

        <rect x="174" y="16" width="224" height="94" rx="10" fill="#111e38" stroke="#38bdf8" strokeWidth="1.8" />
        <text x="286" y="36" textAnchor="middle" fill="#7dd3fc" fontSize="9.3" fontWeight="800" fontFamily="monospace">
          2. HYBRID RETRIEVAL (ACL PRE-FILTER)
        </text>
        <rect x="188" y="46" width="92" height="34" rx="6" fill="#172747" stroke="#38bdf8" strokeWidth="1.1" />
        <text x="234" y="67" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          BM25 Lexical
        </text>
        <rect x="292" y="46" width="92" height="34" rx="6" fill="#172747" stroke="#a78bfa" strokeWidth="1.1" />
        <text x="338" y="67" textAnchor="middle" fill="#c4b5fd" fontSize="9.2" fontWeight="700">
          Vector HNSW
        </text>
        <text x="286" y="98" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontFamily="monospace">
          Filter tenant_id &amp; ACL BEFORE top-k + RRF
        </text>

        <line x1="398" y1="63" x2="424" y2="63" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        <rect x="428" y="20" width="136" height="86" rx="9" fill="#1a1636" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="496" y="42" textAnchor="middle" fill="#c4b5fd" fontSize="9.3" fontWeight="800" fontFamily="monospace">
          3. RERANKER
        </text>
        <text x="496" y="62" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          Cross-Encoder
        </text>
        <text x="496" y="80" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
          Top 50 → Top 6
        </text>
        <text x="496" y="95" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          Precision boost
        </text>

        <line x1="564" y1="63" x2="590" y2="63" stroke="#a78bfa" strokeWidth="1.7" markerEnd={m.violet} />

        <rect x="594" y="20" width="150" height="86" rx="9" fill="#0d2420" stroke="#34d399" strokeWidth="1.6" />
        <text x="669" y="42" textAnchor="middle" fill="#6ee7b7" fontSize="9.3" fontWeight="800" fontFamily="monospace">
          4. LLM SERVING
        </text>
        <text x="669" y="61" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          vLLM + Model Router
        </text>
        <text x="669" y="79" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          PagedAttention + SSE
        </text>
        <text x="669" y="94" textAnchor="middle" fill="#6ee7b7" fontSize="8.3">
          TTFT &lt;1.5s + Citations
        </text>

        {/* Bottom Panel: Ingestion & Quality/Cost Guardrails */}
        <rect x="16" y="136" width="356" height="140" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="157" fill="#fcd34d" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          INCREMENTAL INGESTION &amp; ACL SAFETY
        </text>
        <text x="32" y="179" fill="#e2e8f0" fontSize="9.2">
          • Structure-aware chunking (never slice tables/code mid-row)
        </text>
        <text x="32" y="198" fill="#e2e8f0" fontSize="9.2">
          • Tag every chunk with tenant_id + ACL group metadata
        </text>
        <rect x="32" y="212" width="324" height="50" rx="7" fill="#241321" stroke="#fb7185" strokeWidth="1.2" />
        <text x="44" y="232" fill="#fda4af" fontSize="9.2" fontWeight="800">
          Why Post-Filtering ACLs Fails:
        </text>
        <text x="44" y="249" fill="#e2e8f0" fontSize="8.7">
          Top-5 global hits can all be exec-only → discarded → 0 results!
        </text>

        <rect x="388" y="136" width="356" height="140" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="404" y="157" fill="#6ee7b7" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          LLM SERVING ECONOMICS &amp; CONTINUOUS EVALS
        </text>
        <text x="404" y="179" fill="#e2e8f0" fontSize="9.2">
          • Continuous Batching + Prefix Cache cut GPU cost &amp; TTFT
        </text>
        <text x="404" y="198" fill="#e2e8f0" fontSize="9.2">
          • Enforce BOTH RPM + TPM rate limits per tenant
        </text>
        <text x="404" y="219" fill="#7dd3fc" fontSize="9.2" fontWeight="700">
          Offline &amp; Online Eval Gates:
        </text>
        <text x="404" y="238" fill="#cbd5e1" fontSize="9">
          Retrieval: Recall@k / MRR  |  Gen: Faithfulness &amp; Citations
        </text>
        <text x="404" y="256" fill="#cbd5e1" fontSize="9">
          Latency: TTFT (prefill) + TPOT (decode tokens/sec)
        </text>
      </g>
    ),
  },
];
