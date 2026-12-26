import type { Lesson } from "../lessons";

export const SYSTEM_DESIGN_LESSONS_PART_1: Lesson[] = [
  // ===================== LESSON 1 =====================
  {
    id: "lesson-sd-basic-scaling",
    track: "system-design",
    level: "basic",
    category: "Foundations",
    order: 1,
    title: "System Design Framework: Core Properties, Math & 7 Building Blocks",
    subtitle: "Structured 4-step interview flow, Latency vs Throughput, Availability vs Reliability, Capacity Math & Core Components",
    readMinutes: 10,
    summary:
      "A system design interview is not a quiz with one secret diagram—it is a structured engineering conversation. Master the 4-step cadence, fundamental system properties (Latency, Throughput, Scalability, Availability vs. Reliability), the 7 core building blocks, and rapid back-of-the-envelope capacity math.",
    learningObjectives: [
      "Run a structured 4-step system design interview without falling into the perfectionism or premature-diagramming trap.",
      "Distinguish Latency vs. Throughput, Vertical vs. Horizontal Scaling, and Availability vs. Reliability.",
      "Map any high-level architecture onto the 7 fundamental components (Web Server, App Server, DB, LB, Cache, CDN, Message Queue).",
      "Convert DAU and read/write ratios into peak QPS, 5-year storage, Base62 keys, and HTTP 301 vs. 302 trade-offs.",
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
        callout: {
          type: "tip",
          title: "What Interviewers Actually Evaluate (Avoid the Perfectionism Trap)",
          body: "There is no single 'correct' whiteboard diagram. Panels grade 5 signals: (1) foundational building blocks, (2) structured problem decomposition, (3) scale & fault-tolerance thinking ('what breaks at 100x?'), (4) explicit trade-off reasoning (latency vs. cost, SQL vs. NoSQL), and (5) thinking out loud collaboratively instead of going silent hunting for a 100% perfect design.",
        },
      },
      {
        heading: "2. Core System Properties & The 7 Fundamental Building Blocks",
        body: "Think of a highway toll booth: Latency is how long ONE car takes to pass through, while Throughput is how many cars pass per minute. A system can have low latency yet low throughput (1 fast lane), or high throughput with degrading latency when overloaded. Similarly, Availability (uptime %) is NOT identical to Reliability: a reliable system preserves data integrity and recovers cleanly without corrupting transactions—high reliability implies high availability, but an always-online system that silently drops orders is available yet unreliable.",
        table: {
          caption: "Core Properties & The 7 Core High-Level Architecture Components",
          headers: ["Concept / Component", "Role & Mental Model", "Key Engineering Trade-Off"],
          rows: [
            ["Latency vs. Throughput", "Time per single request (ms) vs. requests processed/sec (RPS)", "Optimize both: caching cuts latency; horizontal scaling lifts throughput"],
            ["Vertical vs. Horizontal Scaling", "Upgrade 1 machine (CPU/RAM) vs. add parallel nodes behind a LB", "Vertical hits hardware ceilings & SPOF; Horizontal requires statelessness & LB"],
            ["Availability vs. Reliability", "Readiness to serve (99.99% uptime) vs. sustained data correctness", "Reliability = High Availability + zero silent data loss (replication, backups, no SPOF)"],
            ["Web Server vs. App Server", "Web Server (NGINX): front-desk static files & HTTP entry; App Server (Spring Boot): kitchen executing business logic", "Separating them lets static serving, TLS, and business compute scale independently"],
            ["Database, Cache & CDN", "DB: durable state; Cache (Redis): hot RAM reads; CDN: geo-distributed edge static files", "Every cache layer slashes latency & DB load at the cost of invalidation complexity"],
            ["Load Balancer & Message Queue", "LB: distributes synchronous traffic & removes dead nodes; MQ (Kafka/RabbitMQ): decouples slow async work", "Sync LB scales user-facing paths; async queues absorb spikes & isolate background jobs"],
          ],
        },
      },
      {
        heading: "3. Back-of-the-Envelope Math (Worked Example)",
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
        heading: "4. Collision-Free Short Keys (Base62) & 301 vs 302 Redirects",
        body: "A naive shortener hashes the long URL with MD5 and takes the first 7 characters—but hashes collide, forcing extra DB lookups and retry loops under load.\n\nInstead, use a distributed ID generator (Snowflake or a Range Allocator backed by ZooKeeper/etcd where each app server claims blocks of 10,000 numeric IDs) and encode the integer in Base62 (0-9, a-z, A-Z). Seven Base62 characters represent 62^7 ≈ 3.5 trillion unique URLs with zero collisions.",
        table: {
          caption: "HTTP 301 vs 302 Trade-Off for URL Shorteners",
          headers: ["Redirect Type", "Browser Caching", "Server Load", "Click Analytics"],
          rows: [
            ["301 Moved Permanently", "Cached aggressively by browser", "Lowest (browser skips your server on repeat visits)", "Inaccurate — repeat clicks never reach your backend"],
            ["302 Found (Temporary)", "Not cached permanently", "Higher (hits edge/app servers)", "Accurate — every click can emit an async Kafka event"],
          ],
        },
        codeTabs: [
          {
            label: "Java 21: Base62 Range Allocator & 302 Redirect",
            language: "java",
            title: "UrlShortenerController.java",
            variant: "production",
            snippet: `@RestController
public class UrlShortenerController {
  private static final char[] BASE62 =
      "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ".toCharArray();

  private final AtomicLong nextId;
  private final StringRedisTemplate redis;
  private final KafkaTemplate<String, ClickEvent> kafka;

  // Encodes a collision-free range-allocated ID into <= 7 Base62 chars (62^7 ≈ 3.5T URLs)
  public static String encodeBase62(long id) {
    var sb = new StringBuilder(7);
    for (long n = id; n > 0; n /= 62) {
      sb.append(BASE62[(int) (n % 62)]);
    }
    return sb.reverse().toString();
  }

  @GetMapping("/{code}")
  public ResponseEntity<Void> redirect(@PathVariable String code, HttpServletRequest req) {
    String longUrl = redis.opsForValue().get("url:" + code);
    if (longUrl == null) {
      longUrl = urlRepo.findLongUrl(code).orElseThrow(NotFoundException::new);
      redis.opsForValue().set("url:" + code, longUrl, Duration.ofHours(6));
    }
    // Emit click analytics asynchronously so redirect p99 stays < 20ms
    kafka.send("click_events", code, new ClickEvent(code, req.getHeader("Referer"), Instant.now()));
    return ResponseEntity.status(HttpStatus.FOUND) // HTTP 302 so repeat clicks hit analytics
        .location(URI.create(longUrl))
        .build();
  }
}`,
          },
          {
            label: "Read Path Flow",
            language: "architecture",
            title: "shortener-read-path",
            variant: "default",
            snippet: `Read Path (302 + Async Analytics):
  Browser -> CDN / Edge -> App Server -> Redis Cache (95%+ hit)
                                           | (miss) -> Read Replica DB
                                           | (async) -> Kafka (click_events) -> ClickHouse OLAP`,
          },
        ],
      },
    ],
    glossary: [
      { term: "QPS / RPS", definition: "Queries or Requests Per Second—measures system throughput." },
      { term: "Base62 Encoding", definition: "Representing integers using 62 URL-safe characters (0-9, a-z, A-Z) for compact IDs." },
      { term: "Read/Write Ratio", definition: "How many reads occur per write; drives whether you optimize for caching or write partitioning." },
      { term: "SPOF", definition: "Single Point of Failure—any component whose crash brings down the entire system." },
      { term: "Availability vs. Reliability", definition: "Availability measures % uptime; Reliability includes availability plus sustained correctness and zero data loss." },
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
      {
        question:
          "How does Reliability differ from High Availability in system design?",
        options: [
          "They are exact synonyms for server uptime percentage",
          "High Availability means the system stays reachable (low downtime), whereas Reliability also guarantees data integrity, correctness, and zero silent data loss over time",
          "Reliability only applies to frontend CSS rendering",
          "High Availability forbids using database replication",
        ],
        correctIndex: 1,
        explanation:
          "A banking service that stays online 99.99% of the time but silently drops 1% of transactions is highly available yet unreliable; true reliability combines uptime with data integrity.",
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
    category: "Foundations",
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
        body: "HTTP is inherently stateless—every request carries its own auth/context (via headers or cookies), making horizontal scaling straightforward. RESTful APIs build on this around noun resources (`/tasks`, `/tasks/123`) and consistent HTTP verbs (`GET` read, `POST` create, `PUT` full replace, `PATCH` partial update, `DELETE` returning `204 No Content`). Modern systems pair public REST or GraphQL gateways with internal gRPC microservices.",
        table: {
          caption: "REST vs GraphQL vs gRPC Comparison",
          headers: ["Style", "Payload & Transport", "Strengths", "Watch Out For"],
          rows: [
            ["REST", "JSON over HTTP", "Stateless, HTTP caching, loose coupling, universal tooling (`GET /concerts`, `POST /orders`)", "Over-fetching, verbose text payloads, repeated auth headers per call"],
            ["GraphQL", "JSON over HTTP (single endpoint)", "Client requests exact fields needed in 1 call", "N+1 database queries (fix with DataLoader batching) & harder HTTP caching"],
            ["gRPC (RPC)", "Binary Protocol Buffers over HTTP/2", "5–10x smaller payloads, strong `.proto` contracts, local-function ergonomics, bidirectional streaming", "Tighter client/server contract coupling; requires `gRPC-Web` gateway for browsers"],
          ],
        },
        callout: {
          type: "tip",
          title: "Hybrid Pattern: REST/GraphQL at the Edge, gRPC Inside",
          body: "Public APIs benefit from REST's universal interoperability (cURL, browsers, partner SDKs) and loose coupling, while internal service-to-service hops (e.g., Order → Inventory in Go/Java) gain millisecond latency and strict typing with gRPC + Protobuf.",
        },
        codeTabs: [
          {
            label: "Java: Spring WebFlux SSE Queue Stream",
            language: "java",
            title: "TicketQueueSseController.java",
            variant: "production",
            snippet: `@RestController
@RequestMapping("/api/v1/concerts/{concertId}")
public class TicketQueueSseController {

  private final ReactiveStringRedisTemplate redis;

  // 1-way Server-Sent Events stream pushes live queue rank without 2M QPS polling
  @GetMapping(value = "/queue-stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
  public Flux<ServerSentEvent<String>> streamQueuePosition(
      @PathVariable String concertId,
      @RequestParam String fanId) {
    return Flux.interval(Duration.ofSeconds(2))
        .flatMap(tick -> redis.opsForZSet().rank("queue:" + concertId, fanId))
        .map(rank -> ServerSentEvent.builder(String.valueOf(rank + 1))
            .event("queue_rank")
            .retry(Duration.ofSeconds(3))
            .build());
  }

  // Signed, idempotent payment webhook handler
  @PostMapping("/webhooks/stripe")
  public ResponseEntity<Void> onStripeWebhook(
      @RequestHeader("Stripe-Signature") String sig,
      @RequestBody String rawPayload) {
    hmacVerifier.verifyOrThrow(rawPayload, sig); // Reject spoofed webhooks
    webhookProcessor.processIdempotently(rawPayload);
    return ResponseEntity.ok().build();
  }
}`,
          },
          {
            label: "Edge-to-Internal API Flow",
            language: "architecture",
            title: "ticket-drop-edge-flow",
            variant: "default",
            snippet: `Fan Phone --[DNS -> IP]--> Edge (DDoS + WAF + CDN)
                             |-> Reverse Proxy (NGINX / TLS Termination)
                                   |-> Public REST: GET /concerts, POST /orders
                                   |-> Public GraphQL (+ DataLoader for N+1)
                                   |-> Internal gRPC + Protobuf (Order -> Inventory)`,
          },
        ],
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
    category: "Foundations",
    order: 3,
    title: "Data Storage, Polyglot Selection, Indexing & Cursor Pagination",
    subtitle: "OLTP vs OLAP, SQL vs 5 NoSQL/Object Store models, Composite B-Tree Indexes, Cursor Pagination & S3 Presigned URLs",
    readMinutes: 10,
    summary:
      "Choosing the right storage engine and access pattern is half of system design. Master OLTP vs. OLAP workloads, Polyglot Persistence across 5 data store models, practical B-Tree & composite indexing rules, O(log n) cursor pagination, and direct-to-S3 presigned URLs.",
    learningObjectives: [
      "Select the right data store across OLTP vs. OLAP workloads and 5 storage models (SQL, KV, Document, Graph, Object Storage).",
      "Apply practical indexing rules: B-Tree vs. Hash, composite index leftmost-prefix order, cardinality, and write overhead.",
      "Replace slow OFFSET pagination with O(log n) Cursor (keyset) pagination backed by a composite B-Tree index.",
      "Offload heavy binaries with S3 Presigned URLs and justify technology choices by scale, cost, and team expertise.",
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
        heading: "1. Workload Fit (OLTP vs OLAP) & Polyglot Persistence",
        body: "Never pick a database by hype—start from workload shape (OLTP: thousands of fast small read/write transactions vs. OLAP: batch columnar aggregations & reporting, or HTAP hybrids), data model, consistency needs, budget, and team familiarity. Production architectures routinely practice **Polyglot Persistence**—for example, PostgreSQL for ACID orders & balances, MongoDB for flexible activity logs, Redis for sessions, and S3 for media.",
        table: {
          caption: "5 Storage Models & Polyglot Selection Matrix",
          headers: ["Data Store Type", "Examples", "Ideal Data & Access Pattern", "Trade-Off / Watch-Out"],
          rows: [
            ["Relational (SQL / OLTP)", "PostgreSQL, MySQL", "Strict schema, multi-table JOINs, ACID transactions (orders, wallets, seats)", "Harder horizontal write scaling; schema migrations need care"],
            ["Key-Value Store", "Redis, DynamoDB", "Sub-ms lookup by exact key (sessions, feature flags, carts, rate limits)", "No ad-hoc JOINs or complex secondary filtering"],
            ["Document DB", "MongoDB, Couchbase", "Nested flexible JSON structures (catalogs, CMS, user profiles, activity logs)", "Eventual consistency defaults; avoid deep cross-collection JOINs"],
            ["Graph / Columnar OLAP", "Neo4j (Graph); ClickHouse/BigQuery (OLAP)", "Social friend-of-friend hops (Graph); billion-row analytics rollups (OLAP)", "Not designed for high-concurrency OLTP row updates"],
            ["Object Storage", "AWS S3, GCS", "Immutable large files: images, videos, ticket PDFs, backups (metadata in DB)", "High durability & cheap GB cost; no row-level updates"],
          ],
        },
      },
      {
        heading: "2. Indexing Rules (B-Tree, Hash, Composite Prefix) & Cursor Pagination",
        body: "An index works like a book's table of contents: instead of scanning every row (`O(n)`), a **B-Tree** index keeps sorted pointers in a shallow 3–4 level tree for `O(log n)` lookups, range scans (`>`, `<`, `BETWEEN`), `LIKE 'abc%'`, and `ORDER BY` (whereas **Hash indexes** only speed up exact `=` / `!=` matches).\n\nHowever, indexes are not free—every `INSERT`/`UPDATE`/`DELETE` must update every index on the table. Follow these production indexing rules, and pair them with **Cursor (keyset) pagination** to eliminate slow `OFFSET 100000` scans:",
        steps: [
          "Index high-selectivity columns used in `WHERE`, `JOIN`, and `ORDER BY` on medium-to-large tables (>100k rows); skip tiny tables where a sequential scan is faster.",
          "Avoid indexing low-cardinality columns (`gender`, booleans, mostly-NULL flags)—the DB still scans huge chunks of rows while paying write overhead.",
          "Respect Composite Index leftmost-prefix order: `INDEX(category, price)` speeds up queries filtering by `category` OR `(category + price)`, NOT queries filtering by `price` alone.",
          "Do not duplicate indexes on `PRIMARY KEY`, `UNIQUE`, or indexed foreign-key columns, prune unused legacy indexes, and offload long-text search (`description`) to Elasticsearch instead of SQL B-Trees.",
        ],
        codeTabs: [
          {
            label: "SQL: Composite Index + Keyset Cursor",
            language: "sql",
            title: "cursor-pagination.sql",
            variant: "production",
            snippet: `-- Slow at deep pages: scans and discards 100,000 rows (O(n))
SELECT id, title, starts_at
FROM concerts
ORDER BY starts_at, id
LIMIT 20 OFFSET 100000;

-- Fast O(log n) cursor (keyset) pagination using composite B-Tree index
CREATE INDEX idx_concerts_starts_id ON concerts (starts_at, id);

SELECT id, title, starts_at
FROM concerts
WHERE (starts_at, id) > ('2026-07-15T19:00:00Z', 48210)
ORDER BY starts_at, id
LIMIT 20;`,
          },
          {
            label: "Java: S3 Presigned URL + Jittered Redis Cache",
            language: "java",
            title: "ConcertMediaService.java",
            variant: "default",
            snippet: `public String getCachedConcertJson(long concertId) {
  String key = "concert:" + concertId;
  String hit = redis.opsForValue().get(key);
  if (hit != null) return hit;

  String json = serialize(concertReplicaRepo.findById(concertId).orElseThrow());
  // Add +/- 15% TTL jitter to prevent synchronized cache avalanche
  long jitterSec = ThreadLocalRandom.current().nextLong(-45, 46);
  redis.opsForValue().set(key, json, Duration.ofSeconds(300 + jitterSec));
  return json;
}

public URL issueTicketPdfDownloadUrl(String s3Key) {
  var req = GetObjectPresignRequest.builder()
      .signatureDuration(Duration.ofMinutes(5))
      .getObjectRequest(b -> b.bucket("prod-tickets").key(s3Key))
      .build();
  return s3Presigner.presignGetObject(req).url();
}`,
          },
        ],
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
      { term: "Polyglot Persistence", definition: "Using different specialized data stores per service/data shape (SQL + Redis + S3 + Elasticsearch) instead of forcing one DB for everything." },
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
      {
        question:
          "You create a composite B-Tree index on `products(category, price)`. Which query will NOT effectively use this index?",
        options: [
          "`WHERE category = 'Electronics'`",
          "`WHERE category = 'Electronics' AND price < 500`",
          "`WHERE category = 'Electronics' ORDER BY price ASC`",
          "`WHERE price < 500` (without filtering on `category`)",
        ],
        correctIndex: 3,
        explanation:
          "B-Tree composite indexes sort strictly by leftmost column first (`category`, then `price`). Filtering only on `price` skips the leftmost prefix and typically degrades to a full scan.",
      },
    ],
    linkedQuestionId: "sd-int-url-shortener",
    references: [
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
      { label: "karanpratapsingh/system-design", url: "https://github.com/karanpratapsingh/system-design" },
    ],
  },

  // ===================== LESSON 4 [NEW] =====================
  {
    id: "lesson-sd-basic-lb-caching",
    track: "system-design",
    level: "basic",
    category: "Foundations",
    order: 4,
    title: "Load Balancing (L4 vs L7) & Multi-Layer Caching Strategies",
    subtitle: "LB routing algorithms, Transport vs Application layer balancing, 5 cache tiers & 5 cache update strategies",
    readMinutes: 10,
    summary:
      "Horizontal scaling and sub-50ms latency rest on two workhorses: Load Balancers that distribute traffic across healthy servers, and Multi-Layer Caches that keep hot data close to users without serving stale state.",
    learningObjectives: [
      "Compare Load Balancer algorithms (Round Robin, Weighted RR, Least Connections, IP Hash, Least Response Time, Geo).",
      "Choose cleanly between Layer 4 (Transport TCP/UDP) and Layer 7 (Application HTTP/HTTPS) Load Balancers.",
      "Map all 5 cache placement layers from browser to database buffer pool.",
      "Compare the 5 cache update strategies (Cache-Aside, Write-Through, Write-Back, Refresh-Ahead, Write-Around) and their consistency vs. write-latency trade-offs.",
    ],
    intuition: {
      title: "A Bank Lobby Greeter + Desk Photocopies of Your File Cabinet",
      body: "A Load Balancer is the bank lobby coordinator directing arriving customers to whichever teller window is free—if Teller #2 steps away (server crash), nobody gets stuck waiting in a dead line. Caching is keeping photocopies of frequently referenced contracts right on your desk instead of walking to the basement filing room every time—fast to grab, as long as you remember to replace your desk copy when the original changes!",
    },
    keyTakeaways: [
      "Load Balancers deliver 4 core wins: even load distribution, horizontal elasticity (add/remove nodes with zero downtime), high availability via health checks, and simplified single-endpoint architecture (+ optional SSL termination/WAF).",
      "Layer 4 LBs route raw TCP/UDP packets by IP/port at maximum speed; Layer 7 LBs inspect HTTP URLs, headers, and cookies for smart content-based routing (`/video/720p` vs `/video/1080p`) and SSL termination.",
      "Stack caching across 5 tiers—Client/Browser, CDN Edge, Reverse Proxy (NGINX/Varnish), Application/Distributed (Redis/Memcached), and Database Buffer Pool—matching each tier to data volatility.",
      "Cache-Aside is the pragmatic default for read-heavy apps; Write-Through guarantees fresh cache on write; Write-Back maximizes write throughput at the risk of RAM data loss; Refresh-Ahead warms predictable hot keys before TTL expiry.",
    ],
    sections: [
      {
        heading: "1. Load Balancing Algorithms & Layer 4 vs. Layer 7",
        body: "Whenever traffic outgrows one server or you need zero-downtime deploys and failover, place a Load Balancer (NGINX, HAProxy, AWS ALB/NLB, Envoy) in front of your server pool. Pick the routing algorithm based on request duration uniformity and hardware symmetry, and choose Layer 4 vs. Layer 7 based on whether routing depends on HTTP content.",
        table: {
          caption: "Load Balancing Distribution Algorithms",
          headers: ["Algorithm", "How It Routes", "Best Fit", "Watch-Out"],
          rows: [
            ["Round Robin", "Cycles sequentially: A → B → C → A", "Homogeneous stateless servers with uniform request cost", "Can overload a node if some requests take 10x longer"],
            ["Weighted Round Robin", "Sends proportional traffic by server weight (e.g., 5:1)", "Mixed server hardware sizes or canary rollouts (5% to v2)", "Static weights don't auto-adapt to live CPU spikes"],
            ["Least Connections", "Routes to server with fewest active open connections", "Variable request durations (checkout, file streaming, WebSockets)", "Requires LB to track per-backend connection state"],
            ["IP Hash", "Hashes client IP to pin a user to one backend node", "Legacy sticky sessions when state isn't yet in Redis", "NAT/corporate proxies cause hot-node skew; avoid if stateless"],
            ["Least Response Time / Geo", "Routes to fastest responding or geographically nearest cluster", "Global multi-region apps minimizing user RTT", "Needs active latency probing or GeoDNS/Anycast"],
          ],
        },
        callout: {
          type: "example",
          title: "Layer 4 (Transport) vs. Layer 7 (Application) Load Balancing",
          body: "Layer 4 (NLB / TCP-UDP): Reads only IP + port, never decrypts HTTP—blazing fast with tiny CPU overhead; ideal for raw TCP, UDP game servers, or VPNs. Layer 7 (ALB / NGINX / Envoy): Terminates TLS and inspects URL path, headers, cookies, and body—routes `/api/*` to API pods, `/video/1080p` to HD streamers, enforces WAF rules, and supports cookie stickiness at slightly higher CPU cost.",
        },
      },
      {
        heading: "2. The 5 Cache Placement Layers",
        body: "Production web platforms layer caches from the user's device all the way down to database memory so requests stop as early—and cheaply—as possible:",
        steps: [
          "1. Client / Browser Cache: Caches CSS, JS, images, and mobile feed snapshots locally (`Cache-Control`, `ETag`)—0ms network latency and zero bandwidth.",
          "2. CDN Edge Cache (Cloudflare, CloudFront, Akamai): Serves static media and cacheable HTML from PoPs physically close to global users.",
          "3. Reverse Proxy Cache (NGINX, Varnish): Caches hot anonymous HTTP responses (e.g., news homepage for 60s) right in front of app servers.",
          "4. Application & Distributed Cache (Caffeine L1 + Redis/Memcached L2): Stores expensive query results, FX rates, session state, and computed leaderboards in RAM.",
          "5. Database Internal Cache: Engine-level buffer pools (PostgreSQL `shared_buffers`, InnoDB Buffer Pool) keep hot index/data pages in RAM automatically.",
        ],
      },
      {
        heading: "3. The 5 Cache Update Strategies Compared",
        body: "Remember the classic CS joke: the two hardest problems are naming things, cache invalidation, and off-by-one errors. Choose your cache update strategy based on read/write ratio and staleness tolerance:",
        table: {
          caption: "Cache Update Strategies — Consistency, Latency & Failure Modes",
          headers: ["Strategy", "Write & Read Flow", "Strengths", "Trade-Off / Failure Mode"],
          rows: [
            ["Cache-Aside (Lazy Loading)", "Read: check cache → miss loads DB & populates cache. Write: update DB + invalidate key.", "Simple; only caches actually-read keys; resilient if cache restarts", "First read pays cache-miss latency; brief stale window if invalidation races"],
            ["Write-Through", "Write updates cache AND DB synchronously before returning success.", "Cache is always warm and strongly consistent with DB on reads", "Higher write latency (2 hops); pollutes cache with rarely-read writes"],
            ["Write-Back (Write-Behind)", "Write goes to RAM cache immediately (marked dirty); async worker batch-flushes to DB.", "Ultra-fast write latency; coalesces repeated updates to same key", "Data loss risk if cache node crashes before dirty entries flush to disk"],
            ["Refresh-Ahead (Prefetching)", "Background job proactively refreshes hot keys right before TTL expires.", "Eliminates user-facing miss spikes on predictable peaks (e.g., 7 AM news)", "Wastes DB queries if access prediction is wrong"],
            ["Write-Around", "Writes bypass cache directly to DB; cache populates lazily only on subsequent reads.", "Prevents write-heavy logs/one-off writes from evicting hot cached items", "Recently written data always suffers a cache miss on its first read"],
          ],
        },
        callout: {
          type: "tip",
          title: "Worked Example: Foreign Exchange (FX) Rate App",
          body: "Bank FX rates change only twice daily. With Cache-Aside + daily TTL, the first user querying USD/VND triggers 1 upstream bank API call and caches `23,500`; the next 500,000 requests serve directly from Redis in <1ms, shielding the bank API from overload.",
        },
        codeTabs: [
          {
            label: "NGINX L7 Least-Connections Upstream",
            language: "nginx",
            title: "nginx-l7-lb.conf",
            variant: "production",
            snippet: `upstream api_backend {
  least_conn;                  # Routes to pod with fewest active in-flight requests
  keepalive 64;                # Reuse upstream TCP pools to avoid handshake overhead
  server 10.0.10.11:8080 max_fails=3 fail_timeout=15s;
  server 10.0.10.12:8080 max_fails=3 fail_timeout=15s;
  server 10.0.10.13:8080 max_fails=3 fail_timeout=15s;
}

server {
  listen 443 ssl http2;        # L7 TLS termination at load balancer
  location /api/ {
    proxy_pass http://api_backend;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
}`,
          },
          {
            label: "Java: Cache-Aside Read + Write Invalidation",
            language: "java",
            title: "FxRateCacheService.java",
            variant: "default",
            snippet: `public BigDecimal getFxRate(String pair) {
  String cached = redis.opsForValue().get("fx:" + pair);
  if (cached != null) return new BigDecimal(cached);

  BigDecimal rate = fxRepo.findLatestRate(pair);
  long ttlSec = 3600 + ThreadLocalRandom.current().nextLong(0, 300); // Jittered TTL
  redis.opsForValue().set("fx:" + pair, rate.toPlainString(), Duration.ofSeconds(ttlSec));
  return rate;
}

@Transactional
public void updateFxRate(String pair, BigDecimal newRate) {
  fxRepo.upsertRate(pair, newRate);       // 1. Update source of truth first
  redis.delete("fx:" + pair);             // 2. Delete (invalidate) rather than race-writing cache
}`,
          },
        ],
      },
    ],
    glossary: [
      { term: "Layer 4 vs. Layer 7 LB", definition: "L4 routes on TCP/UDP IP & port (faster); L7 inspects HTTP path/headers/cookies (smarter routing & TLS termination)." },
      { term: "Cache Invalidation", definition: "Deleting or overwriting a stale cache entry whenever its underlying source-of-truth database row changes." },
      { term: "Write-Back (Dirty Entry)", definition: "Caching pattern acknowledging writes in RAM first and flushing dirty keys asynchronously in batches." },
      { term: "Refresh-Ahead", definition: "Proactively recomputing a cached key just before its TTL expires so hot reads never see a cold miss." },
    ],
    interviewScript:
      "\"I'll front stateless app pods with a Layer 7 Load Balancer using Least Connections to handle uneven request durations, terminate TLS, and route `/static` vs `/api` traffic cleanly. For read scaling, I'll layer CDN edge caching for static assets with Redis Cache-Aside (+ TTL jitter) for dynamic reads, invalidating on DB writes—and only reach for Write-Back if we have extreme write bursts where async batch durability is acceptable.\"",
    interviewPitfalls: [
      "Using IP Hash sticky sessions to work around stateful app servers instead of externalizing session state into Redis.",
      "Proposing Write-Back caching for financial transactions where a Redis node crash before async flush loses committed money.",
      "Recommending a Layer 4 Load Balancer while simultaneously claiming it will route `/images/*` and `/api/*` to different backend clusters.",
    ],
    quickCheck: [
      {
        question:
          "You need a Load Balancer that terminates HTTPS and routes `/video/720p` and `/video/1080p` to separate backend clusters. Which layer is required?",
        options: [
          "Layer 4 (Transport Layer) because it reads TCP ports only",
          "Layer 7 (Application Layer) because inspecting HTTP URL paths and terminating TLS require application-layer awareness",
          "DNS Round Robin without health checks",
          "IP Hash at the Ethernet switch level",
        ],
        correctIndex: 1,
        explanation:
          "Layer 4 LBs only see IP addresses and TCP/UDP ports; content-based URL routing and TLS termination require a Layer 7 Load Balancer (e.g., AWS ALB, NGINX, Envoy).",
      },
      {
        question:
          "Which cache update strategy delivers the lowest write latency by coalescing frequent updates in RAM, yet carries the highest risk of data loss if the cache crashes before flushing?",
        options: [
          "Cache-Aside (Lazy Loading)",
          "Write-Through",
          "Write-Back (Write-Behind)",
          "Write-Around",
        ],
        correctIndex: 2,
        explanation:
          "Write-Back acknowledges writes directly in cache RAM and flushes dirty entries asynchronously to the database—fast for write-heavy workloads, but vulnerable to node failure before flush.",
      },
      {
        question:
          "When backend requests have wildly varying execution times (e.g., 5ms health lookups mixed with 800ms report queries), which Load Balancing algorithm prevents slow nodes from piling up?",
        options: [
          "Strict Round Robin",
          "Least Connections",
          "Random selection",
          "Static IP Hash",
        ],
        correctIndex: 1,
        explanation:
          "Least Connections tracks active in-flight requests per server and directs new traffic to whichever backend currently has the fewest open connections.",
      },
    ],
    linkedQuestionId: "sd-basic-lb-caching",
    references: [
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
    ],
  },

  // ===================== LESSON 5 =====================
  {
    id: "lesson-sd-int-identity-stateless",
    track: "system-design",
    level: "intermediate",
    category: "Distributed Core",
    order: 5,
    title: "Identity, AuthN/AuthZ, OAuth 2.0 & Defense-in-Depth Security",
    subtitle: "Sessions vs JWTs, OAuth 2.0 + PKCE/OIDC, RBAC vs ABAC, CORS, XSS/CSRF, Cookie Flags & Secure Uploads",
    readMinutes: 11,
    summary:
      "Scaling horizontally behind a load balancer requires rock-solid identity, fine-grained authorization, stateless services, and Defense-in-Depth security—from password hashing and OAuth 2.0 to CORS, XSS/CSRF prevention, cookie hardening, and secure file uploads.",
    learningObjectives: [
      "Clearly distinguish Authentication (AuthN) from Authorization (AuthZ: RBAC vs. ABAC) and secure password storage (Argon2/bcrypt + salt, MFA).",
      "Compare Server-Side Sessions vs. Stateless JWTs and trace OAuth 2.0 Authorization Code + PKCE + OIDC.",
      "Harden APIs & browsers using Defense in Depth: API key hygiene, CORS, input whitelisting, encryption in-transit/at-rest, XSS/CSP, CSRF, and Cookie flags.",
      "Design secure real-world flows (File Upload, Financial Transfers) while articulating Security vs. Performance trade-offs.",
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
        codeTabs: [
          {
            label: "Java: Stateless JWT + ABAC Tenant Guard",
            language: "java",
            title: "TenantAccessGuard.java",
            variant: "production",
            snippet: `@Component("tenantGuard")
public class TenantAccessGuard {
  // ABAC check: verifies caller's JWT tenant_id + scope + business-hours rule
  public boolean canCancelOrder(Authentication auth, Order order) {
    if (!(auth.getPrincipal() instanceof Jwt jwt)) return false;
    String callerTenant = jwt.getClaimAsString("tenant_id");
    boolean sameTenant = Objects.equals(callerTenant, order.getTenantId());
    boolean isOwnerOrAdmin = Objects.equals(jwt.getSubject(), order.getOwnerId())
        || auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("SCOPE_orders:admin"));
    return sameTenant && isOwnerOrAdmin;
  }
}

// Hardened HttpOnly Cookie for Refresh Token (blocks XSS + CSRF):
ResponseCookie refreshCookie = ResponseCookie.from("__Host-refresh", token)
    .httpOnly(true)
    .secure(true)
    .sameSite("Strict")
    .path("/")
    .maxAge(Duration.ofDays(7))
    .build();`,
          },
          {
            label: "OAuth 2.0 + PKCE Flow",
            language: "architecture",
            title: "oauth2-pkce-flow",
            variant: "default",
            snippet: `SPA / Mobile App --[Auth Code + PKCE code_challenge]--> Identity Provider (OIDC)
                 <--[Auth Code]-------------------------|
                 --[Auth Code + code_verifier]---------> Token Endpoint
                 <--[ID Token + Short-Lived JWT + Refresh Token]--
                 --[Authorization: Bearer <JWT>]-------> API Gateway -> Stateless Services`,
          },
        ],
      },
      {
        heading: "3. Stateless Services, RBAC vs. ABAC & Defense-in-Depth Security",
        body: "Keep app servers stateless by storing sessions, carts, and seat holds in Redis/PostgreSQL—never local RAM—so any pod behind a load balancer serves any request without sticky sessions. For **AuthN**, never store plaintext passwords: hash with **Argon2id / bcrypt / PBKDF2** + a unique per-user random **salt** (defeating rainbow tables) and enforce **MFA/2FA (OTP)** on sensitive actions. For **AuthZ**, choose **RBAC** (simple role sets like `ADMIN`/`EDITOR`, watch out for role explosion) vs. **ABAC** (fine-grained conditional rules like *accounting dept + low-sensitivity file + business hours + allowed IP*).\n\nApply **Defense in Depth** across every layer—network, API, browser, and storage—while acknowledging security-vs-performance trade-offs (e.g., TLS handshakes and strong password hashing deliberately consume CPU):",
        table: {
          caption: "Defense-in-Depth Web, API & Data Security Matrix",
          headers: ["Security Control", "Threat Mitigated", "Production Implementation"],
          rows: [
            ["API Keys & Rate Limiting", "Credential leaks, DoS & brute-force login", "Store keys server-side (never in client JS), scope least-privilege, rotate periodically; lock login after e.g. 5 failures / 10 min"],
            ["CORS & Input Validation", "Unauthorized cross-origin API calls, SQLi, XSS", "Allow only trusted explicit origins (never `*` with credentials); validate & whitelist all body/query/upload inputs at the API boundary"],
            ["XSS & CSRF Defense", "Injected browser scripts stealing tokens; forged cross-site requests", "Escape/encode output + strict Content-Security-Policy (CSP) for XSS; anti-CSRF tokens + `SameSite` cookies + re-auth on money transfers"],
            ["TLS, HSTS & Encryption at Rest", "MITM eavesdropping & stolen disks/backups", "Enforce HTTPS/TLS 1.3 + HSTS header in transit; encrypt DB volumes, backups, and sensitive PII/card fields (or KMS/HSM) at rest"],
            ["Cookie Security Flags", "Session hijacking over HTTP, XSS theft, cross-site forgery", "Set `Secure` (HTTPS-only) + `HttpOnly` (blocks JS access) + `SameSite=Strict|Lax` + `__Host-` / `__Secure-` prefixes + tight path/expiry"],
          ],
        },
        callout: {
          type: "example",
          title: "Worked Security Blueprint: Secure Document Upload",
          body: "1) Require AuthN + rate limit. 2) Whitelist file MIME/magic bytes (e.g., PNG/JPG only) & enforce max byte size. 3) Run antivirus/malware scan asynchronously. 4) Rename file to a random UUID (never trust original filenames). 5) Store in a private S3 bucket with server-only IAM read, enforcing AuthZ (`uploader` or authorized group) before issuing short-lived presigned download URLs.",
        },
      },
    ],
    glossary: [
      { term: "RBAC / ABAC", definition: "Role-Based vs Attribute-Based Access Control—models for deciding authorization permissions." },
      { term: "PKCE", definition: "Proof Key for Code Exchange—cryptographic challenge preventing OAuth authorization code theft." },
      { term: "OIDC", definition: "OpenID Connect—an identity layer on top of OAuth 2.0 that issues a standardized ID Token." },
      { term: "Defense in Depth", definition: "Layering independent security controls (firewall, TLS, auth, input validation, encryption, audit logs) so no single breach compromises the system." },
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
      {
        question:
          "Which combination of cookie flags protects a session cookie from JavaScript exfiltration (XSS), unencrypted network sniffing, and cross-site request forgery (CSRF)?",
        options: [
          "`Public; AllowAll; MaxAge=999999`",
          "`HttpOnly; Secure; SameSite=Strict` (or `Lax`) with a `__Host-` prefix",
          "Storing the raw JWT inside `localStorage` without cookies",
          "`CORS: *` with plain HTTP",
        ],
        correctIndex: 1,
        explanation:
          "`HttpOnly` blocks JavaScript (`document.cookie`) from reading the token during an XSS attack, `Secure` forces HTTPS-only transmission, and `SameSite` stops browsers from attaching cookies to third-party CSRF requests.",
      },
    ],
    linkedQuestionId: "sd-int-ticket-booking",
    references: [
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
      { label: "ashishps1/awesome-system-design-resources", url: "https://github.com/ashishps1/awesome-system-design-resources" },
    ],
  },

  // ===================== LESSON 6 =====================
  {
    id: "lesson-sd-int-ratelimit-events",
    track: "system-design",
    level: "intermediate",
    category: "Distributed Core",
    order: 6,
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
        codeTabs: [
          {
            label: "Redis Atomic Token Bucket (Lua)",
            language: "lua",
            title: "token_bucket.lua",
            variant: "production",
            snippet: `-- Executed atomically on Redis single thread (0 race conditions across gateway pods)
local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_per_sec = tonumber(ARGV[2])
local now_ms = tonumber(ARGV[3])

local bucket = redis.call("HMGET", key, "tokens", "last_ms")
local tokens = tonumber(bucket[1]) or capacity
local last_ms = tonumber(bucket[2]) or now_ms

local elapsed = math.max(0, now_ms - last_ms) / 1000.0
tokens = math.min(capacity, tokens + (elapsed * refill_per_sec))

if tokens < 1 then
  redis.call("HMSET", key, "tokens", tokens, "last_ms", now_ms)
  redis.call("PEXPIRE", key, 60000)
  return {0, 0} -- Rejected (HTTP 429)
end

tokens = tokens - 1
redis.call("HMSET", key, "tokens", tokens, "last_ms", now_ms)
redis.call("PEXPIRE", key, 60000)
return {1, math.floor(tokens)} -- Allowed + remaining tokens`,
          },
          {
            label: "Java Gateway Caller (Fail-Open)",
            language: "java",
            title: "RedisRateLimiter.java",
            variant: "default",
            snippet: `public RateLimitResult allow(String tenantKey, int capacity, double refillPerSec) {
  try {
    List<Long> res = redis.execute(
        tokenBucketScript,
        List.of("rl:" + tenantKey),
        String.valueOf(capacity),
        String.valueOf(refillPerSec),
        String.valueOf(System.currentTimeMillis()));
    return new RateLimitResult(res != null && res.get(0) == 1L, res != null ? res.get(1) : 0L);
  } catch (RedisConnectionFailureException ex) {
    // Fail-open with local fallback bucket rather than taking down the storefront
    return localFallbackLimiter.tryAcquire(tenantKey);
  }
}`,
          },
        ],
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

  // ===================== LESSON 7 =====================
  {
    id: "lesson-sd-int-distributed-reliability",
    track: "system-design",
    level: "intermediate",
    category: "Distributed Core",
    order: 7,
    title: "Consistency Models, Sharding, CAP, Backpressure & Locking",
    subtitle: "Strong/Eventual/Weak consistency, 4 sharding strategies, MQ backpressure, HTTP idempotency & Pessimistic vs Optimistic locking",
    readMinutes: 12,
    summary:
      "When a single database or service hits its write ceiling, distributed reliability depends on choosing the right consistency model per feature, sharding cleanly, applying backpressure on async queues, and preventing double-writes with idempotency keys and locks.",
    learningObjectives: [
      "Compare Strong, Eventual, and Weak Consistency (plus Session & Read-Your-Writes), Sync vs. Async Replication, and Failover lag risks.",
      "Choose across the 4 Sharding strategies (Range, Hash, Directory/Key-based, Geo-based) without creating hot shards.",
      "Apply Message Queue backpressure controls and choose cleanly between SQS/RabbitMQ and Apache Kafka.",
      "Enforce API idempotency across HTTP verbs and choose between Pessimistic (`FOR UPDATE`) and Optimistic (`version`) locking.",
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
        heading: "1. Consistency Spectrum, Replication, Failover & CAP in Practice",
        body: "Picture two retail branches sharing one warehouse when the network link drops (a Partition): you either pause sales at Branch B until sync restores (**CP — Strong Consistency**, zero overselling) or let both keep selling and reconcile conflicts later (**AP — High Availability**, smooth UX, risk of selling the last laptop twice). Start with Leader-Follower replication: **Synchronous replication** waits for replicas before confirming (Strong Consistency, higher write latency), while **Asynchronous replication** responds immediately and propagates in the background (Eventual Consistency, faster writes, but failover risks serving stale data if the standby lags behind).",
        table: {
          caption: "Consistency Models Spectrum in Distributed Systems",
          headers: ["Consistency Model", "Guarantee", "Latency & Availability", "Ideal Use Case"],
          rows: [
            ["Strong Consistency", "Every read immediately reflects the latest committed write across all nodes", "Higher write latency; may reject writes during network partitions (CP)", "Bank balances, airline/concert seat inventory, payment ledgers"],
            ["Session / Read-Your-Writes", "A user always sees their own recent writes (e.g., routing own reads to primary briefly)", "Low overhead; bridges UX gap on async replicas", "User profile updates, newly posted comments"],
            ["Eventual Consistency", "Replicas temporarily diverge, but converge to identical state once writes stop", "Fast reads/writes & high availability (AP)", "Social avatars, timelines, CDN caches, Cassandra/DynamoDB"],
            ["Weak Consistency", "No strict timeframe guaranteed for all replicas to converge", "Lowest coordination overhead", "Live game leaderboards, coarse 60s catalog caches, VoIP streams"],
          ],
        },
        callout: {
          type: "example",
          title: "Real-World CAP Split in One App",
          body: "Never label an entire application 'CP' or 'AP'. In a ticketing platform, Seat Inventory & Payments are CP (refuse ambiguous writes rather than double-sell Seat 5A), while Event Search & Reviews stay AP (serving a 3-second stale review count beats returning HTTP 500).",
        },
      },
      {
        heading: "2. The 4 Database Sharding Strategies",
        body: "When writes exceed a single primary node, partition data horizontally across independent shards. Always justify your **shard key**—a high-cardinality attribute used frequently in queries that avoids hot-shard skew (never shard solely by `concert_id` during a viral drop; combine strategies like Geo + Hash when regional clusters still grow too large):",
        table: {
          caption: "4 Sharding / Partitioning Strategies Compared",
          headers: ["Strategy", "How It Partitions", "Strengths", "Key Risk / Limitation"],
          rows: [
            ["Range-Based", "Contiguous key intervals (IDs 1–1M → Shard 1, A–I → Shard A)", "Simple; fast range queries within one shard", "Uneven data/traffic skew (hot ranges)"],
            ["Hash-Based", "`hash(user_id) % N` (or Consistent Hashing ring)", "Even load distribution across shards", "Range queries scatter across all shards; resharding needs Consistent Hashing"],
            ["Directory / Key-Based", "Lookup table maps category/tier (Enterprise → Shard A, SMB → Shard B)", "Maximum routing flexibility aligned to query patterns", "Lookup table becomes a critical dependency & maintenance burden"],
            ["Geo-Based", "Partitions by user geography (US → US cluster, EU → EU cluster)", "Lowest regional latency; satisfies data residency laws (GDPR)", "Population skew across regions & cross-region sync complexity"],
          ],
        },
      },
      {
        heading: "3. Message Queues, Backpressure & Kafka Event Streaming",
        body: "Offload slow background work (video transcoding, ticket PDFs, confirmation emails) via Producer → Queue → Consumer decoupling so user requests return immediately. When producers flood a queue faster than consumers can drain it, apply **Backpressure** to prevent OOM crashes: (1) set broker memory/queue-depth thresholds that block or reject new publishes (e.g., RabbitMQ flow control), (2) signal producers to throttle or pause when backlog exceeds a limit, and (3) pair auto-scaling consumer pools with durable disk-backed queues & Dead-Letter Queues (DLQs).",
        table: {
          caption: "Point-to-Point Queue (SQS/RabbitMQ) vs Event Streaming (Kafka)",
          headers: ["Feature", "Message Queue (SQS / RabbitMQ)", "Event Streaming (Apache Kafka)"],
          rows: [
            ["Message Lifecycle", "Deleted once acknowledged by a worker", "Persisted in an append-only log for days/weeks"],
            ["Consumers", "Competing workers (1 job -> 1 worker)", "Multiple independent consumer groups each read every event"],
            ["Replayability", "No (unless moved to DLQ)", "Yes — rewind consumer offset to replay historical events"],
            ["Best Fit", "Task queues (send email, transcode video) + DLQ", "Audit logs, analytics pipelines, CDC, multi-service fan-out"],
          ],
        },
        codeTabs: [
          {
            label: "Java: ACID Idempotent Seat Hold",
            language: "java",
            title: "IdempotentOrderService.java",
            variant: "production",
            snippet: `@Transactional
public OrderReceipt placeOrder(String idempotencyKey, PlaceOrderCmd cmd) {
  String payloadHash = sha256(cmd);
  Optional<IdempotencyRecord> existing = idemRepo.findByKeyForUpdate(idempotencyKey);
  if (existing.isPresent()) {
    if (!existing.get().payloadHash().equals(payloadHash)) {
      throw new IdempotencyConflictException("Key reused with different payload (HTTP 409)");
    }
    return deserialize(existing.get().responseJson()); // Safe idempotent replay!
  }

  // Pessimistic row lock prevents two fans from reserving Seat 5A simultaneously
  Seat seat = seatRepo.findByIdForUpdate(cmd.seatId()).orElseThrow();
  seat.reserveFor(cmd.userId());

  OrderReceipt receipt = orderRepo.save(Order.from(cmd, seat)).toReceipt();
  idemRepo.save(new IdempotencyRecord(idempotencyKey, payloadHash, serialize(receipt)));
  outboxRepo.save(OutboxEvent.orderConfirmed(receipt));
  return receipt;
}`,
          },
          {
            label: "Event Streaming Flow",
            language: "architecture",
            title: "orders-kafka-fanout",
            variant: "default",
            snippet: `POST /orders (Idempotency-Key: uuid-123)
  -> API Gateway (Token Bucket Bot Limit)
  -> Order Service (ACID Seat Hold + Idempotency Table)
  -> Kafka Topic: orders.confirmed (Partitioned, Durable, Replayable)
       |-> Consumer Group A: Ticket PDF + S3 + Email (with DLQ + Backpressure)
       |-> Consumer Group B: Real-Time Analytics / ClickHouse
       |-> Consumer Group C: Anti-Scalping Fraud Detection`,
          },
        ],
      },
      {
        heading: "4. API Idempotency & Distributed Locking (Pessimistic vs. Optimistic)",
        body: "In REST, `GET`, `PUT`, and `DELETE` are naturally idempotent, whereas `POST` and `PATCH` are NOT—network timeouts + client retries will double-charge cards unless guarded by a unique `Idempotency-Key` committed inside the same transaction. For concurrent database mutations on the same record, pick your locking strategy by contention level:",
        table: {
          caption: "Pessimistic Locking vs. Optimistic Locking",
          headers: ["Strategy", "SQL Mechanism", "Best Fit", "Trade-Off / Failure Mode"],
          rows: [
            ["Pessimistic Locking", "`SELECT ... FOR UPDATE` locks row until commit/rollback", "High contention & strict financial/seat-booking invariants", "Blocks concurrent transactions; lowers throughput; deadlock risk if lock order varies"],
            ["Optimistic Locking", "Read `version`, then `UPDATE ... SET version = version + 1 WHERE id = ? AND version = ?`", "Read-heavy, low-contention edits (profiles, configs, counters)", "Zero lock blocking, but concurrent conflicts force rollback + application retry loops"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Hot Shard", definition: "A single database partition receiving disproportionate traffic due to a skewed shard key." },
      { term: "Backpressure", definition: "Flow-control mechanism signaling producers to slow down or pause when queues/consumers saturate." },
      { term: "Idempotency Key", definition: "A client-generated unique token ensuring repeated retries of a POST/PATCH request execute at most once." },
      { term: "Pessimistic vs. Optimistic Lock", definition: "Pessimistic locks rows upfront (`FOR UPDATE`); Optimistic checks a `version` column at commit and retries on conflict." },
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
      {
        question:
          "When should you prefer Optimistic Locking (`WHERE id = ? AND version = ?`) over Pessimistic Locking (`SELECT ... FOR UPDATE`)?",
        options: [
          "When 1,000 concurrent threads hammer the exact same bank ledger row every second",
          "When read concurrency is high, write conflicts on the same record are rare, and you want to avoid holding blocking DB row locks",
          "When the database does not support `WHERE` clauses",
          "When you want to disable retries completely",
        ],
        correctIndex: 1,
        explanation:
          "Optimistic locking avoids lock contention and deadlocks in low-conflict workloads by validating a version column on commit; high-contention financial rows favor pessimistic or atomic conditional SQL.",
      },
    ],
    linkedQuestionId: "sd-int-notifications",
    references: [
      { label: "karanpratapsingh/system-design", url: "https://github.com/karanpratapsingh/system-design" },
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
    ],
  },

  // ===================== LESSON 8 =====================
  {
    id: "lesson-sd-int-distributed-primitives",
    track: "system-design",
    level: "intermediate",
    category: "Distributed Core",
    order: 8,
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
        codeTabs: [
          {
            label: "Java: Consistent Hash Ring (Virtual Nodes)",
            language: "java",
            title: "ConsistentHashRing.java",
            variant: "production",
            snippet: `public class ConsistentHashRing {
  private final NavigableMap<Long, String> ring = new TreeMap<>();
  private final int virtualNodesPerServer;

  public ConsistentHashRing(int virtualNodesPerServer) {
    this.virtualNodesPerServer = virtualNodesPerServer;
  }

  public void addServer(String nodeId) {
    for (int i = 0; i < virtualNodesPerServer; i++) {
      ring.put(hash64(nodeId + "#vnode-" + i), nodeId);
    }
  }

  // O(log N): picks first virtual node clockwise (wrapping around to ring.firstEntry())
  public String routeKey(String key) {
    long h = hash64(key);
    Map.Entry<Long, String> entry = ring.ceilingEntry(h);
    return (entry != null ? entry : ring.firstEntry()).getValue();
  }
}`,
          },
          {
            label: "SQL: Storage Fencing Token Guard",
            language: "sql",
            title: "fencing-token-write.sql",
            variant: "default",
            snippet: `-- Reject stale writes from a GC-paused client whose distributed lock lease expired!
UPDATE inventory_locks
SET payload = :newPayload,
    last_fencing_token = :clientToken
WHERE resource_id = :resourceId
  AND last_fencing_token < :clientToken;
-- If 0 rows updated -> clientToken is stale (e.g., 33 < 34) -> REJECT write!`,
          },
        ],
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
