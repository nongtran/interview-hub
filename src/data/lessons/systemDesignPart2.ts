import type { Lesson } from "../lessons";

export const SYSTEM_DESIGN_LESSONS_PART_2: Lesson[] = [
  // ===================== LESSON 9 =====================
  {
    id: "lesson-sd-int-resiliency-observability",
    track: "system-design",
    level: "intermediate",
    category: "Distributed Core",
    order: 9,
    title: "Fault Tolerance, HA vs FT, Reliability Metrics & Observability",
    subtitle: "Circuit Breaker, Graceful Degradation, HA vs FT, SLA/MTBF/MTTR, Saga/Outbox & Monitoring vs Observability",
    readMinutes: 12,
    summary:
      "Everything that can fail eventually will—from hardware crashes and network partitions to human misconfigurations. Master fault-isolation patterns, High Availability vs. Fault Tolerance, quantitative reliability metrics (SLA, MTBF, MTTF, MTTR), Transactional Outbox/Sagas, and Monitoring vs. Observability.",
    learningObjectives: [
      "Prevent cascading outages using Timeouts, Jittered Retries, Circuit Breakers, Bulkheads, and Graceful Degradation.",
      "Distinguish High Availability (HA) from Fault Tolerance (FT) and calculate SLA uptime, MTBF, MTTF, and MTTR.",
      "Eliminate dual-write bugs with the Transactional Outbox pattern and coordinate multi-service flows via Sagas.",
      "Contrast Monitoring ('what happened?') vs. Observability ('why?') across Logs, Metrics, and Distributed Traces.",
    ],
    intuition: {
      title: "Why Ships Have Watertight Bulkheads & Homes Have Circuit Breakers",
      body: "If one room of a ship floods, watertight bulkheads stop the whole ship from sinking. If a toaster shorts out, a circuit breaker trips so the whole house doesn't catch fire. In microservices, Bulkheads isolate thread/connection pools per dependency, and Circuit Breakers stop calling a failing downstream service until it recovers.",
    },
    keyTakeaways: [
      "Always pair retries with exponential backoff + random jitter; blind immediate retries turn a brief blip into a self-inflicted DDoS retry storm.",
      "Circuit Breakers fail fast (Closed -> Open -> Half-Open); Bulkheads isolate thread/connection pools; Load Shedding drops low-priority traffic to protect checkout.",
      "Never do a dual-write (DB commit then `kafka.send()`); use the Transactional Outbox pattern + Debezium CDC, and use Sagas with compensating transactions for cross-service workflows.",
      "Observability requires Structured Logs, Golden-Signal Metrics (Latency, Traffic, Errors, Saturation), and Distributed Traces propagating `traceparent` headers.",
    ],
    sections: [
      {
        heading: "1. Stopping Cascading Failures (Step-by-Step)",
        body: "Imagine your Recommendation Service normally replies in 20ms, but a bad deploy makes it hang for 15 seconds. Without guardrails, every API thread on your Checkout Gateway blocks waiting on recommendations until the entire site crashes. Here is how resiliency patterns stop the domino effect:",
        steps: [
          "Eliminate SPOFs & Run Active Health Checks: Replicate services across multiple AZs behind load balancers that ping health endpoints (e.g., 3 missed probes every 5s → evict node & trigger automatic failover).",
          "Strict Timeouts + Exponential Backoff with Jitter: Cap downstream calls (e.g., 300ms) and wait `random(0, min(cap, base * 2^attempt))` so 10,000 retrying clients don't synchronize into a thundering herd.",
          "Circuit Breaker & Graceful Degradation: When error rate exceeds 50%, trip OPEN to fail fast (<1ms) and degrade non-essential features—disable live comments while keeping the news feed up, or drop HD video to 480p instead of crashing.",
          "Bulkhead & Load Shedding: Isolate thread/connection pools per dependency and shed low-priority traffic under extreme overload (5 common failure sources: hardware crashes, software bugs/leaks, network partitions, traffic spikes, and human config errors).",
        ],
      },
      {
        heading: "2. High Availability (HA) vs. Fault Tolerance (FT) & Reliability Math",
        body: "HA and FT are NOT identical. Picture aviation: a dual-engine commercial airliner is **Fault Tolerant** (if one engine fails, the second keeps it flying seamlessly with zero interruption), whereas a single-engine helicopter has no engine fault tolerance. In software, **HA** minimizes downtime via fast Active-Passive failover (accepting brief seconds of interruption for lower cost), while **FT** runs Active-Active mirrored hardware/data for near-zero interruption at 2–3x cost and complexity.",
        table: {
          caption: "HA vs. Fault Tolerance & Quantitative Reliability Metrics",
          headers: ["Concept / Metric", "Definition / Formula", "Worked Example & Interview Takeaway"],
          rows: [
            ["High Availability (HA)", "Active-Passive redundancy + automated failover; brief seconds/minutes downtime OK", "99.9% = ~8.8 hrs/yr downtime; 99.99% = ~53 min/yr. Cost-effective default for most web apps"],
            ["Fault Tolerance (FT)", "Active-Active parallel execution; zero user-visible interruption on component loss", "Air traffic control, core banking/payment switches; avoid over-engineering FT where HA suffices"],
            ["SLA (Service Level Agreement)", "Contractual uptime & response commitment between provider and customer", "Cloud storage SLA (e.g., AWS S3 99.99%) sets an upper ceiling on dependent systems"],
            ["MTBF / MTTF", "`MTBF = Total Uptime / Failures` (repairable); `MTTF` = time until non-repairable hardware dies", "168h week with 3 outages totaling 3h downtime → `165 / 3 = 55h MTBF` (higher is better)"],
            ["MTTR", "`MTTR = Total Downtime / Number of Incidents` (recovery/repair speed)", "4 outages totaling 2h downtime → `MTTR = 30 min` (lower is better via auto-failover & runbooks)"],
          ],
        },
      },
      {
        heading: "3. Fixing the Dual-Write Bug: Transactional Outbox & Sagas",
        body: "Writing to PostgreSQL and then calling `kafka.send()` looks harmless—until your pod crashes between line 1 and line 2. Now the order exists in SQL, but no Kafka event was emitted, so the user never gets their ticket email.\n\nThe **Transactional Outbox** pattern fixes this cleanly: insert both the `orders` row and an `outbox_events` row inside the SAME local ACID transaction. A CDC connector (Debezium reading PostgreSQL's WAL) or relay worker streams outbox rows to Kafka reliably. For multi-service workflows (Reserve Seat → Charge Card → Issue Ticket), use a **Saga**: if Charge Card fails, run a compensating event (`ReleaseSeatHold`).",
        codeTabs: [
          {
            label: "Java: Outbox Write + Jittered Retry",
            language: "java",
            title: "ResilientOutboxService.java",
            variant: "production",
            snippet: `@Transactional
public Order placeOrderAtomic(CreateOrderReq req) {
  Order order = orderRepo.save(Order.from(req));
  // Single ACID commit eliminates Postgres <-> Kafka dual-write drift
  outboxRepo.save(OutboxEvent.of("orders.confirmed", order.getId(), toJson(order)));
  return order; // Debezium CDC streams Postgres WAL -> Kafka reliably
}

// Exponential backoff WITH full jitter prevents synchronized retry storms
public Duration nextBackoff(int attempt, long baseMs, long capMs) {
  long exp = Math.min(capMs, baseMs * (1L << Math.min(attempt, 10)));
  return Duration.ofMillis(ThreadLocalRandom.current().nextLong(0, exp + 1));
}`,
          },
          {
            label: "Outbox WAL Flow",
            language: "architecture",
            title: "outbox-wal-flow",
            variant: "default",
            snippet: `BEGIN TX (PostgreSQL)
  INSERT INTO orders (...) VALUES (...);
  INSERT INTO outbox_events (id, aggregate_id, type, payload) VALUES (...);
COMMIT TX
  -> Debezium CDC reads WAL -> publishes to Kafka (at-least-once)
  -> Downstream consumers deduplicate via event_id`,
          },
        ],
      },
      {
        heading: "4. Monitoring vs. Observability & The Three Pillars",
        body: "**Monitoring** tracks predefined thresholds for *known unknowns*—answering **'What is happening right now?'** (like the check-engine warning light on your car dashboard). **Observability** lets you inspect internal system state from its emitted outputs to answer **'WHY is this novel failure happening?'** (like popping the hood and plugging in an OBD diagnostic scanner). Monitoring is a subset of Observability; combine open-source stacks (`Prometheus + Grafana`, `ELK`, `Jaeger/Zipkin`, `OpenTelemetry`) or all-in-one SaaS platforms (`Datadog`, `New Relic`, `Honeycomb`, `PagerDuty`) with actionable alerts (e.g., HTTP 5xx > 1% or p99 spike):",
        table: {
          caption: "Monitoring vs. Observability Across the Three Pillars",
          headers: ["Pillar", "What It Answers", "Examples & Open-Source / SaaS Tooling"],
          rows: [
            ["Metrics (Monitoring / Golden Signals)", "WHAT is broken right now? (alerts on thresholds: 5xx > 1%, CPU > 80%)", "Time-series p99 Latency, RPS, Errors, Saturation (`Prometheus + Grafana`, `Datadog`, `PagerDuty`)"],
            ["Distributed Traces (Observability)", "WHERE did this slow 3.2s request stall across Services A → B → C?", "Unique `trace_id` & per-service spans (`OpenTelemetry`, `Jaeger`, `Zipkin`, `Honeycomb`)"],
            ["Structured Logs (Observability)", "WHY did this exact order/request fail?", "Centralized JSON logs with stack trace & `trace_id` (`ELK Stack`: Elasticsearch/Logstash/Kibana, `Loki`)"],
          ],
        },
      },
    ],
    glossary: [
      { term: "HA vs. Fault Tolerance", definition: "HA recovers fast with tiny downtime (Active-Passive); FT masks component failure completely with zero downtime (Active-Active)." },
      { term: "MTBF & MTTR", definition: "Mean Time Between Failures (higher = more stable) and Mean Time To Recovery (lower = faster incident bounce-back)." },
      { term: "Monitoring vs. Observability", definition: "Monitoring alerts on known thresholds ('what'); Observability explains unknown root causes ('why') via logs, metrics & traces." },
      { term: "Dual-Write Bug & Saga", definition: "Updating DB + Kafka non-atomically causes drift (fix via Outbox); Sagas coordinate multi-service flows with compensating rollbacks." },
    ],
    interviewScript:
      "\"To prevent cascading failures, every downstream call gets strict timeouts, exponential backoff with jitter, a Circuit Breaker with a graceful fallback, and isolated Bulkhead pools. To avoid dual-write bugs between Postgres and Kafka, I'll use the Transactional Outbox pattern with Debezium CDC, coordinate checkout via a Saga, and monitor the four Golden Signals plus OpenTelemetry traces.\"",
    interviewPitfalls: [
      "Retrying non-idempotent POST requests without an idempotency key or jitter.",
      "Writing to a relational DB and publishing to Kafka in two separate calls without a Transactional Outbox.",
    ],
    quickCheck: [
      {
        question:
          "What problem does the Transactional Outbox pattern solve in event-driven microservices?",
        options: [
          "It replaces HTTPS with gRPC",
          "It eliminates the dual-write race where a database commit succeeds but the subsequent message-broker publish fails",
          "It removes the need for primary keys",
          "It compresses Kafka partitions by 90%",
        ],
        correctIndex: 1,
        explanation:
          "Writing domain state and the outbox event in the same local ACID transaction guarantees the event is never lost if the service crashes right after committing.",
      },
      {
        question:
          "Why should retries always include random jitter alongside exponential backoff?",
        options: [
          "To make logs harder to read",
          "To spread out retry timestamps so thousands of clients don't hit a recovering server in synchronized waves",
          "To bypass API authentication",
          "Because TCP does not support timeouts",
        ],
        correctIndex: 1,
        explanation:
          "Without jitter, clients that failed together also retry together at 1s, 2s, 4s—creating synchronized thundering-herd spikes.",
      },
      {
        question:
          "Over a 30-day month, a service suffers 4 incidents totaling 2 hours of downtime. What is its MTTR, and how does Observability complement Monitoring during those incidents?",
        options: [
          "MTTR = 8 hours; Observability replaces Metrics completely",
          "MTTR = 30 minutes (`2h / 4`); Monitoring alerts that 5xx spiked ('what'), while Observability uses traces and structured logs to pinpoint the exact failing downstream span ('why')",
          "MTTR = 7.5 days; Monitoring only inspects stack traces",
          "MTTR = 4 minutes; Observability disables circuit breakers",
        ],
        correctIndex: 1,
        explanation:
          "MTTR = Total Downtime / Incident Count = 120 min / 4 = 30 min. Monitoring detects threshold breaches early, while Observability slashes MTTR by exposing root cause across distributed spans and logs.",
      },
    ],
    linkedQuestionId: "sd-int-notifications",
    references: [
      { label: "binhnguyennus/awesome-scalability", url: "https://github.com/binhnguyennus/awesome-scalability" },
      { label: "ashishps1/awesome-system-design-resources", url: "https://github.com/ashishps1/awesome-system-design-resources" },
    ],
  },

  // ===================== LESSON 10 =====================
  {
    id: "lesson-sd-int-feeds-chat-geo",
    track: "system-design",
    level: "intermediate",
    category: "Distributed Core",
    order: 10,
    title: "Social Feeds, Real-Time Chat & Geospatial Search",
    subtitle: "Hybrid fan-out (celebrity problem), WebSocket chat presence, Quadtree/Geohash/H3 & Trie/Inverted Index",
    readMinutes: 10,
    summary:
      "Master the four most frequently asked intermediate HLD architectures—News Feeds (Twitter), Real-Time Chat (WhatsApp), Geospatial Dispatch (Uber), and Search/Autocomplete—by understanding the exact data-structure trade-off behind each.",
    learningObjectives: [
      "Compare Fan-Out on Write, Fan-Out on Read, and Hybrid Fan-Out for social timelines.",
      "Trace a 1:1 and group chat message end-to-end across WebSocket gateways, Redis routing, and Cassandra.",
      "Choose between Geohash, Quadtree, and Uber H3 hexagonal cells for nearby driver search.",
      "Distinguish Tries (prefix autocomplete) from Inverted Indexes (full-text BM25 search).",
    ],
    intuition: {
      title: "Four Classic Problems, Four Core Data Structures",
      body: "Notice how every iconic HLD question boils down to picking one core data structure: Feeds = precomputed Redis Sorted Sets + Hybrid merge; Chat = persistent WebSocket connection map + partitioned append log; Uber = spatial grid cells (Geohash/H3) in memory; Search = Trie for prefixes & Inverted Index for words.",
    },
    keyTakeaways: [
      "Social Feeds (Twitter/Instagram): Fan-out on write gives O(1) timeline reads via Redis, while fan-out on read avoids 50M-write storms for celebrities—production systems use Hybrid Fan-out.",
      "Real-Time Chat (WhatsApp/Slack): Maintain persistent WebSocket gateways mapped in a Redis connection registry, persist ordered messages in a wide-column store (Cassandra) keyed by `(channel_id, msg_id)`, and throttle presence heartbeats.",
      "Geospatial Dispatch (Uber/DoorDash): Geohash encodes lat/lng into a prefix string (query target + 8 neighbors); Quadtrees split dense cities dynamically; H3 hexagons give uniform neighbor distances.",
      "Search & Autocomplete: Tries (with cached top-k suggestions) power sub-50ms typeahead, while Inverted Indexes (Elasticsearch) power full-text search.",
    ],
    sections: [
      {
        heading: "1. Social News Feeds: Push vs Pull vs Hybrid Fan-Out",
        body: "When Alice posts a tweet, how does it reach her followers' home timelines in <200ms?",
        table: {
          caption: "News Feed Fan-Out Trade-Offs",
          headers: ["Strategy", "Write Cost", "Read Cost", "Failure Mode"],
          rows: [
            ["Fan-Out on Write (Push)", "O(followers) — push tweet_id into every follower's Redis timeline", "O(1) — just read precomputed Redis list", "Celebrity with 50M followers causes massive write storm"],
            ["Fan-Out on Read (Pull)", "O(1) — just write tweet to author's table", "O(following) — merge posts from 500 followed users at read time", "Slow, heavy DB reads on every home feed refresh"],
            ["Hybrid (Production Default)", "Push for normal users (<100k followers); skip push for celebrities", "Read precomputed Redis list + merge recent posts from followed celebrities", "Slightly more complex read-merger logic, best overall balance"],
          ],
        },
      },
      {
        heading: "2. Real-Time Chat (WhatsApp) Step-by-Step",
        body: "With 50M concurrent users, WebSocket gateways hold stateful TCP sockets while business logic stays stateless:",
        steps: [
          "Alice sends a message over her persistent WebSocket to Chat Gateway #12.",
          "Chat Service assigns a monotonic Snowflake `message_id`, persists `(channel_id, message_id, body)` to Cassandra/ScyllaDB, and sends a `sent` ack back to Alice.",
          "Chat Service looks up Bob's active gateway in Redis (`user:bob -> gateway-47`).",
          "If Bob is online, Gateway #47 pushes the message over Bob's WebSocket and returns a `delivered` receipt; if offline, Chat Service dispatches an APNs/FCM push notification and Bob syncs missed IDs on reconnect.",
          "Presence heartbeats (e.g., every 30s with a 60s Redis TTL) are lazily broadcast only to active chat participants to avoid reconnect thundering herds.",
        ],
      },
      {
        heading: "3. Geospatial Indexing (Uber) & Search (Trie vs Inverted Index)",
        body: "When 2M drivers ping GPS coordinates every 4 seconds (500k writes/sec), updating disk R-trees is too slow. Keep live driver positions in regional in-memory spatial indexes and lock the matched driver atomically during dispatch:",
        table: {
          caption: "Geospatial Index Trade-Offs",
          headers: ["Index", "How It Works", "Pros & Watch-Outs"],
          rows: [
            ["Geohash (Redis GEO)", "Interleaves lat/lng bits into a base32 string prefix", "Very fast prefix lookup; MUST query target + 8 neighbor cells for border edge cases"],
            ["Quadtree", "Recursively splits dense map squares into 4 quadrants", "Adapts naturally to dense downtown vs empty suburbs; needs in-memory rebalancing"],
            ["Uber H3 (Hexagons)", "Hierarchical hexagonal grid over Earth", "Every neighbor hexagon is equidistant (no diagonal corner distortion like squares)"],
          ],
        },
        codeTabs: [
          {
            label: "Java: Hybrid Feed Merge + Redis GEO",
            language: "java",
            title: "HybridFeedAndGeoService.java",
            variant: "production",
            snippet: `// 1) Hybrid Social Feed: O(1) precomputed Redis timeline + pull celebrity posts
public List<PostDto> loadHomeFeed(long userId, int limit) {
  Set<String> pushedIds = redis.opsForZSet().reverseRange("feed:" + userId, 0, limit - 1);
  List<Long> celebrityIds = followRepo.findFollowedCelebrities(userId); // >100k followers
  List<String> celebPostIds = celebrityIds.stream()
      .flatMap(cid -> redis.opsForZSet().reverseRange("author_posts:" + cid, 0, 9).stream())
      .toList();
  return hydrateAndSortByTimestamp(pushedIds, celebPostIds, limit);
}

// 2) Uber Nearby Drivers via Redis GEOSEARCH (queries cell + surrounding neighbors)
public List<String> findNearbyDrivers(double lng, double lat, double radiusKm) {
  var results = redis.opsForGeo().search(
      "drivers:geo:us-west",
      GeoReference.fromCoordinate(lng, lat),
      new Distance(radiusKm, Metrics.KILOMETERS),
      RedisGeoCommands.GeoSearchCommandArgs.newGeoSearchArgs().sortAscending().limit(15));
  return results.getContent().stream().map(r -> r.getContent().getName()).toList();
}`,
          },
          {
            label: "Feed & Geo Data Flow",
            language: "architecture",
            title: "feed-geo-flow",
            variant: "default",
            snippet: `News Feed Read:  User -> Timeline Service -> Redis (Precomputed IDs) + Merge Celebrity Posts -> Hydrate
Geospatial Ping: Driver (4s GPS) -> Ingestion Gateway -> Regional In-Memory H3/Geohash Index
                                                       |-> Async Kafka -> Trip History DB`,
          },
        ],
      },
    ],
    glossary: [
      { term: "Hybrid Fan-Out", definition: "Pushing posts on write for regular users while pulling celebrity posts on read to prevent write storms." },
      { term: "Snowflake ID", definition: "64-bit time-sortable unique ID combining timestamp, datacenter/worker ID, and sequence number." },
      { term: "Geohash / H3", definition: "Spatial encoding schemes mapping 2D GPS coordinates into discrete searchable grid cells." },
      { term: "Inverted Index", definition: "Mapping from each word/token to the list of document IDs containing it—the core of full-text search." },
    ],
    interviewScript:
      "\"For the news feed, I'll use Hybrid Fan-Out: Kafka workers push regular users' tweet IDs into follower Redis timelines for O(1) reads, while celebrity accounts (>100k followers) are pulled and merged at read time. For real-time chat, stateful WebSocket gateways route via a Redis session map and persist append-heavy logs in Cassandra keyed by `(channel_id, snowflake_id)`.\"",
    interviewPitfalls: [
      "Choosing pure fan-out on write for a social network without addressing celebrity accounts (write amplification).",
      "Querying only a single Geohash cell without checking the 8 surrounding neighbor cells near cell borders.",
    ],
    quickCheck: [
      {
        question:
          "How does a hybrid fan-out social feed solve the 'celebrity problem' (users with tens of millions of followers)?",
        options: [
          "By disallowing celebrities from posting",
          "By pushing normal users' posts on write to follower caches, while pulling and merging celebrity posts at timeline read time",
          "By running a full table scan on PostgreSQL for every user",
          "By caching the entire database in browser localStorage",
        ],
        correctIndex: 1,
        explanation:
          "Hybrid fan-out keeps reads fast for the 99% case while preventing massive write storms whenever a mega-follower account posts.",
      },
      {
        question:
          "When searching for nearby Uber drivers using Geohash, why must you query 9 cells (the target cell + 8 neighbors) instead of just 1?",
        options: [
          "Because Geohash only works in the northern hemisphere",
          "Two points meters apart across a Geohash cell boundary can have completely different prefixes, so checking neighbors avoids missing the closest driver",
          "Redis requires 9 keys per query",
          "To double the GPS polling frequency",
        ],
        correctIndex: 1,
        explanation:
          "Grid boundary edges can separate physically adjacent coordinates into different prefix buckets; checking surrounding cells eliminates boundary misses.",
      },
    ],
    linkedQuestionId: "sd-int-news-feed",
    references: [
      { label: "checkcheckzz/system-design-interview", url: "https://github.com/checkcheckzz/system-design-interview" },
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
      { label: "donnemartin/system-design-primer", url: "https://github.com/donnemartin/system-design-primer" },
    ],
  },

  // ===================== LESSON 11 =====================
  {
    id: "lesson-sd-adv-consistency-cache",
    track: "system-design",
    level: "advanced",
    category: "Scale & AI/ML",
    order: 11,
    title: "Financial Consistency, Double-Entry Ledgers & Cache Stampedes",
    subtitle: "Idempotency state machines, sub-ledger sharding, singleflight caching & CDC invalidation",
    readMinutes: 10,
    summary:
      "Staff-level design focuses on invariants that MUST NEVER break under retries, partial failures, hot merchant accounts, and flash-sale cache expirations.",
    learningObjectives: [
      "Model an immutable double-entry ledger where every transaction's debits and credits sum to zero.",
      "Design an Idempotency Key state machine (`STARTED -> COMPLETED / FAILED`) with payload-hash verification.",
      "Eliminate row-lock contention on hot merchant accounts using sub-ledger sharding.",
      "Stop cache stampedes (thundering herd) and stale flash-sale prices using Singleflight + Debezium CDC.",
    ],
    intuition: {
      title: "Why Banks Never Run `UPDATE balance = balance - 50`",
      body: "If you overwrite a single balance number in place and a bug happens, you have zero proof of where the money went. Instead, banks write permanent ink entries in a ledger book: `-50` from Alice, `+50` to TicketCo. Every transaction balances to zero, and any discrepancy is immediately auditable.",
    },
    keyTakeaways: [
      "Financial ledgers are append-only and double-entry: every transaction creates balanced debit and credit entries summing to zero.",
      "Idempotency keys must store the request payload hash and lifecycle state (`STARTED`, `COMPLETED`, `FAILED`) inside the same ACID database transaction.",
      "Mitigate hot merchant accounts (lock contention on a single balance row) by sharding into N sub-ledger buckets and aggregating on read.",
      "Stop cache stampedes using request coalescing (`singleflight`), probabilistic early expiration, or local L1 Caffeine caches, and invalidate across regions with Debezium CDC.",
    ],
    sections: [
      {
        heading: "1. Immutable Double-Entry Ledger & Idempotency State Machine",
        body: "When Alice buys a $120 concert ticket, your ledger records two immutable rows sharing a `tx_id` inside one SERIALIZABLE/pessimistically locked transaction—plus an idempotency record with a SHA-256 hash of the request body (so reusing the same key with a different amount returns HTTP 422 instead of silently returning the old receipt).",
        table: {
          caption: "Example Double-Entry Ledger Rows (Sum = 0)",
          headers: ["tx_id", "account_id", "direction", "amount_cents", "idempotency_key"],
          rows: [
            ["tx_901", "user_alice_wallet", "DEBIT", "-12000", "idem_7f9a..."],
            ["tx_901", "merchant_ticketco_shard_07", "CREDIT", "+12000", "idem_7f9a..."],
          ],
        },
        callout: {
          type: "example",
          title: "Solving Hot Merchant Account Contention",
          body: "During a flash sale, 5,000 buyers/sec all credit `merchant_ticketco`. Locking one balance row serializes all 5,000 writes and destroys throughput! Split `merchant_ticketco` into 32 sub-accounts (`shard_00`..`shard_31`), route each payment to `hash(tx_id) % 32`, and sum the 32 sub-balances on read or via async rollup.",
        },
      },
      {
        heading: "2. Cache Stampede (Thundering Herd), Penetration & CDC Invalidation",
        body: "When a viral product key expires in Redis at 10:00:00, 10,000 concurrent requests miss Redis simultaneously and slam PostgreSQL at once (Cache Stampede). Meanwhile, malicious bots requesting random non-existent IDs bypass Redis completely (Cache Penetration).",
        steps: [
          "Singleflight (Request Coalescing): Only the FIRST in-flight request queries PostgreSQL for an expired key; the other 9,999 callers wait on that single promise/future and share the result.",
          "Cache Penetration Defense: Put a Bloom Filter in front of Redis or cache negative results (`NOT_FOUND` with a short 30s TTL) so nonexistent IDs never hammer the DB.",
          "Multi-Region Invalidation via CDC: Don't rely on 5-minute TTLs during flash-sale price changes—stream PostgreSQL WAL commits via Debezium CDC -> Kafka -> regional cache invalidation consumers (<500ms global freshness).",
        ],
        codeTabs: [
          {
            label: "SQL: Double-Entry Ledger + Sub-Shard",
            language: "sql",
            title: "double-entry-ledger.sql",
            variant: "production",
            snippet: `-- Append-only double-entry ledger: sum(amount_cents) per tx_id ALWAYS equals 0
CREATE TABLE ledger_entries (
  entry_id        BIGSERIAL PRIMARY KEY,
  tx_id           UUID NOT NULL,
  account_id      VARCHAR(64) NOT NULL,  -- Hot merchants sharded: merchant_42#00..31
  amount_cents    BIGINT NOT NULL CHECK (amount_cents <> 0),
  idempotency_key VARCHAR(128) NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (idempotency_key, account_id)
);

-- Atomic transfer inside 1 ACID transaction
BEGIN;
  INSERT INTO ledger_entries (tx_id, account_id, amount_cents, idempotency_key) VALUES
    ('901e...', 'user_alice',         -12000, 'idem_7f9a'),
    ('901e...', 'merchant_ticket#07', +12000, 'idem_7f9a');
COMMIT;`,
          },
          {
            label: "Java: Singleflight Cache Stampede Guard",
            language: "java",
            title: "SingleflightCache.java",
            variant: "default",
            snippet: `public class SingleflightCache<V> {
  private final ConcurrentHashMap<String, CompletableFuture<V>> inflight = new ConcurrentHashMap<>();

  // Only 1 thread queries Postgres per expired hot key; 9,999 callers await the same Future!
  public V getOrLoad(String key, Supplier<V> dbLoader) {
    V cached = redisGet(key);
    if (cached != null) return cached;

    CompletableFuture<V> created = new CompletableFuture<>();
    CompletableFuture<V> existing = inflight.putIfAbsent(key, created);
    if (existing != null) return existing.join();

    try {
      V loaded = dbLoader.get();
      redisSetWithJitter(key, loaded, 300);
      created.complete(loaded);
      return loaded;
    } catch (Throwable t) {
      created.completeExceptionally(t);
      throw t;
    } finally {
      inflight.remove(key, created);
    }
  }
}`,
          },
        ],
      },
    ],
    glossary: [
      { term: "Double-Entry Accounting", definition: "Append-only ledger design where every money movement records balanced debit and credit entries summing to zero." },
      { term: "Singleflight", definition: "Request coalescing pattern ensuring only 1 origin DB query runs per expired hot key while concurrent callers await it." },
      { term: "Cache Penetration", definition: "Floods of queries for nonexistent keys that miss cache every time and hit the database directly." },
      { term: "CDC (Debezium)", definition: "Change Data Capture—tailing a database's Write-Ahead Log to stream committed row changes to Kafka." },
    ],
    interviewScript:
      "\"I'll model the payment ledger as an append-only double-entry table with a unique idempotency key + request payload hash inside the same ACID transaction. To eliminate row-lock contention on hot merchants, I'll shard them into N sub-ledger buckets. For caching, I'll use singleflight request coalescing to stop stampedes, Bloom filters/negative caching for penetration, and Debezium CDC for sub-second cross-region invalidation.\"",
    interviewPitfalls: [
      "Using eventual consistency for wallet balance deductions—enables double-spending under concurrent withdrawals.",
      "Ignoring cache penetration (floods of requests for non-existent IDs)—solve with Bloom filters or short-TTL negative caching.",
    ],
    quickCheck: [
      {
        question:
          "What is the primary purpose of singleflight (request coalescing) in a high-traffic caching layer?",
        options: [
          "Compressing Redis keys by 50%",
          "Ensuring only one in-flight database fetch runs per expired hot key while concurrent callers wait for that single result",
          "Encrypting cache traffic between AZs",
          "Replacing database primary keys with UUIDs",
        ],
        correctIndex: 1,
        explanation:
          "Singleflight prevents thousands of simultaneous cache misses on a hot key from slamming the origin database at once (cache stampede).",
      },
      {
        question:
          "How do high-throughput payment ledgers prevent row-lock contention when thousands of buyers pay the same hot merchant simultaneously?",
        options: [
          "Disable database transactions entirely",
          "Shard the hot merchant's balance across N sub-ledger buckets and aggregate them on read",
          "Store balances in browser cookies",
          "Force all users to wait in a single global thread",
        ],
        correctIndex: 1,
        explanation:
          "Sub-ledger sharding spreads concurrent credit locks across N independent rows while preserving exact total balance invariants.",
      },
    ],
    linkedQuestionId: "sd-adv-payment-ledger",
    references: [
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
      { label: "binhnguyennus/awesome-scalability", url: "https://github.com/binhnguyennus/awesome-scalability" },
    ],
  },

  // ===================== LESSON 12 =====================
  {
    id: "lesson-sd-adv-cloud-infra-events",
    track: "system-design",
    level: "advanced",
    category: "Scale & AI/ML",
    order: 12,
    title: "Containers, Kubernetes, Autoscaling, Service Discovery & Edge Compute",
    subtitle: "Docker/K8s orchestration, autoscaling signals, serverless vs edge functions & full pre-sale blueprint",
    readMinutes: 10,
    summary:
      "Connect cloud-native runtime primitives—Docker containers, Kubernetes orchestration, predictive autoscaling, service discovery, and serverless vs edge compute—into a complete blueprint that survives 100x traffic spikes.",
    learningObjectives: [
      "Explain why Containers + Kubernetes beat manual VM management for elastic microservices.",
      "Choose leading autoscaling signals (RPS, queue lag, scheduled pre-warming) instead of lagging CPU alone.",
      "Explain how Service Discovery + Readiness Probes route traffic safely as pod IPs churn.",
      "Pick the right compute tier: Long-Running Containers vs Serverless Functions vs Edge Functions.",
    ],
    intuition: {
      title: "Shipping Containers & Automated Port Cranes",
      body: "Docker is a standardized shipping container—your code and runtime work identically on a laptop or in AWS. Kubernetes is the automated port crane and control tower: if a ship sinks (node crashes), it immediately schedules replacement containers elsewhere and updates the port directory (Service Discovery) so trucks only drive to healthy docks (Readiness Probes).",
    },
    keyTakeaways: [
      "Docker packages immutable app + runtime dependencies; Kubernetes orchestrates multi-AZ scheduling, self-healing restarts, rolling deploys, and liveness vs readiness probes.",
      "Autoscaling (HPA/KEDA) should trigger on leading signals—RPS, p99 latency, or Kafka/SQS queue lag—not just lagging CPU; scheduled spikes (10:00 AM ticket drop) require pre-warming.",
      "Service Discovery (Kubernetes CoreDNS, Consul, Envoy mesh) tracks ephemeral pod IPs dynamically so services never hardcode IPs.",
      "Use Containers for steady/stateful workloads, Serverless for bursty async jobs (webhooks, PDFs), and Edge Functions for <10ms global waiting rooms and auth checks.",
    ],
    sections: [
      {
        heading: "1. Kubernetes Probes, Service Discovery & Autoscaling Signals",
        body: "When Kubernetes deploys a new version or replaces a crashed pod, two health probes prevent dropped user requests: a **Readiness Probe** tells the load balancer 'don't send traffic until my DB pool and caches are warm', while a **Liveness Probe** tells Kubernetes 'restart me if I'm deadlocked'.\n\nBecause pod IPs constantly change, callers address logical names (`http://inventory-service`) resolved via Service Discovery (CoreDNS / Envoy). For autoscaling, reactive CPU scaling takes 30–90 seconds to spin up new pods and warm JIT/pools—way too slow for a 10:00 AM ticket drop. Combine **scheduled pre-warming** before known events with **KEDA** scaling on Kafka consumer lag and in-flight requests.",
      },
      {
        heading: "2. Containers vs Serverless vs Edge Functions",
        body: "Staff engineers pick compute tiers by latency budget, traffic shape, and connection lifetime:",
        table: {
          caption: "Compute Tier Comparison",
          headers: ["Compute Tier", "Startup / Latency", "Best Traffic Shape", "Ideal Use Cases"],
          rows: [
            ["Containers (Kubernetes / ECS)", "Always warm; full control", "Steady baseline + persistent connections", "Core APIs, WebSocket gateways, gRPC microservices"],
            ["Serverless (AWS Lambda)", "Scale-to-zero; possible cold starts", "Spiky, intermittent, event-driven jobs", "Payment webhooks, S3 ticket PDF generation, image thumbnails"],
            ["Edge Functions (Cloudflare / Vercel Edge)", "<10ms V8 isolates in 100+ global PoPs", "Global request interception before origin", "Virtual waiting-room tokens, JWT checks, geo-routing, bot defense"],
          ],
        },
        codeTabs: [
          {
            label: "KEDA Kafka-Lag + Pre-Warm Autoscaler (YAML)",
            language: "yaml",
            title: "ticket-worker-keda.yaml",
            variant: "production",
            snippet: `apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: ticket-checkout-scaler
spec:
  scaleTargetRef:
    name: ticket-checkout-service
  minReplicaCount: 6
  maxReplicaCount: 120
  triggers:
    # Leading signal 1: scale proactively on Kafka checkout lag (not slow CPU!)
    - type: kafka
      metadata:
        bootstrapServers: kafka.internal:9092
        consumerGroup: checkout-workers
        topic: orders.confirmed
        lagThreshold: "500"
    # Leading signal 2: scheduled pre-warming 15 min before 10:00 AM ticket drop
    - type: cron
      metadata:
        timezone: America/New_York
        start: "45 9 * * *"
        end: "30 11 * * *"
        desiredReplicas: "60"`,
          },
          {
            label: "Pre-Sale Compute Topology",
            language: "architecture",
            title: "presale-cloud-topology",
            variant: "default",
            snippet: `Global Users -> DNS -> CDN + DDoS/WAF + Edge Function (Virtual Waiting Room Token)
                         |-> Reverse Proxy / API Gateway (JWT + Token Bucket)
                         |-> Kubernetes Stateless Services (Service Discovery + Pre-Warmed HPA)
                               |-> Redis Cluster (Cache-Aside + Pub-Sub + 10-min Seat Hold)
                               |-> Sharded SQL Primary (ACID Orders + Idempotency Keys)
                               |-> Kafka -> Serverless Workers -> S3 Presigned Ticket PDF`,
          },
        ],
      },
    ],
    glossary: [
      { term: "Readiness vs Liveness Probe", definition: "Readiness controls whether a pod receives traffic; Liveness triggers a container restart if unhealthy." },
      { term: "Service Discovery", definition: "Dynamic registry (CoreDNS/Consul/mesh) mapping logical service names to healthy ephemeral pod IPs." },
      { term: "KEDA", definition: "Kubernetes Event-Driven Autoscaling—scales pods based on Kafka lag, SQS depth, or HTTP RPS." },
      { term: "Edge Function", definition: "Lightweight sandboxed function running in global CDN PoPs close to users with single-digit ms latency." },
    ],
    interviewScript:
      "\"I'll run core APIs and WebSocket gateways as Docker containers on Kubernetes across multiple AZs using readiness probes and CoreDNS service discovery. Rather than relying on slow reactive CPU autoscaling for a 10:00 AM ticket drop, we'll pre-warm pods ahead of launch, front traffic with an Edge Function virtual waiting room, and offload bursty PDF/webhook jobs to Serverless functions.\"",
    interviewPitfalls: [
      "Relying solely on reactive CPU autoscaling for a scheduled 10:00 AM ticket drop—pods take 30–90s to spin up while the system melts in the first 5 seconds.",
      "Hardcoding microservice IPs instead of using service discovery with readiness-probe health checks.",
      "Putting long-running stateful WebSocket connections on short-lived serverless functions instead of persistent container pools.",
    ],
    quickCheck: [
      {
        question:
          "Why is reactive CPU-based autoscaling alone insufficient for a scheduled viral concert ticket drop?",
        options: [
          "Kubernetes cannot monitor CPU usage",
          "Traffic spikes 100x in seconds, faster than container provisioning and warmup, so you need scheduled pre-warming plus edge waiting rooms",
          "CPU usage never increases during HTTP traffic",
          "Service discovery disables autoscaling",
        ],
        correctIndex: 1,
        explanation:
          "Spinning up new pods and warming JIT/connection pools takes tens of seconds; pre-warming capacity and smoothing bursts with an edge virtual waiting room prevents instant overload.",
      },
      {
        question:
          "What is the difference between a Kubernetes Readiness Probe and a Liveness Probe?",
        options: [
          "Readiness removes an unready pod from load balancer rotation; Liveness restarts a stuck/deadlocked container",
          "They are identical aliases",
          "Liveness only runs during Docker build",
          "Readiness deletes the pod's persistent database volume",
        ],
        correctIndex: 0,
        explanation:
          "Failing readiness stops traffic temporarily (e.g., during warmup or brief overload), whereas failing liveness instructs kubelet to restart the container.",
      },
    ],
    linkedQuestionId: "sd-int-ticket-booking",
    references: [
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
      { label: "binhnguyennus/awesome-scalability", url: "https://github.com/binhnguyennus/awesome-scalability" },
    ],
  },

  // ===================== LESSON 13 =====================
  {
    id: "lesson-sd-adv-storage-media-engines",
    track: "system-design",
    level: "advanced",
    category: "Scale & AI/ML",
    order: 13,
    title: "Storage Engines (LSM vs B-Tree), Video Streaming & Web Crawlers",
    subtitle: "WAL/MemTable/SSTable, quorum math (W+R>N), DAG video transcoding (HLS/DASH) & polite URL frontiers",
    readMinutes: 10,
    summary:
      "Staff-level interviews regularly drill beneath APIs into disk storage engines, tunable quorum math, global video transcoding pipelines, and planet-scale web crawlers.",
    learningObjectives: [
      "Contrast B-Tree vs LSM-Tree storage engines (WAL, MemTable, SSTables, compaction, Bloom filters).",
      "Calculate Dynamo-style Quorum Consistency (`N, W, R` with `W + R > N`) and explain conflict resolution.",
      "Trace a YouTube/Netflix video pipeline from chunked S3 upload to parallel DAG transcoding and HLS/DASH CDN streaming.",
      "Design a polite, distributed Web Crawler with a two-tier URL Frontier, DNS cache, and SimHash deduplication.",
    ],
    intuition: {
      title: "Why LSM-Trees Write Like a Journal While B-Trees Update a Binder",
      body: "Updating a B-Tree is like opening a sorted 3-ring binder to the exact page, erasing a line, and rewriting it (fast to read, slower random writes). An LSM-Tree is like scribbling new notes rapidly at the end of a notebook (blazing-fast sequential writes), and periodically copying and sorting pages into neat archive volumes (compaction).",
    },
    keyTakeaways: [
      "B-Trees (PostgreSQL/MySQL) update fixed pages in place for predictable reads; LSM-Trees (RocksDB/Cassandra) append to a WAL + MemTable and flush immutable SSTables for huge write throughput.",
      "In Dynamo-style KV stores, `W + R > N` (e.g., `N=3, W=2, R=2`) guarantees at least one overlapping replica holds the latest write; Vector Clocks detect concurrent conflicts.",
      "Video platforms split uploaded videos into GOP chunks, transcode resolutions in parallel via a DAG into HLS/DASH segments, and push viral videos to edge CDN PoPs.",
      "Web Crawlers separate priority queues (freshness) from per-host politeness queues (avoiding DoS-ing one domain), cache DNS locally, and deduplicate with Bloom Filters + SimHash.",
    ],
    sections: [
      {
        heading: "1. B-Tree vs LSM-Tree & Tunable Quorum Math",
        body: "Understanding storage internals explains WHY PostgreSQL shines on transactional OLTP while Cassandra/RocksDB shine on 500k writes/sec chat logs and telemetry.",
        table: {
          caption: "B-Tree vs LSM-Tree Storage Engines",
          headers: ["Dimension", "B-Tree (PostgreSQL / InnoDB)", "LSM-Tree (Cassandra / RocksDB)"],
          rows: [
            ["Write Path", "WAL + random in-place 4–16KB page update", "Sequential WAL append + in-memory MemTable -> immutable SSTables"],
            ["Write Throughput", "Moderate (random disk I/O + page splits)", "Very High (pure sequential disk appends)"],
            ["Read Path", "Predictable O(log n) single tree traversal", "Checks MemTable + multiple SSTables (accelerated by Bloom Filters)"],
            ["Maintenance", "Minimal background I/O", "Periodic compaction merges SSTables (can cause latency spikes)"],
          ],
        },
        callout: {
          type: "example",
          title: "Worked Quorum Math (N = 3 Replicas)",
          body: "Strong Overlap (`W=2, R=2`): `2 + 2 > 3`, so reads always overlap at least 1 up-to-date replica (tolerates 1 node down). Fast Writes (`W=1, R=3`): low write latency, slow reads. Fast Reads (`W=3, R=1`): fast reads, writes fail if any node is down.",
        },
      },
      {
        heading: "2. Video Transcoding DAG (YouTube/Netflix) & Polite Web Crawlers",
        body: "Encoding a 1-hour 4K video serially takes hours. Splitting it into independent Group-of-Pictures (GOP) segments lets 50 workers transcode 1080p/720p/480p renditions simultaneously in minutes, generating HLS/MPEG-DASH manifests so mobile players adapt bitrate smoothly mid-playback.\n\nFor a **Distributed Web Crawler** (1B pages/month), follow this polite pipeline:",
        steps: [
          "Priority Router (Front Queues): Ranks seed URLs by freshness/PageRank so news sites crawl more often than static blogs.",
          "Politeness Router (Back Queues): Maps every URL by hostname so only ONE worker crawls `example.com` at a time with a polite delay timer (respecting `robots.txt`).",
          "Local DNS Cache & Fetcher: Resolves domains from a local resolver cache to avoid DNS bottlenecks across thousands of workers.",
          "Deduplication: Bloom Filter + partitioned URL-seen store skips already-crawled URLs; SimHash fingerprints skip near-duplicate web pages.",
        ],
        codeTabs: [
          {
            label: "Java: LSM-Tree WAL + MemTable Write Path",
            language: "java",
            title: "MiniLsmEngine.java",
            variant: "production",
            snippet: `public class MiniLsmEngine {
  private final BufferedWriter wal; // Append-only sequential disk log (crash durability)
  private final ConcurrentSkipListMap<String, String> memTable = new ConcurrentSkipListMap<>();
  private static final int FLUSH_THRESHOLD = 10_000;

  // O(log M) RAM insert + sequential WAL append (no random B-Tree page seeks!)
  public synchronized void put(String key, String value) throws IOException {
    wal.write(key + "\\t" + value + "\\n");
    wal.flush();
    memTable.put(key, value);

    if (memTable.size() >= FLUSH_THRESHOLD) {
      flushToImmutableSsTable(new TreeMap<>(memTable)); // Async background compaction merges levels
      memTable.clear();
    }
  }

  // Read path: MemTable -> Bloom Filter check per SSTable -> Disk only if Bloom says "maybe"
  public Optional<String> get(String key) {
    String inMem = memTable.get(key);
    if (inMem != null) return Optional.of(inMem);
    return searchSsTablesWithBloomFilter(key);
  }
}`,
          },
          {
            label: "LSM & Video Transcoding Flow",
            language: "architecture",
            title: "lsm-video-flow",
            variant: "default",
            snippet: `LSM Write Path:  PUT(k,v) -> Append WAL -> MemTable -> Flush SSTable -> Async Compaction
Video Pipeline:  Resumable S3 Upload -> Split GOPs -> Parallel Transcode DAG -> HLS/DASH -> Edge CDN`,
          },
        ],
      },
    ],
    glossary: [
      { term: "WAL (Write-Ahead Log)", definition: "Append-only disk log written before modifying in-memory state so crashes never lose committed writes." },
      { term: "SSTable", definition: "Sorted String Table—immutable, sorted key-value file flushed from an LSM-Tree's MemTable." },
      { term: "Adaptive Bitrate (HLS/DASH)", definition: "Streaming protocol serving 2–6s video chunks in multiple bitrates so players adapt to network speed." },
      { term: "SimHash", definition: "Locality-sensitive hash producing similar fingerprints for near-duplicate web pages." },
    ],
    interviewScript:
      "\"For our distributed KV store, I'll partition keys via consistent hashing with virtual nodes, replicate `N=3` with tunable quorums (`W=2, R=2` for strong overlap), use Gossip + Merkle Trees for repair, and back each node with an LSM-Tree (WAL + MemTable + SSTables + Bloom Filters) for high sequential write throughput.\"",
    interviewPitfalls: [
      "Ignoring compaction write/read amplification when recommending LSM-Tree stores for read-heavy workloads.",
      "Routing raw gigabyte video uploads through stateless API servers instead of resumable direct-to-S3 multipart uploads.",
    ],
    quickCheck: [
      {
        question:
          "Why do write-heavy databases like Cassandra and RocksDB use LSM-Trees instead of B-Trees?",
        options: [
          "LSM-Trees do not need disk storage",
          "They convert random writes into fast sequential appends (WAL + MemTable flushes), dramatically increasing write throughput",
          "B-Trees cannot support primary keys",
          "LSM-Trees guarantee zero background compaction overhead",
        ],
        correctIndex: 1,
        explanation:
          "Sequential appends to a WAL and in-memory MemTable avoid expensive random in-place disk page updates required by B-Trees.",
      },
      {
        question:
          "In a Dynamo-style store with N=3 replicas, which (W, R) quorum setting guarantees read-write overlap while still tolerating 1 node failure for both reads and writes?",
        options: [
          "W = 1, R = 1",
          "W = 2, R = 2",
          "W = 3, R = 1",
          "W = 1, R = 3",
        ],
        correctIndex: 1,
        explanation:
          "`W=2, R=2` satisfies `W + R > N` (4 > 3) and allows both reads and writes to succeed when 1 of the 3 replicas is down.",
      },
    ],
    linkedQuestionId: "sd-adv-video-streaming",
    references: [
      { label: "donnemartin/system-design-primer", url: "https://github.com/donnemartin/system-design-primer" },
      { label: "ByteByteGoHq/system-design-101", url: "https://github.com/ByteByteGoHq/system-design-101" },
      { label: "InterviewReady/system-design-resources", url: "https://github.com/InterviewReady/system-design-resources" },
    ],
  },

  // ===================== LESSON 14 =====================
  {
    id: "lesson-sd-adv-ml-systems",
    track: "system-design",
    level: "advanced",
    category: "Scale & AI/ML",
    order: 14,
    title: "Production ML Systems Design (Feature Stores to Drift)",
    subtitle: "Framing ML problems, Retrieval -> Ranking funnels, Feature Store parity, Shadow/Canary & Drift",
    readMinutes: 10,
    summary:
      "Inspired by Chip Huyen's ML Systems Design curriculum, learn how to architect end-to-end production ML pipelines—from scoping whether ML is even needed to hitting 150ms latency budgets, preventing training-serving skew, and catching live drift.",
    learningObjectives: [
      "Frame an ML system by connecting business metrics (retention/revenue) to offline metrics (AUC/NDCG@k).",
      "Design a multi-stage Retrieval -> Ranking -> Re-ranking funnel within a strict 150ms latency budget.",
      "Eliminate Training-Serving Skew using a unified Online + Offline Feature Store.",
      "Roll out models safely (Shadow -> Canary -> A/B) and detect Data Drift vs Concept Drift.",
    ],
    intuition: {
      title: "Why Recommendations Work Like a Hiring Funnel",
      body: "A recruiter doesn't spend 1 hour interviewing 10 million applicants. First, a fast keyword/embedding filter narrows 10 million down to 500 strong matches (Candidate Generation). Next, a panel scores those 500 carefully (Heavy Ranking). Finally, the hiring manager ensures team diversity and policy rules (Re-ranking). That's how TikTok, YouTube, and Netflix serve personalized feeds in under 150ms!",
    },
    keyTakeaways: [
      "Always align business metrics (revenue, retention) with offline ML metrics (AUC, NDCG@k) and verify whether a simple heuristic baseline works for v1.",
      "Use a 3-stage funnel for <150ms feeds: Candidate Generation (Two-Tower + ANN: 10M -> 500) -> Deep Ranking (500 -> 50) -> Business/Diversity Re-ranking (50 -> 20).",
      "Prevent Training-Serving Skew with a unified Feature Store (offline Parquet/warehouse for training + online Redis/DynamoDB for serving backed by shared transformations).",
      "Deploy via Shadow Mode -> Canary -> A/B experiments, and monitor Data Drift (input shifts) vs Concept Drift (behavior/label shifts).",
    ],
    sections: [
      {
        heading: "1. The 150ms Multi-Stage Serving Funnel",
        body: "Scoring 10 million items with a deep neural network per request would take minutes. Split serving into fast progressive narrowing stages with explicit latency budgets:",
        table: {
          caption: "Real-Time Feed Recommendation Latency Budget (<150ms)",
          headers: ["Stage", "Volume", "Latency Budget", "Technique"],
          rows: [
            ["1. Candidate Generation (Retrieval)", "10M → 500 items", "~20 ms", "Two-Tower embeddings + ANN vector search (FAISS/HNSW) + popularity/following sources"],
            ["2. Feature Hydration", "500 items", "~15 ms", "Batch-fetch user/item/session features from Online Feature Store (Redis)"],
            ["3. Heavy Ranking", "500 → 50 items", "~50 ms", "Deep multi-task neural net / GBDT predicting P(click), P(watch_time), P(like)"],
            ["4. Business Re-Ranking", "50 → 20 items", "~15 ms", "Diversity rules, deduplication, cold-start exploration, safety filters"],
          ],
        },
        codeTabs: [
          {
            label: "Python: 150ms Two-Stage Retrieval & Ranker",
            language: "python",
            title: "recommender_pipeline.py",
            variant: "production",
            snippet: `async def serve_feed(user_id: str, limit: int = 20) -> list[dict]:
    # Stage 1 (~20ms): Two-Tower ANN narrows 10M items -> 500 candidates
    user_vec = await user_tower.encode(user_id)
    candidate_ids = await ann_index.search(user_vec, top_k=500)

    # Stage 2 (~15ms): Batch-hydrate parity-guaranteed features from Online Feature Store
    features = await feature_store.get_online_features(
        entity_keys=[("user", user_id), *[("item", cid) for cid in candidate_ids]],
        feature_refs=["user_ctr_7d", "item_watch_ratio_24h", "session_topic_affinity"],
    )

    # Stage 3 (~50ms): Heavy Ranker with strict timeout + heuristic popularity fallback
    try:
        scores = await asyncio.wait_for(ranker_client.score_batch(features), timeout=0.065)
    except asyncio.TimeoutError:
        return await popular_fallback_feed(user_id, limit)

    # Stage 4 (~15ms): Diversity & business-policy re-ranking (max 2 items per creator)
    return apply_diversity_and_safety_rules(candidate_ids, scores, limit=limit)`,
          },
          {
            label: "150ms Serving Funnel",
            language: "architecture",
            title: "ml-serving-funnel",
            variant: "default",
            snippet: `Online Request (<150ms):
  User -> Retrieval (Two-Tower + ANN) -> Feature Store (Redis) -> Ranker -> Re-Ranker

Feedback Loop:
  Impressions & Clicks -> Kafka -> Flink (Real-Time Session Features) + Data Lake (Offline Training)`,
          },
        ],
      },
      {
        heading: "2. Feature Store Parity, Safe Rollouts & Drift Monitoring",
        body: "**Training-Serving Skew** is the #1 silent killer of ML systems: a data scientist computes `user_avg_spend_7d` in Python Pandas for training, while a backend engineer re-implements it slightly differently in Java for serving—causing accuracy to collapse in production. A unified **Feature Store** (e.g., Feast/Tecton) defines each feature once and materializes it to both the Offline Store (for point-in-time training joins) and Online Store (for <15ms serving).\n\nRoll out new models safely and watch for degradation:",
        table: {
          caption: "ML Deployment Patterns & Drift Types",
          headers: ["Concept", "How It Works", "What It Protects Against"],
          rows: [
            ["Shadow Mode", "New model scores live requests silently; users still see old model", "Catches latency spikes, crashes, and wild score distributions with zero user risk"],
            ["Canary -> A/B Test", "Route 1% -> 5% -> 50% of users and compare online CTR/retention + guardrails", "Verifies real business lift before full rollout"],
            ["Data Drift", "Input feature distribution changes (e.g., broken sensor or holiday traffic)", "Detected via PSI / KS-test on live feature histograms"],
            ["Concept Drift", "Input-to-label relationship shifts (e.g., sudden viral trend changes user taste)", "Detected via delayed online accuracy / CTR drop -> triggers retraining"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Training-Serving Skew", definition: "Discrepancy between feature values or distributions seen during offline training vs live online serving." },
      { term: "Two-Tower Model", definition: "Neural architecture encoding users and items into separate vectors so top-k matches are found via fast ANN search." },
      { term: "Data vs Concept Drift", definition: "Data drift = inputs change; Concept drift = the real-world relationship between inputs and outcomes changes." },
      { term: "Cold Start", definition: "Difficulty recommending for brand-new users or items with zero interaction history (solved with content features + exploration)." },
    ],
    interviewScript:
      "\"I'll map business retention to offline NDCG@k and online CTR, and stay under 150ms with a 3-stage funnel: Two-Tower ANN retrieval (10M to 500), Online Feature Store hydration backed by shared offline/online transformations to prevent training-serving skew, a multi-task deep ranker, and a diversity re-ranker. We'll roll out via Shadow Mode -> A/B test with a heuristic fallback and monitor both data and concept drift.\"",
    interviewPitfalls: [
      "Jumping straight into model architecture (Transformers vs GBDTs) without framing the problem, latency budget, or offline-to-online metric mapping.",
      "Computing features differently in Python training notebooks versus Java/Go serving code, introducing silent training-serving skew.",
      "Forgetting a heuristic fallback when the ML ranker times out or returns degraded predictions.",
    ],
    quickCheck: [
      {
        question:
          "Why do production recommendation systems separate Candidate Generation (Retrieval) from Heavy Ranking?",
        options: [
          "Because Feature Stores cannot serve more than 10 users",
          "Running a heavy ranking model across millions of items violates latency SLAs, so fast ANN retrieval narrows millions down to a few hundred candidates first",
          "Heavy rankers only work on SQL databases",
          "Retrieval eliminates the need for A/B testing",
        ],
        correctIndex: 1,
        explanation:
          "The multi-stage funnel balances recall and precision within strict latency budgets by using fast embedding retrieval before expensive scoring.",
      },
      {
        question:
          "What is the primary purpose of a unified Online + Offline Feature Store?",
        options: [
          "To eliminate training-serving skew by sharing feature definitions between offline training datasets and low-latency online serving",
          "To replace HTTPS encryption",
          "To compress video files into HLS chunks",
          "To eliminate the need for model evaluation",
        ],
        correctIndex: 0,
        explanation:
          "Computing features from one shared definition ensures the model sees identical feature semantics in production as it did during training.",
      },
    ],
    linkedQuestionId: "sd-adv-ml-recommender",
    references: [
      { label: "chiphuyen/machine-learning-systems-design", url: "https://github.com/chiphuyen/machine-learning-systems-design" },
      { label: "binhnguyennus/awesome-scalability", url: "https://github.com/binhnguyennus/awesome-scalability" },
    ],
  },

  // ===================== LESSON 15 =====================
  {
    id: "lesson-sd-adv-llm-rag-systems",
    track: "system-design",
    level: "advanced",
    category: "Scale & AI/ML",
    order: 15,
    title: "LLM Serving & Enterprise RAG Systems at Scale",
    subtitle: "Hybrid BM25 + Vector search, ACL pre-filtering, semantic caching, vLLM batching & evals",
    readMinutes: 10,
    summary:
      "Modern system design interviews increasingly test AI-native infrastructure: building accurate, low-latency, permission-safe Retrieval-Augmented Generation (RAG) and GPU-efficient LLM serving layers.",
    learningObjectives: [
      "Design an incremental ingestion pipeline with structure-aware chunking and ACL metadata.",
      "Explain why Hybrid Search (BM25 + Vector HNSW + RRF) + Cross-Encoder Reranking beats naive vector search.",
      "Enforce document-level RBAC/ACL permissions safely via Pre-Filtering inside the retrieval index.",
      "Optimize GPU cost & Time-To-First-Token (TTFT) with Semantic Caching, vLLM Continuous Batching, SSE streaming, and automated Evals.",
    ],
    intuition: {
      title: "Think of Enterprise RAG Like an Open-Book Exam With Security Clearance",
      body: "An LLM without RAG is taking an exam from memory (and guessing when it forgets). RAG gives it an open textbook—Hybrid Search finds the exact right pages (both exact error codes and conceptual matches), ACL Pre-Filtering ensures the student can ONLY open binders they have clearance for, and Citations force it to point to the exact page number.",
    },
    keyTakeaways: [
      "Vector-only search misses exact identifiers (error codes, SKUs, names); combine BM25 keyword search + dense Vector ANN (HNSW) via Reciprocal Rank Fusion (RRF), then rerank top 50 -> top 6 with a cross-encoder.",
      "In multi-tenant enterprise RAG, enforce document-level RBAC/ACL permissions as pre-filters inside the retrieval index—never post-filter after fetching top-k.",
      "Cut GPU cost and TTFT using Semantic Caching, Prompt Prefix Caching, Model Routing (fast vs frontier model), SSE token streaming, and vLLM Continuous Batching / PagedAttention.",
      "Guard production quality with PII/prompt-injection guardrails and automated offline/online evals (Recall@k, Faithfulness/Groundedness, Citation Accuracy).",
    ],
    sections: [
      {
        heading: "1. End-to-End Permission-Safe RAG Query Flow",
        body: "Walk through every step of an enterprise RAG query over 50M internal documents:",
        steps: [
          "Input Guardrail & Semantic Cache: Check for PII/prompt injection, then query a Redis Vector Semantic Cache (if a near-identical question was answered for the same ACL scope, return in <50ms at $0 GPU cost).",
          "Hybrid Retrieval with ACL Pre-Filtering: Run BM25 lexical search + Vector HNSW search in parallel, filtering strictly by `tenant_id` and `user_acl_groups` BEFORE computing top-k matches.",
          "Fusion & Cross-Encoder Reranking: Merge BM25 and Vector rankings with Reciprocal Rank Fusion (RRF), then score the top 50 chunks with a high-precision cross-encoder to keep the top 5–8 chunks.",
          "Model Routing & SSE Streaming: Route simple lookups to a fast lightweight model and complex synthesis to a frontier model; stream tokens via SSE so Time-To-First-Token (TTFT) stays under 1.5s.",
          "Citation Verification & Async Evals: Ensure every claim maps to a retrieved chunk ID and log sampled traces to an automated LLM-as-a-judge evaluation pipeline.",
        ],
        codeTabs: [
          {
            label: "SQL: ACL Pre-Filtered Hybrid RRF (pgvector)",
            language: "sql",
            title: "hybrid-acl-rrf-search.sql",
            variant: "production",
            snippet: `-- Enforce tenant & ACL group pre-filtering BEFORE top-k ranking, then fuse via RRF (k=60)
WITH lexical AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY ts_rank_cd(tsv, plainto_tsquery(:q)) DESC) AS r_bm25
  FROM doc_chunks
  WHERE tenant_id = :tenant AND acl_groups && :user_groups::text[]
    AND tsv @@ plainto_tsquery(:q)
  LIMIT 50
),
semantic AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY embedding <=> :query_vec::vector) AS r_vec
  FROM doc_chunks
  WHERE tenant_id = :tenant AND acl_groups && :user_groups::text[]
  LIMIT 50
)
SELECT COALESCE(l.id, s.id) AS chunk_id,
       COALESCE(1.0 / (60 + l.r_bm25), 0.0) + COALESCE(1.0 / (60 + s.r_vec), 0.0) AS rrf_score
FROM lexical l
FULL OUTER JOIN semantic s ON l.id = s.id
ORDER BY rrf_score DESC
LIMIT 20;`,
          },
          {
            label: "Permission-Safe RAG Flow",
            language: "architecture",
            title: "enterprise-rag-flow",
            variant: "default",
            snippet: `Query -> Guardrails (PII / Injection) -> Semantic Cache (Redis Vector)
           | (miss) -> Hybrid Retrieval (BM25 + HNSW with ACL Pre-Filter)
           |        -> Cross-Encoder Reranker (Top 50 -> Top 6 Chunks)
           |        -> Model Router -> LLM Serving (vLLM Continuous Batching + SSE Stream)
           |        -> Citation Verifier + Async Eval Telemetry`,
          },
        ],
      },
      {
        heading: "2. LLM Serving Economics & Evaluation Metrics",
        body: "Unlike standard web APIs, LLM inference is dominated by GPU memory bandwidth (KV-cache size scales with prompt + output tokens). Enforcing both Requests-Per-Minute (RPM) and Tokens-Per-Minute (TPM) limits per tenant prevents one long-context user from starving a GPU cluster.",
        table: {
          caption: "Core RAG & LLM Serving Metrics to Mention in Interviews",
          headers: ["Metric", "Layer", "What It Measures"],
          rows: [
            ["Recall@k / MRR", "Retrieval", "Did our hybrid retriever actually find the relevant document chunks in top-k?"],
            ["Faithfulness / Groundedness", "Generation", "Are all claims in the LLM answer supported by the retrieved chunks (no hallucination)?"],
            ["TTFT (Time-To-First-Token)", "Serving Latency", "How fast the user sees the first streamed token (driven by retrieval + prefill)"],
            ["TPOT / Tokens per Sec", "Serving Throughput", "Decode speed per user; optimized via vLLM continuous batching & PagedAttention"],
          ],
        },
        callout: {
          type: "warning",
          title: "Why Post-Filtering ACLs Is a Critical Bug",
          body: "If you fetch top-5 chunks globally and THEN discard unauthorized docs, an intern asking about 'Q4 Roadmap' might hit 5 executive-only docs, discard all 5, and get 'No information found'—even though an authorized public roadmap exists at rank #6!",
        },
      },
    ],
    glossary: [
      { term: "RRF (Reciprocal Rank Fusion)", definition: "Simple, effective formula combining ranked lists from BM25 keyword search and dense Vector search." },
      { term: "TTFT", definition: "Time-To-First-Token—the latency from sending a prompt until the first streamed token reaches the user." },
      { term: "Continuous Batching (vLLM)", definition: "Iteration-level GPU batching that swaps finished sequences out immediately so short prompts don't wait for long ones." },
      { term: "Faithfulness", definition: "Evaluation metric verifying every statement in a RAG answer is grounded in the retrieved context." },
    ],
    interviewScript:
      "\"I'll build an incremental structure-aware chunking pipeline tagging every chunk with tenant and ACL metadata. At query time, we check a scoped semantic cache, run hybrid BM25 + HNSW search with mandatory ACL pre-filtering, rerank top 50 to top 6 via a cross-encoder, stream tokens over SSE from a vLLM continuous-batching cluster with TPM/RPM rate limits, and continuously measure Recall@k and Faithfulness.\"",
    interviewPitfalls: [
      "Post-filtering document ACL permissions after fetching top-5 vector matches—can leave the user with 0 allowed chunks even when authorized docs exist.",
      "Using fixed 500-character naive splits that slice tables or code blocks in half and destroy retrieval quality.",
      "Deploying a RAG system with no automated retrieval (Recall@k) or faithfulness evaluation suite.",
    ],
    quickCheck: [
      {
        question:
          "Why must enterprise RAG systems apply document ACL/RBAC filters as pre-filters during retrieval rather than post-filtering after fetching top-k chunks?",
        options: [
          "Pre-filtering eliminates the need for embeddings",
          "Post-filtering can discard all top-k results if the user lacks access to them, causing empty answers and risking data-leakage bugs",
          "Vector databases do not support metadata",
          "Post-filtering disables SSE token streaming",
        ],
        correctIndex: 1,
        explanation:
          "Enforcing tenant and ACL filters inside the index ensures the top-k candidates returned are strictly documents the caller is authorized to read.",
      },
      {
        question:
          "Why does Hybrid Search (BM25 + dense Vector search) outperform pure vector search in technical enterprise RAG?",
        options: [
          "Dense vectors cannot run on GPUs",
          "BM25 excels at exact lexical matches (error codes, SKUs, API names) while dense vectors capture semantic meaning—combining both maximizes recall",
          "Hybrid search eliminates the need for chunking",
          "BM25 removes the need for ACL security",
        ],
        correctIndex: 1,
        explanation:
          "Combining lexical and semantic retrieval catches both exact identifiers and conceptual paraphrases.",
      },
    ],
    linkedQuestionId: "sd-adv-rag-platform",
    references: [
      { label: "systemdesign42/system-design-academy", url: "https://github.com/systemdesign42/system-design-academy" },
      { label: "chiphuyen/machine-learning-systems-design", url: "https://github.com/chiphuyen/machine-learning-systems-design" },
    ],
  },
];
