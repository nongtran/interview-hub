import type { DifficultyLevel, TrackId } from "../types/interview";

export interface LessonSection {
  heading: string;
  body: string;
  code?: {
    language: string;
    snippet: string;
  };
}

export interface LessonQuizItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonReference {
  label: string;
  url: string;
}

export interface Lesson {
  id: string;
  track: TrackId;
  level: DifficultyLevel;
  order: number;
  title: string;
  subtitle: string;
  readMinutes: number;
  summary: string;
  keyTakeaways: string[];
  sections: LessonSection[];
  interviewPitfalls: string[];
  quickCheck: LessonQuizItem[];
  linkedQuestionId: string;
  references?: LessonReference[];
}

export const LESSONS: Lesson[] = [
  // ===================== JAVA & SPRING (BASIC -> ADVANCED) =====================
  {
    id: "lesson-js-basic-jvm-hashmap",
    track: "java-spring",
    level: "basic",
    order: 1,
    title: "JVM Memory Model, String Pool & HashMap Internals",
    subtitle: "Foundations of memory allocation, pass-by-value semantics, and hashing",
    readMinutes: 7,
    summary:
      "Before tackling concurrency or Spring internals, interviewers verify your mental model of Stack vs Heap memory, String immutability, and how HashMap resolves hash collisions in O(1) amortized time.",
    keyTakeaways: [
      "Java is strictly pass-by-value: for objects, the reference value is copied onto the callee's stack frame.",
      "HashMap hashes keys via (h = key.hashCode()) ^ (h >>> 16) and maps to buckets with (n - 1) & hash.",
      "In Java 8+, a bucket linked list treeifies into a Red-Black Tree when bin length >= 8 and table capacity >= 64.",
      "Mutating a field used inside hashCode() after insertion strands the entry in the wrong bucket.",
    ],
    sections: [
      {
        heading: "1. Stack Frames, Heap & String Pool",
        body: "Each thread owns a private JVM Stack storing local primitives and object references. All object instances live on the shared Heap. String literals are interned in the Heap's String Constant Pool, which makes String immutability essential for thread safety and hash caching.",
      },
      {
        heading: "2. The equals() and hashCode() Contract",
        body: "If two objects are equal via equals(), they MUST produce the exact same hashCode(). The reverse is not required—distinct objects may collide in the same bucket and are distinguished via equals(). Using Java records or final immutable fields guarantees keys never drift after insertion.",
        code: {
          language: "java",
          snippet: `public record AccountKey(String tenantId, long accountId) {\n  // Records automatically generate final fields, equals(), and hashCode()\n}\n\n// Avoid O(n^2) String allocations inside loops:\nStringBuilder sb = new StringBuilder();\nfor (String token : tokens) {\n  sb.append(token).append(',');\n}`,
        },
      },
    ],
    interviewPitfalls: [
      "Claiming Java passes objects 'by reference'—reassigning a parameter inside a method never changes the caller's variable.",
      "Forgetting that HashMap resizes (doubles capacity and rehashes all entries) when size > capacity * 0.75.",
      "Overriding equals() using mutable JPA @Id fields that start as null before persist().",
    ],
    quickCheck: [
      {
        question:
          "What happens in Java 8+ when 9 distinct keys hash to the same HashMap bucket and table capacity is 64?",
        options: [
          "HashMap throws a HashCollisionException",
          "The bucket converts from a linked list into a balanced Red-Black Tree",
          "The map immediately drops the oldest entry",
          "Keys are moved into a ConcurrentSkipListMap",
        ],
        correctIndex: 1,
        explanation:
          "Once a bucket reaches TREEIFY_THRESHOLD (8) and table size >= MIN_TREEIFY_CAPACITY (64), HashMap converts the chain into a Red-Black Tree so worst-case lookup improves from O(n) to O(log n).",
      },
      {
        question:
          "Why does overriding equals() without overriding hashCode() break HashMap.get()?",
        options: [
          "The JVM refuses to compile the class",
          "Two logically equal keys produce different default identity hash codes and land in different buckets",
          "equals() is never called by HashMap",
          "HashMap locks the bucket permanently",
        ],
        correctIndex: 1,
        explanation:
          "Object.hashCode() defaults to an identity-based value, so a lookup key equal to an inserted key will compute a different bucket index and return null.",
      },
    ],
    linkedQuestionId: "js-basic-hashmap",
  },
  {
    id: "lesson-js-basic-spring-ioc",
    track: "java-spring",
    level: "basic",
    order: 2,
    title: "Spring IoC Container, Bean Lifecycle & Clean REST APIs",
    subtitle: "Dependency injection patterns, bean scopes, and @RestControllerAdvice",
    readMinutes: 7,
    summary:
      "The Spring ApplicationContext manages object instantiation, dependency wiring, proxy wrapping, and teardown. Understanding bean scopes and clean API error boundaries separates real Spring engineers from annotation memorizers.",
    keyTakeaways: [
      "Constructor injection enforces required dependencies, allows final fields, and makes unit testing trivial without Spring.",
      "Spring beans default to Singleton scope per ApplicationContext—never store per-request mutable state on a Singleton.",
      "Injecting a Prototype bean directly into a Singleton creates only ONE prototype instance at startup; use ObjectProvider<T> or @Lookup instead.",
      "Separate API DTOs from JPA Entities and centralize error mapping with @RestControllerAdvice + RFC 7807 ProblemDetail.",
    ],
    sections: [
      {
        heading: "1. Bean Lifecycle Phases",
        body: "Spring scans and registers BeanDefinitions -> instantiates the bean -> populates dependencies -> invokes BeanPostProcessors (before init) -> runs @PostConstruct / InitializingBean -> invokes BeanPostProcessors (after init, where AOP proxies are wrapped!) -> serves traffic -> calls @PreDestroy on shutdown.",
      },
      {
        heading: "2. Constructor Injection & Prototype Resolution",
        body: "Always inject collaborators via constructor. When a singleton genuinely needs a fresh prototype instance per call, inject ObjectProvider<T> instead of the bean directly.",
        code: {
          language: "java",
          snippet: `@Service\npublic class ReportService {\n  private final InvoiceRepository repo;\n  private final ObjectProvider<ExportContext> contextProvider;\n\n  public ReportService(InvoiceRepository repo, ObjectProvider<ExportContext> contextProvider) {\n    this.repo = repo;\n    this.contextProvider = contextProvider;\n  }\n\n  public byte[] export(Long id) {\n    ExportContext fresh = contextProvider.getObject();\n    return fresh.render(repo.findById(id).orElseThrow());\n  }\n}`,
        },
      },
    ],
    interviewPitfalls: [
      "Using @Autowired on private fields—hides circular dependencies and forces reflection in tests.",
      "Returning JPA entities directly from @RestController, accidentally triggering lazy-loading serialization failures or leaking sensitive columns.",
    ],
    quickCheck: [
      {
        question:
          "If a Singleton service injects a Prototype bean directly via its constructor, how many Prototype instances are created across 100 HTTP requests?",
        options: [
          "100 instances (one per request)",
          "1 instance (created once when the Singleton is wired)",
          "0 instances (Spring throws ScopeMismatchException)",
          "One per thread in Tomcat",
        ],
        correctIndex: 1,
        explanation:
          "Dependency injection happens once when the Singleton is constructed. To get a fresh prototype per call, inject ObjectProvider<T> or use scoped proxies.",
      },
    ],
    linkedQuestionId: "js-basic-ioc",
  },
  {
    id: "lesson-js-int-tx-jpa",
    track: "java-spring",
    level: "intermediate",
    order: 3,
    title: "Spring AOP Proxies, @Transactional Pitfalls & JPA N+1 Queries",
    subtitle: "How dynamic proxies enforce transactions and how to eliminate ORM latency",
    readMinutes: 9,
    summary:
      "Most production Spring Boot incidents stem from misunderstanding AOP proxy boundaries or Hibernate lazy loading. Master self-invocation bypass, rollback semantics, and collection fetching with pagination.",
    keyTakeaways: [
      "Spring implements @Transactional via AOP proxies (CGLIB subclass or JDK interface proxy). Internal calls (this.methodB()) bypass the proxy completely.",
      "By default, @Transactional rolls back ONLY on unchecked exceptions (RuntimeException & Error), NOT checked exceptions.",
      "REQUIRES_NEW suspends the outer transaction and borrows a SECOND JDBC connection—nested loops can exhaust HikariCP and deadlock.",
      "Fix N+1 with JOIN FETCH, @EntityGraph, or @BatchSize—never combine collection JOIN FETCH with SQL Pageable (causes in-memory pagination HHH90003004).",
    ],
    sections: [
      {
        heading: "1. Why Self-Invocation Breaks @Transactional",
        body: "When a caller invokes billingService.processBatch(), execution enters the Spring proxy. Once inside BillingService, calling this.chargeSingle() invokes the raw target method directly—skipping the TransactionInterceptor entirely. Extract chargeSingle() into a separate Spring bean (e.g., SingleChargeProcessor) and add rollbackFor = PaymentException.class for checked exceptions.",
        code: {
          language: "java",
          snippet: `@Service\npublic class SingleChargeProcessor {\n  @Transactional(\n    propagation = Propagation.REQUIRES_NEW,\n    rollbackFor = PaymentException.class\n  )\n  public void chargeSingle(Invoice inv) throws PaymentException {\n    // Runs through proxy in an isolated transaction\n  }\n}`,
        },
      },
      {
        heading: "2. Solving N+1 Without Breaking Pagination",
        body: "For paginated parent queries with @OneToMany children, use a two-step query: first fetch the page of parent IDs (fast SQL LIMIT/OFFSET), then fetch parents + children with JOIN FETCH WHERE o.id IN (:ids). Disable spring.jpa.open-in-view=false in production so DB connections are not held open during JSON serialization.",
      },
    ],
    interviewPitfalls: [
      "Annotating a private method with @Transactional (CGLIB cannot override private methods).",
      "Swallowing a RuntimeException inside a try/catch block in an inner REQUIRED transaction—the transaction is already marked rollback-only, causing UnexpectedRollbackException on commit.",
    ],
    quickCheck: [
      {
        question:
          "Why is combining Pageable with a @OneToMany JOIN FETCH query dangerous in Hibernate?",
        options: [
          "PostgreSQL forbids JOIN and LIMIT in the same query",
          "Hibernate cannot apply SQL LIMIT accurately on multiplied join rows, so it loads the entire result set into JVM memory to paginate",
          "Spring Data JPA ignores the WHERE clause",
          "It disables second-level caching permanently",
        ],
        correctIndex: 1,
        explanation:
          "Because a 1-to-many join duplicates parent rows, SQL LIMIT would cut off child rows. Hibernate logs warning HHH90003004 and pulls all rows into memory.",
      },
    ],
    linkedQuestionId: "js-int-transactional",
  },
  {
    id: "lesson-js-int-concurrency-boot",
    track: "java-spring",
    level: "intermediate",
    order: 4,
    title: "Java Concurrency, ThreadPoolExecutor & Spring Boot Auto-Config",
    subtitle: "Bounded thread pools, CompletableFuture isolation, and starter architecture",
    readMinutes: 8,
    summary:
      "Mid-to-senior Java interviews probe whether you can keep services responsive under downstream slowness and explain what happens under the hood of @SpringBootApplication.",
    keyTakeaways: [
      "CompletableFuture.supplyAsync() without an explicit Executor runs on ForkJoinPool.commonPool(), sized to CPU cores - 1; blocking HTTP/DB calls starve the whole JVM.",
      "Always configure explicit ThreadPoolExecutor instances with bounded queues, clear rejection policies, and per-call orTimeout()/completeOnTimeout().",
      "Spring Boot 3 discovers auto-configurations via META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports and evaluates @ConditionalOnClass / @ConditionalOnMissingBean after user beans.",
    ],
    sections: [
      {
        heading: "1. Safe Fan-Out with Dedicated Bounded Executors",
        body: "Isolate blocking I/O onto a bounded pool (or Java 21 Virtual Threads) with explicit deadlines so one sluggish downstream service never cascades into total thread exhaustion.",
        code: {
          language: "java",
          snippet: `ExecutorService ioPool = new ThreadPoolExecutor(\n  16, 64, 60L, TimeUnit.SECONDS,\n  new ArrayBlockingQueue<>(200),\n  new ThreadPoolExecutor.CallerRunsPolicy()\n);\n\nCompletableFuture<Profile> profileF = CompletableFuture\n  .supplyAsync(() -> profileClient.fetch(userId), ioPool)\n  .completeOnTimeout(Profile.empty(), 400, TimeUnit.MILLISECONDS);`,
        },
      },
      {
        heading: "2. Custom Spring Boot Starter Design",
        body: "Split into two modules: an autoconfigure module containing @AutoConfiguration + @ConditionalOnMissingBean + @ConfigurationProperties, and a thin starter POM that pulls in dependencies. Letting @ConditionalOnMissingBean back off whenever the application defines its own bean guarantees clean extensibility.",
      },
    ],
    interviewPitfalls: [
      "Using Executors.newFixedThreadPool() in production—it hides an unbounded LinkedBlockingQueue that can trigger OutOfMemoryError under traffic spikes.",
      "Forgetting to propagate MDC / tracing context across async threads.",
    ],
    quickCheck: [
      {
        question:
          "What is the primary risk of calling CompletableFuture.supplyAsync(blockingHttpCall) without specifying an Executor?",
        options: [
          "It creates a new OS thread for every call",
          "It runs on ForkJoinPool.commonPool(), starving CPU-bound tasks and parallel streams across the JVM",
          "It runs synchronously on the calling thread",
          "It cannot handle exceptions",
        ],
        correctIndex: 1,
        explanation:
          "ForkJoinPool.commonPool() has only (#CPU - 1) threads intended for non-blocking compute; blocking I/O saturates it rapidly.",
      },
    ],
    linkedQuestionId: "js-int-concurrency",
  },
  {
    id: "lesson-js-adv-jmm-loom-gc",
    track: "java-spring",
    level: "advanced",
    order: 5,
    title: "Java Memory Model, Virtual Thread Pinning & ZGC Tuning",
    subtitle: "Staff-level JVM internals: happens-before edges, Project Loom, and sub-ms GC",
    readMinutes: 10,
    summary:
      "At Staff and Principal levels, interviews move beneath framework APIs into CPU cache coherence, the Java Memory Model, Virtual Thread carrier scheduling, and modern low-latency garbage collection.",
    keyTakeaways: [
      "The JMM defines happens-before edges (program order, monitor unlock->lock, volatile write->read, thread start/join) that prevent unsafe instruction reordering and guarantee visibility.",
      "Virtual Threads (Java 21+) unmount from OS carrier threads on blocking I/O—EXCEPT when inside a synchronized block or JNI call (carrier pinning in JDK 21; fixed in JDK 24 via JEP 491).",
      "Replace synchronized around I/O with ReentrantLock so virtual threads park cleanly without stalling carrier pools.",
      "G1GC balances throughput and ~10-50ms pause targets; Generational ZGC delivers sub-millisecond pauses via colored pointers and load barriers at modest CPU/memory overhead.",
    ],
    sections: [
      {
        heading: "1. Avoiding Virtual Thread Pinning",
        body: "Virtual threads are multiplexed onto a small ForkJoinPool of OS carrier threads. Blocking on network I/O while holding a synchronized monitor pins the carrier thread in JDK 21, capping throughput to core count. Switching to ReentrantLock lets the JVM unmount the virtual thread cleanly.",
        code: {
          language: "java",
          snippet: `private final ReentrantLock lock = new ReentrantLock();\n\npublic Receipt charge(PaymentRequest req) {\n  lock.lock();\n  try {\n    return gatewayClient.executeHttp(req); // Unmounts cleanly on JDK 21+\n  } finally {\n    lock.unlock();\n  }\n}`,
        },
      },
      {
        heading: "2. Choosing G1GC vs Generational ZGC",
        body: "Profile with Java Flight Recorder (JFR) before tuning. Use G1GC (default) for general high-throughput services with moderate heaps. Switch to Generational ZGC (-XX:+UseZGC -XX:+ZGenerational) when p99/p999 tail latency SLAs demand <1ms GC pauses on large heaps (16GB–TB).",
      },
    ],
    interviewPitfalls: [
      "Claiming volatile makes compound operations like count++ atomic—volatile guarantees visibility and ordering, not atomicity (use AtomicLong/LongAdder).",
      "Tuning GC flags blindly without measuring allocation rate, promotion rate, or safepoint time-to-safepoint via JFR.",
    ],
    quickCheck: [
      {
        question:
          "In JDK 21, why can a synchronized block wrapping a JDBC or HTTP call degrade Virtual Thread scalability?",
        options: [
          "Virtual threads cannot enter synchronized blocks and throw IllegalMonitorStateException",
          "The virtual thread pins its underlying OS carrier thread while blocked on I/O, starving other virtual threads",
          "synchronized disables JIT compilation",
          "synchronized forces a Full GC cycle",
        ],
        correctIndex: 1,
        explanation:
          "In JDK 21, intrinsic monitors (synchronized) tie the virtual thread to its carrier OS thread during blocking calls. Using ReentrantLock allows clean unmounting.",
      },
    ],
    linkedQuestionId: "js-adv-jmm-gc",
  },
  {
    id: "lesson-js-adv-distributed-security",
    track: "java-spring",
    level: "advanced",
    order: 6,
    title: "Distributed Spring Microservices, Outbox Pattern & Security Chains",
    subtitle: "Eliminating dual-write bugs, idempotent Kafka consumers, and Spring Security 6",
    readMinutes: 10,
    summary:
      "Production Spring architectures must guarantee consistency across databases and brokers while securing multi-tenant traffic across isolated filter chains.",
    keyTakeaways: [
      "Writing to PostgreSQL and publishing to Kafka in the same method is an unsafe dual-write: a crash between commit and ack drops events permanently.",
      "The Transactional Outbox writes business state + an outbox_events row in ONE local DB transaction; Debezium CDC (or a relay worker) publishes reliably to Kafka.",
      "Because Kafka provides at-least-once delivery, consumers MUST be idempotent using a unique event_id constraint or deduplication table.",
      "Spring Security routes requests through DelegatingFilterProxy -> FilterChainProxy -> ordered @Order SecurityFilterChain beans matched by securityMatcher.",
    ],
    sections: [
      {
        heading: "1. Transactional Outbox + Idempotent Consumer",
        body: "Persist the order and the serialized outbox event inside the exact same @Transactional boundary. A CDC connector (Debezium reading Postgres WAL) streams committed outbox rows into Kafka. On the consumer side, insert event_id into a processed_events table inside the consumer's DB transaction so duplicate deliveries safely no-op.",
      },
      {
        heading: "2. Isolated SecurityFilterChains & Resilience4j Layering",
        body: "Use multiple @Order SecurityFilterChain beans when an API serves both OAuth2 JWT users and HMAC/API-key webhooks. For outbound calls, layer Resilience4j decorators cleanly: TimeLimiter -> CircuitBreaker -> Bulkhead -> Retry (only on idempotent operations).",
        code: {
          language: "java",
          snippet: `@Bean @Order(1)\nSecurityFilterChain webhookChain(HttpSecurity http) throws Exception {\n  return http\n    .securityMatcher("/webhooks/**")\n    .csrf(AbstractHttpConfigurer::disable)\n    .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n    .addFilterBefore(hmacAuthFilter, UsernamePasswordAuthenticationFilter.class)\n    .authorizeHttpRequests(a -> a.anyRequest().authenticated())\n    .build();\n}`,
        },
      },
    ],
    interviewPitfalls: [
      "Recommending 2-Phase Commit (XA/JTA) across PostgreSQL and Kafka—slow, brittle, and unsupported in modern cloud-native microservices.",
      "Retrying non-idempotent POST payment calls without an idempotency key, causing duplicate charges.",
    ],
    quickCheck: [
      {
        question:
          "How does the Transactional Outbox pattern solve the dual-write problem between PostgreSQL and Kafka?",
        options: [
          "It runs Kafka inside PostgreSQL",
          "It writes business data and the outbound event into the same local DB transaction, then asynchronously relays committed events via CDC or polling",
          "It disables Kafka acknowledgments",
          "It retries the HTTP request from the client",
        ],
        correctIndex: 1,
        explanation:
          "Atomicity is guaranteed by the local ACID transaction; an external relay (like Debezium CDC) ensures at-least-once publication to Kafka.",
      },
    ],
    linkedQuestionId: "js-adv-distributed-spring",
  },

  // ===================== SYSTEM DESIGN =====================
  {
    id: "lesson-sd-basic-scaling",
    track: "system-design",
    level: "basic",
    order: 1,
    title: "System Design Framework: Back-of-the-Envelope Math & Read Scaling",
    subtitle: "Structured 4-step interview flow, Base62 keys, CDN/Redis caching, and async ingestion",
    readMinutes: 8,
    summary:
      "Great system design interviews are structured conversations. Always clarify functional & non-functional requirements, estimate QPS/storage, design the core write/read paths, and then resolve bottlenecks.",
    keyTakeaways: [
      "1M requests/day is roughly 12 QPS; 100M/day is ~1,150 QPS; assume 3x–5x peak multiplier.",
      "For read-heavy systems (100:1 read/write like URL shorteners), CDN edge + Redis cache-aside offload 95%+ of database traffic.",
      "301 Permanent redirects are cached by browsers (lower server load, no click tracking); 302 Temporary redirects hit your servers so you can emit async analytics events.",
      "Decouple analytics ingestion from the user-facing hot path via Kafka -> OLAP (ClickHouse/BigQuery).",
    ],
    sections: [
      {
        heading: "1. The 4-Step Interview Cadence",
        body: "1) Clarify scope, SLA latency, consistency vs availability, and scale (5 min). 2) High-level API & data flow diagram (10 min). 3) Deep-dive into 2–3 critical bottlenecks like ID generation, sharding, or caching (15 min). 4) Failure modes, monitoring, and trade-offs (5 min).",
      },
      {
        heading: "2. Collision-Free Short Key Generation",
        body: "Instead of hashing the URL and retrying on collisions, allocate non-overlapping numeric counter ranges per app server (via ZooKeeper/etcd or DB sequence) and encode IDs in Base62 (7 chars = 62^7 = 3.5 trillion unique keys).",
      },
      {
        heading: "3. Latency Numbers & Availability Nines Cheat Sheet",
        body: "Back-of-the-envelope design relies on order-of-magnitude hardware realities: reading from RAM (~100 ns) is ~1,000x faster than NVMe SSD (~100 µs) and ~1,000,000x faster than a cross-continent network round-trip (~150 ms). Similarly, jumping from 99.9% (8.76 hours downtime/year) to 99.99% (52.6 minutes/year) requires automated multi-AZ failover and zero-downtime deploys.",
        code: {
          language: "architecture",
          snippet: `L1 cache ref: ~1 ns        | RAM read: ~100 ns       | Redis (same AZ): ~0.5–1 ms\nNVMe SSD read: ~100 µs     | Disk seek: ~5–10 ms     | Cross-region RTT: ~100–150 ms\n\n99.9%  (3 nines) = 8.76 hrs/yr downtime | 1M req/day  ≈ 12 QPS\n99.99% (4 nines) = 52.6 min/yr downtime | 100M req/day ≈ 1,150 QPS`,
        },
      },
    ],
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
    ],
    linkedQuestionId: "sd-int-url-shortener",
    references: [
      {
        label: "donnemartin/system-design-primer",
        url: "https://github.com/donnemartin/system-design-primer",
      },
      {
        label: "ashishps1/awesome-system-design-resources",
        url: "https://github.com/ashishps1/awesome-system-design-resources",
      },
    ],
  },
  {
    id: "lesson-sd-basic-networking-apis",
    track: "system-design",
    level: "basic",
    order: 2,
    title: "Networking, Proxies, APIs & Real-Time Updates (Ticket Drop Case Study)",
    subtitle: "DNS, TCP vs UDP/QUIC, HTTPS/TLS, Reverse Proxies, WAF/DDoS, REST, GraphQL, gRPC & WebSockets/SSE",
    readMinutes: 10,
    summary:
      "Using a viral concert ticket booking app (inspired by the 2022 Eras Tour pre-sale overload), trace how a request travels from a fan's phone through DNS, TLS, edge security, and proxies into REST, GraphQL, gRPC, and real-time seat update channels.",
    keyTakeaways: [
      "DNS resolves human domains (yourtickets.com) to IP addresses; TCP guarantees ordered delivery (with head-of-line blocking), while UDP prioritizes speed and QUIC (HTTP/3) runs multiplexed, TLS-encrypted streams over UDP without TCP head-of-line blocking.",
      "Forward proxies sit in front of clients (privacy, outbound filtering); reverse proxies like NGINX sit in front of servers for TLS termination, routing, compression, and load balancing.",
      "Edge defense layers pair DDoS mitigation (absorbing volumetric floods) with a Web Application Firewall (WAF) that blocks Layer-7 exploits like SQL injection, XSS, and credential-stuffing bots.",
      "Pick the right API & push protocol: stateless REST (GET /concerts, POST /orders) for public APIs, GraphQL (with DataLoader to prevent N+1 queries) for flexible client views, gRPC + Protobuf for low-latency internal services, SSE for one-way live feeds, WebSockets + Pub-Sub for bi-directional seat maps, and Webhooks for async payment callbacks.",
    ],
    sections: [
      {
        heading: "1. Client-Server, DNS, Transport (TCP vs UDP/QUIC) & Proxies",
        body: "When a fan taps yourtickets.com, DNS resolves the domain to an edge IP. HTTPS encrypts HTTP payloads over TLS. Traditional HTTP/1.1 & HTTP/2 run on TCP, where a single dropped packet stalls all multiplexed streams (head-of-line blocking). QUIC (HTTP/3) solves this over UDP with independent streams and faster 0-RTT/1-RTT handshakes. At the server edge, a reverse proxy (e.g., NGINX or Envoy) terminates TLS, enforces WAF rules against SQLi/bot floods, absorbs DDoS spikes, and forwards clean traffic to backend pools.",
        code: {
          language: "architecture",
          snippet: `Fan Phone --[DNS -> IP]--> Edge (DDoS + WAF + CDN)\n                             |-> Reverse Proxy (NGINX / TLS Termination)\n                                   |-> REST API: GET /concerts, POST /orders\n                                   |-> GraphQL (DataLoader batches N+1)\n                                   |-> Internal gRPC + Protobuf (Order -> Inventory)`,
        },
      },
      {
        heading: "2. Polling, Long Polling, SSE, WebSockets, Pub-Sub & Webhooks",
        body: "Repeated client polling wastes bandwidth and hammers servers during a ticket drop. Long polling holds a request open until data changes, while Server-Sent Events (SSE) stream one-way server-to-client updates (like waiting-room queue position) over plain HTTP. For interactive live seat maps, WebSockets maintain a full-duplex persistent connection; because fans connect to different app servers, a Pub-Sub broker (e.g., Redis Pub/Sub) broadcasts seat-taken events across all servers. Finally, external payment gateways (Stripe/Adyen) notify your backend asynchronously via signed HTTP Webhooks once a charge settles.",
      },
    ],
    interviewPitfalls: [
      "Using short polling every 1 second for 2M fans in a ticket queue—creates 2M QPS of mostly empty responses.",
      "Exposing GraphQL without DataLoader batching or query depth limits, allowing nested queries to trigger N+1 database meltdowns.",
      "Forgetting to verify webhook signatures (HMAC) or handle out-of-order / duplicate webhook deliveries.",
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
      {
        label: "ByteByteGoHq/system-design-101",
        url: "https://github.com/ByteByteGoHq/system-design-101",
      },
      {
        label: "binhnguyennus/awesome-scalability",
        url: "https://github.com/binhnguyennus/awesome-scalability",
      },
    ],
  },
  {
    id: "lesson-sd-basic-storage-performance",
    track: "system-design",
    level: "basic",
    order: 3,
    title: "Data Storage, Indexing, Caching, Pagination & Object Storage",
    subtitle: "SQL (ACID) vs NoSQL, Normalization, B-Trees, Offset vs Cursor Pagination, Redis Cache-Aside, CDNs & S3",
    readMinutes: 10,
    summary:
      "Surviving a 10M-fan pre-sale requires matching each workload to the right storage primitive—ACID SQL for orders, B-tree indexes and cursor pagination for fast queries, Redis cache-aside for hot reads, and CDN + S3 presigned URLs for static media.",
    keyTakeaways: [
      "Track latency (especially p99 tail latency, not just averages) and throughput (RPS) to spot bottlenecks before scaling vertically (bigger box) or horizontally (more stateless nodes behind load balancers).",
      "Choose SQL (ACID: Atomicity, Consistency, Isolation, Durability) for structured transactional data like seat orders and payments; choose NoSQL for flexible schemas, massive write ingestion, or simple key-value access.",
      "Normalize writes to eliminate duplicate-data anomalies, and selectively denormalize read-heavy views when multi-table JOINs blow your latency budget.",
      "Prefer cursor (keyset) pagination over OFFSET pagination for large datasets, pair B-tree indexes with Redis cache-aside (TTL + stampede protection), and offload venue maps/ticket PDFs to Object Storage (Amazon S3) with presigned URLs and a CDN.",
    ],
    sections: [
      {
        heading: "1. SQL vs NoSQL, Normalization & Pagination",
        body: "Ticket inventory and checkout orders demand strict ACID transactions so two fans never buy Section 104, Row A, Seat 5. Meanwhile, concert metadata, user activity logs, or flexible venue layouts fit NoSQL document or wide-column stores. Normalize core transactional tables to avoid update anomalies, and denormalize only proven read bottlenecks. For browsing 100k+ events, avoid SQL OFFSET (which forces the DB to scan and discard N rows and shifts items when rows are inserted); use cursor/keyset pagination (WHERE (event_date, id) > (:lastDate, :lastId) LIMIT 20) backed by a composite B-tree index.",
        code: {
          language: "sql",
          snippet: `-- Slow at deep pages: scans and discards 100,000 rows\nSELECT id, title, starts_at FROM concerts ORDER BY starts_at, id LIMIT 20 OFFSET 100000;\n\n-- Fast O(log n) cursor (keyset) pagination using composite B-tree index\nCREATE INDEX idx_concerts_starts_id ON concerts (starts_at, id);\nSELECT id, title, starts_at FROM concerts\nWHERE (starts_at, id) > ('2026-07-15T19:00:00Z', 48210)\nORDER BY starts_at, id\nLIMIT 20;`,
        },
      },
      {
        heading: "2. Latency/p99, Cache-Aside (Redis), CDNs & S3 Presigned URLs",
        body: "Average latency hides pain—if p99 spikes to 4s during a drop, 1 in 100 fans times out and retries, amplifying load. Use cache-aside with Redis: read cache first, fall back to DB on miss, populate Redis with a jittered TTL, and guard hot keys against cache stampedes. Serve static assets (JS bundles, artist banners, stadium SVG maps) from a CDN edge near users. For large binary uploads or private ticket PDFs, never proxy bytes through app servers—generate short-lived Amazon S3 presigned URLs so clients upload/download directly to Object Storage.",
      },
    ],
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
    ],
    linkedQuestionId: "sd-int-url-shortener",
  },
  {
    id: "lesson-sd-int-identity-stateless",
    track: "system-design",
    level: "intermediate",
    order: 4,
    title: "Identity, AuthN/AuthZ, JWTs, OAuth 2.0 & Stateless Services",
    subtitle: "Cookies & sessions vs JWTs, OAuth 2.0 + PKCE, OpenID Connect, and horizontal stateless scaling",
    readMinutes: 9,
    summary:
      "Scaling backend services horizontally behind a load balancer requires understanding how identity is verified, how permissions are enforced, and why session state must live outside individual app servers.",
    keyTakeaways: [
      "Authentication (AuthN) verifies who the user is; Authorization (AuthZ) verifies what actions/resources they are allowed to access (e.g., RBAC/ABAC).",
      "Server-side sessions (opaque HttpOnly cookie + Redis lookup) allow instant revocation; stateless JWTs eliminate DB lookups per request but cannot be revoked easily before expiry—keep access tokens short-lived (5–15 min) with rotating refresh tokens.",
      "OAuth 2.0 handles delegated authorization; PKCE (Proof Key for Code Exchange) protects public clients (SPAs, mobile apps) from authorization code interception; OpenID Connect (OIDC) layers standardized user identity (ID Token) on top of OAuth 2.0.",
      "Keep application servers stateless by externalizing sessions, shopping carts, and seat holds into Redis/DB so load balancers can route any request to any healthy pod without sticky sessions.",
    ],
    sections: [
      {
        heading: "1. Sessions vs JWTs & OAuth 2.0 / PKCE / OIDC",
        body: "With cookie-based sessions, the browser sends an HttpOnly, Secure, SameSite cookie containing an opaque session ID that the backend looks up in Redis—revoking a compromised account is an immediate Redis DEL. With JWTs, the server signs claims (sub, role, exp) asymmetrically (RS256/EdDSA) so any microservice verifies the token locally via public JWKS without hitting an auth DB. When integrating 'Sign in with Google/Apple', use OAuth 2.0 Authorization Code flow with PKCE (code_verifier + SHA-256 code_challenge) plus OpenID Connect (OIDC) to receive a verified ID token.",
        code: {
          language: "architecture",
          snippet: `SPA / Mobile App --[Auth Code + PKCE code_challenge]--> Identity Provider (OIDC)\n                 <--[Auth Code]-------------------------|\n                 --[Auth Code + code_verifier]---------> Token Endpoint\n                 <--[ID Token + Short-Lived JWT + Refresh Token]--\n                 --[Authorization: Bearer <JWT>]-------> API Gateway -> Stateless Services`,
        },
      },
      {
        heading: "2. Stateless vs Stateful Services",
        body: "If a checkout server stores a fan's seat cart in local JVM memory (stateful), scaling down or crashing that node loses the cart and forces sticky sessions on the load balancer (causing uneven traffic hot spots). Externalizing ephemeral state to Redis and durable state to PostgreSQL makes app tiers stateless—allowing instant horizontal autoscaling, zero-downtime rolling deploys, and effortless failover.",
      },
    ],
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
    ],
    linkedQuestionId: "sd-int-ticket-booking",
    references: [
      {
        label: "ByteByteGoHq/system-design-101",
        url: "https://github.com/ByteByteGoHq/system-design-101",
      },
      {
        label: "binhnguyennus/awesome-scalability",
        url: "https://github.com/binhnguyennus/awesome-scalability",
      },
    ],
  },
  {
    id: "lesson-sd-int-ratelimit-events",
    track: "system-design",
    level: "intermediate",
    order: 5,
    title: "Distributed Rate Limiting, Redis Atomicity & Event Fan-Out",
    subtitle: "Token Bucket vs Sliding Window, atomic Lua scripts, and priority queues",
    readMinutes: 9,
    summary:
      "API gateways and notification platforms require low-latency coordination across horizontally scaled stateless nodes without race conditions or head-of-line blocking.",
    keyTakeaways: [
      "Token Bucket allows controlled bursts while enforcing average rate; Sliding Window Counter smooths boundary spikes with O(1) memory per key.",
      "Never perform separate Redis GET + SET from multiple gateways—use a single atomic Redis Lua script so check-and-decrement executes without races.",
      "Isolate latency-sensitive traffic (e.g., OTP SMS) onto dedicated high-priority Kafka topics/queues so bulk marketing blasts never cause head-of-line blocking.",
      "Decide explicitly between fail-open (preserve availability if Redis dies) vs fail-closed (protect downstream or enforce strict billing).",
    ],
    sections: [
      {
        heading: "1. Atomic Rate-Limit Execution",
        body: "Redis executes Lua scripts atomically on its single command thread. Passing capacity, refill rate, and current timestamp lets you compute token refill and decrement in one network round-trip (<2ms).",
        code: {
          language: "architecture",
          snippet: `Client -> Edge / API Gateway (Rate Limit Middleware)\n            |-> Redis Cluster (Atomic Lua Token Bucket, <2ms)\n            |-> Exceeded: HTTP 429 + Retry-After + X-RateLimit-Remaining\n            |-> Allowed: Forward to Upstream Service`,
        },
      },
      {
        heading: "2. Multi-Region Trade-Offs",
        body: "Syncing Redis globally on every request adds 100ms+ cross-ocean latency. Instead, partition tenant quota locally per region (with async gossip/rebalancing) or accept slight global over-admission during brief sync windows.",
      },
    ],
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
    ],
    linkedQuestionId: "sd-int-rate-limiter",
  },
  {
    id: "lesson-sd-int-distributed-reliability",
    track: "system-design",
    level: "intermediate",
    order: 6,
    title: "Replication, Sharding, CAP Theorem, Queues & Kafka Event Streaming",
    subtitle: "Hot shards, CP vs AP trade-offs, microservices + API gateway, DLQs, idempotency keys & event logs",
    readMinutes: 10,
    summary:
      "When a single database or monolith hits its ceiling during a massive ticket pre-sale, distributed reliability depends on smart replication, shard-key selection, CAP-aware consistency, asynchronous queues with DLQs, and durable Kafka event streams.",
    keyTakeaways: [
      "Leader-follower replication scales reads and provides failover (watch for replication lag on read-your-own-writes); sharding partitions writes horizontally—choose shard keys carefully to avoid hot shards (e.g., sharding purely by concert_id melts one shard during a Taylor Swift drop).",
      "Under the CAP theorem, when a network partition (P) happens, choose CP (strong consistency, rejecting ambiguous writes) for seat booking & payments, and AP (high availability with eventual consistency) for browsing concert pages or reviews.",
      "Decompose into independent microservices behind an API Gateway (auth, routing, token-bucket bot rate limiting) only where team autonomy or independent scaling warrants the distributed overhead.",
      "Move slow post-checkout tasks (confirmation emails, QR ticket PDFs, analytics) onto Message Queues with Dead-Letter Queues (DLQs) for poison messages, guard retries with Idempotency Keys, and use Kafka event streaming when multiple consumer groups need durable, replayable event logs.",
    ],
    sections: [
      {
        heading: "1. Replication, Hot Shards & CAP Trade-Offs",
        body: "Read replicas absorb concert-browsing reads, while primary nodes handle seat reservations. If you shard the orders table by concert_id, 100% of Eras Tour writes land on one hot shard while other shards sit idle. Fix hot shards by using a composite shard key like (concert_id, section_id) or hashing by user_id/order_id. During a datacenter network partition, apply CAP pragmatically per subsystem: seat allocation stays CP (never double-sell a seat), while catalog browsing stays AP (serve slightly stale cached pages rather than an outage).",
      },
      {
        heading: "2. Queues + DLQ, Idempotency Keys & Kafka Event Streaming",
        body: "Keep POST /orders fast by committing the seat reservation and returning 202/200, then publishing an OrderConfirmed event. Traditional message queues (SQS/RabbitMQ) route work to competing workers and move repeatedly failing jobs to a Dead-Letter Queue (DLQ) for inspection. Because mobile networks drop responses, clients send an Idempotency-Key header so retries return the original order instead of charging twice. When multiple downstream systems (Email, Fraud Detection, Real-Time Analytics, Warehouse) all need the same immutable event stream with independent offsets and replay, use Apache Kafka.",
        code: {
          language: "architecture",
          snippet: `POST /orders (Idempotency-Key: uuid-123)\n  -> API Gateway (Token Bucket Bot Limit)\n  -> Order Service (ACID Seat Hold + Idempotency Table)\n  -> Kafka Topic: orders.confirmed (Partitioned, Durable, Replayable)\n       |-> Consumer Group A: Ticket PDF + S3 + Email (with DLQ on failure)\n       |-> Consumer Group B: Real-Time Analytics / ClickHouse\n       |-> Consumer Group C: Anti-Scalping Fraud Detection`,
        },
      },
    ],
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
      {
        label: "karanpratapsingh/system-design",
        url: "https://github.com/karanpratapsingh/system-design",
      },
      {
        label: "ByteByteGoHq/system-design-101",
        url: "https://github.com/ByteByteGoHq/system-design-101",
      },
    ],
  },
  {
    id: "lesson-sd-int-distributed-primitives",
    track: "system-design",
    level: "intermediate",
    order: 7,
    title: "Consistent Hashing, Distributed Locking & Consensus",
    subtitle: "Virtual nodes, Bloom filters, Raft/Paxos, Gossip, Merkle trees & fencing tokens",
    readMinutes: 10,
    summary:
      "Beneath every horizontally scalable database, cache cluster, and coordinator sits a small set of battle-tested distributed primitives. Master these to answer deep-dive follow-ups with confidence.",
    keyTakeaways: [
      "Consistent hashing maps keys and nodes onto a hash ring so adding/removing a node only remaps ~K/N keys; virtual nodes prevent uneven skew and hotspots.",
      "Bloom filters answer 'definitely not in set' or 'probably in set' in O(k) time and tiny RAM—used by Cassandra/RocksDB to skip disk reads for missing keys and by crawlers for URL deduplication.",
      "Consensus algorithms (Raft, Paxos) elect a single leader and replicate an ordered log across a majority quorum (2f + 1 nodes tolerate f failures) for metadata stores like etcd and ZooKeeper.",
      "Distributed locks (Redis SET NX PX / Redlock / ZooKeeper) require monotonic fencing tokens checked by the storage layer so a GC-paused client with an expired lease cannot overwrite newer writes.",
    ],
    sections: [
      {
        heading: "1. Consistent Hashing, Gossip & Merkle Trees",
        body: "Modulo hashing (hash(key) % N) remaps nearly every key whenever N changes, causing catastrophic cache misses. Consistent hashing places nodes on a 0..2^32-1 ring with 100–200 virtual nodes per physical server so load spreads evenly and failover shifts only a small slice to neighboring nodes. In leaderless clusters (Dynamo/Cassandra), nodes detect peer failures via decentralized Gossip protocols and reconcile diverging replicas efficiently using Merkle Trees (hash trees that pinpoint differing key ranges without transferring entire tables).",
        code: {
          language: "architecture",
          snippet: `Consistent Hash Ring (with Virtual Nodes):\n  Key "user:42" -> hash() -> clockwise to Node B (vnode #17)\n  Replicate to next 2 distinct physical nodes (Node C, Node A)\n\nDistributed Lock Safety:\n  Client 1 acquires Lock (token=33) -> pauses in GC -> Lock expires\n  Client 2 acquires Lock (token=34) -> writes to DB (last_token=34)\n  Client 1 wakes up -> sends write(token=33) -> DB REJECTS (33 < 34)`,
        },
      },
      {
        heading: "2. Raft Consensus vs Leaderless Quorums",
        body: "Use Raft/Paxos (CP) for small, critical coordination state—cluster membership, shard maps, leader election, and configuration (etcd, Consul, ZooKeeper). Use leaderless quorums (W + R > N) when high write availability across regions matters more than single-leader linearizability.",
      },
    ],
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
    ],
    linkedQuestionId: "sd-adv-kv-store",
    references: [
      {
        label: "karanpratapsingh/system-design",
        url: "https://github.com/karanpratapsingh/system-design",
      },
      {
        label: "InterviewReady/system-design-resources",
        url: "https://github.com/InterviewReady/system-design-resources",
      },
    ],
  },
  {
    id: "lesson-sd-int-resiliency-observability",
    track: "system-design",
    level: "intermediate",
    order: 8,
    title: "Resiliency Patterns, Saga/Outbox & Observability",
    subtitle: "Circuit Breaker, Bulkhead, Backoff+Jitter, Load Shedding, Transactional Outbox & OpenTelemetry",
    readMinutes: 9,
    summary:
      "Production systems fail in partial, noisy ways—slow downstreams, retry storms, and dual-write bugs. Learn the resiliency and observability patterns highlighted across large-scale architecture war stories.",
    keyTakeaways: [
      "Always pair retries with exponential backoff + jitter; blind immediate retries turn a brief blip into a self-inflicted DDoS retry storm.",
      "Circuit Breakers fail fast when a dependency's error rate spikes; Bulkheads isolate thread/connection pools per dependency so one slow partner never exhausts threads for the whole service.",
      "Avoid distributed 2-Phase Commit (2PC) across microservices—use the Transactional Outbox pattern (DB commit + outbox row -> CDC/poller -> Kafka) and Saga compensating transactions for multi-service workflows.",
      "Instrument the three pillars of observability (Structured Logs, Golden-Signal Metrics: Latency/Traffic/Errors/Saturation, and Distributed Traces with traceparent propagation) before scaling out.",
    ],
    sections: [
      {
        heading: "1. Preventing Cascading Failures (Circuit Breaker, Bulkhead & Load Shedding)",
        body: "When a downstream payment or recommendation service slows from 20ms to 10s, caller threads pile up until the upstream API collapses too. Set strict per-hop timeouts, wrap calls in a Circuit Breaker (Closed -> Open -> Half-Open probe), isolate pools with Bulkheads, and apply priority Load Shedding (drop non-critical analytics or recommendations first to keep checkout alive under extreme overload).",
      },
      {
        heading: "2. Transactional Outbox & Saga Pattern",
        body: "Updating PostgreSQL and then calling kafka.send() is a classic dual-write bug: if the process crashes between the two, your DB and event stream diverge forever. Instead, write the domain change and an outbox_events row inside the same local ACID transaction; Debezium CDC or a relay worker publishes the outbox row to Kafka with at-least-once delivery. For multi-service workflows (Reserve Inventory -> Charge Card -> Issue Ticket), coordinate a Saga with explicit compensating actions on failure.",
        code: {
          language: "architecture",
          snippet: `BEGIN TX (PostgreSQL)\n  INSERT INTO orders (...) VALUES (...);\n  INSERT INTO outbox_events (id, aggregate_id, type, payload) VALUES (...);\nCOMMIT TX\n  -> Debezium CDC reads WAL -> publishes to Kafka (exactly-once/at-least-once)\n  -> Downstream consumers deduplicate via event_id`,
        },
      },
    ],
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
    ],
    linkedQuestionId: "sd-int-notifications",
    references: [
      {
        label: "binhnguyennus/awesome-scalability",
        url: "https://github.com/binhnguyennus/awesome-scalability",
      },
      {
        label: "ashishps1/awesome-system-design-resources",
        url: "https://github.com/ashishps1/awesome-system-design-resources",
      },
    ],
  },
  {
    id: "lesson-sd-int-feeds-chat-geo",
    track: "system-design",
    level: "intermediate",
    order: 9,
    title: "Social Feeds, Real-Time Chat & Geospatial Search",
    subtitle: "Hybrid fan-out (celebrity problem), WebSocket chat presence, Quadtree/Geohash/H3 & Trie/Inverted Index",
    readMinutes: 10,
    summary:
      "Master the four most frequently asked intermediate HLD architectures—News Feeds, Chat, Geospatial Dispatch, and Typeahead/Full-Text Search—by understanding the exact data-structure trade-off behind each.",
    keyTakeaways: [
      "Social Feeds (Twitter/Instagram): Fan-out on write gives O(1) timeline reads via Redis, while fan-out on read avoids 50M-write storms for celebrities—production systems use Hybrid Fan-out.",
      "Real-Time Chat (WhatsApp/Slack): Maintain persistent WebSocket gateways mapped in a Redis connection registry, persist ordered messages in a wide-column store (Cassandra) keyed by (channel_id, msg_id), and throttle presence heartbeats.",
      "Geospatial Dispatch (Uber/DoorDash): Geohash encodes lat/lng into a prefix string (fast Redis GEO, watch boundary neighbors); Quadtrees split dense cities dynamically; Uber H3 hexagonal cells give uniform neighbor distances.",
      "Search & Autocomplete: Tries (prefix trees with cached top-k suggestions) power sub-50ms typeahead, while Inverted Indexes (Elasticsearch/OpenSearch) power full-text search with BM25 ranking.",
    ],
    sections: [
      {
        heading: "1. Hybrid Fan-Out Feeds & Persistent Chat Gateways",
        body: "When a regular user posts, async Kafka workers push the post ID into each follower's Redis home timeline (fan-out on write). When a celebrity with 40M followers posts, skip fan-out on write; instead, at timeline read time, merge the user's precomputed Redis feed with the latest posts from the few celebrities they follow. For chat, WebSocket gateways hold stateful TCP sockets while backend message services remain stateless—looking up recipient_id -> gateway_node in Redis and pushing over internal pub-sub or gRPC.",
      },
      {
        heading: "2. Geospatial Indexing (Geohash vs Quadtree vs H3) & Search",
        body: "For 2M drivers pinging GPS every 4 seconds (500k writes/sec), updating an R-tree on disk is too slow. Keep live driver coordinates in memory (sharded by city/region) using Geohash or H3 hexagonal grid cells, querying the target cell plus its immediate neighbors to avoid edge misses, then acquire an atomic lock on the matched driver during offer dispatch.",
        code: {
          language: "architecture",
          snippet: `News Feed Read:  User -> Timeline Service -> Redis (Precomputed IDs) + Merge Celebrity Posts -> Hydrate\nGeospatial Ping: Driver (4s GPS) -> Ingestion Gateway -> Regional In-Memory H3/Geohash Index\n                                                       |-> Async Kafka -> Trip History DB`,
        },
      },
    ],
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
    ],
    linkedQuestionId: "sd-int-news-feed",
    references: [
      {
        label: "checkcheckzz/system-design-interview",
        url: "https://github.com/checkcheckzz/system-design-interview",
      },
      {
        label: "ByteByteGoHq/system-design-101",
        url: "https://github.com/ByteByteGoHq/system-design-101",
      },
      {
        label: "donnemartin/system-design-primer",
        url: "https://github.com/donnemartin/system-design-primer",
      },
    ],
  },
  {
    id: "lesson-sd-adv-consistency-cache",
    track: "system-design",
    level: "advanced",
    order: 10,
    title: "Financial Consistency, Double-Entry Ledgers & Cache Stampedes",
    subtitle: "Idempotency state machines, sub-ledger sharding, and singleflight caching",
    readMinutes: 10,
    summary:
      "Staff-level design focuses on invariants that cannot break under retries, partial failures, hot accounts, and flash-sale cache expirations.",
    keyTakeaways: [
      "Financial ledgers are append-only and double-entry: every transaction creates balanced debit and credit entries summing to zero.",
      "Idempotency keys must store the request payload hash and lifecycle state (STARTED, COMPLETED, FAILED) inside the same ACID database transaction.",
      "Mitigate hot merchant accounts (lock contention on a single balance row) by sharding into N sub-ledger buckets and aggregating on read.",
      "Stop cache stampedes (thundering herd) using request coalescing (singleflight), probabilistic early expiration, or local L1 Caffeine caches for hot keys.",
    ],
    sections: [
      {
        heading: "1. Immutable Double-Entry & Idempotency",
        body: "Never overwrite a mutable balance column without an audit trail. Record immutable ledger_entries (account_id, amount, direction, tx_id) with a unique constraint on idempotency_key. If a client retries after a timeout, return the stored outcome instead of charging twice.",
      },
      {
        heading: "2. Multi-Region Cache Invalidation via CDC",
        body: "TTL-only caches serve stale prices during flash sales. Pair short TTLs with Debezium CDC streaming DB commits to regional invalidation consumers, plus singleflight locking so only one origin query repopulates an expired hot key.",
      },
    ],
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
    ],
    linkedQuestionId: "sd-adv-payment-ledger",
    references: [
      {
        label: "ByteByteGoHq/system-design-101",
        url: "https://github.com/ByteByteGoHq/system-design-101",
      },
      {
        label: "binhnguyennus/awesome-scalability",
        url: "https://github.com/binhnguyennus/awesome-scalability",
      },
    ],
  },
  {
    id: "lesson-sd-adv-cloud-infra-events",
    track: "system-design",
    level: "advanced",
    order: 11,
    title: "Containers, Kubernetes, Autoscaling, Service Discovery & Edge Compute",
    subtitle: "Docker/K8s orchestration, autoscaling signals, serverless vs edge functions & full pre-sale blueprint",
    readMinutes: 10,
    summary:
      "Connect modern cloud-native infrastructure—Docker containers, Kubernetes orchestration, predictive autoscaling, service discovery, and serverless/edge compute—into a complete blueprint that survives 100x traffic spikes.",
    keyTakeaways: [
      "Containers (Docker) package immutable app + runtime dependencies; Kubernetes orchestrates scheduling, self-healing restarts, rolling deploys, and health probes (liveness vs readiness) across nodes.",
      "Autoscaling (HPA/KEDA) should trigger on leading signals—request rate, p99 latency, or Kafka/SQS queue depth—not just lagging CPU, and scheduled events like a 10:00 AM ticket drop require pre-warming.",
      "Service Discovery (Kubernetes DNS, Consul, or Envoy service mesh) dynamically tracks ephemeral pod IPs as instances scale up, crash, and reschedule.",
      "Use Serverless functions for bursty, spiky async handlers (e.g., webhook processors, ticket PDF generation) and Edge Functions (Cloudflare Workers / Vercel Edge) for ultra-low-latency auth checks, geo-routing, and virtual waiting rooms right next to the user.",
    ],
    sections: [
      {
        heading: "1. Containers, Kubernetes, Autoscaling & Service Discovery",
        body: "Docker guarantees the exact same binary runs from laptop to production. Kubernetes schedules container pods across availability zones, routes traffic only to pods passing readiness probes, and replaces crashed pods automatically. Because pod IPs are ephemeral, internal callers never hardcode IPs—they call logical service names resolved via Service Discovery (CoreDNS / service mesh sidecars). For autoscaling, CPU reacts too slowly for a 10x spike in 3 seconds: combine scheduled pre-scaling before a ticket drop with KEDA/HPA scaling on queue lag and in-flight requests.",
      },
      {
        heading: "2. Serverless, Edge Functions & Full Pre-Sale Blueprint",
        body: "Long-running Kubernetes pods avoid cold starts and optimize steady baseline cost, whereas Serverless functions scale to zero for sporadic workloads (like payment webhook handlers or S3 PDF generators) at the trade-off of cold-start latency and execution time limits. Edge Functions run lightweight V8 isolates in 100+ global PoPs (<10ms latency) to enforce virtual waiting-room tokens, bot checks, and A/B routing before traffic ever reaches your origin region.",
        code: {
          language: "architecture",
          snippet: `Global Users -> DNS -> CDN + DDoS/WAF + Edge Function (Virtual Waiting Room Token)\n                         |-> Reverse Proxy / API Gateway (JWT + Token Bucket)\n                         |-> Kubernetes Stateless Services (Service Discovery + Pre-Warmed HPA)\n                               |-> Redis Cluster (Cache-Aside + Pub-Sub + 10-min Seat Hold)\n                               |-> Sharded SQL Primary (ACID Orders + Idempotency Keys)\n                               |-> Kafka -> Serverless Workers -> S3 Presigned Ticket PDF`,
        },
      },
    ],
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
    ],
    linkedQuestionId: "sd-int-ticket-booking",
    references: [
      {
        label: "ByteByteGoHq/system-design-101",
        url: "https://github.com/ByteByteGoHq/system-design-101",
      },
      {
        label: "binhnguyennus/awesome-scalability",
        url: "https://github.com/binhnguyennus/awesome-scalability",
      },
    ],
  },
  {
    id: "lesson-sd-adv-storage-media-engines",
    track: "system-design",
    level: "advanced",
    order: 12,
    title: "Storage Engines (LSM vs B-Tree), Video Streaming & Web Crawlers",
    subtitle: "WAL/MemTable/SSTable, quorum tuning, DAG video transcoding (HLS/DASH) & polite URL frontiers",
    readMinutes: 10,
    summary:
      "Staff-level interviews regularly drill beneath APIs into disk storage engines, high-bandwidth video transcoding pipelines, and planet-scale crawling architectures.",
    keyTakeaways: [
      "B-Trees (PostgreSQL/MySQL) update fixed-size pages in place—great for predictable read latency and range scans; LSM-Trees (RocksDB/Cassandra) append to a WAL + in-memory MemTable and flush immutable sorted SSTables—great for massive sequential write throughput.",
      "In Dynamo-style KV stores, tuning N (replicas), W (write quorum), and R (read quorum) lets you trade latency for consistency: W + R > N guarantees read/write overlap; sloppy quorums + hinted handoff preserve availability during node outages.",
      "Video platforms (YouTube/Netflix) split uploaded videos into GOPs and run parallel DAG transcoding into multiple resolutions/codecs (HLS/MPEG-DASH) so players switch bitrates dynamically, pushing hot videos proactively to ISP edge CDN PoPs.",
      "Web Crawlers separate priority queues (freshness/importance) from per-host politeness queues (rate limiting per domain), cache DNS locally, deduplicate URLs with Bloom Filters, and detect near-duplicate pages with SimHash.",
    ],
    sections: [
      {
        heading: "1. B-Tree vs LSM-Tree Storage Engines",
        body: "Every write in an LSM-Tree appends sequentially to a Write-Ahead Log (durability) and inserts into a sorted MemTable (Red-Black/SkipList). When full, it flushes to an immutable disk SSTable. Background compaction merges SSTables and removes tombstones, while per-SSTable Bloom Filters avoid scanning files that do not contain a requested key. Choose B-Trees for read-heavy OLTP with strict transactional locks; choose LSM-Trees for write-heavy telemetry, chat logs, and time-series stores.",
      },
      {
        heading: "2. Parallel Video Transcoding (DAG) & Adaptive Bitrate Streaming",
        body: "A single 4K 1-hour video takes hours to encode serially. Instead, clients upload resumable chunks directly to Object Storage via presigned URLs. A DAG scheduler splits the video into independent Group-of-Pictures (GOP) segments, encodes each segment across worker pools into 1080p/720p/480p H.264/AV1 renditions in parallel, generates HLS/DASH manifest playlists, and serves chunks through a multi-tier CDN.",
        code: {
          language: "architecture",
          snippet: `LSM Write Path:  PUT(k,v) -> Append WAL -> MemTable -> Flush SSTable -> Async Compaction\nVideo Pipeline:  Upload (Presigned S3) -> Split GOPs -> Parallel Transcode DAG -> HLS/DASH -> Edge CDN`,
        },
      },
    ],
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
    ],
    linkedQuestionId: "sd-adv-video-streaming",
    references: [
      {
        label: "donnemartin/system-design-primer",
        url: "https://github.com/donnemartin/system-design-primer",
      },
      {
        label: "ByteByteGoHq/system-design-101",
        url: "https://github.com/ByteByteGoHq/system-design-101",
      },
      {
        label: "InterviewReady/system-design-resources",
        url: "https://github.com/InterviewReady/system-design-resources",
      },
    ],
  },
  {
    id: "lesson-sd-adv-ml-systems",
    track: "system-design",
    level: "advanced",
    order: 13,
    title: "Production ML Systems Design (Feature Stores to Drift)",
    subtitle: "Framing ML problems, Retrieval -> Ranking funnels, Feature Store parity, Shadow/Canary & Drift",
    readMinutes: 10,
    summary:
      "Inspired by Chip Huyen's ML Systems Design curriculum, learn how to architect end-to-end production ML pipelines—from deciding when ML is needed to preventing training-serving skew and catching live drift.",
    keyTakeaways: [
      "Always align business metrics (revenue, retention, session length) with offline ML metrics (AUC, NDCG@k, Precision/Recall) and verify whether a simpler heuristic baseline beats ML for v1.",
      "Large-scale recommendation & search systems use a multi-stage funnel to stay under 150ms: Candidate Generation (Two-Tower + ANN vector index: 10M -> 500) -> Deep Ranking (500 -> 50) -> Business/Diversity Re-ranking (50 -> 20).",
      "Training-serving skew occurs when offline training features differ from online serving transformations—solve it with a unified Feature Store (offline Parquet/warehouse + online Redis/DynamoDB backed by shared transformation logic).",
      "Roll out models safely via Shadow Mode (score live traffic silently), Canary Releases, and A/B experiments, while monitoring data drift (input distribution shifts) and concept drift (label/behavior shifts).",
    ],
    sections: [
      {
        heading: "1. Multi-Stage Retrieval & Ranking Funnel + Feature Store Parity",
        body: "Scoring 10 million candidate items with a heavy neural ranker on every request is impossible within a 150ms SLA. Precompute item embeddings offline, index them in an ANN vector store (FAISS/HNSW), retrieve the top ~500 candidates in <20ms using a lightweight Two-Tower user embedding, hydrate real-time session features (recent clicks from Kafka/Flink) from the Online Feature Store, run the heavy ranker on the 500 candidates, and apply business rules (diversity, freshness, policy filters) last.",
        code: {
          language: "architecture",
          snippet: `Online Request (<150ms):\n  User -> Candidate Gen (Two-Tower + ANN: 10M -> 500, ~20ms)\n       -> Feature Hydration (Online Feature Store / Redis, ~15ms)\n       -> Heavy Ranker (GPU/ONNX Batch Score: 500 -> 50, ~50ms)\n       -> Re-Ranker (Diversity, Cold-Start Boost, Policy Filter -> Top 20)\n\nFeedback Loop:\n  Impressions & Clicks -> Kafka -> Stream Features (Online) + Data Lake (Offline Training)`,
        },
      },
      {
        heading: "2. Safe Deployment, Cold Start & Drift Detection",
        body: "Never hard-cutover a new model to 100% of users. Start in Shadow Mode to verify latency and prediction distributions without impacting users, then run an A/B test tracking guardrail metrics (p99 latency, error rate, user complaints). Handle cold-start users/items with content-based embeddings, popularity priors, or exploration (epsilon-greedy / contextual bandits), and alert automatically when feature distributions (PSI/KS-test) or online CTR diverge.",
      },
    ],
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
    ],
    linkedQuestionId: "sd-adv-ml-recommender",
    references: [
      {
        label: "chiphuyen/machine-learning-systems-design",
        url: "https://github.com/chiphuyen/machine-learning-systems-design",
      },
      {
        label: "binhnguyennus/awesome-scalability",
        url: "https://github.com/binhnguyennus/awesome-scalability",
      },
    ],
  },
  {
    id: "lesson-sd-adv-llm-rag-systems",
    track: "system-design",
    level: "advanced",
    order: 14,
    title: "LLM Serving & Enterprise RAG Systems at Scale",
    subtitle: "Hybrid BM25 + Vector search, ACL pre-filtering, semantic caching, vLLM batching & evals",
    readMinutes: 10,
    summary:
      "Modern system design interviews increasingly test AI-native infrastructure: building accurate, low-latency, permission-safe Retrieval-Augmented Generation (RAG) and GPU-efficient LLM serving layers.",
    keyTakeaways: [
      "Naive vector-only search misses exact identifiers (error codes, SKUs, names); combine BM25 lexical search + dense Vector ANN (HNSW) via Reciprocal Rank Fusion (RRF), followed by a cross-encoder reranker.",
      "In multi-tenant enterprise RAG, enforce document-level RBAC/ACL permissions as pre-filters inside the retrieval index—never post-filter after retrieval or you risk leaking snippets and returning empty top-k results.",
      "Cut GPU cost and Time-To-First-Token (TTFT) using semantic caching (embedding similarity hit), prompt prefix caching, model routing (small fast model for simple queries, frontier model for complex reasoning), and continuous batching (vLLM / PagedAttention).",
      "Treat prompts, chunking strategies, and retrieval pipelines as versioned code guarded by automated offline evals (Recall@k, Faithfulness/Groundedness, Citation Accuracy) and PII/prompt-injection guardrails.",
    ],
    sections: [
      {
        heading: "1. Ingestion, Hybrid Retrieval & Permission-Safe RAG",
        body: "Use structure-aware chunking (respecting headings, tables, and code blocks) with incremental change-detection so edited docs re-embed asynchronously via Kafka without full re-indexing. Attach tenant_id and acl_group_ids as indexed metadata. At query time, run hybrid BM25 + vector search with mandatory ACL pre-filtering, fuse results with RRF, rerank the top 50 chunks down to the top 5–8 with a cross-encoder, and pass them to the LLM with explicit citation IDs.",
        code: {
          language: "architecture",
          snippet: `Query -> Guardrails (PII / Injection) -> Semantic Cache (Redis Vector)\n           | (miss) -> Hybrid Retrieval (BM25 + HNSW with ACL Pre-Filter)\n           |        -> Cross-Encoder Reranker (Top 50 -> Top 6 Chunks)\n           |        -> Model Router -> LLM Serving (vLLM Continuous Batching + SSE Stream)\n           |        -> Citation Verifier + Async Eval Telemetry`,
        },
      },
      {
        heading: "2. LLM Serving Economics, Streaming & Guardrails",
        body: "LLM inference is memory-bandwidth bound during decode and compute bound during prefill. Stream tokens over Server-Sent Events (SSE) to optimize perceived latency (TTFT < 1–2s), enforce token-per-minute (TPM) + request-per-minute (RPM) rate limits per tenant, and cap max context length to bound KV-cache memory. Run lightweight classifier guardrails on inputs and outputs to block prompt injection and PII leakage.",
      },
    ],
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
    ],
    linkedQuestionId: "sd-adv-rag-platform",
    references: [
      {
        label: "systemdesign42/system-design-academy",
        url: "https://github.com/systemdesign42/system-design-academy",
      },
      {
        label: "chiphuyen/machine-learning-systems-design",
        url: "https://github.com/chiphuyen/machine-learning-systems-design",
      },
    ],
  },

  // ===================== ALGORITHMS =====================
  {
    id: "lesson-alg-basic-window",
    track: "algorithms",
    level: "basic",
    order: 1,
    title: "Sliding Window & Two-Pointer Invariants",
    subtitle: "Converting O(n^2) brute-force subarray scans into clean O(n) single-pass solutions",
    readMinutes: 7,
    summary:
      "Sliding window problems test whether you can state a crisp loop invariant, maintain incremental window state in O(1), and analyze exact time and space bounds.",
    keyTakeaways: [
      "Expand the right pointer to include new elements; shrink the left pointer only while the window violates the constraint (e.g., distinct chars > k).",
      "Each index is visited at most twice (once by right, once by left), guaranteeing amortized O(n) time.",
      "Use a HashMap (or fixed int[128] array for ASCII) to track frequencies and remove zero-count keys immediately so map.size() equals distinct count.",
      "Always verify edge cases aloud: k = 0, empty string, single character, and full Unicode inputs.",
    ],
    sections: [
      {
        heading: "1. Template Invariant",
        body: "Maintain a frequency map over s[left..right]. After adding s[right], advance left in a while loop until map.size() <= k, decrementing counts and deleting keys reaching zero. Then update maxLen = Math.max(maxLen, right - left + 1).",
        code: {
          language: "java",
          snippet: `Map<Character, Integer> freq = new HashMap<>();\nint left = 0, best = 0;\nfor (int right = 0; right < s.length(); right++) {\n  char c = s.charAt(right);\n  freq.merge(c, 1, Integer::sum);\n  while (freq.size() > k) {\n    char out = s.charAt(left++);\n    if (freq.merge(out, -1, Integer::sum) == 0) freq.remove(out);\n  }\n  best = Math.max(best, right - left + 1);\n}`,
        },
      },
      {
        heading: "2. Unbounded Stream Follow-Up",
        body: "If characters arrive as a stream and you cannot index s[left], store each character's LAST seen index in a LinkedHashMap (access-ordered). When size exceeds k, evict the entry with the smallest last-seen index in O(1) and jump left to evictedIndex + 1.",
      },
    ],
    interviewPitfalls: [
      "Leaving keys with count 0 inside the HashMap, breaking freq.size() checks.",
      "Forgetting that space complexity is O(min(n, k, alphabetSize)), not blindly O(n).",
    ],
    quickCheck: [
      {
        question:
          "Why is the nested while-loop inside a sliding window still O(n) overall time complexity?",
        options: [
          "Because HashMap operations are O(log n)",
          "Because the left pointer only moves forward and can increment at most n times across the entire execution",
          "Because the outer loop skips elements",
          "Because Java optimizes while loops into O(1)",
        ],
        correctIndex: 1,
        explanation:
          "Both left and right move monotonically from 0 to n - 1, giving at most 2n pointer transitions total.",
      },
    ],
    linkedQuestionId: "alg-basic-sliding-window",
  },
  {
    id: "lesson-alg-int-lru-dag",
    track: "algorithms",
    level: "intermediate",
    order: 2,
    title: "O(1) Cache Design (LRU) & Graph Topological Sort (Kahn's BFS)",
    subtitle: "Pointer invariants, sentinel nodes, in-degree tracking, and cycle detection",
    readMinutes: 8,
    summary:
      "Data structure design and DAG scheduling are among the most frequent mid-to-senior coding questions because they combine clean abstraction with tricky edge cases.",
    keyTakeaways: [
      "LRU Cache pairs HashMap<K, Node> (O(1) lookup) with a Doubly Linked List (O(1) move-to-front and tail eviction).",
      "Always use dummy sentinel head and tail nodes in a doubly linked list to eliminate null-check branches.",
      "Kahn's BFS topological sort enqueues all 0-in-degree nodes; processing queue layers naturally counts minimum parallel waves.",
      "If processedNodes < totalNodes when the queue empties, the directed graph contains a cycle.",
    ],
    sections: [
      {
        heading: "1. Sentinel Doubly Linked List Helpers",
        body: "Isolate pointer mutations into two tiny private methods: unlink(Node) and insertAfterHead(Node). Every get() and put() composes those two operations cleanly without pointer corruption.",
      },
      {
        heading: "2. Concurrency & TTL Extensions",
        body: "In interviews, expect a follow-up on thread safety: a single ReentrantLock serializes all reads (since get() mutates list order!). Mention lock striping (sharded segments like Caffeine/ConcurrentHashMap) and lazy TTL expiration on access + background sweep.",
      },
    ],
    interviewPitfalls: [
      "Forgetting to store the key inside the linked-list Node—you need tail.prev.key to delete the evicted entry from the HashMap.",
      "Using a ReentrantReadWriteLock for LRU get() while mutating linked-list pointers under a read lock (data race!).",
    ],
    quickCheck: [
      {
        question:
          "Why does each Node in an LRU Cache doubly linked list need to store both key and value?",
        options: [
          "To sort keys alphabetically",
          "So when evicting the tail node at capacity, you know which key to remove from the HashMap in O(1)",
          "To support null values",
          "Because HashMap cannot store references",
        ],
        correctIndex: 1,
        explanation:
          "Eviction pops the least-recently-used node from the list tail; storing key on the node lets you call map.remove(evicted.key) in O(1).",
      },
    ],
    linkedQuestionId: "alg-int-lru-cache",
  },
  {
    id: "lesson-alg-adv-heaps-dp",
    track: "algorithms",
    level: "advanced",
    order: 3,
    title: "K-Way Heap Merging & Binary Search on Answer Spaces",
    subtitle: "O(N log K) streaming merges, external sort chunks, and monotonic feasibility checks",
    readMinutes: 9,
    summary:
      "Senior algorithm interviews reward spotting when a problem collapses from O(N^2 * K) DP into O(N log(Sum)) binary search, or scales cleanly beyond RAM using heaps.",
    keyTakeaways: [
      "A Min-Heap (PriorityQueue) of size K merges K sorted iterators lazily in O(N log K) time and O(K) memory.",
      "For files larger than RAM, sort fixed-size chunks onto disk and run an external K-way merge with buffered I/O readers.",
      "Whenever a minimization problem has a monotonic predicate feasible(limit) (false, false, ..., true, true), Binary Search on [max(item), sum(items)] + O(N) greedy check beats O(N^2 * K) DP.",
    ],
    sections: [
      {
        heading: "1. Lazy K-Way Merge Iterator",
        body: "Seed a PriorityQueue with one wrapper entry (currentValue, iterator) per non-empty stream. Each next() polls the smallest entry and pushes the next element from that exact iterator if available.",
        code: {
          language: "java",
          snippet: `PriorityQueue<StreamCursor> pq = new PriorityQueue<>(\n  Comparator.comparingLong(c -> c.current.timestamp())\n);\nfor (Iterator<LogEvent> it : streams) {\n  if (it.hasNext()) pq.offer(new StreamCursor(it.next(), it));\n}`,
        },
      },
      {
        heading: "2. Recognizing Binary Search on Answer",
        body: "When asked to 'minimize the maximum workload/capacity/latency across K partitions', test if you can greedily verify a candidate limit X in O(N). If yes, binary search X with long bounds to prevent integer overflow.",
      },
    ],
    interviewPitfalls: [
      "Pushing all N elements from all K streams into the heap upfront—wastes O(N) memory and degrades to O(N log N) instead of O(N log K).",
      "Using int for mid = (lo + hi) / 2 when summing large job weights—always use long and lo + (hi - lo) / 2.",
    ],
    quickCheck: [
      {
        question:
          "What is the time and heap-memory complexity of lazily merging N total events across K sorted streams using a min-heap?",
        options: [
          "O(N * K) time, O(N) space",
          "O(N log K) time, O(K) space",
          "O(N log N) time, O(N) space",
          "O(K log N) time, O(1) space",
        ],
        correctIndex: 1,
        explanation:
          "The heap holds at most one active element per stream (size K), and each of the N elements is offered and polled once in O(log K).",
      },
    ],
    linkedQuestionId: "alg-adv-kway-merge",
  },

  // ===================== DEVOPS & SRE =====================
  {
    id: "lesson-devops-basic-docker",
    track: "devops",
    level: "basic",
    order: 1,
    title: "Container Internals & Production Java Dockerfiles",
    subtitle: "Linux namespaces, cgroups, multi-stage builds, and JVM container awareness",
    readMinutes: 7,
    summary:
      "Containers are not lightweight VMs—they are standard Linux processes isolated by kernel namespaces and constrained by cgroups. Knowing this explains how to build lean, secure, fast-caching images.",
    keyTakeaways: [
      "Linux namespaces isolate what a process can SEE (PID, NET, MNT, UTS, IPC, USER); cgroups limit what a process can USE (CPU quota, memory max).",
      "Multi-stage builds compile in a full JDK/Maven stage and copy only the runtime JAR/layers into a slim JRE or distroless image.",
      "Order Dockerfile instructions from least-frequently changed (pom.xml + dependency download) to most-frequently changed (src/) to maximize layer cache hits.",
      "Modern JVMs respect cgroup memory limits via -XX:MaxRAMPercentage=75.0 (leaving headroom for Metaspace, thread stacks, and direct buffers).",
    ],
    sections: [
      {
        heading: "1. Optimized Multi-Stage Spring Boot Dockerfile",
        body: "Separate dependency resolution from application compilation, run as a non-root user, and copy only the built artifact into a minimal runtime base image.",
        code: {
          language: "yaml",
          snippet: `FROM maven:3.9-eclipse-temurin-21 AS builder\nWORKDIR /build\nCOPY pom.xml .\nRUN mvn -B dependency:go-offline\nCOPY src ./src\nRUN mvn -B package -DskipTests\n\nFROM eclipse-temurin:21-jre-jammy\nRUN useradd -r -u 1001 appuser\nWORKDIR /app\nCOPY --from=builder /build/target/*.jar app.jar\nUSER 1001\nENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]`,
        },
      },
    ],
    interviewPitfalls: [
      "Setting JVM -Xmx equal to 100% of the container memory limit—native memory (Metaspace + stacks + off-heap) pushes the container over limit and triggers Linux OOMKill (Exit 137).",
      "Running containers as root (UID 0), expanding blast radius if a container breakout occurs.",
    ],
    quickCheck: [
      {
        question:
          "Why should a Java container set MaxRAMPercentage around 70–75% rather than 100% of the Kubernetes memory limit?",
        options: [
          "Java refuses to start above 75%",
          "The JVM requires additional non-heap native memory (Metaspace, thread stacks, code cache, direct buffers) inside the same cgroup limit",
          "Docker reserves 25% for image layers",
          "GC stops working above 75%",
        ],
        correctIndex: 1,
        explanation:
          "The cgroup memory limit counts total process RSS (heap + native memory). Giving 100% to heap causes frequent OOMKills.",
      },
    ],
    linkedQuestionId: "devops-basic-docker",
  },
  {
    id: "lesson-devops-int-k8s-cicd",
    track: "devops",
    level: "intermediate",
    order: 2,
    title: "Kubernetes Zero-Downtime Lifecycle, Probes & Canary Rollouts",
    subtitle: "Graceful SIGTERM draining, startup/readiness/liveness probes, and expand-and-contract DB migrations",
    readMinutes: 9,
    summary:
      "Brief 502 errors during Kubernetes deployments happen because pod termination and kube-proxy endpoint removal happen asynchronously. Closing that race condition is a staple SRE interview topic.",
    keyTakeaways: [
      "startupProbe protects slow-starting JVM apps from being killed by livenessProbe; readinessProbe gates Service traffic; livenessProbe restarts wedged processes.",
      "Add a preStop sleep (5–10s) alongside Spring's server.shutdown=graceful so kube-proxy/Ingress stops routing traffic BEFORE the app closes its port.",
      "Never put external DB checks in livenessProbe—a brief DB blip will restart every pod simultaneously in a crash loop.",
      "Use Expand-and-Contract migrations (add column -> dual-write -> backfill -> switch reads -> drop old column) for zero-downtime schema changes.",
    ],
    sections: [
      {
        heading: "1. Closing the Kubernetes Termination Race Condition",
        body: "When a Pod enters Terminating, kubelet sends SIGTERM in parallel with Endpoints/EndpointSlice removal. A 10-second preStop hook keeps the app accepting in-flight routed requests while load balancers drain the pod cleanly.",
        code: {
          language: "yaml",
          snippet: `lifecycle:\n  preStop:\n    exec:\n      command: ["sh", "-c", "sleep 10"]\nterminationGracePeriodSeconds: 45\nreadinessProbe:\n  httpGet: { path: /actuator/health/readiness, port: 8080 }\n  periodSeconds: 5\nlivenessProbe:\n  httpGet: { path: /actuator/health/liveness, port: 8080 }\n  periodSeconds: 15`,
        },
      },
    ],
    interviewPitfalls: [
      "Using the same /health endpoint that checks downstream databases for both readiness AND liveness probes.",
      "Renaming or dropping a database column in the same deployment as the code change, breaking old pods during a rolling update.",
    ],
    quickCheck: [
      {
        question:
          "Why does adding a short preStop sleep hook prevent 502 errors during Kubernetes rolling updates?",
        options: [
          "It gives Maven time to recompile",
          "It delays SIGTERM while kube-proxy and Ingress controllers asynchronously remove the terminating pod IP from routing tables",
          "It forces HPA to double replicas",
          "It pauses database transactions globally",
        ],
        correctIndex: 1,
        explanation:
          "Endpoint removal and SIGTERM occur concurrently; sleeping 5–10s before shutting down the HTTP server ensures no new traffic arrives after the socket closes.",
      },
    ],
    linkedQuestionId: "devops-int-k8s-resilience",
  },
  {
    id: "lesson-devops-adv-terraform-sre",
    track: "devops",
    level: "advanced",
    order: 3,
    title: "Terraform State Governance & Multi-Window SLO Burn-Rate Alerting",
    subtitle: "Blast-radius state isolation, drift detection, and symptom-based SRE observability",
    readMinutes: 9,
    summary:
      "At scale, monolithic IaC states and noisy CPU alerts paralyze engineering teams. Senior DevOps/SRE roles focus on safe state partitioning and error-budget-driven alerting.",
    keyTakeaways: [
      "Decompose Terraform state by environment (dev/stage/prod) and lifecycle/blast radius (networking, data stores, app services)—never put 40 services in one state file.",
      "Enforce remote state locking, plan-on-PR automation, pinned module versions, and scheduled drift detection.",
      "Alert on customer-facing SYMPTOMS (SLI availability & p99 latency error budget burn rate), not noisy CAUSES (like transient 85% CPU).",
      "Multi-window burn-rate alerts (e.g., 14.4x burn over 1h AND 5m) catch fast outages rapidly while avoiding false-positive pages.",
    ],
    sections: [
      {
        heading: "1. Error Budget & Burn-Rate Math",
        body: "A 99.9% monthly SLO allows 43.2 minutes of error budget per 30 days. A burn rate of 14.4 consumes 2% of the entire monthly budget in 1 hour—warranting an immediate page, while slow 1x–3x burns route to tickets instead of waking engineers at 3 AM.",
      },
      {
        heading: "2. Three Pillars Connected by Trace ID",
        body: "Pair Prometheus metrics (alerting), OpenTelemetry distributed traces (pinpointing which microservice span stalled), and structured JSON logs stamped with trace_id so on-call triage moves from symptom to root cause in minutes.",
      },
    ],
    interviewPitfalls: [
      "Using Terraform workspaces alone to isolate prod and dev accounts without separate IAM permissions and backend buckets.",
      "Paging on-call engineers for high CPU when request latency and error rates are completely healthy.",
    ],
    quickCheck: [
      {
        question:
          "Why is symptom-based SLO burn-rate alerting preferred over static CPU utilization alerts for paging on-call engineers?",
        options: [
          "CPU metrics cannot be collected in Kubernetes",
          "High CPU does not necessarily hurt users, whereas SLO burn alerts fire specifically when user-facing availability or latency error budgets are being consumed",
          "SLO alerts require zero instrumentation",
          "Burn-rate alerts automatically restart servers",
        ],
        correctIndex: 1,
        explanation:
          "Paging should correlate strictly with user impact. CPU saturation is valuable on a diagnostic dashboard, not as a primary wake-up page.",
      },
    ],
    linkedQuestionId: "devops-adv-terraform-sre",
  },

  // ===================== AWS ARCHITECTURE =====================
  {
    id: "lesson-aws-basic-vpc",
    track: "aws",
    level: "basic",
    order: 1,
    title: "Production Multi-AZ VPC Networking, Subnets & VPC Endpoints",
    subtitle: "Public vs private routing, stateful Security Groups, and cutting NAT Gateway costs",
    readMinutes: 8,
    summary:
      "Every AWS systems interview starts with network isolation: placing load balancers, compute tiers, and databases in the right subnets while eliminating unnecessary NAT data-processing costs.",
    keyTakeaways: [
      "Public subnets have a route 0.0.0.0/0 -> Internet Gateway (ALB, NAT Gateway); Private app subnets route outbound via per-AZ NAT Gateways; Isolated DB subnets have NO internet route.",
      "Deploy one NAT Gateway per AZ so an Availability Zone outage never severs outbound connectivity for surviving AZs.",
      "Security Groups are STATEFUL (return traffic allowed automatically) and support SG-to-SG chaining; NACLs are STATELESS subnet firewalls requiring explicit ephemeral port rules.",
      "Use free Gateway VPC Endpoints for S3 and DynamoDB (and Interface PrivateLink Endpoints for ECR/Secrets Manager) so traffic stays private and avoids NAT Gateway per-GB charges.",
    ],
    sections: [
      {
        heading: "1. Three-Tier Multi-AZ Subnet Blueprint",
        body: "Chain Security Groups tightly: Internet -> ALB SG (443) -> App SG (8080 from ALB SG only) -> RDS SG (5432 from App SG only). This enforces least-privilege lateral movement without hardcoding private IPs.",
        code: {
          language: "architecture",
          snippet: `VPC (10.0.0.0/16 across AZ-a, AZ-b, AZ-c)\n  |-- Public Subnets:   ALB + NAT Gateway (1 per AZ) -> IGW\n  |-- Private App:      ECS/EKS Tasks -> NAT GW + S3/DDB Gateway Endpoint\n  |-- Isolated Data:    RDS Multi-AZ Primary/Standby (no IGW/NAT route)`,
        },
      },
    ],
    interviewPitfalls: [
      "Putting a single NAT Gateway in AZ-a for all three AZs—creates a single point of failure AND incurs cross-AZ data transfer fees.",
      "Forgetting that S3 Gateway Endpoints are completely free and eliminate massive NAT Gateway bills for data-heavy apps.",
    ],
    quickCheck: [
      {
        question:
          "How should private-subnet containers access Amazon S3 without incurring NAT Gateway data-processing charges?",
        options: [
          "Move the containers into public subnets",
          "Attach a Gateway VPC Endpoint for S3 to the private subnet route tables",
          "Open port 443 on the Database NACL",
          "Use an Elastic IP on each container",
        ],
        correctIndex: 1,
        explanation:
          "Gateway VPC Endpoints for S3 and DynamoDB route traffic privately over the AWS backbone at zero hourly or per-GB cost.",
      },
    ],
    linkedQuestionId: "aws-basic-vpc",
  },
  {
    id: "lesson-aws-int-iam-compute",
    track: "aws",
    level: "intermediate",
    order: 2,
    title: "IAM Least Privilege (IRSA / Pod Identity) & AWS Compute Trade-Offs",
    subtitle: "Eliminating static keys with STS AssumeRole and choosing Lambda vs ECS Fargate vs EKS",
    readMinutes: 9,
    summary:
      "Senior AWS interviews probe both zero-trust IAM evaluation logic and pragmatic compute architecture—especially Java-specific cold-start mitigation on Lambda.",
    keyTakeaways: [
      "Never store long-lived IAM Access Keys in Secrets or env vars—use temporary STS credentials via EKS Pod Identity / IRSA or ECS Task Roles.",
      "Cross-account IAM access requires BOTH an allow in the caller's Identity Policy AND an allow in the target Role Trust Policy (or Resource Policy). An Explicit Deny anywhere always wins.",
      "Lambda excels for spiky, event-driven workloads (<15 min); mitigate Java cold starts with AWS Lambda SnapStart (Firecracker microVM snapshot) or GraalVM Native Image.",
      "ECS Fargate offers low operational overhead for steady containerized APIs; choose EKS when multi-team Kubernetes standardization, CRDs, or service meshes are required.",
    ],
    sections: [
      {
        heading: "1. IAM Policy Evaluation Order",
        body: "AWS evaluates: Explicit Deny (wins immediately) -> SCP / Resource Control Policy -> Resource-Based Policy -> Permission Boundary -> Session Policy -> Identity-Based Policy. Default is Implicit Deny.",
      },
      {
        heading: "2. Hosting Java on AWS Compute",
        body: "For sporadic PDF invoice generation: Lambda + SnapStart (pay-per-invocation, zero idle cost). For steady <50ms p99 APIs: ECS Fargate behind ALB with Compute Savings Plans. For a 60-service platform team needing Istio/ArgoCD: EKS with Karpenter autoscaling.",
      },
    ],
    interviewPitfalls: [
      "Granting cross-account S3/SQS permissions only in the caller's IAM role while forgetting the target account's trust/resource policy.",
      "Dismissing Java on AWS Lambda without mentioning Lambda SnapStart.",
    ],
    quickCheck: [
      {
        question:
          "For Role A in Account 1 to assume Role B in Account 2 via STS, which policies must grant permission?",
        options: [
          "Only Role A's identity policy",
          "Only Role B's trust policy",
          "Both Role A's identity policy (sts:AssumeRole) AND Role B's trust policy trusting Account 1 / Role A",
          "Only an AWS Organizations SCP",
        ],
        correctIndex: 2,
        explanation:
          "Cross-account access requires explicit mutual consent: Account 1 must allow assuming Role B, and Account 2's Role B trust policy must allow Account 1.",
      },
    ],
    linkedQuestionId: "aws-int-iam-security",
  },
  {
    id: "lesson-aws-adv-data-dr",
    track: "aws",
    level: "advanced",
    order: 3,
    title: "DynamoDB Partition Design, Aurora Global DB & Multi-Region DR",
    subtitle: "Hot-partition prevention, CQRS analytics pipelines, and concrete RPO/RTO failover",
    readMinutes: 10,
    summary:
      "Staff cloud architecture balances ultra-low-latency operational throughput, complex analytical queries, and deterministic disaster recovery targets (RPO & RTO).",
    keyTakeaways: [
      "DynamoDB scales horizontally by Partition Key hash: choose high-cardinality partition keys (e.g., package_id, not status or date) to prevent hot-partition throttling (1,000 WCU / 3,000 RCU per partition).",
      "Keep operational workloads fast in DynamoDB and stream mutations via DynamoDB Streams -> Firehose -> S3/Athena or OpenSearch for ad-hoc reporting.",
      "DynamoDB Global Tables give active-active multi-region writes (last-writer-wins eventual consistency); Aurora Global Database offers single-writer strong consistency with <1s cross-region storage replication.",
      "Match DR strategy to RPO/RTO: Backup & Restore (hours) -> Pilot Light (tens of mins) -> Warm Standby (minutes) -> Multi-Site Active-Active (near-zero).",
    ],
    sections: [
      {
        heading: "1. Meeting RPO < 1 min & RTO < 5 min",
        body: "Aurora Global Database replicates at the storage layer in under 1 second (meeting RPO < 1 min) and supports managed planned/unplanned failover in ~1 minute. Pair with Route 53 health checks, Amazon Route 53 Application Recovery Controller (ARC), and pre-provisioned Warm Standby compute in the secondary region to stay cleanly inside RTO < 5 min.",
      },
    ],
    interviewPitfalls: [
      "Using a low-cardinality field like region or order_status as a DynamoDB Partition Key, causing immediate ProvisionedThroughputExceededException.",
      "Confusing RPO (maximum acceptable data loss window) with RTO (maximum acceptable downtime to restore service).",
    ],
    quickCheck: [
      {
        question:
          "Why is using today's date (e.g., '2026-12-02') as a DynamoDB Partition Key an anti-pattern for 100k writes/sec?",
        options: [
          "DynamoDB does not allow hyphens in keys",
          "All writes for the current day hash to a single physical partition, causing severe hot-partition throttling",
          "Dates cannot be indexed in GSIs",
          "It doubles storage encryption fees",
        ],
        correctIndex: 1,
        explanation:
          "All concurrent writes hit one partition capped at ~1,000 WCU/sec. Use a high-cardinality key or append a write-sharding suffix.",
      },
    ],
    linkedQuestionId: "aws-adv-dynamodb-aurora",
  },
];

export function getLessonsByTrack(track: TrackId): Lesson[] {
  return LESSONS.filter((l) => l.track === track).sort(
    (a, b) => a.order - b.order
  );
}
