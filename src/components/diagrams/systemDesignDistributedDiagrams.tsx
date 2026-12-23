import type { SystemDesignDiagramSpec } from "./systemDesignTypes";

export const SD_DISTRIBUTED_DIAGRAMS: SystemDesignDiagramSpec[] = [
  // ===================== L5: OAUTH 2.0 + PKCE + DEFENSE-IN-DEPTH SECURITY =====================
  {
    id: "lesson-sd-int-identity-stateless",
    badge: "Distributed Core • Auth & Security",
    title: "OAuth 2.0 + PKCE/OIDC Flow & Defense-in-Depth Security Layers",
    caption:
      "Public apps use OAuth 2.0 + PKCE + OIDC for identity while layering independent security controls (TLS/HSTS, CORS, Cookie flags, RBAC/ABAC, encryption at rest) around stateless services.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Top Row: OAuth 2.0 + PKCE Flow */}
        <rect x="16" y="18" width="728" height="122" rx="10" fill="#10182d" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="38" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          OAUTH 2.0 AUTHORIZATION CODE + PKCE + OPENID CONNECT (STATELESS AUTH)
        </text>

        <rect x="32" y="52" width="142" height="72" rx="8" fill="#172542" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="103" y="73" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="700">
          SPA / Mobile App
        </text>
        <text x="103" y="90" textAnchor="middle" fill="#7dd3fc" fontSize="8.8" fontFamily="monospace">
          code_verifier
        </text>
        <text x="103" y="106" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          SHA256 → challenge
        </text>

        <line x1="174" y1="74" x2="254" y2="74" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />
        <text x="214" y="66" textAnchor="middle" fill="#7dd3fc" fontSize="8.2">
          1. code_challenge
        </text>
        <line x1="254" y1="102" x2="178" y2="102" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />
        <text x="216" y="116" textAnchor="middle" fill="#6ee7b7" fontSize="8.2">
          2. Auth Code + JWT
        </text>

        <rect x="258" y="52" width="176" height="72" rx="8" fill="#1a1636" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="346" y="73" textAnchor="middle" fill="#c4b5fd" fontSize="10.5" fontWeight="800">
          Identity Provider (OIDC)
        </text>
        <text x="346" y="91" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Verifies PKCE + MFA/OTP
        </text>
        <text x="346" y="107" textAnchor="middle" fill="#a78bfa" fontSize="8.6" fontFamily="monospace">
          ID Token + 10m JWT + Refresh
        </text>

        <line x1="434" y1="88" x2="496" y2="88" stroke="#fbbf24" strokeWidth="1.6" strokeDasharray="4 3" markerEnd={m.amber} />
        <text x="465" y="79" textAnchor="middle" fill="#fcd34d" fontSize="8.2">
          JWKS Key
        </text>

        <rect x="500" y="52" width="228" height="72" rx="8" fill="#0d2420" stroke="#34d399" strokeWidth="1.4" />
        <text x="614" y="73" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="800">
          API Gateway + Stateless Pods
        </text>
        <text x="614" y="91" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Local JWT Verify • RBAC / ABAC Check
        </text>
        <text x="614" y="107" textAnchor="middle" fill="#94a3b8" fontSize="8.6">
          Sessions &amp; Revocation List in Redis
        </text>

        {/* Bottom Panel: 5 Concentric Defense-in-Depth Layers */}
        <rect x="16" y="156" width="728" height="132" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="177" fill="#f9a8d4" fontSize="10" fontWeight="800" fontFamily="monospace">
          DEFENSE-IN-DEPTH SECURITY STACK (NEVER RELY ON ONE LAYER ALONE)
        </text>

        {[
          { x: 30, color: "#f472b6", bg: "#241321", l: "1. Network", d1: "TLS 1.3 + HSTS", d2: "WAF & Firewall" },
          { x: 172, color: "#fbbf24", bg: "#211b0d", l: "2. API Edge", d1: "CORS Allowlist", d2: "Rate Limit + Keys" },
          { x: 314, color: "#a78bfa", bg: "#1a1636", l: "3. Browser", d1: "HttpOnly + Secure", d2: "SameSite + CSP" },
          { x: 456, color: "#38bdf8", bg: "#0e2238", l: "4. App AuthZ", d1: "Input Whitelist", d2: "RBAC / ABAC" },
          { x: 598, color: "#34d399", bg: "#0d2420", l: "5. Data Rest", d1: "Argon2 + Salt", d2: "AES-256 / Audit" },
        ].map((box, idx) => (
          <g key={box.l}>
            <rect x={box.x} y="190" width="128" height="82" rx="8" fill={box.bg} stroke={box.color} strokeWidth="1.4" />
            <text x={box.x + 64} y="212" textAnchor="middle" fill={box.color} fontSize="10" fontWeight="800">
              {box.l}
            </text>
            <text x={box.x + 64} y="234" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="600">
              {box.d1}
            </text>
            <text x={box.x + 64} y="253" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
              {box.d2}
            </text>
            {idx < 4 && (
              <line x1={box.x + 128} y1="231" x2={box.x + 140} y2="231" stroke="#64748b" strokeWidth="1.4" />
            )}
          </g>
        ))}
      </g>
    ),
  },

  // ===================== L6: DISTRIBUTED RATE LIMITING & PRIORITY QUEUES =====================
  {
    id: "lesson-sd-int-ratelimit-events",
    badge: "Distributed Core • Rate Limiting",
    title: "Atomic Redis Lua Token Bucket & Priority Queue Isolation",
    caption:
      "Concurrent API gateway pods execute check-and-decrement atomically via a single Redis Lua script (<2ms), while separate Kafka priority topics prevent bulk blasts from delaying critical OTPs.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top Lane: Atomic Rate Limiter */}
        <rect x="16" y="18" width="728" height="142" rx="10" fill="#10182d" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="32" y="38" fill="#c4b5fd" fontSize="10" fontWeight="800" fontFamily="monospace">
          DISTRIBUTED TOKEN BUCKET — ZERO RACE CONDITIONS ACROSS GATEWAY PODS
        </text>

        <rect x="32" y="54" width="136" height="40" rx="7" fill="#172542" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="100" y="78" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          API Gateway Pod A
        </text>
        <rect x="32" y="106" width="136" height="40" rx="7" fill="#172542" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="100" y="130" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          API Gateway Pod B
        </text>

        <line x1="168" y1="74" x2="238" y2="94" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />
        <line x1="168" y1="126" x2="238" y2="108" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        <rect x="242" y="54" width="234" height="92" rx="9" fill="#21190e" stroke="#fbbf24" strokeWidth="1.8" />
        <text x="359" y="75" textAnchor="middle" fill="#fcd34d" fontSize="10.5" fontWeight="800">
          Regional Redis Cluster (&lt;2ms)
        </text>
        <text x="359" y="95" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontFamily="monospace">
          EVALSHA token_bucket.lua
        </text>
        <text x="359" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="9">
          Atomic Refill + Check + Decrement
        </text>
        <text x="359" y="132" textAnchor="middle" fill="#fbbf24" fontSize="8.6">
          Single-threaded loop prevents GET→SET race!
        </text>

        <line x1="476" y1="76" x2="534" y2="70" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />
        <line x1="476" y1="120" x2="534" y2="128" stroke="#f472b6" strokeWidth="1.7" markerEnd={m.pink} />

        <rect x="538" y="50" width="190" height="40" rx="7" fill="#0d2420" stroke="#34d399" strokeWidth="1.3" />
        <text x="633" y="68" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          tokens ≥ 1 → Forward Upstream
        </text>
        <text x="633" y="82" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          + X-RateLimit-Remaining header
        </text>

        <rect x="538" y="106" width="190" height="40" rx="7" fill="#241321" stroke="#f472b6" strokeWidth="1.3" />
        <text x="633" y="124" textAnchor="middle" fill="#f9a8d4" fontSize="9.8" fontWeight="800">
          tokens = 0 → HTTP 429 Reject
        </text>
        <text x="633" y="138" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          + Retry-After (Fail-Open/Closed policy)
        </text>

        {/* Bottom Lane: Priority Queue Isolation */}
        <rect x="16" y="176" width="728" height="104" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="196" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          PRIORITY EVENT FAN-OUT (ELIMINATE HEAD-OF-LINE BLOCKING)
        </text>

        <rect x="32" y="208" width="212" height="28" rx="6" fill="#0d2420" stroke="#34d399" strokeWidth="1.2" />
        <text x="138" y="226" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="700">
          High-Priority Topic: otp.critical
        </text>
        <line x1="244" y1="222" x2="296" y2="222" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />
        <rect x="300" y="208" width="194" height="28" rx="6" fill="#102b25" stroke="#34d399" strokeWidth="1.2" />
        <text x="397" y="226" textAnchor="middle" fill="#f8fafc" fontSize="9.3" fontWeight="700">
          Dedicated Fast Worker Pool
        </text>
        <text x="615" y="226" textAnchor="middle" fill="#6ee7b7" fontSize="9.2" fontFamily="monospace">
          SLA: &lt; 2s delivery guaranteed
        </text>

        <rect x="32" y="242" width="212" height="28" rx="6" fill="#211b0d" stroke="#fbbf24" strokeWidth="1.2" />
        <text x="138" y="260" textAnchor="middle" fill="#fcd34d" fontSize="9.5" fontWeight="700">
          Bulk Topic: promo.marketing (10M)
        </text>
        <line x1="244" y1="256" x2="296" y2="256" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />
        <rect x="300" y="242" width="194" height="28" rx="6" fill="#1f190e" stroke="#fbbf24" strokeWidth="1.2" />
        <text x="397" y="260" textAnchor="middle" fill="#cbd5e1" fontSize="9.3" fontWeight="700">
          Throttled Batch Worker Pool
        </text>
        <text x="615" y="260" textAnchor="middle" fill="#fcd34d" fontSize="9.2" fontFamily="monospace">
          Never stalls critical OTPs!
        </text>
      </g>
    ),
  },

  // ===================== L7: CAP THEOREM VENN DIAGRAM (FIXED OVERLAPS & CONTRAST) =====================
  {
    id: "lesson-sd-int-distributed-reliability",
    badge: "Distributed Core • CAP Theorem",
    title: "CAP Theorem Trade-Offs Under Network Partitions",
    caption:
      "In real distributed networks, Partitions (P) always happen eventually—forcing each subsystem to choose CP (strong consistency) or AP (high availability with eventual convergence).",
    viewBox: "0 0 760 315",
    render: () => (
      <g>
        {/* Larger circles with clean padding so all labels stay well inside their strokes */}
        <circle cx="212" cy="108" r="88" fill="#38bdf8" fillOpacity="0.16" stroke="#38bdf8" strokeWidth="2.2" />
        <circle cx="152" cy="204" r="88" fill="#34d399" fillOpacity="0.16" stroke="#34d399" strokeWidth="2.2" />
        <circle cx="272" cy="204" r="88" fill="#f472b6" fillOpacity="0.16" stroke="#f472b6" strokeWidth="2.2" />

        {/* Circle C Label */}
        <text x="212" y="64" textAnchor="middle" fill="#7dd3fc" fontSize="12.5" fontWeight="800">
          Consistency (C)
        </text>
        <text x="212" y="81" textAnchor="middle" fill="#e2e8f0" fontSize="9.2">
          Latest write always visible
        </text>

        {/* Circle A Label (centered well inside bottom-left circle) */}
        <text x="128" y="220" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="800">
          Availability (A)
        </text>
        <text x="128" y="236" textAnchor="middle" fill="#e2e8f0" fontSize="9">
          Every node responds
        </text>

        {/* Circle P Label (centered well inside bottom-right circle) */}
        <text x="298" y="216" textAnchor="middle" fill="#f9a8d4" fontSize="11.5" fontWeight="800">
          Partition
        </text>
        <text x="298" y="231" textAnchor="middle" fill="#f9a8d4" fontSize="11.5" fontWeight="800">
          Tolerance (P)
        </text>
        <text x="298" y="246" textAnchor="middle" fill="#e2e8f0" fontSize="8.6">
          Survives net splits
        </text>

        {/* Intersection Badges */}
        <rect x="136" y="132" width="40" height="24" rx="6" fill="#0f172a" fillOpacity="0.95" stroke="#94a3b8" strokeWidth="1.2" />
        <text x="156" y="148" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="800" fontFamily="monospace">
          CA
        </text>

        <rect x="248" y="132" width="40" height="24" rx="6" fill="#0f172a" fillOpacity="0.95" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="268" y="148" textAnchor="middle" fill="#38bdf8" fontSize="11.5" fontWeight="800" fontFamily="monospace">
          CP
        </text>

        <rect x="192" y="226" width="40" height="24" rx="6" fill="#0f172a" fillOpacity="0.95" stroke="#34d399" strokeWidth="1.6" />
        <text x="212" y="242" textAnchor="middle" fill="#34d399" fontSize="11.5" fontWeight="800" fontFamily="monospace">
          AP
        </text>

        {/* Center impossible marker */}
        <circle cx="212" cy="176" r="14" fill="#1e293b" stroke="#fb7185" strokeWidth="1.5" strokeDasharray="3 2" />
        <text x="212" y="180" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="800">
          ✕
        </text>

        {/* Right Side: Practical Split Guide (high-contrast text) */}
        <rect x="404" y="20" width="338" height="274" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
        <text x="422" y="45" fill="#f8fafc" fontSize="10.8" fontWeight="800" fontFamily="monospace">
          WHEN A NETWORK PARTITION (P) STRIKES:
        </text>

        <rect x="422" y="58" width="302" height="74" rx="8" fill="#0c1f38" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="436" y="79" fill="#38bdf8" fontSize="11" fontWeight="800">
          CP — Prioritize Consistency
        </text>
        <text x="436" y="98" fill="#e2e8f0" fontSize="9.6">
          Pause/reject ambiguous writes until sync heals.
        </text>
        <text x="436" y="117" fill="#7dd3fc" fontSize="9" fontFamily="monospace">
          Banking • Ledgers • Seat Booking • Raft/SQL
        </text>

        <rect x="422" y="144" width="302" height="74" rx="8" fill="#0a2620" stroke="#34d399" strokeWidth="1.4" />
        <text x="436" y="165" fill="#34d399" fontSize="11" fontWeight="800">
          AP — Prioritize Availability
        </text>
        <text x="436" y="184" fill="#e2e8f0" fontSize="9.6">
          Keep serving both sides; converge later (Eventual).
        </text>
        <text x="436" y="203" fill="#6ee7b7" fontSize="9" fontFamily="monospace">
          Social Feeds • Reviews • Cassandra • DynamoDB
        </text>

        <rect x="422" y="228" width="302" height="54" rx="8" fill="#181c2e" stroke="#fbbf24" strokeWidth="1.1" />
        <text x="436" y="247" fill="#fcd34d" fontSize="9.6" fontWeight="800">
          Why CA is theoretical at distributed scale:
        </text>
        <text x="436" y="263" fill="#e2e8f0" fontSize="9.1">
          Links always fail—only single-node DBs avoid P.
        </text>
        <text x="436" y="276" fill="#cbd5e1" fontSize="9.1">
          Choose CP vs AP per subsystem, not app-wide!
        </text>
      </g>
    ),
  },

  // ===================== L8: CONSISTENT HASHING RING & FENCING TOKENS =====================
  {
    id: "lesson-sd-int-distributed-primitives",
    badge: "Distributed Core • Primitives",
    title: "Consistent Hashing Ring (Virtual Nodes) & Fencing Token Guard",
    caption:
      "Consistent hashing remaps only ~K/N keys on node changes (virtual nodes smooth skew), while monotonic fencing tokens stop GC-paused lock holders from applying stale writes.",
    viewBox: "0 0 760 300",
    render: (m) => (
      <g>
        {/* Left: Consistent Hashing Ring */}
        <rect x="16" y="18" width="336" height="264" rx="11" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="184" y="40" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          CONSISTENT HASH RING (0 .. 2³²-1)
        </text>

        {/* Ring */}
        <circle cx="184" cy="154" r="82" fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="6 4" />
        <text x="184" y="148" textAnchor="middle" fill="#e2e8f0" fontSize="9.8" fontWeight="700">
          Clockwise Lookup
        </text>
        <text x="184" y="164" textAnchor="middle" fill="#94a3b8" fontSize="8.8">
          ~150 vnodes / server
        </text>
        <text x="184" y="179" textAnchor="middle" fill="#34d399" fontSize="8.6" fontFamily="monospace">
          Remaps only ~K/N keys
        </text>

        {/* Nodes on ring */}
        <circle cx="184" cy="72" r="14" fill="#0e2238" stroke="#38bdf8" strokeWidth="2" />
        <text x="184" y="76" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800">A1</text>

        <circle cx="266" cy="154" r="14" fill="#0d2420" stroke="#34d399" strokeWidth="2" />
        <text x="266" y="158" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="800">B1</text>

        <circle cx="184" cy="236" r="14" fill="#211b0d" stroke="#fbbf24" strokeWidth="2" />
        <text x="184" y="240" textAnchor="middle" fill="#fcd34d" fontSize="9.5" fontWeight="800">C1</text>

        <circle cx="102" cy="154" r="14" fill="#1a1636" stroke="#a78bfa" strokeWidth="2" />
        <text x="102" y="158" textAnchor="middle" fill="#c4b5fd" fontSize="9.5" fontWeight="800">A2</text>

        {/* Key marker */}
        <circle cx="242" cy="96" r="7" fill="#f472b6" />
        <text x="292" y="88" textAnchor="middle" fill="#f9a8d4" fontSize="8.8" fontWeight="700" fontFamily="monospace">
          key "user:42"
        </text>
        <text x="292" y="101" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          → routes to B1
        </text>

        {/* Right: Fencing Token Timeline */}
        <rect x="368" y="18" width="374" height="264" rx="11" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="386" y="40" fill="#fcd34d" fontSize="10" fontWeight="800" fontFamily="monospace">
          DISTRIBUTED LOCK + MONOTONIC FENCING TOKENS
        </text>

        {/* Step 1: Client 1 gets #33 then pauses */}
        <rect x="386" y="56" width="142" height="44" rx="7" fill="#241321" stroke="#f472b6" strokeWidth="1.3" />
        <text x="457" y="75" textAnchor="middle" fill="#f9a8d4" fontSize="9.8" fontWeight="800">
          Client 1 (Token #33)
        </text>
        <text x="457" y="91" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          15s GC Pause → TTL Expired
        </text>

        {/* Step 2: Client 2 gets #34 and writes */}
        <rect x="386" y="118" width="142" height="44" rx="7" fill="#0d2420" stroke="#34d399" strokeWidth="1.4" />
        <text x="457" y="137" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          Client 2 (Token #34)
        </text>
        <text x="457" y="153" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          Acquires new lock &amp; writes
        </text>

        <line x1="528" y1="140" x2="578" y2="140" stroke="#34d399" strokeWidth="1.8" markerEnd={m.green} />
        <line x1="528" y1="78" x2="578" y2="112" stroke="#f472b6" strokeWidth="1.8" strokeDasharray="4 3" markerEnd={m.pink} />

        {/* Storage Layer */}
        <rect x="582" y="64" width="144" height="106" rx="9" fill="#111e38" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="654" y="86" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800">
          Storage Layer
        </text>
        <text x="654" y="106" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontFamily="monospace">
          last_token = 34
        </text>
        <text x="654" y="128" textAnchor="middle" fill="#6ee7b7" fontSize="8.8" fontWeight="700">
          #34 ≥ 34 → OK ✓
        </text>
        <text x="654" y="148" textAnchor="middle" fill="#fda4af" fontSize="8.8" fontWeight="800">
          #33 &lt; 34 → REJECT ✕
        </text>

        {/* Bottom Consensus / Gossip Strip */}
        <rect x="386" y="190" width="340" height="76" rx="8" fill="#141c33" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="400" y="210" fill="#c4b5fd" fontSize="9.6" fontWeight="800" fontFamily="monospace">
          CLUSTER COORDINATION TOOLKIT
        </text>
        <text x="400" y="229" fill="#e2e8f0" fontSize="9.1">
          • Raft / Paxos (2f+1 Quorum): CP metadata &amp; leader election
        </text>
        <text x="400" y="246" fill="#e2e8f0" fontSize="9.1">
          • Bloom Filter: Zero false negatives (skip absent disk reads)
        </text>
        <text x="400" y="261" fill="#e2e8f0" fontSize="9.1">
          • Gossip + Merkle Trees: Leaderless failure detect &amp; repair
        </text>
      </g>
    ),
  },

  // ===================== L9: RESILIENCY, HA vs FT & MONITORING vs OBSERVABILITY =====================
  {
    id: "lesson-sd-int-resiliency-observability",
    badge: "Distributed Core • Resiliency & Ops",
    title: "Fault Isolation Pipeline, HA vs. FT & Monitoring vs. Observability",
    caption:
      "Layer timeouts, jittered backoff, circuit breakers, and bulkheads to halt cascading outages; pair Monitoring ('what broke?') with Observability ('why?') to minimize MTTR.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Top Row: Fault Isolation Guardrails */}
        <rect x="16" y="18" width="728" height="104" rx="10" fill="#10182d" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="38" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          CASCADING FAILURE DEFENSE PIPELINE (OUTBOUND CALL DECORATORS)
        </text>

        {[
          { x: 30, c: "#38bdf8", t: "1. Timeout", s: "Cap wait 300ms" },
          { x: 174, c: "#a78bfa", t: "2. Bulkhead", s: "Isolated pool" },
          { x: 318, c: "#f472b6", t: "3. Circuit Breaker", s: "Fail-fast + Degrade" },
          { x: 462, c: "#fbbf24", t: "4. Jitter Retry", s: "Idempotent only" },
          { x: 606, c: "#34d399", t: "5. Outbox/Saga", s: "Zero dual-write" },
        ].map((gItem, i) => (
          <g key={gItem.t}>
            <rect x={gItem.x} y="52" width="126" height="54" rx="8" fill="#16203a" stroke={gItem.c} strokeWidth="1.4" />
            <text x={gItem.x + 63} y="75" textAnchor="middle" fill={gItem.c} fontSize="9.8" fontWeight="800">
              {gItem.t}
            </text>
            <text x={gItem.x + 63} y="93" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
              {gItem.s}
            </text>
            {i < 4 && (
              <line x1={gItem.x + 126} y1="79" x2={gItem.x + 141} y2="79" stroke="#94a3b8" strokeWidth="1.5" markerEnd={m.sky} />
            )}
          </g>
        ))}

        {/* Bottom Left: HA vs FT + Reliability Math */}
        <rect x="16" y="138" width="356" height="150" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="160" fill="#fcd34d" fontSize="10" fontWeight="800" fontFamily="monospace">
          HA vs. FAULT TOLERANCE &amp; RELIABILITY MATH
        </text>
        <rect x="32" y="172" width="156" height="58" rx="7" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="110" y="191" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800">
          High Availability (HA)
        </text>
        <text x="110" y="207" textAnchor="middle" fill="#cbd5e1" fontSize="8.7">
          Active-Passive failover
        </text>
        <text x="110" y="221" textAnchor="middle" fill="#94a3b8" fontSize="8.4">
          Secs downtime • Lower cost
        </text>

        <rect x="200" y="172" width="156" height="58" rx="7" fill="#241321" stroke="#f472b6" strokeWidth="1.2" />
        <text x="278" y="191" textAnchor="middle" fill="#f9a8d4" fontSize="10" fontWeight="800">
          Fault Tolerance (FT)
        </text>
        <text x="278" y="207" textAnchor="middle" fill="#cbd5e1" fontSize="8.7">
          Active-Active mirrored
        </text>
        <text x="278" y="221" textAnchor="middle" fill="#94a3b8" fontSize="8.4">
          0s interrupt • 2–3x cost
        </text>

        <text x="32" y="253" fill="#e2e8f0" fontSize="9.3" fontFamily="monospace">
          MTBF = Uptime / Failures  (Higher ↑ = Stable)
        </text>
        <text x="32" y="272" fill="#6ee7b7" fontSize="9.3" fontFamily="monospace">
          MTTR = Downtime / Incidents (Lower ↓ = Fast)
        </text>

        {/* Bottom Right: Monitoring vs Observability */}
        <rect x="388" y="138" width="356" height="150" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="404" y="160" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          MONITORING vs. OBSERVABILITY (3 PILLARS)
        </text>

        <rect x="404" y="172" width="324" height="46" rx="7" fill="#211b0d" stroke="#fbbf24" strokeWidth="1.2" />
        <text x="416" y="191" fill="#fcd34d" fontSize="9.8" fontWeight="800">
          Monitoring ("WHAT broke?" — Dashboard Light)
        </text>
        <text x="416" y="208" fill="#cbd5e1" fontSize="8.9">
          Metrics &amp; Threshold Alerts: 5xx &gt; 1%, p99 (Prometheus/Grafana)
        </text>

        <rect x="404" y="226" width="324" height="48" rx="7" fill="#0d2420" stroke="#34d399" strokeWidth="1.3" />
        <text x="416" y="245" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          Observability ("WHY?" — OBD Diagnostic Scanner)
        </text>
        <text x="416" y="262" fill="#cbd5e1" fontSize="8.9">
          Traces (OTel/Jaeger) + JSON Logs (ELK) linked by trace_id
        </text>
      </g>
    ),
  },

  // ===================== L10: HYBRID FEEDS, REAL-TIME CHAT & GEOSPATIAL =====================
  {
    id: "lesson-sd-int-feeds-chat-geo",
    badge: "Distributed Core • Classic HLD",
    title: "Hybrid Social Fan-Out, WebSocket Chat Routing & Geohash 9-Cell Grid",
    caption:
      "Three classic intermediate HLD patterns boiled down to their core data structures: Hybrid Feed Merge, Redis WebSocket Session Registry, and 9-Cell Spatial Neighbor Queries.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Column 1: Hybrid Feed Fan-Out */}
        <rect x="16" y="18" width="234" height="258" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="133" y="40" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          1. HYBRID NEWS FEED
        </text>

        <rect x="30" y="54" width="206" height="48" rx="7" fill="#0d2420" stroke="#34d399" strokeWidth="1.2" />
        <text x="133" y="74" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          Normal User (&lt;100k)
        </text>
        <text x="133" y="91" textAnchor="middle" fill="#cbd5e1" fontSize="8.7">
          Push on Write → Follower Redis
        </text>

        <rect x="30" y="114" width="206" height="48" rx="7" fill="#211b0d" stroke="#fbbf24" strokeWidth="1.2" />
        <text x="133" y="134" textAnchor="middle" fill="#fcd34d" fontSize="9.8" fontWeight="800">
          Celebrity (50M followers)
        </text>
        <text x="133" y="151" textAnchor="middle" fill="#cbd5e1" fontSize="8.7">
          Skip Push • Pull at Read Time
        </text>

        <line x1="133" y1="162" x2="133" y2="192" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        <rect x="30" y="196" width="206" height="64" rx="7" fill="#111e38" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="133" y="218" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="800">
          Timeline Read Merger
        </text>
        <text x="133" y="235" textAnchor="middle" fill="#7dd3fc" fontSize="8.7">
          Redis Precomputed + Celeb Posts
        </text>
        <text x="133" y="250" textAnchor="middle" fill="#94a3b8" fontSize="8.3">
          Cursor sorted by Snowflake ID
        </text>

        {/* Column 2: Real-Time Chat */}
        <rect x="264" y="18" width="234" height="258" rx="10" fill="#0f172a" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="381" y="40" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="800" fontFamily="monospace">
          2. REAL-TIME CHAT
        </text>

        <rect x="278" y="54" width="206" height="44" rx="7" fill="#1a1636" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="381" y="73" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontWeight="700">
          Alice ──WS──▶ Gateway #12
        </text>
        <text x="381" y="89" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          Assign monotonic Snowflake msg_id
        </text>

        <line x1="381" y1="98" x2="381" y2="116" stroke="#a78bfa" strokeWidth="1.6" markerEnd={m.violet} />

        <rect x="278" y="120" width="206" height="58" rx="7" fill="#21190e" stroke="#fbbf24" strokeWidth="1.3" />
        <text x="381" y="140" textAnchor="middle" fill="#fcd34d" fontSize="9.8" fontWeight="800">
          Redis Registry + Cassandra
        </text>
        <text x="381" y="156" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          bob → Gateway #47 (online)
        </text>
        <text x="381" y="170" textAnchor="middle" fill="#94a3b8" fontSize="8.3">
          Persist (channel_id, msg_id)
        </text>

        <line x1="381" y1="178" x2="381" y2="198" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="278" y="202" width="206" height="58" rx="7" fill="#0d2420" stroke="#34d399" strokeWidth="1.3" />
        <text x="381" y="223" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          Gateway #47 ──WS──▶ Bob
        </text>
        <text x="381" y="240" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          Offline? APNs / FCM Push Alert
        </text>
        <text x="381" y="253" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          Throttled 30s presence heartbeats
        </text>

        {/* Column 3: Geohash 9-Cell Grid */}
        <rect x="512" y="18" width="232" height="258" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
        <text x="628" y="40" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          3. GEOHASH / H3 DISPATCH
        </text>

        {/* 3x3 Grid */}
        {[0, 1, 2].map((row) =>
          [0, 1, 2].map((col) => {
            const isCenter = row === 1 && col === 1;
            const gx = 562 + col * 44;
            const gy = 58 + row * 40;
            return (
              <g key={`${row}-${col}`}>
                <rect
                  x={gx}
                  y={gy}
                  width="40"
                  height="36"
                  rx="5"
                  fill={isCenter ? "#0c2b22" : "#152038"}
                  stroke={isCenter ? "#34d399" : "#475569"}
                  strokeWidth={isCenter ? 2 : 1.1}
                />
                <text
                  x={gx + 20}
                  y={gy + 22}
                  textAnchor="middle"
                  fill={isCenter ? "#6ee7b7" : "#94a3b8"}
                  fontSize="8.5"
                  fontWeight={isCenter ? 800 : 600}
                  fontFamily="monospace"
                >
                  {isCenter ? "YOU" : `N${row * 3 + col + 1}`}
                </text>
              </g>
            );
          })
        )}

        <rect x="528" y="190" width="200" height="70" rx="7" fill="#141e33" stroke="#334155" strokeWidth="1.2" />
        <text x="628" y="210" textAnchor="middle" fill="#fcd34d" fontSize="9.4" fontWeight="800">
          Query Target + 8 Neighbors
        </text>
        <text x="628" y="227" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
          Avoids cell-border misses!
        </text>
        <text x="628" y="245" textAnchor="middle" fill="#7dd3fc" fontSize="8.4">
          H3 Hexagons = equidistant cells
        </text>
      </g>
    ),
  },
];
