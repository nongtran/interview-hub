import type {
  DifficultyLevel,
  InterviewQuestion,
  TrackId,
  TrackMeta,
} from "../types/interview";
import { DESIGN_PATTERNS_QUESTIONS } from "./designPatternsQuestions";
import { FDE_QUESTIONS, FDE_SEEDED_SRS_IDS } from "./fdeQuestions";
import {
  DEFAULT_SEEDED_SRS_IDS as STAFF_SEEDED_SRS_IDS,
  NEW_STAFF_QUESTIONS,
  QA_ENRICHMENTS,
} from "./staffQaExtensions";

export const DEFAULT_SEEDED_SRS_IDS: string[] = [
  ...STAFF_SEEDED_SRS_IDS,
  ...FDE_SEEDED_SRS_IDS,
];

export const TRACKS: TrackMeta[] = [
  {
    id: "java-spring",
    name: "Java & Spring Boot",
    shortName: "Java & Spring",
    emoji: "☕",
    theme: "emerald",
    isFlagship: true,
    tagline:
      "JVM internals, Java 21+ Virtual Threads, Spring Boot 3.x, High-Performance JPA & Spring AI",
    description:
      "Master Senior-to-Principal Java & Spring architecture: JVM GC tuning (G1/ZGC), JMM happens-before, HikariCP & JPA locking, Spring Modulith, OpenTelemetry observability, and resilient distributed microservices.",
    defaultLanguage: "java",
    corePillars: [
      "JVM, JMM & Virtual Threads",
      "Spring Boot 3 & Modulith",
      "High-Performance JPA & HikariCP",
      "Distributed Outbox & Spring AI",
    ],
  },
  {
    id: "system-design",
    name: "System Design",
    shortName: "System Design",
    emoji: "🏛️",
    theme: "indigo",
    isFlagship: true,
    tagline:
      "Distributed systems, DDIA storage engines, multi-region consistency, migrations & Staff+ RFCs",
    description:
      "End-to-end Staff/Principal architecture interviews covering capacity math, consistent hashing, quorums, double-entry ledgers, real-time feeds, zero-downtime migrations, and enterprise RAG/LLM serving.",
    defaultLanguage: "architecture",
    corePillars: [
      "DDIA Storage & Consensus",
      "High-Concurrency & Caching",
      "Multi-Region DR & Migrations",
      "Principal RFC & Trade-Off Defense",
    ],
  },
  {
    id: "ai-agents",
    name: "AI Agents",
    shortName: "AI Agents",
    emoji: "🤖",
    theme: "violet",
    isFlagship: true,
    tagline:
      "Anthropic agent patterns, MCP & A2A protocols, durable LangGraph runtimes, evals & OWASP security",
    description:
      "Design and harden production agentic systems: deterministic workflows vs. autonomous loops, checkpointed HITL state machines, scaling 150+ MCP tools, calibrated LLM-as-a-Judge evals, and Zero-Trust sandboxing.",
    defaultLanguage: "architecture",
    corePillars: [
      "Workflows vs. Autonomous Agents",
      "MCP, A2A & Durable State",
      "Production Evals & Economics",
      "OWASP Agentic Security",
    ],
  },
  {
    id: "ai-sdlc",
    name: "AI-SDLC",
    shortName: "AI-SDLC",
    emoji: "⚡",
    theme: "amber",
    isFlagship: true,
    tagline:
      "Spec-Driven Development, Harness Engineering, Agentic TDD, DORA metrics & org governance",
    description:
      "Lead engineering organizations in the AI era: Martin Fowler's SDD levels, OpenAPI contract-first parallel agents, ArchUnit/CI structural guards, DORA stability realities, and regulated enterprise AI governance.",
    defaultLanguage: "spec",
    corePillars: [
      "DORA & AI-First Delivery",
      "Spec-Driven Development (SDD)",
      "Harness Engineering & TDD",
      "Principal Governance & Strategy",
    ],
  },
  {
    id: "fde",
    name: "Forward Deployed Engineer",
    shortName: "FDE",
    emoji: "🛰️",
    theme: "rose",
    isFlagship: true,
    tagline:
      "Palantir Decomp & Learning rounds, messy enterprise AI deployment, air-gapped VPCs & productization loops",
    description:
      "Master classic Palantir Delta / Decomposition interviews alongside modern AI-Era FDE loops (OpenAI, Anthropic, Scale AI): 4-week V1 scoping, unfamiliar API debugging, dirty ERP/EHR integration, enterprise evals, and escaping the consulting trap.",
    defaultLanguage: "architecture",
    corePillars: [
      "Decomp & 4-Week V1 Scoping",
      "Learning Round & Rapid Debugging",
      "Enterprise AI & Dirty Data Stacks",
      "Productization & Executive Loops",
    ],
  },
  {
    id: "design-patterns",
    name: "Design Patterns",
    shortName: "Design Patterns",
    emoji: "🧩",
    theme: "violet",
    isFlagship: false,
    tagline:
      "All 23 Gang of Four (GoF) patterns in modern Java 21, JDK internals & Spring Boot architecture",
    description:
      "Master every Creational, Structural, and Behavioral design pattern with clean Java 21 code examples, real-world JDK/Spring usages, trade-off tables, and interview-ready refactoring heuristics.",
    defaultLanguage: "java",
    corePillars: [
      "Creational Patterns (5)",
      "Structural Patterns (7)",
      "Behavioral Patterns (11)",
      "JDK & Spring Real-World Usage",
    ],
  },
  {
    id: "algorithms",
    name: "Algorithms",
    shortName: "Algorithms",
    emoji: "🧮",
    theme: "sky",
    isFlagship: false,
    tagline: "Data structures, complexity trade-offs, and optimal live problem solving",
    description:
      "Practice reasoning aloud through sliding windows, graphs, tries, heaps, and dynamic programming while justifying Big-O time/space complexity and edge cases.",
    defaultLanguage: "java",
    corePillars: [
      "Hash & Cache Structures",
      "Graphs & Shortest Paths",
      "Dynamic Programming",
      "Streaming & Heaps",
    ],
  },
  {
    id: "devops",
    name: "DevOps & SRE",
    shortName: "DevOps",
    emoji: "🐳",
    theme: "rose",
    isFlagship: false,
    tagline: "Containers, Kubernetes scheduling, CI/CD pipelines, IaC, and observability",
    description:
      "Hands-on operational scenarios spanning Docker internals, Kubernetes probes and HPA, zero-downtime canary releases, Terraform state safety, and SLO-driven incident triage.",
    defaultLanguage: "yaml",
    corePillars: [
      "Docker & Linux Isolation",
      "Kubernetes Operations",
      "CI/CD & Progressive Delivery",
      "Terraform & Observability",
    ],
  },
  {
    id: "aws",
    name: "AWS Architecture",
    shortName: "AWS",
    emoji: "☁️",
    theme: "sky",
    isFlagship: false,
    tagline: "Production cloud networking, IAM security, compute, databases, and DR",
    description:
      "Well-Architected AWS design drills across VPC subnets and Transit Gateway, IAM least-privilege boundaries, ECS/EKS vs Lambda, DynamoDB vs Aurora, and RPO/RTO disaster recovery.",
    defaultLanguage: "terraform",
    corePillars: [
      "VPC & Hybrid Networking",
      "IAM & Zero Trust",
      "ECS, EKS & Serverless",
      "DynamoDB, Aurora & DR",
    ],
  },
];

export const FLAGSHIP_TRACKS: TrackMeta[] = TRACKS.filter((t) => t.isFlagship);
export const SECONDARY_TRACKS: TrackMeta[] = TRACKS.filter((t) => !t.isFlagship);

export const TRACK_MAP: Record<TrackId, TrackMeta> = TRACKS.reduce(
  (acc, track) => {
    acc[track.id] = track;
    return acc;
  },
  {} as Record<TrackId, TrackMeta>
);

export const LEVEL_META: Record<
  DifficultyLevel,
  { label: string; shortLabel: string; cadence: string }
