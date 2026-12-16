import type { Lesson } from "../lessons";

export const SYSTEM_DESIGN_LESSONS_PART_1: Lesson[] = [
  // ===================== LESSON 1 =====================
  {
    id: "lesson-sd-basic-scaling",
    track: "system-design",
    level: "basic",
    order: 1,
    title: "System Design Framework: Back-of-the-Envelope Math & Read Scaling",
    subtitle: "Structured 4-step interview flow, QPS & storage math, Latency Numbers, Base62 keys & read caching",
    readMinutes: 8,
    summary:
      "A system design interview is not a quiz with one secret diagram—it is a structured engineering conversation. Learn the 4-step cadence, how to estimate traffic and storage in under 3 minutes, and how read-heavy systems scale to billions of requests.",
    learningObjectives: [
      "Run a structured 4-step system design interview without jumping straight into boxes.",
      "Convert daily active users and requests/day into average QPS, peak QPS, and 5-year storage.",
      "Use Latency Numbers and Availability Nines to justify caching, CDNs, and failover.",
      "Explain Base62 short-key generation and the HTTP 301 vs 302 analytics trade-off.",
    ],
    intuition: {
      title: "Think of System Design Like Building a Restaurant Chain",
      body: "You wouldn't buy 10 industrial ovens before asking how many diners visit per hour, whether they dine in or take out, and how long they'll wait for food. In system design, requirements and capacity math tell you whether a single PostgreSQL server is plenty—or whether you need caches, queues, and multiple regions.",
    },
    keyTakeaways: [
      "1M requests/day ≈ 12 QPS; 100M/day ≈ 1,150 QPS; always budget for 3x–5x peak traffic spikes.",
      "RAM (~100 ns) is ~1,000x faster than NVMe SSD (~100 µs) and ~1,000,000x faster than a cross-continent network round-trip (~150 ms).",
      "For read-heavy systems (100:1 read/write like URL shorteners), CDN edge + Redis cache-aside absorb 95%+ of database reads.",
      "HTTP 301 Permanent redirects are cached by browsers (lower server load, missed analytics); HTTP 302 Temporary redirects hit your backend so you can emit async click events.",
    ],
    sections: [
      {
        heading: "1. The 4-Step Interview Cadence",
        body: "Most candidates fail system design interviews by drawing databases in minute 2 before clarifying what they are building. Follow this repeatable 35-minute cadence so your interviewer always knows where you are headed.",
        steps: [
          "Phase 1 — Clarify Scope & Numbers (5 min): Ask about functional features (must-haves vs out-of-scope), scale (DAU, read/write ratio), latency SLA (e.g., p99 < 200ms), and consistency vs availability.",
          "Phase 2 — High-Level API & Architecture (10 min): Define 2–4 core REST/RPC endpoints, sketch the write path and read path end-to-end, and pick your primary database.",
          "Phase 3 — Deep-Dive Critical Bottlenecks (15 min): Zoom into the 2–3 hardest problems (e.g., collision-free IDs, hot keys, sharding, cache invalidation, or fan-out).",
          "Phase 4 — Failure Modes, Scaling & Observability (5 min): Identify single points of failure (SPOFs), explain failover/retries, and name the metrics you would alert on.",
        ],
      },
      {
        heading: "2. Back-of-the-Envelope Math (Worked Example)",
        body: "Interviewers do not expect calculator precision—they want clean order-of-magnitude math using easy round numbers (1 day ≈ 86,400 sec ≈ 10^5 sec; 1 year ≈ 365 days ≈ 400 days).\n\nLet's estimate a URL shortener receiving 100M new URLs/month and 10B redirects/month (a 100:1 read-to-write ratio):",
        callout: {
          type: "example",
          title: "Worked Capacity Math — URL Shortener",
          body: "Writes: 100M / 30 days ≈ 3.3M/day ≈ 38 writes/sec (Peak 3x ≈ 120 writes/sec). Reads: 100x writes ≈ 3,800 reads/sec (Peak 3x ≈ 12,000 reads/sec). Storage: 500 bytes/URL × 100M/mo × 12 mo × 5 years = 3 TB — easily fits on a single sharded or replicated DB, while 12k reads/sec calls for Redis + CDN caching.",
        },
        table: {
          caption: "Latency Numbers & Availability Nines Every Engineer Should Know",
          headers: ["Operation / SLA", "Typical Value", "Architectural Takeaway"],
          rows: [
            ["L1 Cache / RAM Read", "~1 ns / ~100 ns", "In-memory lookups are essentially free"],
            ["NVMe SSD Random Read", "~100 µs (0.1 ms)", "Fast local persistence, 1,000x slower than RAM"],
            ["Same-AZ Redis / RPC", "~0.5 – 2 ms", "Ideal for shared caches, sessions, rate limits"],
            ["Cross-Region RTT (US↔EU)", "~100 – 150 ms", "Avoid synchronous cross-ocean DB commits"],
            ["99.9% (3 Nines)", "8.76 hrs/yr downtime", "Standard SaaS; manual recovery acceptable"],
            ["99.99% (4 Nines)", "52.6 min/yr downtime", "Requires automated multi-AZ failover"],
          ],
        },
      },
      {
        heading: "3. Collision-Free Short Keys (Base62) & 301 vs 302 Redirects",
        body: "A naive shortener hashes the long URL with MD5 and takes the first 7 characters—but hashes collide, forcing extra DB lookups and retry loops under load.\n\nInstead, use a distributed ID generator (Snowflake or a Range Allocator backed by ZooKeeper/etcd where each app server claims blocks of 10,000 numeric IDs) and encode the integer in Base62 (0-9, a-z, A-Z). Seven Base62 characters represent 62^7 ≈ 3.5 trillion unique URLs with zero collisions.",
        table: {
          caption: "HTTP 301 vs 302 Trade-Off for URL Shorteners",
          headers: ["Redirect Type", "Browser Caching", "Server Load", "Click Analytics"],
          rows: [
            ["301 Moved Permanently", "Cached aggressively by browser", "Lowest (browser skips your server on repeat visits)", "Inaccurate — repeat clicks never reach your backend"],
            ["302 Found (Temporary)", "Not cached permanently", "Higher (hits edge/app servers)", "Accurate — every click can emit an async Kafka event"],
          ],
        },
        code: {
          language: "architecture",
          snippet: `Read Path (302 + Async Analytics):\n  Browser -> CDN / Edge -> App Server -> Redis Cache (95%+ hit)\n                                           | (miss) -> Read Replica DB\n                                           | (async) -> Kafka (click_events) -> ClickHouse OLAP`,
        },
      },
    ],
    glossary: [
      { term: "QPS / RPS", definition: "Queries or Requests Per Second—measures system throughput." },
      { term: "Base62 Encoding", definition: "Representing integers using 62 URL-safe characters (0-9, a-z, A-Z) for compact IDs." },
      { term: "Read/Write Ratio", definition: "How many reads occur per write; drives whether you optimize for caching or write partitioning." },
      { term: "SPOF", definition: "Single Point of Failure—any component whose crash brings down the entire system." },
    ],
    interviewScript:
      "\"Before drawing components, let me clarify scale and latency targets: with 100M writes/month and 100:1 reads, we're looking at ~40 writes/sec and ~4k reads/sec (peaking ~12k RPS), and ~3 TB over 5 years. I'll keep the hot redirect path sub-50ms using Redis cache-aside, generate collision-free Base62 keys via pre-allocated ID ranges, and push click telemetry asynchronously to Kafka so analytics never slow down redirects.\"",
    interviewPitfalls: [
      "Jumping straight into drawing boxes without clarifying QPS, read/write ratio, or latency SLA.",
      "Writing click-analytics synchronously to PostgreSQL inside a redirect handler, turning a read path into a write bottleneck.",
    ],
    quickCheck: [
      {
        question:
          "Why would a URL shortener choose HTTP 302 (Found) over HTTP 301 (Moved Permanently) when click analytics are required?",
        options: [
          "301 does not support HTTPS",
          "Browsers cache 301 redirects locally and bypass the shortener server on repeat clicks, causing missed analytics",
          "302 is faster for DNS resolution",
          "301 cannot redirect across domains",
        ],
        correctIndex: 1,
        explanation:
          "Browsers aggressively cache 301 responses, meaning subsequent visits never hit your backend to record click telemetry.",
      },
      {
        question:
          "Roughly how many average QPS does 100 million requests per day correspond to?",
        options: [
          "~12 QPS",
          "~1,150 QPS",
          "~100,000 QPS",
          "~10,000 QPS",
        ],
        correctIndex: 1,
        explanation:
          "100,000,000 / 86,400 seconds ≈ 1,157 QPS (and you typically multiply by 3x–5x for peak traffic planning).",
      },
    ],
    linkedQuestionId: "sd-int-url-shortener",
    references: [
      { label: "donnemartin/system-design-primer", url: "https://github.com/donnemartin/system-design-primer" },
      { label: "ashishps1/awesome-system-design-resources", url: "https://github.com/ashishps1/awesome-system-design-resources" },
    ],
  },

  // ===================== LESSON 2 =====================
  {
    id: "lesson-sd-basic-networking-apis",
    track: "system-design",
    level: "basic",
    order: 2,
    title: "Networking, Proxies, APIs & Real-Time Updates (Ticket Drop Case Study)",
    subtitle: "DNS, TCP vs UDP/QUIC, HTTPS/TLS, Reverse Proxies, WAF/DDoS, REST, GraphQL, gRPC & WebSockets/SSE",
    readMinutes: 10,
    summary:
      "Follow a single tap on a concert ticket booking app (inspired by the 2022 Eras Tour pre-sale overload) from the user's phone through DNS, TLS, edge defense, and proxies into REST, GraphQL, gRPC, and live seat-map updates.",
    learningObjectives: [
      "Trace the exact network hops from a mobile app to your backend servers (DNS → TLS → WAF → Reverse Proxy → API).",
      "Explain why QUIC (HTTP/3) over UDP avoids TCP's head-of-line blocking.",
      "Choose cleanly between REST, GraphQL (with DataLoader), and internal gRPC + Protobuf.",
      "Select the right real-time mechanism: Polling, Long Polling, SSE, WebSockets + Pub-Sub, or Webhooks.",
    ],
    intuition: {
      title: "Think of a Concert Stadium Entrance",
      body: "DNS is the GPS address of the stadium. HTTPS/TLS is the sealed envelope around your ticket. DDoS protection & WAF are security guards stopping scalper crowds and fake IDs at the outer gate. The Reverse Proxy (NGINX) is the main lobby usher directing you to the right section. And WebSockets are the live stadium scoreboard pushing seat updates without you yelling 'Is seat 5 free?' every second.",
    },
    keyTakeaways: [
      "DNS maps yourtickets.com to an IP; TCP guarantees ordered delivery (with head-of-line blocking), while QUIC (HTTP/3) multiplexes independent encrypted streams over UDP.",
      "Forward proxies act on behalf of clients (privacy, outbound filtering); Reverse proxies (NGINX/Envoy) sit in front of servers for TLS termination, routing, and load balancing.",
      "Layer edge security: DDoS absorption stops volumetric floods, while a WAF blocks Layer-7 exploits (SQL injection, XSS, bot scraping).",
      "Use stateless REST for public APIs, GraphQL + DataLoader for flexible UI queries, gRPC + Protobuf for fast internal service-to-service calls, SSE for one-way feeds, WebSockets + Pub-Sub for live seat maps, and Webhooks for payment callbacks.",
    ],
    sections: [
      {
        heading: "1. Journey of a Request: DNS, TLS, Edge Defense & Proxies",
        body: "Every web or mobile request passes through a predictable chain of networking layers before a single line of your application code runs. Understanding each hop lets you place caching, security, and routing at the exact layer where it is cheapest.",
        steps: [
          "DNS Lookup: The phone asks a recursive DNS resolver for yourtickets.com and gets back the closest Edge/CDN IP address (often GeoDNS-routed).",
          "Transport & TLS Handshake: Client establishes TCP + TLS (or 1-RTT QUIC/HTTP3 over UDP) so all HTTP headers and payloads are encrypted in transit.",
          "Edge Defense (DDoS + WAF): Before hitting your data center, edge scrubbing absorbs volumetric DDoS floods and a Web Application Firewall (WAF) drops SQLi payloads and obvious scalper bots.",
          "Reverse Proxy (NGINX / Envoy): Terminates TLS, compresses responses, and load-balances requests across healthy stateless backend instances.",
        ],
        table: {
          caption: "TCP vs UDP vs QUIC (HTTP/3)",
          headers: ["Protocol", "Reliability", "Head-of-Line Blocking", "Best Use Case"],
          rows: [
            ["TCP (HTTP/1.1, HTTP/2)", "Guaranteed order & retries", "Yes — 1 lost packet stalls all multiplexed streams", "General web APIs, database connections"],
            ["UDP", "Best-effort, no retries", "No", "Live video/voice (WebRTC), gaming, DNS"],
            ["QUIC (HTTP/3 over UDP)", "Reliable per-stream + built-in TLS 1.3", "No — independent streams", "Mobile apps on flaky networks, modern web edges"],
          ],
        },
      },
      {
        heading: "2. Choosing the Right API Style: REST vs GraphQL vs gRPC",
        body: "Modern systems rarely use just one API style. Public clients typically talk REST or GraphQL to an API Gateway, while internal microservices communicate over gRPC for binary speed and strict schemas.",
        table: {
          caption: "REST vs GraphQL vs gRPC Comparison",
          headers: ["Style", "Payload & Transport", "Strengths", "Watch Out For"],
          rows: [
            ["REST", "JSON over HTTP", "Stateless, HTTP caching, universal tooling (GET /concerts, POST /orders)", "Over-fetching or multiple round-trips for complex screens"],
            ["GraphQL", "JSON over HTTP (single endpoint)", "Client requests exact fields needed in 1 call", "N+1 database queries (fix with DataLoader batching) & harder HTTP caching"],
            ["gRPC", "Binary Protocol Buffers over HTTP/2", "5–10x smaller payloads, strong contracts, bidirectional streaming", "Not natively human-readable; limited direct browser support"],
          ],
        },
        code: {
          language: "architecture",
          snippet: `Fan Phone --[DNS -> IP]--> Edge (DDoS + WAF + CDN)\n                             |-> Reverse Proxy (NGINX / TLS Termination)\n                                   |-> Public REST: GET /concerts, POST /orders\n                                   |-> Public GraphQL (+ DataLoader for N+1)\n                                   |-> Internal gRPC + Protobuf (Order -> Inventory)`,
        },
      },
      {
        heading: "3. Real-Time Updates: Polling, SSE, WebSockets, Pub-Sub & Webhooks",
        body: "During a ticket drop, 2 million fans staring at a seat map need instant updates when seats are taken. If every client polls GET /seats every second, you create 2M QPS of mostly empty responses.\n\nInstead, match the push mechanism to the direction of communication:",
        table: {
          caption: "Real-Time & Event Communication Patterns",
          headers: ["Mechanism", "Direction", "How It Works", "Ticket App Example"],
          rows: [
            ["Short Polling", "Client → Server", "Client repeats HTTP GET on a timer", "Avoid at scale; wastes CPU/bandwidth"],
            ["Long Polling", "Client → Server", "Server holds HTTP request open until data changes", "Simple fallback when SSE/WS blocked"],
            ["Server-Sent Events (SSE)", "Server → Client (1-way)", "Persistent HTTP stream pushing text events", "Live waiting-room queue position, LLM token streaming"],
            ["WebSockets + Pub-Sub", "Bi-directional (full-duplex)", "Upgraded TCP socket; Redis Pub-Sub syncs across server pods", "Interactive live seat map & chat"],
            ["Webhooks", "Server → Server (async HTTP)", "External provider POSTs signed event to your endpoint", "Stripe/Adyen notifying payment_succeeded"],
          ],
        },
        callout: {
          type: "warning",
          title: "Always Verify Webhooks & Handle Duplicates",
          body: "Payment gateways retry webhooks if your server times out. Always verify the HMAC signature header to prevent spoofing, and make your webhook handler idempotent using the provider's event_id.",
        },
      },
    ],
    glossary: [
      { term: "Head-of-Line Blocking", definition: "When one delayed/lost TCP packet blocks all subsequent packets in the same connection." },
      { term: "Reverse Proxy", definition: "A server-side intermediary (like NGINX) that accepts client requests and forwards them to backend servers." },
      { term: "WAF", definition: "Web Application Firewall—inspects HTTP traffic to block Layer-7 attacks like SQL injection and bots." },
      { term: "DataLoader", definition: "A batching/caching utility used in GraphQL resolvers to collapse N+1 DB queries into 1 IN(...) query." },
    ],
    interviewScript:
      "\"I'll front the platform with GeoDNS, CDN, DDoS protection, and a WAF into a Reverse Proxy terminating TLS. External clients use stateless REST for concert browsing and checkout, internal services use gRPC for low-latency binary calls, live seat availability streams over WebSockets synchronized across pods via Redis Pub-Sub, and Stripe notifies checkout completion asynchronously via signed, idempotent Webhooks.\"",
    interviewPitfalls: [
      "Using short polling every 1 second for 2M fans in a ticket queue—creates 2M QPS of mostly empty responses.",
      "Exposing GraphQL without DataLoader batching or query depth limits, allowing nested queries to trigger N+1 database meltdowns.",
      "Forgetting to verify webhook HMAC signatures or handle out-of-order / duplicate webhook deliveries.",
    ],
    quickCheck: [
      {
        question:
          "During a concert ticket pre-sale, which combination best pushes live seat-availability changes to fans connected across 50 stateless WebSocket servers?",
        options: [
          "Client polling every 500ms against PostgreSQL",
          "WebSockets between clients and servers, backed by a Pub-Sub broker to fan out seat updates across all server instances",
          "HTTP 301 redirects from a CDN",
          "A forward proxy installed on each fan's phone",
        ],
        correctIndex: 1,
        explanation:
          "WebSockets maintain low-latency push connections to clients, and Pub-Sub synchronizes seat-state changes across every horizontally scaled WebSocket server.",
      },
      {
        question:
          "What key networking limitation of HTTP/2 over TCP does QUIC (HTTP/3) eliminate?",
        options: [
          "DNS caching",
          "TLS certificate expiration",
          "Transport-level head-of-line blocking where one lost packet stalls all multiplexed streams",
          "REST statelessness",
        ],
        correctIndex: 2,
        explanation:
          "QUIC runs over UDP with independent per-stream delivery, so packet loss in one stream does not block other streams on the same connection.",
      },
    ],
    linkedQuestionId: "sd-int-ticket-booking",
    references: [
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
      { label: "karanpratapsingh/system-design", url: "https://github.com/karanpratapsingh/system-design" },
    ],
  },

  // ===================== LESSON 3 =====================
  {
    id: "lesson-sd-basic-storage-performance",
    track: "system-design",
    level: "basic",
    order: 3,
    title: "Data Storage, Indexing, Caching, Pagination & Object Storage",
    subtitle: "SQL (ACID) vs NoSQL, Normalization, B-Trees, Offset vs Cursor Pagination, Redis Cache-Aside, CDNs & S3",
    readMinutes: 10,
    summary:
      "Choosing the right storage engine and access pattern is half of system design. Learn when to pick SQL vs NoSQL, how B-Tree indexes and cursor pagination keep queries fast at 100M rows, and how Redis, CDNs, and S3 presigned URLs protect your database.",
    learningObjectives: [
      "Decide between SQL (ACID) and NoSQL based on consistency, schema, and access patterns.",
      "Explain Normalization vs Denormalization trade-offs with a concrete order schema.",
      "Replace slow OFFSET pagination with O(log n) Cursor (keyset) pagination backed by a B-Tree index.",
      "Trace Cache-Aside with Redis, CDN static caching, and direct-to-S3 Presigned URLs.",
    ],
    intuition: {
      title: "Think of Storage Like a Library",
      body: "A B-Tree index is the alphabetical card catalog so you don't scan every shelf. Redis cache-aside is the 'popular books' desk right by the entrance. A CDN is having branch libraries in every neighborhood. And S3 Object Storage is the off-site warehouse for oversized posters and PDFs—you give users a temporary warehouse pass (presigned URL) instead of carrying boxes through the front desk.",
    },
    keyTakeaways: [
      "Monitor p99 tail latency (not just averages) and throughput (RPS) before scaling vertically (bigger machine) or horizontally (more stateless nodes behind load balancers).",
      "Use SQL (ACID) for transactional integrity (orders, payments, seat reservations); use NoSQL for flexible schemas, massive write ingestion, or simple key-value lookups.",
      "Normalize writes to prevent duplicate-data update anomalies; selectively denormalize read-heavy views only when JOINs violate your latency SLA.",
      "Use Cursor (keyset) pagination instead of OFFSET for large datasets, Redis cache-aside with jittered TTLs for hot reads, and Amazon S3 presigned URLs for media/PDFs.",
    ],
    sections: [
      {
        heading: "1. SQL (ACID) vs NoSQL & Normalization Trade-Offs",
        body: "Do not choose NoSQL just because a system is 'big'—PostgreSQL and MySQL power massive transactional workloads. Pick SQL whenever multiple rows must change atomically (ACID: Atomicity, Consistency, Isolation, Durability), such as marking a seat RESERVED and inserting an order row.\n\nNormalize transactional tables (e.g., separate users, concerts, orders) so updating a venue name happens in one place. Denormalize (e.g., copying concert_title onto the order_receipt) only when avoiding a JOIN measurably improves read latency or preserves historical snapshots.",
        table: {
          caption: "SQL vs NoSQL Decision Matrix",
          headers: ["Dimension", "SQL (PostgreSQL / MySQL)", "NoSQL (DynamoDB / MongoDB / Cassandra)"],
          rows: [
            ["Data Model", "Structured tables & foreign keys", "Key-Value, Document, Wide-Column, or Graph"],
            ["Transactions", "Full multi-row ACID guarantees", "Typically single-item or limited transactions (BASE)"],
            ["Scaling Pattern", "Vertical + Read Replicas + Sharding", "Built-in horizontal partitioning across nodes"],
            ["Best Fit", "Orders, seat inventory, payments, ledgers", "Activity logs, chat history, catalogs, session stores"],
          ],
        },
      },
      {
        heading: "2. B-Tree Indexes & Offset vs Cursor Pagination",
        body: "Without an index, a SQL query scans every row on disk (O(n)). A B-Tree index keeps keys sorted in a shallow balanced tree (3–4 levels deep even for 100M rows), letting the database find rows in O(log n) disk reads—at the cost of slightly slower writes because indexes must also be updated.\n\nA common performance killer is OFFSET pagination: `LIMIT 20 OFFSET 100000` still forces the database to read and discard 100,000 rows, and newly inserted rows cause items to repeat or disappear across pages. Cursor (keyset) pagination solves both by seeking directly to the last seen indexed key.",
        code: {
          language: "sql",
          snippet: `-- Slow at deep pages: scans and discards 100,000 rows\nSELECT id, title, starts_at FROM concerts ORDER BY starts_at, id LIMIT 20 OFFSET 100000;\n\n-- Fast O(log n) cursor (keyset) pagination using composite B-tree index\nCREATE INDEX idx_concerts_starts_id ON concerts (starts_at, id);\nSELECT id, title, starts_at FROM concerts\nWHERE (starts_at, id) > ('2026-07-15T19:00:00Z', 48210)\nORDER BY starts_at, id\nLIMIT 20;`,
        },
      },
      {
        heading: "3. Cache-Aside (Redis), CDNs & S3 Presigned URLs",
        body: "Average latency hides problems: if p99 spikes to 4 seconds during a sale, users hit refresh and multiply traffic. Follow this Cache-Aside flow with Redis and keep heavy binaries off your app servers:",
        steps: [
          "Cache-Aside Read: App checks Redis for `concert:42`. On hit (<1ms), return immediately.",
          "Cache Miss: App queries the SQL read replica, writes the result into Redis with a jittered TTL (e.g., 300s ± 30s so keys don't all expire simultaneously), and returns it.",
          "CDN Edge: Serve immutable static assets (JS/CSS bundles, venue SVGs, artist banners) from CDN PoPs close to users with long `Cache-Control` headers.",
          "S3 Presigned URLs: When a user downloads a ticket PDF or uploads a video/avatar, the API returns a short-lived signed S3 URL (valid 5 min). The browser talks directly to S3—zero bandwidth wasted on your app servers.",
        ],
        callout: {
          type: "tip",
          title: "Why Jittered TTLs Matter",
          body: "If 50,000 cached concert pages all have `TTL = 300s` set at 10:00 AM, they all expire together at 10:05 AM and slam your database (cache avalanche). Adding ±10–15% random jitter spreads expirations smoothly.",
        },
      },
    ],
    glossary: [
      { term: "p99 Latency", definition: "The 99th percentile response time—99% of requests are faster than this number, 1% are slower." },
      { term: "B-Tree Index", definition: "A balanced sorted tree structure that turns O(n) full table scans into O(log n) lookups and range scans." },
      { term: "Cache-Aside", definition: "Lazy caching pattern where the app checks cache first, loads from DB on miss, then populates cache." },
      { term: "Presigned URL", definition: "A time-limited cryptographic URL granting a client direct upload/download access to a private S3 object." },
    ],
    interviewScript:
      "\"I'll store orders and seat reservations in PostgreSQL for strict ACID guarantees, paginate concert listings with cursor pagination over a composite B-tree index to avoid OFFSET scans, offload hot concert reads to Redis cache-aside with jittered TTLs, serve static assets via CDN, and issue short-lived S3 presigned URLs for ticket PDFs so large binaries never pass through our app servers.\"",
    interviewPitfalls: [
      "Optimizing average latency while ignoring p99 tail latency, which dominates fanout microservice calls.",
      "Streaming large PDFs or image uploads through application servers instead of issuing S3 presigned URLs.",
      "Using OFFSET pagination on a rapidly changing feed, causing skipped or duplicated rows for users.",
    ],
    quickCheck: [
      {
        question:
          "Why does cursor (keyset) pagination outperform OFFSET pagination on deep pages of a large SQL table?",
        options: [
          "Cursor pagination disables B-tree indexes",
          "OFFSET forces the database to scan and discard all prior rows, whereas cursor pagination jumps directly to the next key in O(log n) via an index",
          "OFFSET is only supported in NoSQL databases",
          "Cursor pagination stores the entire table in browser cookies",
        ],
        correctIndex: 1,
        explanation:
          "Keyset/cursor pagination seeks straight to the last seen indexed value, avoiding linear row scans and preventing drift when new rows are inserted.",
      },
      {
        question:
          "Why should a backend issue an Amazon S3 presigned URL instead of proxying user file uploads through its API servers?",
        options: [
          "S3 does not support HTTPS",
          "It lets clients transfer large files directly to Object Storage, freeing API server memory, threads, and network bandwidth",
          "Presigned URLs make files permanently public to everyone on the internet",
          "API servers cannot read HTTP headers",
        ],
        correctIndex: 1,
        explanation:
          "Direct-to-S3 presigned URLs keep API pods lightweight and stateless while enforcing time-limited, scoped permissions.",
      },
    ],
    linkedQuestionId: "sd-int-url-shortener",
    references: [
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
      { label: "karanpratapsingh/system-design", url: "https://github.com/karanpratapsingh/system-design" },
    ],
  },

  // ===================== LESSON 4 =====================
  {
    id: "lesson-sd-int-identity-stateless",
    track: "system-design",
    level: "intermediate",
    order: 4,
    title: "Identity, AuthN/AuthZ, JWTs, OAuth 2.0 & Stateless Services",
    subtitle: "Cookies & sessions vs JWTs, OAuth 2.0 + PKCE, OpenID Connect, and horizontal stateless scaling",
    readMinutes: 9,
    summary:
      "Scaling horizontally behind a load balancer requires understanding how identity is verified, how permissions are enforced, and why session state must live outside individual app servers.",
    learningObjectives: [
      "Clearly distinguish Authentication (AuthN) from Authorization (AuthZ).",
      "Compare Server-Side Sessions vs Stateless JWTs (especially revocation and storage security).",
      "Walk through OAuth 2.0 Authorization Code + PKCE + OpenID Connect (OIDC) step-by-step.",
      "Explain why externalizing state makes services stateless and horizontally scalable.",
    ],
    intuition: {
      title: "Passport vs Boarding Pass",
      body: "Authentication (AuthN) is showing your passport at airport security to prove WHO you are. Authorization (AuthZ) is your boarding pass proving WHICH gate and seat you are allowed to enter. A server-side session is like a hotel checking your room key against the front desk ledger; a JWT is like a tamper-proof VIP wristband signed by the organizer—any bouncer can verify it instantly without calling the front desk, but you can't easily revoke it until it expires.",
    },
    keyTakeaways: [
      "AuthN verifies identity ('who are you?'); AuthZ enforces permissions ('can you cancel order #99?') via RBAC or ABAC.",
      "Server-side sessions (opaque HttpOnly cookie + Redis lookup) enable instant logout/revocation; JWTs eliminate auth DB lookups per request but require short lifetimes (5–15 min) + rotating refresh tokens.",
      "OAuth 2.0 grants delegated access; PKCE protects public clients (SPAs/mobile) from code interception; OpenID Connect (OIDC) adds standardized user identity (ID Token).",
      "Keep app servers stateless by storing sessions, carts, and seat holds in Redis/DB so any pod behind a load balancer can serve any request without sticky sessions.",
    ],
    sections: [
      {
        heading: "1. Server-Side Sessions vs Stateless JWTs",
        body: "Interviewers love asking 'Would you use Sessions or JWTs, and how do you log a user out immediately?' Neither is universally better—each trades lookup cost for revocation control.",
        table: {
          caption: "Sessions vs JWTs Trade-Offs",
          headers: ["Dimension", "Opaque Session Cookie + Redis", "Stateless JWT (RS256/EdDSA)"],
          rows: [
            ["Verification", "1 Redis lookup (~1ms) per request", "Local cryptographic signature check (0 DB calls)"],
            ["Instant Revocation", "Trivial — `DEL session:<id>` in Redis", "Hard — must wait for short `exp` (5–15m) or keep a denylist"],
            ["Best Storage in Browser", "`HttpOnly; Secure; SameSite=Lax` cookie", "`HttpOnly` cookie or BFF (avoid `localStorage` if XSS risk is high)"],
            ["Best Fit", "Monolith / BFF web apps needing instant kill-switch", "Microservices / API gateways verifying caller claims locally"],
          ],
        },
      },
      {
        heading: "2. OAuth 2.0 + PKCE + OpenID Connect (Step-by-Step)",
        body: "When a user clicks 'Continue with Google', your SPA or mobile app cannot hide a `client_secret` in JavaScript/APK code. PKCE (Proof Key for Code Exchange) solves this safely:",
        steps: [
          "Client generates a random `code_verifier` and hashes it into `code_challenge = SHA256(code_verifier)`.",
          "Browser redirects to the Identity Provider (Google/Auth0) with `code_challenge` and `scope=openid profile email`.",
          "User authenticates and consents; Provider redirects back with a short-lived `authorization_code`.",
          "Client exchanges `authorization_code` + original `code_verifier` at the Token Endpoint.",
          "Provider hashes `code_verifier`, verifies it matches `code_challenge`, and returns an OIDC ID Token (who the user is), a short-lived Access Token (JWT), and a Refresh Token.",
        ],
        code: {
          language: "architecture",
          snippet: `SPA / Mobile App --[Auth Code + PKCE code_challenge]--> Identity Provider (OIDC)\n                 <--[Auth Code]-------------------------|\n                 --[Auth Code + code_verifier]---------> Token Endpoint\n                 <--[ID Token + Short-Lived JWT + Refresh Token]--\n                 --[Authorization: Bearer <JWT>]-------> API Gateway -> Stateless Services`,
        },
      },
      {
        heading: "3. Stateless vs Stateful Services",
        body: "If Server A stores a fan's checkout cart in local RAM (stateful), the Load Balancer must pin that fan to Server A using sticky sessions. If Server A crashes or scales down during a deploy, the fan's cart vanishes—and heavy users overload individual nodes.\n\nMoving ephemeral state to Redis and durable state to PostgreSQL makes your app tier stateless: any pod can handle any request, autoscaling adds/removes pods cleanly, and rolling deployments cause zero dropped sessions.",
      },
    ],
    glossary: [
      { term: "RBAC / ABAC", definition: "Role-Based vs Attribute-Based Access Control—models for deciding authorization permissions." },
      { term: "PKCE", definition: "Proof Key for Code Exchange—cryptographic challenge preventing OAuth authorization code theft." },
      { term: "OIDC", definition: "OpenID Connect—an identity layer on top of OAuth 2.0 that issues a standardized ID Token." },
      { term: "Sticky Sessions", definition: "Load balancer affinity pinning a user to one backend server; hurts fault tolerance and even scaling." },
    ],
    interviewScript:
      "\"I'll separate AuthN from AuthZ using OAuth 2.0 + PKCE with OpenID Connect for sign-in, issuing short-lived asymmetric JWT access tokens (10-minute expiry) verified at the API Gateway via JWKS, paired with HttpOnly rotating refresh tokens stored in Redis so we can revoke compromised sessions immediately. All application pods remain completely stateless.\"",
    interviewPitfalls: [
      "Storing JWTs in localStorage on high-security apps where any XSS vulnerability can exfiltrate tokens (prefer HttpOnly Secure cookies or BFF pattern).",
      "Issuing 30-day stateless JWTs with no revocation strategy when a user logs out or changes their password.",
      "Confusing OAuth 2.0 (delegated authorization) with authentication—always mention OpenID Connect (OIDC) for identity.",
    ],
    quickCheck: [
      {
        question:
          "Why is PKCE (Proof Key for Code Exchange) required for OAuth 2.0 flows in SPAs and mobile apps?",
        options: [
          "To compress JWT headers",
          "Because public clients cannot safely store a client_secret, so PKCE binds the token exchange to the original caller via a cryptographic code_verifier",
          "To replace HTTPS with plain HTTP",
          "To store user passwords inside cookies",
        ],
        correctIndex: 1,
        explanation:
          "PKCE ensures that even if an attacker intercepts the authorization code on redirect, they cannot exchange it for tokens without the original code_verifier.",
      },
      {
        question:
          "Why do horizontally scaled web backends avoid storing user sessions in local server RAM?",
        options: [
          "RAM is slower than disk",
          "Local session state forces sticky sessions and loses user sessions whenever a server restarts or scales down",
          "Load balancers cannot forward HTTP cookies",
          "Redis cannot store strings",
        ],
        correctIndex: 1,
        explanation:
          "Externalizing session state to Redis makes app servers stateless so any instance can serve any request and survive restarts.",
      },
    ],
    linkedQuestionId: "sd-int-ticket-booking",
    references: [
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
      { label: "ashishps1/awesome-system-design-resources", url: "https://github.com/ashishps1/awesome-system-design-resources" },
    ],
  },

  // ===================== LESSON 5 =====================
  {
    id: "lesson-sd-int-ratelimit-events",
    track: "system-design",
    level: "intermediate",
    order: 5,
    title: "Distributed Rate Limiting, Redis Atomicity & Event Fan-Out",
    subtitle: "Token Bucket vs Sliding Window, atomic Lua scripts, fail-open vs fail-closed & priority queues",
    readMinutes: 9,
    summary:
      "Rate limiters protect APIs from bot floods, noisy neighbors, and runaway retries. Learn how to pick the right algorithm, prevent Redis race conditions across gateway pods, and isolate high-priority events from bulk traffic.",
    learningObjectives: [
      "Compare Token Bucket, Leaky Bucket, Fixed Window, and Sliding Window Counter algorithms.",
      "Explain why separate Redis GET + SET calls fail under concurrency and how atomic Lua scripts fix it.",
      "Decide between Fail-Open and Fail-Closed policies when Redis is unreachable.",
      "Design priority queue isolation so bulk marketing traffic never delays critical OTP messages.",
    ],
    intuition: {
      title: "Think of a Token Bucket Like an Arcade Coin Jar",
      body: "Every second, 10 new tokens drop into your jar, up to a maximum capacity of 50. If you're quiet for 5 seconds, your jar fills to 50 so you can handle a short burst of 50 requests immediately—then you're paced at 10/sec. If the jar is empty, the bouncer returns HTTP 429 ('Too Many Requests') with a Retry-After header.",
    },
    keyTakeaways: [
      "Token Bucket allows controlled bursts while enforcing average rate; Sliding Window Counter smooths boundary spikes with O(1) memory per key.",
      "Never perform separate Redis GET + SET from multiple gateways—use a single atomic Redis Lua script so check-and-decrement executes without races.",
      "Isolate latency-sensitive traffic (e.g., OTP SMS) onto dedicated high-priority Kafka topics/queues so bulk marketing blasts never cause head-of-line blocking.",
      "Decide explicitly between fail-open (preserve availability if Redis dies) vs fail-closed (protect downstream or enforce strict billing).",
    ],
    sections: [
      {
        heading: "1. Rate-Limiting Algorithms Compared",
        body: "Always compare at least two algorithms in an interview and justify your choice based on burst tolerance and memory per user key.",
        table: {
          caption: "Rate Limiting Algorithm Trade-Offs",
          headers: ["Algorithm", "Burst Handling", "Memory / Key", "Trade-Off"],
          rows: [
            ["Token Bucket", "Allows bursts up to bucket capacity", "O(1) (tokens + timestamp)", "Industry default (Stripe, AWS API Gateway)"],
            ["Leaky Bucket", "Smooths output to constant rate", "O(1) / queue size", "Great for protecting fragile downstream services"],
            ["Fixed Window Counter", "2x spike possible at window boundary", "O(1)", "Simple, but vulnerable to edge-of-minute bursts"],
            ["Sliding Window Counter", "Smooths boundary spikes cleanly", "O(1) (2 counters)", "Accurate approximation without storing timestamps"],
          ],
        },
      },
      {
        heading: "2. The Concurrency Race Bug & Atomic Redis Lua Fix",
        body: "Suppose a user has 1 token left and sends two simultaneous requests that hit Gateway Pod A and Gateway Pod B:",
        steps: [
          "Broken (GET then SET): Pod A reads `tokens=1`, Pod B reads `tokens=1`. Both see `>= 1`, both decrement to `0`, and BOTH requests slip through!",
          "Fixed (Atomic Lua Script): Both pods send `EVALSHA` to Redis. Because Redis executes Lua scripts atomically on its single command thread, Pod A refills/decrements `1 -> 0` (Allowed) and Pod B immediately sees `0` (Rejected with HTTP 429).",
          "Failure Policy: If Redis is unreachable, choose Fail-Open (allow requests with local in-memory fallback limiter) for user-facing storefronts, or Fail-Closed for strict billing/anti-abuse endpoints.",
        ],
        code: {
          language: "architecture",
          snippet: `Client -> Edge / API Gateway (Rate Limit Middleware)\n            |-> Redis Cluster (Atomic Lua Token Bucket, <2ms)\n            |-> Exceeded: HTTP 429 + Retry-After + X-RateLimit-Remaining\n            |-> Allowed: Forward to Upstream Service`,
        },
      },
      {
        heading: "3. Multi-Region Quotas & Priority Event Fan-Out",
        body: "Syncing Redis globally on every request adds 100ms+ cross-ocean latency. Instead, partition tenant quota locally per region (with async gossip/rebalancing) or accept slight global over-admission during brief sync windows.\n\nFor notification platforms, never mix urgent OTP codes with a 10M-user promotional email blast in the same FIFO queue—dedicate separate high-priority topics/worker pools so bulk traffic can never cause head-of-line blocking.",
      },
    ],
    glossary: [
      { term: "HTTP 429", definition: "Standard status code for 'Too Many Requests', paired with Retry-After and X-RateLimit-Remaining headers." },
      { term: "Fail-Open vs Fail-Closed", definition: "Whether a middleware allows traffic through or blocks it when its backing store (Redis) fails." },
      { term: "Redis Lua Script", definition: "Server-side script executed atomically by Redis in one network round-trip without race conditions." },
    ],
    interviewScript:
      "\"I'll place a Token Bucket rate limiter at the API Gateway backed by a regional Redis cluster using an atomic Lua script (<2ms) so concurrent gateway pods never race on token counts. Exceeded requests get HTTP 429 with Retry-After, and if Redis fails we fail-open to a lightweight local per-pod limiter rather than taking down the entire API.\"",
    interviewPitfalls: [
      "Forgetting the race condition between concurrent Redis GET and INCR calls across API gateway pods.",
      "Putting OTP verification codes and promotional emails in the same FIFO queue.",
    ],
    quickCheck: [
      {
        question:
          "Why is a Redis Lua script preferred over sequential GET and SET commands in a distributed rate limiter?",
        options: [
          "Lua scripts compress JSON automatically",
          "It executes read-check-update atomically in a single round-trip, eliminating race conditions between concurrent gateway nodes",
          "Redis disables GET in cluster mode",
          "Lua bypasses TCP entirely",
        ],
        correctIndex: 1,
        explanation:
          "Without atomicity, two concurrent requests can both read 1 remaining token and both succeed, violating the rate limit.",
      },
      {
        question:
          "What happens if you put 2FA OTP SMS messages and a 5M-user marketing campaign in the same FIFO queue?",
        options: [
          "Marketing emails are automatically deleted",
          "Head-of-line blocking delays time-sensitive OTPs behind millions of low-priority marketing jobs",
          "Queue throughput doubles",
          "Kafka switches to synchronous HTTP",
        ],
        correctIndex: 1,
        explanation:
          "Separating critical and bulk traffic into distinct priority topics and worker pools guarantees OTP latency SLAs.",
      },
    ],
    linkedQuestionId: "sd-int-rate-limiter",
    references: [
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
      { label: "ashishps1/awesome-system-design-resources", url: "https://github.com/ashishps1/awesome-system-design-resources" },
    ],
  },

  // ===================== LESSON 6 =====================
  {
    id: "lesson-sd-int-distributed-reliability",
    track: "system-design",
    level: "intermediate",
    order: 6,
    title: "Replication, Sharding, CAP Theorem, Queues & Kafka Event Streaming",
    subtitle: "Hot shards, CP vs AP trade-offs, microservices + API gateway, DLQs, idempotency keys & event logs",
    readMinutes: 10,
    summary:
      "When a single database or monolith hits its write ceiling during a viral launch, distributed reliability depends on replication, smart shard keys, CAP-aware consistency, async queues with DLQs, idempotency keys, and Kafka event streams.",
    learningObjectives: [
      "Distinguish Replication (scaling reads + failover) from Sharding (scaling writes) and prevent hot shards.",
      "Apply the CAP theorem per subsystem (CP for seat booking vs AP for browsing) instead of as a blanket label.",
      "Design idempotent APIs and offload slow post-checkout tasks to Message Queues + Dead-Letter Queues (DLQs).",
      "Know exactly when to choose Apache Kafka over a point-to-point queue (SQS/RabbitMQ).",
    ],
    intuition: {
      title: "Why Sharding by Concert ID Melts One Server",
      body: "Imagine 10 grocery checkout lanes assigned by customer's favorite artist: Lane 1 is Taylor Swift (10,000 people) and Lanes 2–10 have 3 people each. That's a Hot Shard! Splitting load by `(concert_id, section_id)` or `hash(order_id)` spreads the crowd evenly across all 10 lanes.",
    },
    keyTakeaways: [
      "Leader-follower replication scales reads and enables failover (watch for replication lag on read-your-own-writes); sharding partitions writes horizontally—avoid hot shards.",
      "Under CAP, when a network partition (P) occurs, choose CP (strong consistency) for seat inventory & payments, and AP (high availability) for concert browsing or reviews.",
      "Offload slow post-checkout tasks (confirmation emails, QR ticket PDFs, analytics) onto Message Queues with Dead-Letter Queues (DLQs), and guard retries with Idempotency Keys.",
      "Use Apache Kafka when multiple independent consumer groups need to read and replay the same durable, ordered event log.",
    ],
    sections: [
      {
        heading: "1. Replication, Sharding & CAP Theorem in Practice",
        body: "Start with Leader-Follower replication: writes go to the Primary, reads scale across Read Replicas. If a user updates their profile and refreshes 50ms later, replication lag might show stale data—solve this by routing a user's own reads to the primary for a short window (read-your-own-writes).\n\nOnce writes exceed a single primary, shard horizontally. Never pick a low-cardinality or viral key like `concert_id` alone—use a composite key `(concert_id, section_id)` or hash `order_id`. And apply CAP per subsystem: during a partition, seat booking MUST be CP (refuse ambiguous writes rather than double-sell), while catalog browsing stays AP (serve cached listings).",
        callout: {
          type: "example",
          title: "Real-World CAP Split in One App",
          body: "In your ticket app, the Seat Reservation Service is CP (strong consistency—never sell Seat 5A twice), while the Event Search & Reviews Service is AP (showing a slightly stale review count is far better than returning HTTP 500).",
        },
      },
      {
        heading: "2. Idempotency Keys, Message Queues (DLQ) & Kafka Event Streaming",
        body: "Mobile networks drop responses constantly. If a fan taps 'Pay Now', gets a timeout, and taps again, the backend must NOT charge their card twice. Have the client generate a unique `Idempotency-Key: uuid` per checkout attempt; store it in a unique DB column inside the same transaction as the order so retries return the saved result.\n\nKeep checkout fast by offloading email/PDF/fraud work asynchronously:",
        table: {
          caption: "Point-to-Point Queue (SQS/RabbitMQ) vs Event Streaming (Kafka)",
          headers: ["Feature", "Message Queue (SQS / RabbitMQ)", "Event Streaming (Apache Kafka)"],
          rows: [
            ["Message Lifecycle", "Deleted once acknowledged by a worker", "Persisted in an append-only log for days/weeks"],
            ["Consumers", "Competing workers (1 job -> 1 worker)", "Multiple independent consumer groups each read every event"],
            ["Replayability", "No (unless moved to DLQ)", "Yes — rewind consumer offset to replay historical events"],
            ["Best Fit", "Task queues (send email, generate PDF) + DLQ", "Audit logs, analytics pipelines, CDC, multi-service fan-out"],
          ],
        },
        code: {
          language: "architecture",
          snippet: `POST /orders (Idempotency-Key: uuid-123)\n  -> API Gateway (Token Bucket Bot Limit)\n  -> Order Service (ACID Seat Hold + Idempotency Table)\n  -> Kafka Topic: orders.confirmed (Partitioned, Durable, Replayable)\n       |-> Consumer Group A: Ticket PDF + S3 + Email (with DLQ on failure)\n       |-> Consumer Group B: Real-Time Analytics / ClickHouse\n       |-> Consumer Group C: Anti-Scalping Fraud Detection`,
        },
      },
    ],
    glossary: [
      { term: "Hot Shard", definition: "A single database partition receiving disproportionate traffic due to a skewed shard key." },
      { term: "Dead-Letter Queue (DLQ)", definition: "A holding queue for poison messages that fail processing after max retries, preventing queue jams." },
      { term: "Idempotency Key", definition: "A client-generated unique token ensuring repeated retries of a request execute at most once." },
      { term: "Replication Lag", definition: "The delay (ms to seconds) between a write committing on the primary DB and appearing on read replicas." },
    ],
    interviewScript:
      "\"We'll scale reads with leader-follower replicas (routing read-your-own-writes to primary), shard orders by `(concert_id, section_id)` to avoid hot-event skew, enforce CP consistency on seat holds with client Idempotency Keys, and publish `orders.confirmed` to Kafka so PDF generation (with a DLQ), analytics, and fraud detection consume independently.\"",
    interviewPitfalls: [
      "Sharding exclusively by concert_id or celebrity_id without addressing hot-shard skew.",
      "Claiming a system achieves all three of C, A, and P simultaneously during a network partition.",
      "Sending emails or generating PDFs synchronously inside the checkout HTTP request.",
    ],
    quickCheck: [
      {
        question:
          "Why does sharding a ticket-booking database solely by concert_id fail during a mega-star pre-sale?",
        options: [
          "SQL databases do not support integer shard keys",
          "All write traffic for the viral concert concentrates on a single hot shard while other shards remain underutilized",
          "It disables TLS encryption",
          "It prevents using a CDN",
        ],
        correctIndex: 1,
        explanation:
          "A single viral event creates extreme write skew on one partition; adding section_id or hashing by order/seat distributes write load across shards.",
      },
      {
        question:
          "When is Apache Kafka preferred over a simple point-to-point message queue?",
        options: [
          "When you need multiple independent consumer groups to read and replay the same durable ordered stream of events",
          "When you want to replace HTTPS between browsers and servers",
          "When you need sub-millisecond SQL JOINs",
          "When messages should disappear immediately after a single read with zero retention",
        ],
        correctIndex: 0,
        explanation:
          "Kafka persists an append-only partitioned log so independent consumer groups track their own offsets and can replay historical events.",
      },
    ],
    linkedQuestionId: "sd-int-notifications",
    references: [
      { label: "karanpratapsingh/system-design", url: "https://github.com/karanpratapsingh/system-design" },
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
    ],
  },

  // ===================== LESSON 7 =====================
  {
    id: "lesson-sd-int-distributed-primitives",
    track: "system-design",
    level: "intermediate",
    order: 7,
    title: "Consistent Hashing, Distributed Locking & Consensus",
    subtitle: "Virtual nodes, Bloom filters, Raft/Paxos, Gossip, Merkle trees & fencing tokens",
    readMinutes: 10,
    summary:
      "Beneath every horizontally scalable cache, database, and cluster coordinator sits a small toolkit of distributed primitives. Master how they work and why naive alternatives break under failures.",
    learningObjectives: [
      "Explain why modulo hashing breaks on resize and how Consistent Hashing + Virtual Nodes solves it.",
      "Describe how Bloom Filters save disk I/O with tiny memory and zero false negatives.",
      "Trace the GC-pause bug in distributed locks and how monotonic Fencing Tokens prevent data corruption.",
      "Know when to use Raft/Paxos consensus (CP metadata) vs Gossip + Merkle Trees (leaderless clusters).",
    ],
    intuition: {
      title: "Consistent Hashing as a Clock Face",
      body: "Imagine placing 4 servers at 12, 3, 6, and 9 o'clock on a circle, and hashing every key to a minute on the clock—each key lives on the next server clockwise. If the 3 o'clock server crashes, ONLY keys between 12 and 3 move to 6 o'clock; the rest of the clock stays untouched! Giving each server 100 'virtual' positions around the clock prevents any single server from getting an unfair slice.",
    },
    keyTakeaways: [
      "Consistent hashing remaps only ~K/N keys when adding/removing a node (vs nearly 100% with `hash(key) % N`); virtual nodes prevent uneven skew.",
      "Bloom filters answer 'definitely NOT in set' or 'probably in set' in O(k) time and tiny RAM—used by Cassandra/RocksDB and web crawlers.",
      "Consensus algorithms (Raft/Paxos) elect a leader and replicate an ordered log across a majority quorum (`2f + 1` nodes tolerate `f` failures) for etcd/ZooKeeper.",
      "Distributed locks require monotonic fencing tokens checked by the storage layer so a GC-paused client with an expired lease cannot overwrite newer writes.",
    ],
    sections: [
      {
        heading: "1. Consistent Hashing + Virtual Nodes & Bloom Filters",
        body: "With naive `server = hash(key) % N`, adding 1 server to a 10-node Redis cluster changes N from 10 to 11, invalidating ~91% of cached keys and triggering a massive database storm. Consistent hashing places keys and nodes on a `0 .. 2^32 - 1` ring and assigns each key to the first node clockwise.\n\nPair this with **Bloom Filters**—a compact bit array with `k` hash functions. When checking if a key exists on disk (or if a URL was already crawled): if ANY bit is `0`, the key is 100% absent (skip disk read!). If all bits are `1`, it is *probably* present (check disk). Zero false negatives, tiny tunable false-positive rate (~1% using ~10 bits per key).",
      },
      {
        heading: "2. The Distributed Lock GC-Pause Bug & Fencing Tokens",
        body: "Many engineers assume `SET lock_key client_id NX PX 10000` in Redis is completely safe. Walk through what happens when Client 1 hits a 15-second JVM Garbage Collection pause:",
        steps: [
          "Client 1 acquires the lock (TTL = 10s) and receives monotonic fencing token `#33`.",
          "Client 1 freezes in a 15-second stop-the-world GC pause; its lock expires at t = 10s.",
          "Client 2 acquires the lock and receives fencing token `#34`, then writes to storage (`last_token` becomes `34`).",
          "Client 1 wakes up believing it still holds the lock and sends a write tagged with token `#33`.",
          "Because storage checks `33 < 34`, it REJECTS Client 1's stale write—preventing silent data corruption!",
        ],
        code: {
          language: "architecture",
          snippet: `Consistent Hash Ring (with Virtual Nodes):\n  Key "user:42" -> hash() -> clockwise to Node B (vnode #17)\n  Replicate to next 2 distinct physical nodes (Node C, Node A)\n\nFencing Token Guard:\n  Storage tracks last_fencing_token = 34\n  Stale write with token=33 -> REJECTED (33 < 34)`,
        },
      },
      {
        heading: "3. Raft/Paxos Consensus vs Gossip & Merkle Trees",
        body: "Different layers need different coordination models:",
        table: {
          caption: "Coordination Primitives Compared",
          headers: ["Primitive", "Model", "How It Works", "Real-World Usage"],
          rows: [
            ["Raft / Paxos", "Leader-based CP consensus", "Majority quorum (2f+1) agrees on ordered log entries", "etcd (Kubernetes), ZooKeeper, CockroachDB metadata"],
            ["Gossip Protocol", "Decentralized peer-to-peer", "Nodes periodically exchange heartbeat/membership state with random peers", "Cassandra, Dynamo, Consul failure detection"],
            ["Merkle Trees", "Anti-entropy hash tree", "Compare root/branch hashes between replicas to sync only diverging key ranges", "Dynamo, Cassandra, Git"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Virtual Nodes", definition: "Multiple hash-ring positions per physical server to balance load and handle heterogeneous hardware." },
      { term: "Bloom Filter", definition: "Probabilistic bit-array set with zero false negatives and tiny memory footprint." },
      { term: "Fencing Token", definition: "A monotonically increasing number issued on each lock acquisition and validated by storage." },
      { term: "Quorum (2f + 1)", definition: "Minimum majority of nodes required to agree (e.g., 3 nodes tolerate 1 failure; 5 tolerate 2)." },
    ],
    interviewScript:
      "\"I'll partition keys across cache/storage nodes using Consistent Hashing with ~150 virtual nodes per physical server so scaling only moves ~1/N keys. For cluster metadata and leader election we'll rely on Raft (etcd), for leaderless replica repair we'll use Gossip + Merkle Trees, and any distributed lock protecting storage writes will enforce monotonic fencing tokens.\"",
    interviewPitfalls: [
      "Using consistent hashing without virtual nodes—causes severe load imbalance when cluster sizes are small or hardware is heterogeneous.",
      "Claiming Redis SET NX EX alone guarantees mutual exclusion without fencing tokens when a lock holder experiences a long GC pause or network delay.",
    ],
    quickCheck: [
      {
        question:
          "Why do distributed storage systems pair distributed locks with monotonic fencing tokens?",
        options: [
          "To compress network packets between replicas",
          "To prevent a paused client whose lock lease expired from applying a stale write after a new lock holder has already written",
          "To eliminate the need for TLS certificates",
          "To replace B-tree indexes with hash tables",
        ],
        correctIndex: 1,
        explanation:
          "Even with lock TTLs, a client can stall before its write reaches storage; checking a monotonically increasing fencing token at the storage layer blocks stale writes.",
      },
      {
        question:
          "How many nodes does a Raft consensus cluster need to tolerate 2 simultaneous node failures?",
        options: [
          "3 nodes",
          "4 nodes",
          "5 nodes (2f + 1)",
          "2 nodes",
        ],
        correctIndex: 2,
        explanation:
          "Consensus requires a strict majority (`2f + 1`). To survive `f = 2` failures, you need `2(2) + 1 = 5` nodes so 3 remain to form a quorum.",
      },
    ],
    linkedQuestionId: "sd-adv-kv-store",
    references: [
      { label: "karanpratapsingh/system-design", url: "https://github.com/karanpratapsingh/system-design" },
      { label: "InterviewReady/system-design-resources", url: "https://github.com/InterviewReady/system-design-resources" },
    ],
  },
];
