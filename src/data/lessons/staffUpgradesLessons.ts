import type { Lesson } from "../lessons";

export const STAFF_UPGRADES_LESSONS: Lesson[] = [
  {
    id: "lesson-js-staff-jpa-hikari-locking",
    track: "java-spring",
    level: "advanced",
    order: 7,
    title: "High-Performance JPA, HikariCP Pool Sizing & Database Locking at Scale",
    subtitle:
      "Vlad Mihalcea patterns: disabling OSIV, HikariCP sizing formula, optimistic vs. pessimistic locks, and batching",
    readMinutes: 11,
    summary:
      "Most Spring Boot outages under load are not CPU-bound—they are database connection pool exhaustion, hidden N+1 queries, long transactions holding row locks, or misconfigured Hibernate flush/batch behavior. Mastering Vlad Mihalcea's high-performance persistence patterns is pure gold in Senior/Staff Java rounds.",
    learningObjectives: [
      "Size HikariCP pools scientifically using Little's Law & the PostgreSQL/Hikari formula instead of blindly setting pool size to 200",
      "Explain why `spring.jpa.open-in-view=false` is mandatory for high-throughput production Spring Boot services",
      "Choose cleanly between Optimistic Locking (`@Version`), Pessimistic Locking (`SELECT FOR UPDATE` / `SKIP LOCKED`), and atomic SQL updates",
      "Eliminate Hibernate write bottlenecks via JDBC batching, `SEQUENCE` IDs (vs `IDENTITY`), and read-only DTO projections",
    ],
    intuition: {
      title: "A Huge Database Connection Pool Makes Contention Worse, Not Better",
      body: "PostgreSQL and MySQL have finite CPU cores and disk IOPS. Opening 200 concurrent DB connections per pod across 20 pods (4,000 connections!) causes massive context switching and lock thrashing. Keeping pools small (e.g., 10–20 connections) and transactions ultra-short (never calling external HTTP inside `@Transactional`) multiplies throughput.",
    },
    keyTakeaways: [
      "HikariCP sizing rule of thumb: `connections = (core_count * 2) + effective_spindle_count` on the DB server, divided across application pods—backed by real load testing and PgBouncer when pod count is high.",
      "ALWAYS set `spring.jpa.open-in-view: false` in production: OSIV keeps a DB connection checked out during JSON serialization and external template rendering, starving HikariCP under traffic spikes.",
      "Never execute remote HTTP calls, Kafka waits, or LLM calls inside a `@Transactional` method—split into: (1) load & mark PENDING in short tx, (2) execute remote call outside tx, (3) commit final state in second short tx.",
      "Use `@Version` optimistic locking for low-contention read-modify-write, `PESSIMISTIC_WRITE` (`FOR UPDATE`) or atomic `UPDATE ... WHERE balance >= :amt` for high-contention financial rows, and `FOR UPDATE SKIP LOCKED` for DB-backed job queues.",
    ],
    sections: [
      {
        heading: "1. Locking & Concurrency Strategy Comparison",
        body: "Select the exact database concurrency primitive based on contention profile and business invariants:",
        table: {
          caption: "JPA / SQL Concurrency Strategies in Production",
          headers: ["Strategy", "SQL / JPA Mechanism", "Best Fit", "Failure Mode / Watch-out"],
          rows: [
            [
              "Optimistic Locking",
              "`@Version` column + `UPDATE ... WHERE id=? AND version=?`",
              "Low-to-medium contention edits (profiles, catalog, configs)",
              "High retry storm (`OptimisticLockException`) on hot rows",
            ],
            [
              "Pessimistic Row Lock",
              "`@Lock(PESSIMISTIC_WRITE)` -> `SELECT ... FOR UPDATE`",
              "High-contention inventory/wallet updates",
              "Deadlocks if lock acquisition order isn't deterministic; always set `lock.timeout`",
            ],
            [
              "Atomic Conditional SQL",
              "`UPDATE accounts SET balance = balance - :amt WHERE id = :id AND balance >= :amt`",
              "Ultra-high-throughput counters, quotas, balances",
              "Bypasses Hibernate 1st-level cache—clear/refresh persistence context if needed",
            ],
            [
              "Skip Locked Queue",
              "`SELECT ... FROM outbox WHERE status='NEW' ORDER BY id LIMIT 50 FOR UPDATE SKIP LOCKED`",
              "Concurrent Outbox relay or worker polling without lock contention",
              "Requires index on `(status, id)` to avoid full table scans",
            ],
          ],
        },
      },
      {
        heading: "2. Production Spring Boot JPA, HikariCP & Locking Hardening",
        body: "Combine Staff-level `application.yml` connection-pool hardening with `SEQUENCE` batching and high-contention locking (`@Version` vs. `FOR UPDATE SKIP LOCKED`):",
        codeTabs: [
          {
            label: "application.yml (HikariCP + Batching)",
            language: "yaml",
            title: "application.yml",
            variant: "production",
            snippet: `spring:
  datasource:
    hikari:
      maximum-pool-size: 16           # Sized to DB capacity, NOT Tomcat max threads
      connection-timeout: 3000        # Fail fast (3s) instead of hanging threads for 30s
      leak-detection-threshold: 10000 # Log stack trace if connection held > 10s
  jpa:
    open-in-view: false               # CRITICAL: release DB connection after @Transactional
    properties:
      hibernate:
        jdbc.batch_size: 50
        order_inserts: true
        order_updates: true
        query.fail_on_pagination_over_collection_fetch: true`,
          },
          {
            label: "Java: SEQUENCE Entity & SKIP LOCKED",
            language: "java",
            title: "OutboxAndWalletRepository.java",
            variant: "default",
            snippet: `@Entity
public class LedgerEntry {
  @Id
  @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "ledger_seq")
  @SequenceGenerator(name = "ledger_seq", sequenceName = "ledger_id_seq", allocationSize = 50)
  private Long id; // Enables 50-row JDBC batching!

  @Version
  private Long version; // Optimistic lock for low-contention updates
}

public interface OutboxRepository extends JpaRepository<OutboxRow, Long> {
  // Concurrent worker pods claim disjoint batches with zero lock contention
  @Query(value = """
      SELECT * FROM outbox_events
      WHERE status = 'NEW'
      ORDER BY id
      LIMIT :batchSize
      FOR UPDATE SKIP LOCKED
      """, nativeQuery = true)
  List<OutboxRow> claimNextBatch(@Param("batchSize") int batchSize);
}`,
          },
        ],
        callout: {
          type: "warning",
          title: "Why `GenerationType.IDENTITY` Silently Disables Hibernate JDBC Batching",
          body: "With `IDENTITY`, Hibernate must execute every `INSERT` immediately to read the generated auto-increment ID before continuing. Switching to `GenerationType.SEQUENCE` with `allocationSize = 50` (pooled optimizer) lets Hibernate batch 50 inserts in a single network round-trip.",
        },
      },
    ],
    glossary: [
      {
        term: "OSIV (`open-in-view`)",
        definition:
          "Spring Boot default (`true`) that keeps the Hibernate Session and JDBC connection open through the entire controller & JSON serialization phase—always disable in production.",
      },
      {
        term: "`FOR UPDATE SKIP LOCKED`",
        definition:
          "PostgreSQL/MySQL row-locking clause that skips already-locked rows so parallel worker pods drain DB queues without blocking each other.",
      },
      {
        term: "Optimistic Locking (`@Version`)",
        definition:
          "Conflict detection appending `AND version = ?` to `UPDATE` statements; throws `OptimisticLockException` if another transaction modified the row first.",
      },
      {
        term: "Pooled `SEQUENCE` Allocation",
        definition:
          "Pre-allocating blocks of 50 primary key IDs per sequence call so Hibernate can batch `INSERT` statements in one JDBC round-trip.",
      },
    ],
    interviewScript:
      "When diagnosing Spring Boot throughput collapses, I check three persistence invariants first: disabling Open Session in View so connections aren't pinned during serialization, guaranteeing zero external network calls happen inside `@Transactional`, and sizing HikariCP to database capacity with fast connection timeouts and leak detection. For writes, I use `SEQUENCE` IDs with JDBC batching, DTO projections for reads, and pick between optimistic `@Version`, deterministic-order `FOR UPDATE`, or atomic conditional SQL based on row contention.",
    interviewPitfalls: [
      "Cranking `hikari.maximum-pool-size` to 200 to 'fix' connection timeouts—usually worsens DB lock contention and crashes Postgres.",
      "Leaving `spring.jpa.open-in-view` at its default `true` and triggering hidden lazy N+1 queries inside Jackson JSON serialization.",
      "Using `@Transactional(readOnly = true)` without realizing its huge benefit: skipping Hibernate dirty-checking snapshots and enabling read-replica routing.",
    ],
    quickCheck: [
      {
        question:
          "Why does setting `spring.jpa.open-in-view: false` prevent HikariCP pool exhaustion under slow clients or downstream API calls?",
        options: [
          "It disables SQL transactions completely",
          "It ensures the Hibernate Session and JDBC connection are released immediately when the `@Transactional` service method finishes, rather than staying open across the entire HTTP controller/serialization phase",
          "It doubles the number of Postgres CPU cores",
          "It caches all entities in Redis",
        ],
        correctIndex: 1,
        explanation:
          "With OSIV enabled (the Spring Boot default), a JDBC connection can remain checked out until the entire HTTP response finishes rendering—starving the pool during latency spikes.",
      },
      {
        question:
          "Why does using `GenerationType.IDENTITY` prevent Hibernate from batching 50 `INSERT` statements into a single JDBC round-trip?",
        options: [
          "PostgreSQL does not support batching with numeric primary keys",
          "Hibernate must execute each `INSERT` immediately to obtain the database-generated ID before continuing persistence-context tracking",
          "`IDENTITY` disables HikariCP connection pooling",
          "`IDENTITY` forces `SERIALIZABLE` isolation",
        ],
        correctIndex: 1,
        explanation:
          "Unlike `SEQUENCE` (which pre-allocates IDs before flushing), `IDENTITY` only generates an ID during the actual `INSERT`, breaking JDBC batching.",
      },
    ],
    linkedQuestionId: "js-adv-hikari-jpa-locking",
    references: [
      {
        label: "Vlad Mihalcea — High-Performance Java Persistence Blog",
        url: "https://vladmihalcea.com/",
      },
      {
        label: "HikariCP — About Pool Sizing",
        url: "https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing",
      },
    ],
  },
  {
    id: "lesson-js-staff-observability-modulith-springai",
    track: "java-spring",
    level: "advanced",
    order: 8,
    title: "Spring Boot 3.x Observability, Modular Monoliths & Spring AI",
    subtitle:
      "Micrometer + OpenTelemetry tracing, Spring Modulith boundaries, Resilience4j, and enterprise Spring AI integration",
    readMinutes: 10,
    summary:
      "Modern Principal Java architects don't blindly split everything into 50 microservices. They master Modular Monoliths (Spring Modulith), unified Observability (Micrometer Observation API + OpenTelemetry), resilient fault isolation, and clean enterprise LLM integration via Spring AI.",
    learningObjectives: [
      "Explain why Modular Monoliths (Spring Modulith) often beat premature microservices while preserving clean extraction seams",
      "Instrument unified metrics and distributed traces using Spring Boot 3 Micrometer Observation API + OpenTelemetry (OTLP)",
      "Layer Resilience4j patterns (Timeout -> Bulkhead -> CircuitBreaker -> Retry) in the exact production execution order",
      "Architect enterprise LLM & MCP integrations in Java using Spring AI (`ChatClient`, Advisors, Structured Output, VectorStore)",
    ],
    intuition: {
      title: "Modularity Is a Logical Boundary; Microservices Are a Deployment Boundary",
      body: "Premature microservices turn local method calls into distributed failures, network latency, and multi-repo migrations. Spring Modulith enforces strict module encapsulation and transactional event publication inside one deployable unit—giving you microservice discipline without distributed-systems tax until scale demands extraction.",
    },
    keyTakeaways: [
      "Spring Modulith verifies package module boundaries via automated tests (`ApplicationModules.of(App.class).verify()`) and includes a built-in transactional Event Publication Registry (Outbox pattern) for decoupled inter-module communication.",
      "Spring Boot 3 unifies metrics and tracing under Micrometer's `Observation` API: instrument once (`@Observed`), export metrics to Prometheus and W3C TraceContext spans to Jaeger/Tempo/Datadog via OpenTelemetry.",
      "Always place Resilience4j `Retry` INSIDE `CircuitBreaker` (or trip on final failures) with exponential backoff + jitter and strict idempotency—retrying blindly during an outage causes retry storms.",
      "Spring AI brings idiomatic Spring abstractions to GenAI: fluent `ChatClient`, reusable `Advisor` interceptors (RAG, guardrails, memory, observability), Java `record` structured outputs, and native MCP Client/Server starters.",
    ],
    sections: [
      {
        heading: "1. Enterprise Spring AI ChatClient with Advisors & Structured Output",
        body: "Show interviewers how Java/Spring Boot cleanly embeds AI capabilities with type-safe DTOs, observability, and guardrails:",
        code: {
          language: "java",
          snippet: `public record IncidentTriage(String severity, String likelyRootCause, List<String> immediateChecks) {}

@Service
public class IncidentTriageService {
  private final ChatClient chatClient;

  public IncidentTriageService(ChatClient.Builder builder, VectorStore runbookStore) {
    this.chatClient = builder
        .defaultSystem("You are an SRE triage assistant. Cite only retrieved runbooks.")
        .defaultAdvisors(
            new QuestionAnswerAdvisor(runbookStore), // RAG retrieval advisor
            new SimpleLoggerAdvisor()                // Structured prompt/response audit
        )
        .build();
  }

  @Observed(name = "ai.incident.triage")
  public IncidentTriage triage(String alertPayload) {
    return chatClient.prompt()
        .user(alertPayload)
        .call()
        .entity(IncidentTriage.class); // Enforces JSON schema -> Java record
  }
}`,
        },
      },
      {
        heading: "2. Resilience4j Layering Order, Spring Modulith & Golden Signals",
        body: "Combine Timeout, Bulkhead, CircuitBreaker, and Retry carefully so a slow downstream dependency cannot exhaust Tomcat or Virtual Thread pools, while enforcing clean package boundaries with Spring Modulith:",
        steps: [
          "1. TimeLimiter (e.g., 1.5s): bound worst-case wait time per downstream call.",
          "2. Bulkhead (Semaphore or ThreadPool): isolate slow dependency so it can only consume e.g. 20 concurrent permits, protecting unrelated endpoints.",
          "3. CircuitBreaker: fast-fail when error rate > 50% over sliding window, returning degraded fallback immediately.",
          "4. Retry (only for idempotent GET/idempotent POST with jittered backoff): cap at 2 retries and honor retry budgets (<10% extra traffic).",
        ],
        codeTabs: [
          {
            label: "Spring Modulith Boundary Verification",
            language: "java",
            title: "ModularityVerificationTest.java",
            variant: "production",
            snippet: `import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ModularityVerificationTest {
  @Test
  void enforcesStrictModuleBoundaries() {
    // Fails CI if 'billing' imports internal packages of 'orders' or creates cycles!
    ApplicationModules modules = ApplicationModules.of(Application.class);
    modules.verify();
  }
}

// Decoupled transactional handoff between modules (backed by Event Publication Registry):
@ApplicationModuleListener // Runs in new tx after publisher commits; auto-retried on crash
void onOrderCompleted(OrderCompletedEvent event) {
  invoiceService.generateFor(event.orderId());
}`,
          },
          {
            label: "Resilience4j Production Config",
            language: "yaml",
            title: "resilience4j.yml",
            variant: "default",
            snippet: `resilience4j:
  circuitbreaker:
    instances:
      paymentGateway:
        slidingWindowSize: 50
        failureRateThreshold: 50
        waitDurationInOpenState: 15s
        permittedNumberOfCallsInHalfOpenState: 5
  bulkhead:
    instances:
      paymentGateway:
        maxConcurrentCalls: 20
        maxWaitDuration: 100ms
  retry:
    instances:
      paymentGateway:
        maxAttempts: 2
        waitDuration: 200ms
        enableExponentialBackoff: true
        enableRandomizedWait: true`,
          },
        ],
      },
    ],
    glossary: [
      {
        term: "Spring Modulith",
        definition:
          "Spring project enforcing logical module encapsulation inside a single deployable app via automated boundary tests and a transactional Event Publication Registry.",
      },
      {
        term: "Micrometer Observation API",
        definition:
          "Unified Spring Boot 3 instrumentation (`@Observed`) emitting both Prometheus metrics and OpenTelemetry distributed trace spans from one hook.",
      },
      {
        term: "Cardinality Explosion",
        definition:
          "Unbounded Prometheus memory growth caused by placing high-cardinality IDs (`userId`, `orderId`) into metric labels instead of trace attributes.",
      },
      {
        term: "Spring AI `Advisor`",
        definition:
          "Composable interceptor around `ChatClient` calls for cross-cutting RAG retrieval, chat memory, prompt guardrails, and observability.",
      },
    ],
    interviewScript:
      "In Spring Boot 3+, I default to a Spring Modulith architecture with verified package boundaries and transactional module events until team scale or independent scaling truly justifies network splits. Every service ships with Micrometer Observation + OpenTelemetry W3C tracing and layered Resilience4j bulkheads and circuit breakers. When integrating LLMs into Java backends, I use Spring AI's `ChatClient` with reusable Advisors for RAG, guardrails, and observability, mapping responses strictly into immutable Java records.",
    interviewPitfalls: [
      "Configuring infinite or unjittered retries on non-idempotent POST requests—causing duplicate charges and amplifying outages.",
      "Splitting a 10-engineer codebase into 25 microservices with shared databases ('distributed monolith').",
      "Emitting high-cardinality tags (like `userId` or `orderId`) into Micrometer/Prometheus metrics, blowing up time-series cardinality (keep high-cardinality IDs in traces/logs, not metric labels!).",
    ],
    quickCheck: [
      {
        question:
          "Why should you NEVER put a high-cardinality value like `userId` or `requestId` as a Prometheus/Micrometer metric tag?",
        options: [
          "Micrometer only accepts numeric tags",
          "Each unique tag value creates a new time-series in Prometheus, causing severe memory exhaustion and cardinality explosion—high-cardinality IDs belong in OpenTelemetry traces/logs",
          "It breaks Spring Security JWT parsing",
          "It disables garbage collection",
        ],
        correctIndex: 1,
        explanation:
          "Metrics require bounded low-cardinality labels (status, route template, region). Put `userId` and `traceId` on OpenTelemetry span attributes and structured logs.",
      },
      {
        question:
          "How does `@ApplicationModuleListener` in Spring Modulith prevent lost cross-module events if the JVM crashes mid-processing?",
        options: [
          "It requires Apache Kafka for every local method call",
          "It persists the event in a transactional Event Publication Registry within the publisher's DB transaction and replays incomplete events on restart",
          "It keeps all events in a static `HashMap`",
          "It disables database transactions across modules",
        ],
        correctIndex: 1,
        explanation:
          "Spring Modulith implements an in-process Transactional Outbox via its Event Publication Registry, guaranteeing at-least-once delivery across restarts.",
      },
    ],
    linkedQuestionId: "js-adv-modulith-observability-springai",
    references: [
      {
        label: "Spring.io — Spring Boot 3 Observability & Spring AI Docs",
        url: "https://spring.io/projects/spring-ai",
      },
      {
        label: "Reflectoring.io — Production Spring Boot Architecture Guides",
        url: "https://reflectoring.io/",
      },
    ],
  },
  {
    id: "lesson-sd-staff-tradeoffs-migrations",
    track: "system-design",
    level: "advanced",
    category: "Staff+ Strategy",
    order: 19,
    title: "Staff+ System Design Playbook: Ambiguity, Multi-Region & Zero-Downtime Migrations",
    subtitle:
      "Hello Interview + Software Architecture: The Hard Parts — trade-off matrices, cost math, and safe migration strategy",
    readMinutes: 12,
    summary:
      "What separates a Senior (L5) System Design pass from a Staff/Principal (L6/L7) Strong Hire? L5 draws a working scalable diagram. L6/L7 drives ambiguity early, quantifies cost and tail-latency trade-offs, designs multi-region failover honestly, and explains how to migrate a live system without downtime.",
    learningObjectives: [
      "Execute the Staff+ 45-minute pacing blueprint: Ambiguity -> Data Model & Invariants -> Core Architecture -> Deep Dives -> Migration & Cost",
      "Compare Active-Passive vs. Active-Active multi-region architectures across RPO, RTO, write-conflict semantics, and cloud egress cost",
      "Architect zero-downtime live migrations using Strangler Fig, Expand-and-Contract schema changes, Dual-Write + Shadow Read + CDC parity verification",
      "Apply Neal Ford & Mark Richards' trade-off framing ('There are no best practices, only least-worst trade-offs')",
    ],
    intuition: {
      title: "Principal Engineers Design for Day-2 Operations and Live Migration",
      body: "Greenfield diagrams are easy. Real Principal work happens when you must replace a live 50TB database or split a core monolith serving 50k RPS with zero downtime, zero data loss, and an instant rollback lever if anything looks wrong.",
    },
    keyTakeaways: [
      "Drive requirements proactively in minutes 0–7: pin down consistency invariants (where strong consistency is mandatory vs. where eventual consistency buys latency/availability), read/write ratio, p99 SLA, and multi-region compliance (GDPR data residency).",
      "Multi-Region Active-Active is NOT free: cross-region synchronous consensus (Raft/Spanner) adds 60–150ms WAN RTT to every write; asynchronous Active-Active introduces split-brain write conflicts requiring CRDTs, regional home-sharding, or LWW.",
      "Zero-Downtime Database Migration 5-Step Dance: (1) Expand schema (additive nullable column/new store), (2) Dual-Write or CDC backfill (Debezium), (3) Parity verifier comparing old vs new continuously, (4) Dark/Shadow reads -> gradual percentage cutover, (5) Contract legacy store after bake period.",
      "Always call out cost multipliers explicitly: multi-AZ cross-zone traffic, multi-region replication egress, hot-tier NVMe vs cold S3 Parquet tiering, and GPU/LLM token budgets.",
    ],
    sections: [
      {
        heading: "1. Multi-Region Architecture Trade-Off Matrix",
        body: "Use this exact comparison when a Staff+ interviewer asks 'What happens if `us-east-1` goes completely dark?'",
        table: {
          caption: "Multi-Region High Availability & DR Trade-Offs",
          headers: ["Topology", "Write Latency", "RPO / RTO", "Cost & Complexity", "Best Fit"],
          rows: [
            [
              "Active-Passive (Warm Standby)",
              "Low (local primary)",
              "RPO: seconds (async repl) / RTO: 2–5 min",
              "~1.4–1.6x cost; simple single-writer semantics",
              "Most SaaS & FinTech ledgers needing clean strong consistency",
            ],
            [
              "Active-Active (Geo-Pinned / Home Region)",
              "Low (users routed to home region)",
              "RPO: near-zero / RTO: <1 min",
              "~2x cost; requires user->region routing table & GDPR pinning",
              "Global consumer platforms, EU/US data residency compliance",
            ],
            [
              "Active-Active (Global Strong Consensus, e.g. Spanner/Cockroach)",
              "High (WAN quorum RTT: 70–150ms)",
              "RPO: 0 / RTO: <10s automatic",
              "~2.5–3x cost; complex leader placement tuning",
              "Global inventory, identity/auth, cross-region financial settlement",
            ],
          ],
        },
      },
      {
        heading: "2. The 5-Phase Zero-Downtime Live Migration Playbook",
        body: "Drop this playbook at the end of a Staff/Principal design interview—interviewers love seeing execution maturity:",
        steps: [
          "Phase 1 — Expand (Backward-Compatible): Add new tables/services/fields without breaking existing readers or writers.",
          "Phase 2 — Backfill + CDC Sync: Stream live mutations from legacy DB to new store via Debezium CDC while running throttled historical backfill (never peg primary DB IOPS).",
          "Phase 3 — Continuous Parity Audit: Run an async shadow-read comparator logging 100% diff rate until mismatch rate = 0.000% for 72 hours.",
          "Phase 4 — Progressive Traffic Cutover: Flip reads first (1% -> 10% -> 50% -> 100%) behind a feature flag, then switch source-of-truth writes with reverse-CDC enabled for instant rollback.",
          "Phase 5 — Contract: Decommission legacy code and storage only after rollback window expires.",
        ],
        code: {
          language: "java",
          title: "ShadowReadParityComparator.java",
          snippet: `@Service
public class ShadowReadParityComparator {
  private final LegacyOrderRepo legacyRepo;
  private final NewOrderRepo newRepo;
  private final ExecutorService shadowPool;
  private final MeterRegistry metrics;

  // Serves 100% from legacy while asynchronously proving 0.000% diff on the new store
  public OrderDto fetchWithShadowParity(long orderId) {
    OrderDto legacy = legacyRepo.findOrder(orderId);

    CompletableFuture.runAsync(() -> {
      try {
        OrderDto candidate = newRepo.findOrder(orderId);
        boolean match = Objects.equals(legacy, candidate);
        metrics.counter("migration.shadow.parity", "match", String.valueOf(match)).increment();
        if (!match) {
          log.warn("Parity diff for orderId={}: legacy={} vs new={}", orderId, legacy, candidate);
        }
      } catch (Exception ex) {
        metrics.counter("migration.shadow.error").increment();
      }
    }, shadowPool);

    return legacy; // User latency is 100% isolated from shadow store!
  }
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Strangler Fig Pattern",
        definition:
          "Incrementally routing traffic from a legacy system to a new service slice-by-slice until the legacy system can be safely retired.",
      },
      {
        term: "Shadow-Read Parity Audit",
        definition:
          "Asynchronously reading the new data store alongside live legacy reads and logging diff rates until 100% parity holds before cutover.",
      },
      {
        term: "Reverse CDC",
        definition:
          "Streaming writes from the newly cut-over database back to the legacy database during the bake window to preserve instant zero-loss rollback.",
      },
      {
        term: "Geo-Pinned Active-Active",
        definition:
          "Multi-region topology routing each user to a home region to keep writes local and satisfy GDPR residency without cross-ocean Raft RTT.",
      },
    ],
    interviewScript:
      "Before drawing boxes, I lock down where we truly need strong consistency versus where eventual consistency lets us protect p99 latency and cost. For multi-region resilience, I compare Warm Standby Active-Passive against Geo-Pinned Active-Active explicitly on RPO, RTO, write latency, and cross-region egress cost. Finally, I design the migration path upfront—using Expand-and-Contract, Debezium CDC backfill, and shadow-read parity checks—so we can cut over with zero downtime and an instant rollback switch.",
    interviewPitfalls: [
      "Proposing 'just make the database Active-Active across 3 continents' without addressing WAN latency or conflicting concurrent writes.",
      "Performing a 'big-bang weekend maintenance window cutover' instead of incremental Strangler Fig + shadow-read verification.",
      "Skipping cost estimation—Principal engineers explicitly notice when a design wastes 10x on cross-AZ egress or oversized hot storage.",
    ],
    quickCheck: [
      {
        question:
          "During a zero-downtime migration from a legacy monolith PostgreSQL database to a new microservice store, why is CDC (Debezium) + Shadow-Read Parity Verification preferred over dual-writing directly from application code?",
        options: [
          "Application code cannot connect to two databases",
          "Application dual-writes suffer partial failure drift (DB A commits, DB B times out), whereas CDC streams the exact committed WAL log atomically and shadow reads prove 100% parity before cutover",
          "Debezium eliminates the need for indexes",
          "Shadow reads automatically delete legacy tables",
        ],
        correctIndex: 1,
        explanation:
          "Dual-writing from app code creates silent split-brain inconsistencies on crashes or retries. Reading the primary DB's WAL via CDC guarantees every committed change replicates accurately.",
      },
      {
        question:
          "Why is Reverse CDC enabled immediately after switching primary writes to a newly migrated database?",
        options: [
          "To double write latency permanently",
          "So the legacy database stays continuously up to date during the bake window, enabling instant zero-data-loss rollback if a severe regression appears",
          "To delete historical audit logs automatically",
          "Because PostgreSQL forbids forward-only migrations",
        ],
        correctIndex: 1,
        explanation:
          "Reverse CDC turns a risky one-way cutover into a safe two-way door during the initial production bake period.",
      },
    ],
    linkedQuestionId: "sd-adv-staff-migration-multiregion",
    references: [
      {
        label: "Hello Interview — System Design in a Hurry & Staff+ Guides",
        url: "https://www.hellointerview.com/",
      },
      {
        label: "Martin Kleppmann — Designing Data-Intensive Applications (DDIA)",
        url: "https://dataintensive.net/",
      },
    ],
  },
  {
    id: "lesson-sd-staff-rfc-defense",
    track: "system-design",
    level: "advanced",
    category: "Staff+ Strategy",
    order: 20,
    title: "Architecture RFCs, ADRs & Principal Trade-Off Defense",
    subtitle:
      "How Staff and Principal engineers align skeptical teams, navigate ambiguity, and defend hard architectural calls",
    readMinutes: 8,
    summary:
      "In Staff (L6) and Principal (L7+) loops, at least one full round focuses on Architecture Defense / Technical Strategy: walking a panel through a real system you architected, defending controversial trade-offs, and demonstrating cross-org influence without formal authority.",
    learningObjectives: [
      "Structure a crisp 10-minute Project Deep-Dive / Architecture Defense pitch that invites high-level Staff+ follow-ups",
      "Frame architectural decisions using One-Way vs. Two-Way Door reversibility and quantifiable business impact",
      "Handle hostile or skeptical panel pushback constructively without getting defensive",
      "Articulate organizational trade-offs (Conway's Law, team ownership, cognitive load, build vs. buy)",
    ],
    intuition: {
      title: "Senior Engineers Optimize Code; Principal Engineers Optimize Organizational Risk",
      body: "An architecture that looks theoretically pure on a whiteboard but takes 18 months to build, requires 4 teams to coordinate every deploy, or has zero rollback path is a Principal-level failure. Great RFCs align technical elegance with business deadlines and team topology.",
    },
    keyTakeaways: [
      "Prepare 3 Battle-Tested Architecture Stories before your loop: (1) High-scale technical design you led, (2) High-stakes production incident/outage you resolved & structurally prevented, (3) Cross-team disagreement you resolved via an RFC/data.",
      "Always name the runner-up option you REJECTED and the exact threshold/trigger that would make you revisit the decision later.",
      "Quantify impact cleanly: latency (`p99 1.4s -> 120ms`), reliability (`99.5% -> 99.98%`), cost (`-$180k/yr`), and velocity (`deploy lead time 2 weeks -> 1 day`).",
      "When a panelist challenges a past choice, own the trade-off honestly ('Given our 6-week launch constraint and 2-person team, we intentionally accepted X debt and tracked it as ADR-014; if I rebuilt it today at 10x scale, I would change Y').",
    ],
    sections: [
      {
        heading: "1. The 5-Minute Principal Project Deep-Dive Structure",
        body: "Never ramble chronologically ('first we created a repo, then we added Kafka...'). Open with a sharp executive frame so the panel immediately calibrates you at Staff/Principal:",
        steps: [
          "1. Business Context & Stakes (45s): What was broken or at risk? Quantify scale, revenue/SLO impact, and constraints.",
          "2. Your Exact Scope & Role (30s): Clarify what YOU owned across teams vs. what teammates executed.",
          "3. The Hardest Architectural Trade-Off (2 min): Present 2–3 real options, why you chose Option B, and what downside you explicitly accepted.",
          "4. Execution, Alignment & Failure Mode (1 min): How you won over skeptical stakeholders (prototype/RFC/load test) and handled the nastiest production edge case.",
          "5. Measurable Outcome & Hindsight (45s): Hard metrics + one thing you'd evolve today.",
        ],
        code: {
          language: "markdown",
          title: "ADR-021-modular-monolith-vs-microservices.md",
          snippet: `# ADR-021: Modular Monolith (Spring Modulith) Over 12 Microservices for V1 Ledger
- **Status:** Accepted | **Owner:** Principal Engineer | **Door Type:** Reversible (clean seams)

## 1. Context & Quantified Constraints
- 14 engineers, 8-week regulatory launch deadline, peak 1,800 RPS, strict ACID invariants.

## 2. Options Considered & Rejected Runner-Up
- **Option A (Chosen): Spring Modulith + Postgres** — 1 deployable unit, verified module boundaries, local ACID tx.
- **Option B (Rejected): 12 Microservices + Kafka Sagas** — rejected due to distributed tx complexity, 4x CI/infra tax, and 14-engineer team cognitive overload.

## 3. Explicit Revisit Trigger (When We Extract)
- Extract \`reporting\` or \`webhook-dispatch\` into standalone services ONLY when:
  1. Independent scaling ratio exceeds 5x core API, OR
  2. Deployment contention across >3 squads pushes PR lead time > 48h.

## 4. Measured Impact (6 Months Post-Launch)
- Shipped 1 week early • p99 latency 48ms (SLA 150ms) • 99.98% availability • -$140k/yr infra savings.`,
        },
      },
    ],
    glossary: [
      {
        term: "ADR (Architecture Decision Record)",
        definition:
          "Concise Git-versioned document capturing a single architectural choice, its context, rejected alternatives, and revisit triggers.",
      },
      {
        term: "Conway's Law",
        definition:
          "Organizations inevitably design software architectures that mirror their team communication and ownership structures.",
      },
      {
        term: "Revisit Trigger",
        definition:
          "A concrete, measurable threshold (e.g., >5x scaling skew or >48h deploy contention) that tells the org when to evolve an intentional short-term trade-off.",
      },
      {
        term: "RFC (Request for Comments)",
        definition:
          "Collaborative technical design proposal used by Staff+ engineers to align skeptical cross-org stakeholders before committing resources.",
      },
    ],
    interviewScript:
      "When defending an architectural RFC, I anchor on three things: the concrete constraint we were optimizing for, the runner-up alternative we explicitly rejected and why, and the reversibility of the decision. Showing where I intentionally accepted short-term technical debt to hit a business deadline—paired with the measurable trigger for revisiting it—signals Staff/Principal judgment much better than pretending a design had zero flaws.",
    interviewPitfalls: [
      "Saying 'we' for everything so the interviewer cannot tell what YOU personally drove vs. what your manager or peers designed.",
      "Getting defensive when an interviewer pokes a hole in your past architecture instead of engaging objectively as a peer.",
      "Focusing 90% on low-level framework syntax and 0% on team alignment, operational readiness, or business outcomes.",
    ],
    quickCheck: [
      {
        question:
          "During a Principal Architecture Defense, an interviewer points out a real scalability bottleneck in a system you built two years ago. What is the strongest response?",
        options: [
          "Argue that the bottleneck couldn't possibly happen in production",
          "Blame the product manager for rushing the deadline",
          "Acknowledge the constraint objectively, explain why that trade-off was rational at the original scale/timeline, and describe the exact trigger and architecture you'd use to evolve it at 10x scale",
          "Change the subject to a different project",
        ],
        correctIndex: 2,
        explanation:
          "Principal panels actively test intellectual honesty, peer-level collaboration, and trade-off awareness under pushback.",
      },
      {
        question:
          "What makes an Architecture Decision Record (ADR) genuinely useful to engineers reading the codebase 18 months later?",
        options: [
          "Listing only the chosen technology with zero rationale",
          "Documenting the original constraints, the runner-up alternatives explicitly rejected, and the concrete measurable trigger for revisiting the choice",
          "Including 30 pages of framework tutorials",
          "Keeping it in a private local folder outside Git",
        ],
        correctIndex: 1,
        explanation:
          "Future engineers need to know *why* alternatives were rejected and *what changed* before safely reversing an architectural decision.",
      },
    ],
    linkedQuestionId: "sd-adv-rfc-defense-monolith-vs-micro",
    references: [
      {
        label: "StaffEng.com — Being Visible & Writing Effective RFCs",
        url: "https://staffeng.com/",
      },
      {
        label: "Martin Fowler — Architecture Decision Records (ADRs)",
        url: "https://martinfowler.com/",
      },
    ],
  },
];