> = {
  basic: {
    label: "Basic / Foundational",
    shortLabel: "Basic",
    cadence: "Core mechanics, syntax clarity, and everyday engineering patterns",
  },
  intermediate: {
    label: "Intermediate / Senior",
    shortLabel: "Intermediate",
    cadence: "Internals, concurrency pitfalls, production trade-offs, and performance",
  },
  advanced: {
    label: "Advanced / Staff",
    shortLabel: "Advanced",
    cadence: "Low-level runtime tuning, distributed failure modes, and architecture leadership",
  },
};

export interface JavaSpringStage {
  level: DifficultyLevel;
  stageNumber: string;
  title: string;
  focus: string;
  topics: string[];
}

export const JAVA_SPRING_PROGRESSION: JavaSpringStage[] = [
  {
    level: "basic",
    stageNumber: "01",
    title: "Java Core & Spring Fundamentals",
    focus: "Solidify language semantics, memory layout, and dependency injection.",
    topics: [
      "equals() / hashCode() contract & HashMap buckets",
      "Stack vs Heap, immutability, String Pool & records",
      "Spring IoC container, Bean scopes & constructor injection",
      "REST controllers, validation & global @ControllerAdvice",
    ],
  },
  {
    level: "intermediate",
    stageNumber: "02",
    title: "Concurrency, Spring Boot Internals & JPA",
    focus: "Eliminate production bugs around threads, proxies, and database queries.",
    topics: [
      "CompletableFuture, ThreadPoolExecutor & synchronized vs ReentrantLock",
      "Spring Boot auto-configuration, @Conditional & starter mechanics",
      "Hibernate N+1 queries, lazy loading & @Transactional propagation",
      "Spring Security filter chain, JWT stateless auth & RBAC",
    ],
  },
  {
    level: "advanced",
    stageNumber: "03",
    title: "JVM Tuning, Reactive Systems & Distributed Spring",
    focus: "Master low-latency runtimes, memory visibility, and resilient microservices.",
    topics: [
      "Java Memory Model (happens-before, volatile, CAS, VarHandles)",
      "G1GC vs ZGC pause tuning, safepoints & heap dump diagnostics",
      "Spring WebFlux / Project Reactor backpressure & Virtual Threads (Java 21+)",
      "Transactional Outbox, Saga orchestration & Resilience4j circuit breakers",
    ],
  },
];

const BASE_QUESTION_BANK: InterviewQuestion[] = [
  // ======================== JAVA & SPRING — BASIC ========================
  {
    id: "js-basic-hashmap",
    track: "java-spring",
    level: "basic",
    subtopic: "Java Collections",
    title: "HashMap Internals & the equals()/hashCode() Contract",
    prompt:
      "Walk me through what happens internally when you put a custom domain object as a key into a Java HashMap and later retrieve it. What breaks if a developer overrides equals() without overriding hashCode(), or mutates a field used in hashCode() after insertion?",
    interviewerIntent:
      "Tests foundational understanding of hashing, bucket indexing, collision handling (linked list to red-black tree in Java 8+), and key immutability.",
    expectedConcepts: [
      "hashCode() to bucket index mapping",
      "Collision handling & Java 8 treeification threshold",
      "equals()/hashCode() consistency contract",
      "Load factor 0.75 & rehashing resize cost",
      "Why HashMap keys should be immutable",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public final class AccountKey {\n  private final String tenantId;\n  private final long accountId;\n\n  // Implement constructor, equals, and hashCode\n}`,
    estimatedMinutes: 15,
  },
  {
    id: "js-basic-ioc",
    track: "java-spring",
    level: "basic",
    subtopic: "Spring Core IoC",
    title: "Spring Bean Lifecycle, Scopes & Dependency Injection",
    prompt:
      "Explain how the Spring IoC container instantiates, wires, and manages beans. Why is constructor injection preferred over field injection (@Autowired on fields), and what happens if you inject a prototype-scoped bean into a singleton service?",
    interviewerIntent:
      "Checks whether the candidate actually understands container lifecycle and scope mismatch rather than memorizing annotations.",
    expectedConcepts: [
      "ApplicationContext & BeanDefinition lifecycle",
      "Constructor vs field injection (immutability & testability)",
      "Singleton vs Prototype scope behavior",
      "Scope mismatch pitfall (Prototype inside Singleton)",
      "ObjectProvider or @Lookup resolution",
    ],
    recommendedLanguage: "java",
    starterTemplate: `@Service\npublic class OrderService {\n  // Show recommended injection pattern\n}`,
    estimatedMinutes: 15,
  },
  {
    id: "js-basic-jvm-memory",
    track: "java-spring",
    level: "basic",
    subtopic: "JVM Fundamentals",
    title: "JVM Stack vs Heap, String Pool & Pass-by-Value",
    prompt:
      "A teammate says Java passes objects by reference and that String concatenation in a loop is always fine because Strings are pooled. Clarify how JVM Stack frames, Heap allocation, the String Constant Pool, and pass-by-value actually work.",
    interviewerIntent:
      "Evaluates mental model of JVM runtime data areas and memory allocation overhead.",
    expectedConcepts: [
      "Java is strictly pass-by-value (copies of object references)",
      "Thread-local Stack frames vs shared Heap",
      "String immutability & String Constant Pool",
      "StringBuilder vs repeated String concatenation allocations",
      "Metaspace for class metadata",
    ],
    recommendedLanguage: "java",
    estimatedMinutes: 12,
  },
  {
    id: "js-basic-rest-errors",
    track: "java-spring",
    level: "basic",
    subtopic: "Spring Web MVC",
    title: "Designing Clean Spring Boot REST APIs & Global Error Handling",
    prompt:
      "You are building a Spring Boot REST API for creating customer invoices. How do you structure request validation, map domain errors cleanly to HTTP status codes using @RestControllerAdvice and RFC 7807 ProblemDetail, and avoid leaking entity internals?",
    interviewerIntent:
      "Verifies practical Spring MVC craftsmanship: DTO separation, Bean Validation, and consistent API error contracts.",
    expectedConcepts: [
      "DTOs vs JPA Entities boundary",
      "Jakarta Bean Validation (@Valid, @NotNull)",
      "@RestControllerAdvice & @ExceptionHandler",
      "RFC 7807 ProblemDetail / structured error responses",
      "Idempotent HTTP status code selection (400, 404, 409, 422)",
    ],
    recommendedLanguage: "java",
    starterTemplate: `@RestControllerAdvice\npublic class ApiExceptionHandler {\n  // Map validation & domain exceptions\n}`,
    estimatedMinutes: 15,
  },

  // ======================== JAVA & SPRING — INTERMEDIATE ========================
  {
    id: "js-int-transactional",
    track: "java-spring",
    level: "intermediate",
    subtopic: "Spring Transactions & AOP",
    title: "@Transactional Proxy Pitfalls, Self-Invocation & Propagation",
    prompt:
      "In a Spring Boot service, method A calls method B in the same class, where method B is annotated with @Transactional(propagation = Propagation.REQUIRES_NEW). In production, method B is not starting a new transaction and checked exceptions are not triggering rollbacks. Diagnose why and explain how to fix both issues.",
    interviewerIntent:
      "Classic mid-to-senior Spring internals test: dynamic proxies (JDK/CGLIB), self-invocation bypass, and default rollback rules.",
    expectedConcepts: [
      "Spring AOP proxy mechanism (CGLIB / JDK Dynamic Proxy)",
      "Self-invocation bypasses the proxy",
      "Default rollback only on RuntimeException and Error",
      "rollbackFor configuration for checked exceptions",
      "Extracting collaborator bean & REQUIRES_NEW connection pool caution",
    ],
    recommendedLanguage: "java",
    starterTemplate: `@Service\npublic class BillingService {\n  public void processBatch(List<Invoice> invoices) {\n    for (Invoice inv : invoices) {\n      chargeSingle(inv); // Self-invocation bug\n    }\n  }\n\n  @Transactional(propagation = Propagation.REQUIRES_NEW)\n  public void chargeSingle(Invoice inv) throws PaymentException {\n    // ...\n  }\n}`,
    estimatedMinutes: 20,
  },
  {
    id: "js-int-jpa-n1",
    track: "java-spring",
    level: "intermediate",
    subtopic: "Spring Data JPA",
    title: "Diagnosing & Fixing Hibernate N+1 Queries and LazyInitializationException",
    prompt:
      "An order history endpoint backed by Spring Data JPA slowed down from 40ms to 2.8 seconds once customers accumulated 200+ orders. Logs show hundreds of SELECT queries per request. Walk through how N+1 happens, compare JOIN FETCH, @EntityGraph, and @BatchSize, and explain the pagination hazard with collection JOIN FETCH.",
    interviewerIntent:
      "Tests real-world ORM performance engineering and Hibernate session lifecycle awareness.",
    expectedConcepts: [
      "Root cause of N+1 lazy collection queries",
      "JOIN FETCH vs @EntityGraph vs @BatchSize",
      "In-memory pagination pitfall (HHH90003004) with collection fetch",
      "Open Session in View (OSIV) risks in production",
      "DTO projection queries for read-heavy endpoints",
    ],
    recommendedLanguage: "java",
    starterTemplate: `@Query("SELECT o FROM Order o WHERE o.customerId = :customerId")\nPage<Order> findByCustomerId(@Param("customerId") Long customerId, Pageable pageable);`,
    estimatedMinutes: 20,
  },
  {
    id: "js-int-concurrency",
    track: "java-spring",
    level: "intermediate",
    subtopic: "Java Concurrency",
    title: "ThreadPoolExecutor Sizing, CompletableFuture & Thread Safety",
    prompt:
      "A Spring Boot microservice fans out calls to 3 downstream REST APIs per incoming request using CompletableFuture.supplyAsync() without a custom Executor. Under peak load, latency spikes and unrelated streams stall. Explain why this happens and design a resilient, bounded concurrency strategy.",
    interviewerIntent:
      "Checks understanding of ForkJoinPool.commonPool() starvation, bounded thread pools, timeouts, and backpressure.",
    expectedConcepts: [
      "ForkJoinPool.commonPool() starvation with blocking I/O",
      "Dedicated bounded ThreadPoolExecutor & queue sizing",
      "Rejection policies (CallerRunsPolicy vs AbortPolicy)",
      "CompletableFuture timeouts (orTimeout / completeOnTimeout)",
      "Exception handling & partial failure fallback",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public DashboardView loadDashboard(String userId) {\n  // Fan out profile, orders, and recommendations safely\n}`,
    estimatedMinutes: 20,
  },
  {
    id: "js-int-springboot-autoconfig",
    track: "java-spring",
    level: "intermediate",
    subtopic: "Spring Boot Internals",
    title: "How Spring Boot Auto-Configuration & Custom Starters Work",
    prompt:
      "Explain step-by-step what @SpringBootApplication triggers at startup and how Spring Boot decides which auto-configuration classes to activate. Suppose your platform team wants to ship an internal audit-logging Spring Boot starter that services can customize or disable — how would you design it?",
    interviewerIntent:
      "Assesses deep Spring Boot architecture knowledge beyond writing basic controllers.",
    expectedConcepts: [
      "@EnableAutoConfiguration & AutoConfiguration.imports registration",
      "@ConditionalOnClass, @ConditionalOnMissingBean, @ConditionalOnProperty",
      "Evaluation order (user beans before fallback auto-config beans)",
      "@ConfigurationProperties with typed validation",
      "Starter module separation (starter vs autoconfigure module)",
    ],
    recommendedLanguage: "java",
    estimatedMinutes: 18,
  },

  // ======================== JAVA & SPRING — ADVANCED ========================
  {
    id: "js-adv-jmm-gc",
    track: "java-spring",
    level: "advanced",
    subtopic: "JVM Internals & GC",
    title: "Java Memory Model (Happens-Before), Virtual Threads Pinning & ZGC Tuning",
    prompt:
      "You are migrating a high-throughput Java 21 Spring Boot payment gateway to Virtual Threads and seeing unexpected p99 latency spikes during peak traffic. Explain how carrier thread pinning happens with synchronized blocks, how the Java Memory Model guarantees visibility across threads, and when you would choose ZGC over G1GC.",
    interviewerIntent:
      "Staff-level JVM mastery: Project Loom internals, lock pinning, JMM happens-before edges, and modern generational garbage collectors.",
    expectedConcepts: [
      "Virtual thread mounting & carrier thread pinning on synchronized + I/O",
      "Replacing synchronized with ReentrantLock around blocking I/O",
      "JMM happens-before guarantees (volatile, lock monitor, final fields)",
      "G1GC mixed GC pause targets vs Generational ZGC sub-ms pauses",
      "Diagnostics with JFR (-Djdk.tracePinnedThreads / jdk.VirtualThreadPinned)",
    ],
    recommendedLanguage: "java",
    starterTemplate: `// Refactor to avoid virtual thread carrier pinning\npublic synchronized Receipt charge(PaymentRequest req) {\n  return gatewayClient.executeHttp(req);\n}`,
    estimatedMinutes: 25,
  },
  {
    id: "js-adv-security-chain",
    track: "java-spring",
    level: "advanced",
    subtopic: "Spring Security Architecture",
    title: "Spring Security Filter Chain, Multi-Tenant OAuth2 & Method Security",
    prompt:
      "Walk through how an incoming HTTP request travels through Tomcat, DelegatingFilterProxy, FilterChainProxy, and SecurityFilterChain. How would you design a Spring Security 6 configuration supporting both stateless JWT Resource Server authentication for APIs and API-key authentication for partner webhooks without leaking SecurityContext across async threads?",
    interviewerIntent:
      "Tests deep Spring Security internals, multiple SecurityFilterChain ordering, ThreadLocal propagation, and token validation hardening.",
    expectedConcepts: [
      "DelegatingFilterProxy -> FilterChainProxy -> SecurityFilterChain flow",
      "Multiple ordered @Order SecurityFilterChain beans with securityMatcher",
      "Stateless session management & CSRF trade-offs",
      "SecurityContextHolder ThreadLocal & DelegatingSecurityContextExecutor",
      "JWKS key rotation, audience/issuer validation & @PreAuthorize",
    ],
    recommendedLanguage: "java",
    starterTemplate: `@Bean\n@Order(1)\nSecurityFilterChain webhookChain(HttpSecurity http) throws Exception {\n  // Configure isolated filter chain\n  return http.build();\n}`,
    estimatedMinutes: 25,
  },
  {
    id: "js-adv-distributed-spring",
    track: "java-spring",
    level: "advanced",
    subtopic: "Distributed Spring Microservices",
    title: "Transactional Outbox, Idempotent Kafka Consumers & Resilience4j",
    prompt:
      "Your Order Service commits an order to PostgreSQL and then publishes an OrderCreated event to Kafka. Occasionally, the service crashes after the DB commit and before Kafka acks, leaving Inventory out of sync — or Kafka redelivers duplicates. Architect a rock-solid solution in Spring Boot covering atomicity, idempotency, and downstream resilience.",
    interviewerIntent:
      "Evaluates Staff-level distributed data consistency in the Spring ecosystem.",
    expectedConcepts: [
      "Dual-write problem between PostgreSQL and Kafka",
      "Transactional Outbox table + Debezium CDC or polling relay",
      "Idempotent consumer using unique event_id deduplication table",
      "Dead-Letter Topic (DLT) & exponential backoff retries",
      "Resilience4j CircuitBreaker, Bulkhead & timeout layering",
    ],
    recommendedLanguage: "java",
    estimatedMinutes: 25,
  },
  {
    id: "js-adv-webflux-backpressure",
    track: "java-spring",
    level: "advanced",
    subtopic: "Reactive Spring WebFlux",
    title: "Spring WebFlux Event Loop Starvation, Backpressure & When NOT to Use Reactive",
    prompt:
      "A team adopted Spring WebFlux on Netty hoping for 10x throughput, yet under load the service hangs completely while CPU stays under 20%. Explain how Netty's event loop works, how blocking JDBC calls or unbounded flatMap concurrency cause catastrophic stalls, and how you decide between WebFlux and Spring MVC + Java 21 Virtual Threads.",
    interviewerIntent:
      "Tests pragmatic Staff engineering judgment and deep reactive runtime mechanics.",
    expectedConcepts: [
      "Netty small fixed event-loop thread pool vs thread-per-request",
      "Blocking calls on event-loop threads causing complete starvation",
      "Reactor backpressure (request(n), limitRate, flatMap concurrency)",
      "BlockHound detection & boundedElastic isolation",
      "Pragmatic comparison: WebFlux vs MVC + Virtual Threads",
    ],
    recommendedLanguage: "java",
    estimatedMinutes: 22,
  },

  // ======================== SYSTEM DESIGN ========================
  {
    id: "sd-int-rate-limiter",
    track: "system-design",
    level: "intermediate",
    subtopic: "API Infrastructure",
    title: "Design a Distributed API Rate Limiter",
    prompt:
      "Design a globally distributed API rate limiter supporting 500,000 requests/second with per-tenant quotas (e.g., 1,000 req/min with burst allowance). Compare rate-limiting algorithms, explain how you avoid race conditions in Redis across multiple gateway instances, and discuss what happens if Redis becomes unreachable.",
    interviewerIntent:
      "Tests algorithmic trade-offs, atomic distributed state, low-latency gateway placement, and fail-open vs fail-closed resilience.",
    expectedConcepts: [
      "Token Bucket vs Sliding Window Log / Counter trade-offs",
      "Atomic Redis Lua script to prevent read-modify-write race conditions",
      "API Gateway placement & latency budget (< 5ms overhead)",
      "Multi-region synchronization (local quotas vs central sync)",
      "Fail-open vs fail-closed policy & response headers (429, Retry-After)",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. Requirements & Scale Estimates:\n- Peak RPS:\n- Latency budget:\n\n2. Algorithm Choice:\n\n3. Distributed State & Atomicity:\n\n4. Failure Modes:`,
    estimatedMinutes: 30,
  },
  {
    id: "sd-int-url-shortener",
    track: "system-design",
    level: "basic",
    subtopic: "Core Distributed Systems",
    title: "Design a High-Scale URL Shortener with Real-Time Click Analytics",
    prompt:
      "Design a URL shortening service handling 100M new URLs/month and 10B redirects/month. Cover short-key generation without collisions, read-heavy caching architecture, 301 vs 302 redirect implications for analytics, and how you ingest click telemetry without slowing down redirects.",
    interviewerIntent:
      "Classic foundational system design assessing capacity math, key generation, caching, and async ingestion decoupling.",
    expectedConcepts: [
      "Base62 encoding with Snowflake/range-allocator vs hash collision handling",
      "301 Permanent vs 302 Temporary redirect trade-off for analytics",
      "Read-heavy cache-aside layer (Redis + CDN edge caching)",
      "Async click event pipeline (Kafka -> ClickHouse/OLAP)",
      "Database sharding strategy & hot-key mitigation",
    ],
    recommendedLanguage: "architecture",
    estimatedMinutes: 25,
  },
  {
    id: "sd-adv-payment-ledger",
    track: "system-design",
    level: "advanced",
    subtopic: "FinTech & Consistency",
    title: "Design an Idempotent Double-Entry Payment Ledger",
    prompt:
      "Design a financial payment and wallet ledger processing 20,000 transactions/second where money must never be lost or double-charged even across network retries, timeouts, and partial datacenter failures. Detail your database schema, idempotency key lifecycle, double-entry accounting invariants, and reconciliation pipeline.",
    interviewerIntent:
      "Staff-level distributed transactions, strong consistency, idempotency semantics, and financial auditability.",
    expectedConcepts: [
      "Immutable double-entry ledger (debits = credits invariant)",
      "Idempotency keys with request payload hash & state machine",
      "Serializable / pessimistic locking vs optimistic concurrency on hot accounts",
      "External PSP integration with async webhooks & reconciliation jobs",
      "Hot merchant account sharding (sub-ledger aggregation)",
    ],
    recommendedLanguage: "architecture",
    estimatedMinutes: 35,
  },
  {
    id: "sd-int-notifications",
    track: "system-design",
    level: "intermediate",
    subtopic: "Event-Driven Architecture",
    title: "Design a Multi-Channel Real-Time Notification Platform",
    prompt:
      "Design a notification service sending 50M daily messages across Push (APNs/FCM), SMS, Email, and In-App WebSockets. Support priority queues (OTP codes must arrive in <2s while marketing blasts can queue), user quiet hours, deduplication, and provider failover.",
    interviewerIntent:
      "Evaluates priority queue isolation, fan-out architecture, rate limiting per third-party provider, and delivery guarantees.",
    expectedConcepts: [
      "Separate priority topics/queues to prevent head-of-line blocking",
      "User preference service & quiet-hour scheduling",
      "Provider adapter layer with circuit breaker & failover",
      "At-least-once delivery + idempotent deduplication window",
      "Delivery status tracking & dead-letter handling",
    ],
    recommendedLanguage: "architecture",
    estimatedMinutes: 30,
  },
  {
    id: "sd-int-ticket-booking",
    track: "system-design",
    level: "intermediate",
    subtopic: "High-Concurrency Booking",
    title: "Design a Concert Ticket Booking System (Eras Tour Pre-Sale Scale)",
    prompt:
      "Design a ticket booking platform like Ticketmaster capable of surviving a viral pre-sale surge (10M+ waiting fans competing for 70,000 stadium seats). Cover edge defense (CDN, WAF, bot rate limiting), real-time seat availability updates, preventing double-booking under high contention, idempotent checkout with external payment webhooks, and async ticket generation.",
    interviewerIntent:
      "Comprehensive end-to-end system design testing networking, caching, ACID seat holds, hot-shard avoidance, idempotency, and event-driven decoupling.",
    expectedConcepts: [
      "Edge protection: CDN, Reverse Proxy, WAF, DDoS mitigation & virtual waiting room",
      "Real-time seat map updates via WebSockets / SSE + Redis Pub-Sub",
      "ACID seat reservation with short TTL hold & optimistic/pessimistic locking",
      "Idempotency keys + payment webhooks + message queues with DLQ for post-checkout",
      "Horizontal scaling of stateless services, sharding without hot-event contention, and Kafka event streaming",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. Traffic Surge & Edge Defense (CDN, WAF, Waiting Room, Rate Limiting):\n\n2. Seat Browsing & Real-Time Availability (Cache-Aside, WebSockets/SSE, Pub-Sub):\n\n3. Seat Hold & Idempotent Checkout (ACID SQL, TTL Locks, Payment Webhooks):\n\n4. Async Fulfillment & Scaling (Queues/DLQ, Kafka, S3 Presigned Ticket URLs):`,
    estimatedMinutes: 35,
  },
  {
    id: "sd-basic-pastebin",
    track: "system-design",
    level: "basic",
    subtopic: "Core Distributed Systems",
    title: "Design Pastebin / Expiring Text & Snippet Sharing Service",
    prompt:
      "Design a Pastebin-like service where users paste text or code snippets up to 10 MB, receive a short shareable URL, and optionally set an expiration TTL (10 minutes to 1 year). Cover storage separation (metadata DB vs Object Storage), short-key generation, read caching, rate limiting against spam bots, and expired paste cleanup.",
    interviewerIntent:
      "Classic foundational HLD assessing blob vs metadata separation, capacity math, CDN/Redis caching, and background TTL cleanup.",
    expectedConcepts: [
      "Separate paste metadata (SQL/NoSQL) from large text payloads (S3 Object Storage + CDN)",
      "Collision-free short key generation (Base62 + Key Generation Service / range allocator)",
      "Cache-aside with Redis for hot viral pastes + TTL eviction",
      "Lazy expiration on read + periodic background cleanup / S3 lifecycle policies",
      "Abuse protection: payload size limits, per-IP rate limiting, and optional private/burn-after-read flags",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. Requirements & Capacity Math (QPS, Storage over 5 years):\n\n2. API Design (POST /pastes, GET /pastes/:key):\n\n3. Storage Split (Metadata DB vs S3 Object Storage) & Key Gen:\n\n4. Caching, Expiration & Abuse Protection:`,
    estimatedMinutes: 25,
  },
  {
    id: "sd-int-news-feed",
    track: "system-design",
    level: "intermediate",
    subtopic: "Social Feeds & Fan-Out",
    title: "Design Twitter / X Home Timeline & Hybrid Fan-Out Feed",
    prompt:
      "Design a social news feed supporting 300M DAU, 500M daily tweets, and sub-200ms p99 home timeline loads. Contrast fan-out on write (push) vs fan-out on read (pull), explain how you solve the celebrity hot-user problem (users with 50M+ followers), and design timeline pagination, ranking hooks, and media attachments.",
    interviewerIntent:
      "Tests read/write amplification trade-offs, hybrid fan-out architecture, Redis timeline caching, and cursor pagination.",
    expectedConcepts: [
      "Fan-out on write (push to follower Redis timelines) vs fan-out on read (pull)",
      "Hybrid fan-out: push for normal users, pull-and-merge at read time for celebrities",
      "Precomputed timeline cache in Redis (sorted sets of tweet IDs) + hydration service",
      "Cursor-based pagination over tweet Snowflake IDs (time-sortable)",
      "Async media upload via S3 presigned URLs + CDN + Kafka fan-out workers",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. Scale & Read/Write Ratio:\n\n2. Post Write Path & Fan-Out Strategy (Push vs Pull vs Hybrid):\n\n3. Timeline Read Path, Caching & Cursor Pagination:\n\n4. Celebrity Hot-Key Mitigation & Failure Modes:`,
    estimatedMinutes: 35,
  },
  {
    id: "sd-int-chat-system",
    track: "system-design",
    level: "intermediate",
    subtopic: "Real-Time Messaging",
    title: "Design WhatsApp / Real-Time 1:1 & Group Messaging System",
    prompt:
      "Design a real-time chat platform handling 50M concurrent WebSocket connections for 1:1 chats and groups up to 500 members. Cover stateful WebSocket gateway routing, message ordering, offline sync & delivery receipts (sent/delivered/read), online presence heartbeats, and end-to-end media sharing.",
    interviewerIntent:
      "Evaluates persistent connection management, pub-sub routing, storage choice for append-heavy chat logs, and presence fan-out.",
    expectedConcepts: [
      "Persistent WebSocket gateways + session/connection registry (Redis) + Pub-Sub routing",
      "Wide-column / partitioned chat store (Cassandra/ScyllaDB/HBase) keyed by (channel_id, message_id)",
      "Per-conversation monotonic ordering (Snowflake / sequence IDs) & client-side deduplication",
      "Offline message inbox sync, push notification fallback (APNs/FCM), and delivery receipts",
      "Presence service with heartbeat TTLs & lazy fan-out to avoid thundering herd reconnects",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. Connection Layer (WebSocket Gateways & Routing Registry):\n\n2. 1:1 vs Group Message Delivery & Ordering:\n\n3. Storage Schema & Offline Sync:\n\n4. Online Presence & Media Attachments:`,
    estimatedMinutes: 35,
  },
  {
    id: "sd-int-nearby-drivers",
    track: "system-design",
    level: "intermediate",
    subtopic: "Geospatial Systems",
    title: "Design Uber / Real-Time Geospatial Driver Matching & Dispatch",
    prompt:
      "Design the real-time location tracking and driver-matching backend for a ride-hailing service with 2M active drivers sending GPS pings every 4 seconds and 500k concurrent ride requests. Compare geospatial indexes (Quadtree, Geohash, Google S2/H3), handle high-frequency location writes, and ensure two riders are never matched to the same driver.",
    interviewerIntent:
      "Tests geospatial indexing trade-offs, high-throughput write ingestion, ETA routing, and atomic dispatch locking.",
    expectedConcepts: [
      "Geospatial indexing trade-offs: Geohash (boundary edge cases), Quadtree (dynamic density), H3/S2 cells",
      "High-frequency GPS write path (500k writes/sec) buffered in in-memory geo index / Redis GEO + async trip history to Kafka",
      "Two-stage dispatch: fast spatial radius lookup -> ETA/ML ranking -> sequential offer with timeout",
      "Atomic driver lock (Redis/SQL state transition) preventing double-dispatch",
      "Regional sharding by city/geo-cell + surge pricing aggregation via stream processing",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. GPS Write Volume & Geospatial Index Choice (Geohash vs Quadtree vs H3):\n\n2. Driver Location Ingestion & Storage:\n\n3. Rider Matching, ETA Ranking & Atomic Driver Lock:\n\n4. Sharding by Region & Failure Handling:`,
    estimatedMinutes: 35,
  },
  {
    id: "sd-int-web-crawler",
    track: "system-design",
    level: "intermediate",
    subtopic: "Distributed Pipelines",
    title: "Design a Polite, Distributed Web Crawler at Web Scale",
    prompt:
      "Design a distributed web crawler that fetches 1 billion web pages per month for a search engine index. Detail the URL Frontier architecture for politeness (not overwhelming a single host) and priority, DNS caching, distributed URL & content deduplication, spider-trap protection, and fault-tolerant worker recovery.",
    interviewerIntent:
      "Classic distributed pipeline question probing politeness queues, Bloom filters, SimHash deduplication, and failure recovery.",
    expectedConcepts: [
      "Two-tier URL Frontier: priority queues (freshness/PageRank) + per-host politeness queues with delay timers",
      "Local DNS resolver cache to avoid DNS bottlenecks across thousands of crawler workers",
      "URL deduplication via Bloom Filter + partitioned URL-seen store",
      "Near-duplicate content detection using SimHash / MinHash fingerprints",
      "robots.txt compliance, spider-trap depth limits, and checkpointing for worker crashes",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. Scale Math (Pages/sec, Bandwidth, Storage):\n\n2. URL Frontier (Priority + Politeness Queues):\n\n3. Fetcher, DNS Caching & Content/URL Deduplication:\n\n4. Extensibility, Traps & Fault Tolerance:`,
    estimatedMinutes: 30,
  },
  {
    id: "sd-adv-kv-store",
    track: "system-design",
    level: "advanced",
    subtopic: "Distributed Storage Internals",
    title: "Design a Distributed Key-Value Store (Consistent Hashing, Quorums & LSM-Trees)",
    prompt:
      "Design a highly available, horizontally scalable distributed key-value store (Dynamo/Cassandra-style) supporting put(key, value) and get(key) across hundreds of nodes. Cover data partitioning with consistent hashing and virtual nodes, tunable quorum consistency (W + R > N), conflict resolution (vector clocks vs LWW), failure detection (gossip + hinted handoff + Merkle trees), and single-node LSM-tree storage.",
    interviewerIntent:
      "Staff-level distributed systems fundamentals covering partitioning, replication quorums, anti-entropy repair, and storage engine internals.",
    expectedConcepts: [
      "Consistent hashing ring with virtual nodes to minimize key movement and skew",
      "Tunable consistency quorums (N, W, R; W + R > N for strong read overlap) & sloppy quorum",
      "Conflict detection/resolution: Vector Clocks / Dotted Version Vectors vs Last-Write-Wins (LWW)",
      "Failure detection via Gossip protocol, temporary failures via Hinted Handoff, anti-entropy via Merkle Trees",
      "Single-node write path: Commit Log (WAL) -> MemTable -> immutable SSTables + Bloom Filters & compaction",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. Partitioning (Consistent Hashing + Virtual Nodes):\n\n2. Replication & Tunable Quorums (N, W, R):\n\n3. Conflict Resolution & Failure Handling (Gossip, Hinted Handoff, Merkle Trees):\n\n4. Single-Node Storage Engine (WAL, MemTable, SSTable, Bloom Filter):`,
    estimatedMinutes: 40,
  },
  {
    id: "sd-adv-video-streaming",
    track: "system-design",
    level: "advanced",
    subtopic: "Media & Global Delivery",
    title: "Design YouTube / Netflix Video Ingestion, Transcoding & Global Streaming",
    prompt:
      "Design a global video platform supporting 5M daily video uploads and 500M daily viewers with instant playback start (<1s) across fluctuating mobile networks. Cover resumable chunked uploads to Object Storage, parallel DAG transcoding into Adaptive Bitrate (HLS/DASH) segments, multi-tier CDN caching (hot vs long-tail videos), and view-count/watch-progress synchronization.",
    interviewerIntent:
      "Tests high-bandwidth blob pipelines, asynchronous DAG processing, adaptive bitrate streaming, and CDN economics.",
    expectedConcepts: [
      "Direct chunked/resumable uploads via S3 presigned URLs (bypassing app servers)",
      "Async DAG transcoding pipeline (split into GOPs -> parallel encode 1080p/720p/480p -> manifest generation)",
      "Adaptive Bitrate Streaming (HLS / MPEG-DASH) switching segments dynamically on client bandwidth",
      "Tiered CDN delivery: proactive push to ISP edge PoPs for viral/hot videos, pull-on-demand for long-tail",
      "Event-driven metadata/search indexing & buffered watch-progress heartbeats",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. Bandwidth & Storage Estimates:\n\n2. Resumable Upload Path (Presigned URLs + Metadata):\n\n3. Parallel DAG Transcoding & Adaptive Bitrate (HLS/DASH):\n\n4. Global CDN Strategy (Hot vs Long-Tail) & Cost Controls:`,
    estimatedMinutes: 35,
  },
  {
    id: "sd-adv-ml-recommender",
    track: "system-design",
    level: "advanced",
    subtopic: "ML Systems Design",
    title: "Design a Real-Time Feed Recommendation & Ranking ML System",
    prompt:
      "Design an end-to-end ML recommendation system serving personalized feeds to 100M DAU within a 150ms latency budget. Cover problem framing & business vs offline metrics, multi-stage funnel (Candidate Generation / Two-Tower ANN -> Heavy Ranking -> Business Re-ranking), Online vs Offline Feature Stores to prevent training-serving skew, safe rollout (Shadow, Canary, A/B), and detecting data/concept drift.",
    interviewerIntent:
      "Evaluates production ML systems engineering: retrieval-ranking latency trade-offs, feature store parity, feedback loops, and MLOps reliability.",
    expectedConcepts: [
      "Multi-stage funnel: Candidate Generation (Two-Tower + ANN vector search) -> Deep Ranker -> Diversity/Policy Re-ranking",
      "Unified Feature Store (offline Parquet/warehouse for training + online Redis/Feast for low-latency serving) preventing training-serving skew",
      "Real-time user interaction stream (Kafka/Flink) updating session features within seconds",
      "Safe deployment: Shadow mode, Canary rollout, interleaved/A-B experiments with guardrail metrics",
      "Monitoring data drift, concept drift, cold-start items/users, and fallback heuristic ranking",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. Objective Framing & Metrics (Offline NDCG/AUC vs Online CTR/Retention):\n\n2. Multi-Stage Serving Funnel (Retrieval -> Ranking -> Re-ranking, <150ms):\n\n3. Data Pipeline & Feature Store (Avoiding Training-Serving Skew):\n\n4. Deployment (Shadow/Canary/A-B), Cold Start & Drift Monitoring:`,
    estimatedMinutes: 40,
  },
  {
    id: "sd-adv-rag-platform",
    track: "system-design",
    level: "advanced",
    subtopic: "AI & LLM Architecture",
    title: "Design an Enterprise RAG & Multi-Tenant LLM Serving Platform",
    prompt:
      "Design a multi-tenant enterprise Q&A platform over 50M internal documents with strict document-level RBAC/ACL permissions, grounded citations, sub-2s time-to-first-token (TTFT), and cost controls. Cover incremental ingestion & chunking, hybrid retrieval (BM25 + Vector HNSW) with pre-filtering ACLs, cross-encoder reranking, semantic caching, LLM inference optimization (continuous batching, KV-cache, streaming SSE), and guardrails/evals.",
    interviewerIntent:
      "Tests modern AI-era system design: retrieval precision, tenant security/ACL enforcement, GPU serving economics, and hallucination evaluation.",
    expectedConcepts: [
      "Incremental document ingestion: semantic/structure-aware chunking, metadata extraction, async embedding pipeline",
      "Hybrid retrieval (BM25 keyword + Vector ANN/HNSW) with strict pre-filtering tenant/ACL permissions + cross-encoder reranker",
      "Semantic cache (embedding similarity lookup) & prompt prefix caching to cut GPU cost and TTFT",
      "LLM serving layer: vLLM/PagedAttention, continuous batching, SSE token streaming, token-bucket TPM/RPM rate limits",
      "Guardrails (PII redaction, prompt-injection defense), citation verification, and offline/online eval pipeline (faithfulness, recall@k)",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. Ingestion & Indexing Pipeline (Chunking, Embeddings, ACL Metadata):\n\n2. Query Path (Hybrid Search + ACL Pre-Filter + Reranking + Semantic Cache):\n\n3. LLM Serving & Streaming (TTFT, Continuous Batching, Model Routing, Rate Limits):\n\n4. Security, Guardrails & Continuous Evaluation:`,
    estimatedMinutes: 40,
  },
  {
    id: "sd-adv-caching-consistency",
    track: "system-design",
    level: "advanced",
    subtopic: "Caching & Storage",
    title: "Multi-Region Caching, Stampede Prevention & Consistency Guarantees",
    prompt:
      "Your global e-commerce catalog serves 2M reads/sec across US, EU, and APAC backed by a primary relational database and regional Redis clusters. During flash sales, expired keys trigger cache stampedes and stale inventory prices appear for minutes. Design a multi-tier caching and invalidation strategy.",
    interviewerIntent:
      "Tests nuanced cache invalidation, thundering herd mitigation, and CDC-based cross-region consistency.",
    expectedConcepts: [
      "Cache stampede mitigation (singleflight / distributed mutex / probabilistic early expiration)",
      "Hot-key mitigation (local L1 Caffeine cache + key replication)",
      "CDC (Debezium) stream invalidation vs TTL-only staleness",
      "Cache penetration (Bloom filter / negative caching)",
      "Cross-region read-your-own-writes consistency tactics",
    ],
    recommendedLanguage: "architecture",
    estimatedMinutes: 30,
  },

  // ======================== ALGORITHMS ========================
  {
    id: "alg-basic-sliding-window",
    track: "algorithms",
    level: "basic",
    subtopic: "Sliding Window & Hashing",
    title: "Longest Substring with At Most K Distinct Characters & Streaming Variant",
    prompt:
      "Given a string s and an integer k, find the length of the longest substring containing at most k distinct characters in O(n) time. After walking through the algorithm and writing the core logic, explain how you would adapt it if the input arrived as an unbounded character stream that cannot fit in memory.",
    interviewerIntent:
      "Checks clean two-pointer invariant maintenance, exact time/space complexity analysis, and follow-up scalability thinking.",
    expectedConcepts: [
      "Two-pointer expanding & shrinking window invariant",
      "Frequency map tracking distinct character count",
      "Amortized O(n) time & O(min(n, charset)) space complexity",
      "Edge cases (k = 0, empty string, Unicode charset)",
      "Streaming adaptation tracking last-seen index via LinkedHashMap / BST",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public int lengthOfLongestSubstringKDistinct(String s, int k) {\n  // Write your O(n) solution\n  return 0;\n}`,
    estimatedMinutes: 20,
  },
  {
    id: "alg-int-lru-cache",
    track: "algorithms",
    level: "intermediate",
    subtopic: "Data Structure Design",
    title: "Design an O(1) Thread-Safe LRU Cache with TTL Expiration",
    prompt:
      "Design and implement an LRU Cache supporting get(key) and put(key, value) in strict O(1) time. Then extend your design to handle concurrent reads/writes safely in Java and support per-entry TTL expiration without degrading get() latency.",
    interviewerIntent:
      "Tests doubly-linked list + HashMap pointer discipline plus concurrency trade-offs (striped locking vs synchronized vs ConcurrentHashMap).",
    expectedConcepts: [
      "HashMap<K, Node> + Doubly Linked List with sentinel head/tail",
      "O(1) promote-to-head and tail eviction invariants",
      "Lazy TTL expiration on read + periodic/wheel cleanup",
      "Concurrency trade-offs (ReentrantReadWriteLock vs lock striping)",
      "Memory bounds & avoiding dangling node references",
    ],
    recommendedLanguage: "java",
    starterTemplate: `class LruCache<K, V> {\n  private final int capacity;\n  public LruCache(int capacity) { this.capacity = capacity; }\n  public V get(K key) { return null; }\n  public void put(K key, V value) {}\n}`,
    estimatedMinutes: 25,
  },
  {
    id: "alg-int-topo-sort",
    track: "algorithms",
    level: "intermediate",
    subtopic: "Graphs & DAGs",
    title: "Parallel Build Scheduler Using Topological Sort & Cycle Detection",
    prompt:
      "You are given N build targets and a list of directed dependencies [a, b] meaning target b must finish before target a starts. Return the minimum number of parallel build waves needed to compile all targets, or detect if a circular dependency makes the build impossible.",
    interviewerIntent:
      "Assesses Kahn's BFS algorithm, in-degree tracking, level-order wave grouping, and cycle detection.",
    expectedConcepts: [
      "Adjacency list & in-degree array construction",
      "Kahn's BFS topological sort grouped by wave/level",
      "Cycle detection (processed count < N)",
      "O(V + E) time and O(V + E) space complexity",
      "Handling disconnected components & parallel worker limit follow-up",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public int minBuildWaves(int n, int[][] dependencies) {\n  // Return minimum waves or -1 if a cycle exists\n  return -1;\n}`,
    estimatedMinutes: 25,
  },
  {
    id: "alg-adv-kway-merge",
    track: "algorithms",
    level: "advanced",
    subtopic: "Heaps & External Sorting",
    title: "Merge K Sorted Distributed Log Streams & External Memory Scaling",
    prompt:
      "You have K microservices emitting time-ordered log streams. Design an algorithm to merge all K streams into a single globally sorted stream using a min-heap, analyze its exact time and space complexity, and explain how you would handle out-of-order clock skew (watermarks) or 500GB files that exceed RAM.",
    interviewerIntent:
      "Combines classic O(N log K) heap fluency with real-world distributed systems & external merge-sort engineering.",
    expectedConcepts: [
      "Min-heap (PriorityQueue) of size K holding stream iterators",
      "O(N log K) time and O(K) heap memory complexity",
      "Handling empty streams & custom comparator tie-breaking",
      "External K-way merge sort with buffered disk I/O chunks",
      "Bounded out-of-orderness window / watermark buffering for live streams",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public Iterator<LogEvent> mergeStreams(List<Iterator<LogEvent>> streams) {\n  // Implement lazy O(N log K) k-way merge iterator\n  return null;\n}`,
    estimatedMinutes: 25,
  },
  {
    id: "alg-adv-dp-partition",
    track: "algorithms",
    level: "advanced",
    subtopic: "Dynamic Programming",
    title: "Optimal Task Partitioning & State-Space Optimization",
    prompt:
      "Given an array of job durations and K identical workers where each worker must execute a contiguous subarray of jobs, minimize the maximum total workload assigned to any single worker. Compare the Dynamic Programming approach against Binary Search on the Answer, and prove which is superior for large inputs.",
    interviewerIntent:
      "Tests ability to recognize monotonic feasibility predicates and compare DP O(N^2 * K) against Binary Search + Greedy O(N log(Sum)).",
    expectedConcepts: [
      "DP state definition dp[i][k] & O(N^2 * K) complexity",
      "Monotonic feasibility property enabling Binary Search on answer",
      "Greedy verification pass in O(N) time",
      "Search bounds [max(jobs), sum(jobs)] & integer overflow prevention",
      "Complexity win: O(N log(sum)) time, O(1) auxiliary space",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public long minimizeMaxWorkload(int[] jobs, int workers) {\n  // Compare DP vs Binary Search + Greedy\n  return 0L;\n}`,
    estimatedMinutes: 25,
  },

  // ======================== DEVOPS & SRE ========================
  {
    id: "devops-basic-docker",
    track: "devops",
    level: "basic",
    subtopic: "Containers & Docker",
    title: "Production-Ready Java Dockerfiles, Layer Caching & Linux Isolation",
    prompt:
      "A team's Spring Boot Docker image is 1.4GB, rebuilds Maven dependencies on every single code change, and runs as root. Explain how Linux namespaces and cgroups isolate containers, then walk through refactoring this Dockerfile into a lean, fast-building, secure production image.",
    interviewerIntent:
      "Verifies practical container engineering: multi-stage builds, layer caching order, non-root execution, and JVM cgroup awareness.",
    expectedConcepts: [
      "Multi-stage Docker builds (JDK builder -> slim JRE / distroless runtime)",
      "Layer caching order (copy pom.xml/gradle first, source code last)",
      "Spring Boot layered JARs / jlink optimization",
      "Non-root USER & read-only root filesystem",
      "Linux namespaces (isolation) vs cgroups (CPU/memory limits & JVM UseContainerSupport)",
    ],
    recommendedLanguage: "yaml",
    starterTemplate: `# Refactor into an optimized multi-stage Dockerfile\nFROM maven:3.9-eclipse-temurin-21\nWORKDIR /app\nCOPY . .\nRUN mvn package\nCMD ["java", "-jar", "target/app.jar"]`,
    estimatedMinutes: 18,
  },
  {
    id: "devops-int-k8s-resilience",
    track: "devops",
    level: "intermediate",
    subtopic: "Kubernetes Operations",
    title: "Kubernetes Zero-Downtime Deployments, Probes, HPA & OOMKills",
    prompt:
      "During rolling deployments of a Java service in Kubernetes, users experience brief 502 errors, and under traffic bursts pods get OOMKilled before autoscaling kicks in. Diagnose the lifecycle gaps and configure probes, graceful shutdown, resource requests/limits, PDB, and HPA to guarantee zero-downtime releases.",
    interviewerIntent:
      "Core production Kubernetes SRE interview: termination race conditions, readiness vs liveness vs startup probes, and JVM memory headroom.",
    expectedConcepts: [
      "startupProbe vs readinessProbe vs livenessProbe distinct roles",
      "SIGTERM graceful shutdown + preStop sleep for kube-proxy endpoint sync",
      "CPU/Memory requests vs limits & JVM MaxRAMPercentage headroom",
      "PodDisruptionBudget (PDB) & maxUnavailable=0 rolling update",
      "HPA metric selection & scale-up stabilization window",
    ],
    recommendedLanguage: "yaml",
    starterTemplate: `spec:\n  containers:\n    - name: checkout-api\n      image: registry/checkout-api:2.4.1\n      # Add probes, lifecycle preStop, and resources`,
    estimatedMinutes: 25,
  },
  {
    id: "devops-int-cicd-canary",
    track: "devops",
    level: "intermediate",
    subtopic: "CI/CD & Progressive Delivery",
    title: "Zero-Downtime Canary Rollouts & Backward-Compatible DB Migrations",
    prompt:
      "Design an end-to-end CI/CD pipeline deploying 20 times a day with automated canary analysis and rollback. Specifically address how you safely execute a breaking database column rename (e.g., splitting full_name into first_name/last_name) while both old and new application versions run concurrently.",
    interviewerIntent:
      "Tests expand-and-contract schema migrations, automated canary metrics gating, and supply-chain artifact immutability.",
    expectedConcepts: [
      "Build-once immutable artifacts (digest pinning, SBOM/vulnerability scan)",
      "Canary traffic shifting (5% -> 25% -> 100%) gated on p99 latency & 5xx rate",
      "Expand-and-Contract zero-downtime DB migration pattern",
      "Dual-write / backfill / switch-read / drop-old-column phases",
      "Automated rollback without corrupting schema state",
    ],
    recommendedLanguage: "yaml",
    estimatedMinutes: 25,
  },
  {
    id: "devops-adv-terraform-sre",
    track: "devops",
    level: "advanced",
    subtopic: "IaC & Observability",
    title: "Multi-Environment Terraform State Governance & SLO Burn-Rate Alerting",
    prompt:
      "Your organization has 40 microservices sharing a monolithic Terraform state file, causing frequent lock contention and risky blasts. Meanwhile, on-call engineers face 200 noisy CPU alerts a week while real customer checkout errors go unnoticed. Redesign both the Terraform state architecture and the observability/alerting strategy.",
    interviewerIntent:
      "Staff DevOps/SRE leadership: blast-radius isolation, drift detection, and multi-window SLO error-budget alerting.",
    expectedConcepts: [
      "State decomposition by environment & change frequency (blast radius)",
      "Remote backend state locking (S3 + DynamoDB / native lock) & plan-on-PR",
      "Drift detection & immutable module versioning",
      "Symptom-based SLO alerting (availability/latency) vs cause-based CPU alerts",
      "Multi-window multi-burn-rate alerts + OpenTelemetry trace correlation",
    ],
    recommendedLanguage: "terraform",
    estimatedMinutes: 25,
  },

  // ======================== AWS ========================
  {
    id: "aws-basic-vpc",
    track: "aws",
    level: "basic",
    subtopic: "AWS Networking",
    title: "Production Multi-AZ VPC Architecture, NAT Gateways & Security Groups",
    prompt:
      "Design a production AWS VPC layout for a 3-tier Spring Boot web application (ALB, application containers, and RDS PostgreSQL) across 3 Availability Zones. Explain public vs private subnets, route tables, Security Groups vs NACLs, and how private containers pull ECR images or access S3 without paying high NAT Gateway data processing charges.",
    interviewerIntent:
      "Validates essential AWS networking fluency and real-world cost/security awareness (VPC Endpoints).",
    expectedConcepts: [
      "Public subnets (ALB, NAT Gateway) vs Private app & isolated DB subnets",
      "Multi-AZ redundancy (per-AZ NAT Gateway to avoid cross-AZ outage)",
      "Stateful Security Groups (SG-to-SG chaining) vs stateless NACLs",
      "Gateway VPC Endpoint for S3/DynamoDB (free) & Interface Endpoints for ECR",
      "Route table associations & private DNS resolution",
    ],
    recommendedLanguage: "architecture",
    estimatedMinutes: 20,
  },
  {
    id: "aws-int-iam-security",
    track: "aws",
    level: "intermediate",
    subtopic: "IAM & Cloud Security",
    title: "IAM Least Privilege, IRSA / Pod Identity & Cross-Account Access",
    prompt:
      "An engineering team currently stores static IAM access keys in Kubernetes Secrets so Spring Boot pods can read S3 buckets and publish to SQS in a separate data account. Walk through the security risks and redesign this using temporary STS credentials, EKS Pod Identity (or IRSA), resource-based policies, and permission boundaries.",
    interviewerIntent:
      "Tests AWS IAM evaluation logic, cross-account trust policies, and eliminating long-lived static credentials.",
    expectedConcepts: [
      "Eliminating static IAM keys via STS AssumeRole short-lived credentials",
      "EKS Pod Identity / IRSA OIDC federation mapping ServiceAccounts to IAM Roles",
      "Cross-account access requires BOTH identity policy AND target trust/resource policy",
      "Explicit Deny precedence, SCPs, and IAM Permission Boundaries",
      "Least-privilege condition keys (aws:SourceVpc, kms:ViaService)",
    ],
    recommendedLanguage: "terraform",
    estimatedMinutes: 22,
  },
  {
    id: "aws-int-compute-choice",
    track: "aws",
    level: "intermediate",
    subtopic: "Compute Architecture",
    title: "Choosing Between AWS Lambda, ECS Fargate & EKS for Java Workloads",
    prompt:
      "You are advising a CTO on hosting three Java workloads on AWS: (1) an event-driven PDF invoice generator running sporadically, (2) a steady-state customer API with strict <50ms p99 latency, and (3) a multi-team platform of 60 microservices with custom service-mesh requirements. Recommend the right compute platform for each and address Java cold starts.",
    interviewerIntent:
      "Assesses pragmatic AWS compute selection, TCO trade-offs, and Java-specific Lambda optimizations (SnapStart, GraalVM).",
    expectedConcepts: [
      "Lambda strengths/limits (15-min timeout, pay-per-use, burst concurrency)",
      "Java cold start mitigation (AWS Lambda SnapStart, Provisioned Concurrency, GraalVM)",
      "ECS Fargate operational simplicity vs EKS Kubernetes ecosystem flexibility",
      "Predictable steady-state cost comparison (Compute Savings Plans / Spot)",
      "ALB target group health checks & VPC ENI scaling",
    ],
    recommendedLanguage: "architecture",
    estimatedMinutes: 22,
  },
  {
    id: "aws-adv-dynamodb-aurora",
    track: "aws",
    level: "advanced",
    subtopic: "AWS Databases & DR",
    title: "DynamoDB Single-Table Design vs Aurora Global Database & Multi-Region DR",
    prompt:
      "A global logistics platform needs <15ms read/write latency for package tracking scans (100k writes/sec) while maintaining complex ad-hoc reporting and strict regional disaster recovery targets (RPO < 1 minute, RTO < 5 minutes). Architect the data tier comparing DynamoDB Global Tables and Aurora Global Database, including partition key design and DR failover strategy.",
    interviewerIntent:
      "Staff-level AWS database modeling, hot-partition avoidance, and concrete RPO/RTO disaster recovery engineering.",
    expectedConcepts: [
      "DynamoDB partition key high cardinality to prevent hot partitions",
      "GSI vs LSI trade-offs & DynamoDB Streams -> OpenSearch/Athena for analytics",
      "DynamoDB Global Tables (active-active eventual consistency) vs Aurora Global DB (sub-second replication)",
      "DR tiers: Backup/Restore vs Pilot Light vs Warm Standby vs Multi-Site Active-Active",
      "Route 53 health checks, ARC readiness checks & split-brain avoidance",
    ],
    recommendedLanguage: "architecture",
    estimatedMinutes: 28,
  },
];

export const QUESTION_BANK: InterviewQuestion[] = [
  ...BASE_QUESTION_BANK.map((q) => {
    const enrichment = QA_ENRICHMENTS[q.id];
    return enrichment ? { ...q, ...enrichment } : q;
  }),
  ...NEW_STAFF_QUESTIONS,
  ...FDE_QUESTIONS,
  ...DESIGN_PATTERNS_QUESTIONS,
];

export const QUESTION_MAP: Record<string, InterviewQuestion> =
  QUESTION_BANK.reduce(
    (acc, q) => {
      acc[q.id] = q;
      return acc;
    },
    {} as Record<string, InterviewQuestion>
  );

export function getQuestionsByTrack(track: TrackId): InterviewQuestion[] {
  return QUESTION_BANK.filter((q) => q.track === track);
}

export function getQuestionsByTrackAndLevel(
  track: TrackId,
  level: DifficultyLevel
): InterviewQuestion[] {
  return QUESTION_BANK.filter((q) => q.track === track && q.level === level);
}
