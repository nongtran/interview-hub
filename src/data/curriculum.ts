import type {
  DifficultyLevel,
  InterviewQuestion,
  TrackId,
  TrackMeta,
} from "../types/interview";
import { DESIGN_PATTERNS_QUESTIONS } from "./designPatternsQuestions";
import { FDE_QUESTIONS, FDE_SEEDED_SRS_IDS } from "./fdeQuestions";
import { GENAI_QUESTIONS } from "./genaiQuestions";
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
      "Distributed systems, L4/L7 scaling, DDIA storage engines, Clean/Hexagonal Web Architecture & Staff+ RFCs",
    description:
      "End-to-end Senior-to-Principal architecture curriculum covering capacity math, L4/L7 load balancing, multi-layer caching, defense-in-depth security, CAP/sharding/quorums, Clean & Hexagonal Web Architecture, zero-downtime migrations, and enterprise RAG/LLM serving.",
    defaultLanguage: "architecture",
    corePillars: [
      "Foundations, LB & Multi-Layer Cache",
      "Distributed Systems & Reliability",
      "Clean & Hexagonal Web Architecture",
      "Multi-Region DR & Principal RFCs",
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
    id: "genai",
    name: "GenAI & Spring AI",
    shortName: "GenAI & Spring AI",
    emoji: "🧠",
    theme: "indigo",
    isFlagship: false,
    tagline:
      "LLMs, Spring AI ChatClient & Advisors, Structured Outputs, pgvector RAG, MCP, Agents & Production AI Security",
    description:
      "End-to-end Java 21 + Spring AI 1.0+ engineering curriculum: LLM inference & streaming, ordered Advisors, prompt caching & record outputs, HNSW & hybrid pgvector search, incremental RAG ETL, durable Chat Memory, secure @Tool & MCP, bounded agentic workflows, and OWASP security/evals/OTel observability.",
    defaultLanguage: "java",
    corePillars: [
      "LLM Physics & Spring AI Advisors",
      "Prompting, Embeddings & pgvector",
      "RAG ETL, Memory, @Tool & MCP",
      "Agents, OWASP Security & OTel",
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
    tagline: "15-topic DSA roadmap: foundations, pointer patterns, trees, heaps, backtracking, DP & graphs",
    description:
      "Master the complete 15-topic coding interview dependency tree—from Arrays, Stack/Queue, Hashing, Two Pointers, Prefix Sum & Sorting through Linked Lists, Sliding Window, Binary Search, Trees, Recursion & Heaps to Backtracking, Dynamic Programming, and Graphs.",
    defaultLanguage: "java",
    corePillars: [
      "Foundations: Arrays, Hashing & Sorting",
      "Linear & Search: Pointers, Window & Binary Search",
      "Hierarchical: Trees, Recursion & Heaps",
      "Advanced: Backtracking, DP & Graphs",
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
  {
    id: "sd-basic-lb-caching",
    track: "system-design",
    level: "basic",
    subtopic: "Scaling & Caching",
    title: "Load Balancer Architecture (L4 vs L7) & Multi-Layer Cache Update Strategies",
    prompt:
      "A high-traffic media and e-commerce platform serves mixed workloads: fast catalog lookups (5ms), heavy checkout queries (400ms), and HD/SD video streaming (`/video/1080p`, `/video/720p`). Design the Load Balancing layer (L4 vs. L7 and routing algorithms) and a 5-tier caching strategy comparing Cache-Aside, Write-Through, Write-Back, Refresh-Ahead, and Write-Around.",
    interviewerIntent:
      "Tests crisp foundational command of OSI Layer 4 vs. Layer 7 routing, traffic-distribution algorithms, cache placement tiers, and cache invalidation trade-offs.",
    expectedConcepts: [
      "Layer 4 (TCP/UDP IP+Port, low overhead) vs. Layer 7 (HTTP/HTTPS URL/header/cookie routing + TLS termination)",
      "Routing algorithms: Round Robin, Weighted RR, Least Connections (for variable request latency), IP Hash caveats",
      "5 cache placement tiers: Browser/Client, CDN Edge, Reverse Proxy, App/Distributed Redis, DB Buffer Pool",
      "Cache update strategies: Cache-Aside, Write-Through, Write-Back (RAM data loss risk), Refresh-Ahead, Write-Around",
      "TTL jitter to prevent simultaneous cache avalanche expirations",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. Load Balancer Tier (Layer 4 vs. Layer 7 & Routing Algorithm):\n\n2. 5-Tier Cache Placement (Client -> CDN -> Reverse Proxy -> Redis -> DB):\n\n3. Cache Update & Invalidation Strategy (Catalog vs. FX Rates vs. Write-Heavy Counters):\n\n4. Failure Modes (Cache Stampede, Node Failure, Stale Reads):`,
    estimatedMinutes: 25,
    seniorAnswer:
      "Place a Layer 7 Load Balancer (ALB/NGINX/Envoy) in front of stateless web/API pods to terminate TLS and route by URL path (`/video/1080p` vs `/video/720p` vs `/api/*`), using Least Connections so mixed 5ms and 400ms requests never pile up on slow pods; reserve Layer 4 NLB for raw TCP/UDP non-HTTP protocols. Layer caching across all 5 tiers: Browser `Cache-Control`, CDN Edge for static/video assets, Reverse Proxy (60s) for anonymous homepages, Redis Cache-Aside with jittered TTLs for dynamic catalog reads (invalidating on DB write), and DB Buffer Pools.",
    staffUpgrade:
      "Match update strategy to workload semantics instead of one-size-fits-all: Cache-Aside for general read-heavy entities, Write-Through for low-write configs requiring instant freshness, Refresh-Ahead for predictable 7 AM news traffic peaks, Write-Around for write-once audit logs so they don't evict hot keys, and reserve Write-Back strictly for non-financial counters backed by replication/WAL durability.",
    redFlags: [
      "Claiming a Layer 4 Load Balancer can inspect HTTP URL paths or terminate SSL cookies.",
      "Proposing Write-Back caching for payment balances without addressing RAM loss on node crash.",
      "Using IP Hash sticky sessions to hide stateful in-memory user sessions instead of moving sessions to Redis.",
    ],
    followUpProbes: [
      "What happens during a corporate NAT burst if you pick IP Hash?",
      "How do you prevent a cache avalanche when 50,000 product keys all expire at 10:05 AM?",
    ],
    tradeOffs: [
      "Layer 7 LB adds URL/header routing intelligence & WAF integration at slightly higher CPU/latency cost than Layer 4.",
      "Write-Through guarantees warm consistent reads at the cost of doubling write latency (2 synchronous writes).",
    ],
  },
  {
    id: "sd-int-clean-core-domain",
    track: "system-design",
    level: "intermediate",
    subtopic: "Web Architecture",
    title: "Refactoring a Legacy Controller into Core Domain Models & Repository Pattern",
    prompt:
      "An e-book checkout controller mixes HTTP request parsing, raw SQL queries to fetch prices and insert orders, total-price arithmetic, and HTTP session writes in one 90-line method. It has zero unit tests, allows invalid emails and negative quantities into production, and blocks a PostgreSQL migration. Refactor this design cleanly separating Core Code from Infrastructure Code using Domain Models (Entities & Value Objects) and the Repository Pattern.",
    interviewerIntent:
      "Evaluates whether the candidate can distinguish pure Core Domain code from Infrastructure code (avoiding leaky DB-shaped abstractions), enforce invariants at construction, and unlock fast unit testing.",
    expectedConcepts: [
      "The 2 Core Code rules: zero direct external I/O (DB/HTTP/files/clock) and zero framework/runtime context requirement",
      "Leaky abstraction awareness: a generic `DbConnection.insert(table, map)` interface still couples core to DB schema",
      "Domain Entity (`Order`) enforcing invariants (`quantity > 0`, computed `totalAmount`) + immutable Value Objects (`EmailAddress`, `Money`)",
      "Repository Pattern: domain-owned `OrderRepository` interface vs. Infrastructure `JdbcOrderRepository` / `JpaOrderRepository` adapter",
      "Testing pyramid shift: <5ms JUnit unit tests with `InMemoryOrderRepository` + targeted Testcontainers integration tests for SQL adapter",
    ],
    recommendedLanguage: "java",
    starterTemplate: `// 1. Immutable Value Object (EmailAddress / Money) & Order Entity with constructor invariants:\n\n// 2. Domain Repository Interface (OrderRepository):\n\n// 3. Infrastructure Implementation (JdbcOrderRepository) vs. InMemoryOrderRepository for unit tests:`,
    estimatedMinutes: 30,
    seniorAnswer:
      "Extract immutable Value Objects (`EmailAddress`, `Money` Java records) and a pure `Order` Entity whose constructor rejects invalid `ebookId`, malformed emails, or non-positive quantities and computes `totalAmount` internally—eliminating half-valid objects. Define a domain-level `OrderRepository` interface (`save(Order)`, `getById(long)`) with zero Spring/SQL imports, move all JDBC/JPA table mapping into `JdbcOrderRepository` in Infrastructure, and leave the Controller purely to translate HTTP input/output.",
    staffUpgrade:
      "Call out subtle infrastructure leaks like `Instant.now()` (inject `java.time.Clock`) and leaky DB-shaped interfaces (`ConnectionInterface.insert(table, row)`). Enforce the boundary deterministically in CI with ArchUnit rules forbidding `domain..` from importing `org.springframework..` or `jakarta.persistence..`, and pair millisecond in-memory domain tests with Testcontainers integration tests on the real repository adapter.",
    redFlags: [
      "Keeping `@Entity` and `@Table` annotations plus lazy ORM relationships directly on the core domain model and calling it decoupled.",
      "Validating business invariants only in controller annotations while allowing invalid `Order` instances to be constructed from CLI or queue consumers.",
      "Skipping real DB integration tests for `JdbcOrderRepository` because `InMemoryOrderRepository` tests pass.",
    ],
    followUpProbes: [
      "If you wrap PDO/JDBC inside a `ConnectionInterface`, why is a service calling `connection.insert(\"orders\", map)` still infrastructure code?",
      "Where should fetching the e-book price live so the controller doesn't execute database queries directly?",
    ],
    tradeOffs: [
      "Mapping between pure Domain Entities and JPA/SQL models adds boilerplate, traded for framework-upgrade resilience and millisecond unit testing.",
      "Worth the upfront structure for long-lived core domains (>2 years); unnecessary ceremony for short-lived static CRUD prototypes.",
    ],
  },
  {
    id: "sd-int-cqrs-application-services",
    track: "system-design",
    level: "intermediate",
    subtopic: "Web Architecture",
    title: "Separating Read/View Models (CQRS) & Framework-Agnostic Application Services",
    prompt:
      "Your `Order` domain entity has grown to 900 lines because checkout writes, admin list pages, JSON mobile feeds, and revenue reports all load the same mutable entity—recently leaking internal admin notes into a public JSON response. Meanwhile, checkout logic lives inside an HTTP controller and cannot be reused by a new CLI batch importer. Redesign both the read and write sides using Read/View Models (CQRS), Application Services, Command Objects, and Constructor Dependency Injection.",
    interviewerIntent:
      "Tests practical CQRS judgment (pragmatic shared-DB projections before distributed dual stores), clean use-case encapsulation via Command DTOs, and DI vs. Service Locator hygiene.",
    expectedConcepts: [
      "Why reusing mutable Write Entities for reads violates least capability (exposing mutators & sensitive fields) and causes bloat",
      "Read Models & immutable View Models (`OrderListViewModel` record) queried via dedicated Read Repositories (`OrderListViewRepository`)",
      "Pragmatic shared-DB CQRS first vs. event-synced separate read stores when read scaling truly requires it",
      "Framework-agnostic Application Service (`PlaceOrderService.handle(PlaceOrderCommand)`) reusable across REST, CLI, queues, and tests",
      "Constructor Dependency Injection wired at Composition Root vs. Service Locator (`ApplicationContext.getBean`) anti-pattern",
    ],
    recommendedLanguage: "java",
    starterTemplate: `// 1. Write Side: PlaceOrderCommand record + PlaceOrderService (constructor DI):\n\n// 2. Read Side: OrderListViewModel record + OrderListViewRepository:\n\n// 3. Thin OrderController delegating writes to PlaceOrderService and reads to OrderListViewRepository:`,
    estimatedMinutes: 30,
    seniorAnswer:
      "Split writes and reads cleanly. On the write side, extract checkout orchestration into a framework-agnostic `PlaceOrderService.handle(PlaceOrderCommand)` receiving `OrderRepository` and `ProductRepository` via constructor injection; the HTTP controller only maps JSON into `PlaceOrderCommand` and returns the `OrderId`, so the CLI importer calls the exact same service. On the read side, stop returning `Order` entities from `GET` endpoints—create an immutable `OrderListViewModel` Java record populated directly by an optimized SQL `JOIN` inside `OrderListViewRepository`.",
    staffUpgrade:
      "Explicitly distinguish pragmatic single-database CQRS (separate Read/Write models + integration tests preventing schema-interpretation drift) from full dual-store CQRS (syncing a read store like Elasticsearch via Transactional Outbox + Domain Events). Also highlight why Application Services manage transaction boundaries while keeping complex domain math inside Domain Entities, and why Service Locator conceals dependencies until runtime.",
    redFlags: [
      "Spinning up Kafka + MongoDB + Debezium on Day 1 for a simple 20-row order list just because 'CQRS requires two databases.'",
      "Calling `applicationContext.getBean(...)` inside `PlaceOrderService` instead of explicit constructor injection.",
      "Moving all domain validation out of `Order` into `PlaceOrderService`, creating an anemic domain model.",
    ],
    followUpProbes: [
      "If both Write and Read repositories share the same SQL tables, how do you catch regressions when pricing storage changes from integer cents to decimals?",
      "What belongs in an Application Service vs. a Domain Service?",
    ],
    tradeOffs: [
      "Shared-DB Read Repositories keep consistency strong and operations simple, at the cost of shared schema coupling guarded by integration tests.",
      "Event-synced separate Read Stores unlock independent read scaling/denormalization, traded for eventual consistency and projection-replay complexity.",
    ],
  },
  {
    id: "sd-adv-hexagonal-ports-adapters",
    track: "system-design",
    level: "advanced",
    subtopic: "Web Architecture",
    title: "Designing a Hexagonal (Ports & Adapters) Architecture for Multi-Channel & Bounded-Context Systems",
    prompt:
      "An enterprise commerce platform started as a classic 3-tier app where Active Record models dictate business logic and the Order module queries the Customer database directly. Leadership now needs: (1) REST API + CLI CSV order ingestion, (2) switching email notifications to multi-channel Email/SMS, (3) zero-downtime migration from MySQL to PostgreSQL, and (4) clean Bounded Context isolation between Order and Customer. Architect the system using Modern DDD Layering and Hexagonal Architecture (Ports & Adapters).",
    interviewerIntent:
      "Assesses Staff-level application architecture: inward Dependency Rule, Primary vs. Secondary Ports, 1-to-N Adapter swappability, Bounded Context anti-corruption ports, and pragmatism against lasagna over-engineering.",
    expectedConcepts: [
      "Modern DDD Layers (Domain, Application, Infrastructure) enforcing the one-way inward Dependency Rule & Hollywood Principle",
      "Primary / Driving Input Ports & Adapters (REST Controller, CLI CSV Importer, JUnit Test Harness)",
      "Secondary / Driven Output Ports & 1-to-N Adapters (Persistence: JPA/MySQL/PostgreSQL/InMemory; Notification: Email/SMS/FakeLog)",
      "Cross-Bounded-Context Anti-Corruption Port (`CustomerContextPort` + `CustomerContextHttpAdapter`) replacing cross-DB table joins",
      "Composition Root DI bindings for prod vs. test + ArchUnit verification + pragmatic scoping to avoid lasagna code on trivial CRUD",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `1. Layering & Package Dependency Rule (Domain <- Application <- Infrastructure):\n\n2. Primary (Driving) & Secondary (Driven) Ports + 1-to-N Adapters:\n\n3. Cross-Bounded-Context Isolation (Order -> CustomerContextPort):\n\n4. Testing Strategy & Pragmatic Guardrails Against Over-Engineering:`,
    estimatedMinutes: 35,
    seniorAnswer:
      "Structure the Order module into `domain/` (pure Entities, Value Objects, Events, `OrderRepository` port), `application/` (`PlaceOrderHandler`, `PlaceOrderCommand`, `OrderNotification` port), and `infrastructure/` (all concrete adapters). REST (`OrderRestController`) and CLI (`ImportOrderCsvCommand`) become two Primary Adapters calling `PlaceOrderHandler` untouched. Persistence, Email/SMS notifications, and Customer lookups become Secondary Output Ports wired via Spring `@Configuration`, letting us run dual-DB migration adapters or swap `InMemoryOrderRepository` + `FakeOrderNotification` in tests.",
    staffUpgrade:
      "Frame Hexagonal Architecture as a preparatory seam for Modular Monolith → Microservice evolution: isolating Customer behind `CustomerContextPort` lets an in-process adapter later flip to a gRPC/REST HTTP adapter with zero core code changes. Enforce the inward Dependency Rule automatically via ArchUnit in CI, mandate integration tests for every production adapter, and explicitly carve out simple read-only admin CRUD from full Hexagonal ceremony to prevent 'lasagna architecture.'",
    redFlags: [
      "Allowing `Order` domain code to import `RestTemplate`, `JpaRepository`, or `Customer` DB tables directly.",
      "Applying 6 layers of interfaces and mappers to a trivial static dropdown endpoint.",
      "Claiming in-memory adapter unit tests eliminate the need for integration tests against real MySQL/PostgreSQL and SMTP.",
    ],
    followUpProbes: [
      "How does Hexagonal Architecture make extracting a Modular Monolith module into a standalone microservice dramatically cheaper?",
      "Where would you intentionally skip Ports & Adapters to keep team velocity high?",
    ],
    tradeOffs: [
      "Higher upfront class/interface count and mapping discipline, traded for technology portability, multi-channel reuse, and fast isolated testing.",
      "Best ROI on core domain modules and volatile external seams; poor ROI on simple CRUD reports.",
    ],
  },

  // ======================== ALGORITHMS ========================
  {
    id: "alg-basic-arrays",
    track: "algorithms",
    level: "basic",
    subtopic: "Arrays & In-Place Scans",
    title: "Maximum Subarray Sum (Kadane) & Product of Array Except Self",
    prompt:
      "First, find the contiguous subarray with the largest sum in O(n) time and O(1) space (handling all-negative inputs). Then, given an integer array nums, return an array answer where answer[i] is the product of all elements except nums[i] in O(n) time without using division and using O(1) extra space beyond the output array.",
    interviewerIntent:
      "Tests clean loop invariants, handling all-negative and zero edge cases, and replacing extra prefix/suffix arrays with in-place directional passes.",
    expectedConcepts: [
      "Kadane's recurrence: cur = max(nums[i], cur + nums[i]) initialized at nums[0]",
      "Handling all-negative arrays without returning 0",
      "Left prefix product pass written directly into output array",
      "Right suffix scalar accumulator pass in O(1) extra space",
      "Safe handling of single and multiple zeros without division",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public int[] productExceptSelf(int[] nums) {\n  // O(n) time, O(1) extra space (excluding output), no division\n  return new int[nums.length];\n}`,
    estimatedMinutes: 20,
    seniorAnswer:
      "For Kadane's algorithm, initialize both `cur` and `best` to `nums[0]` and iterate from index 1, updating `cur = Math.max(nums[i], cur + nums[i])` and `best = Math.max(best, cur)` in O(n) time and O(1) space. For Product Except Self, perform a left-to-right pass storing prefix products `res[i] = res[i-1] * nums[i-1]` (with `res[0] = 1`), then a right-to-left pass maintaining a single `int suffix = 1`, multiplying `res[i] *= suffix` and updating `suffix *= nums[i]`.",
    staffUpgrade:
      "Discuss integer overflow bounds (upgrading accumulators to `long` or modular arithmetic when required), circular-array Kadane follow-up (`max(normalMax, totalSum - normalMin)` with the all-negative guard), and CPU cache locality benefits of contiguous arrays over linked structures.",
    redFlags: [
      "Initializing Kadane's `best = 0`, which fails when all numbers are negative.",
      "Computing `totalProduct / nums[i]`, crashing on zeros and violating the no-division constraint.",
    ],
    followUpProbes: [
      "How would you adapt Kadane's algorithm if the array were circular?",
      "How do you return the actual start and end indices of the maximum subarray?",
    ],
    tradeOffs: [
      "Two separate prefix[]/suffix[] arrays are slightly more readable (O(n) extra space) vs reusing the output array + scalar suffix (O(1) extra space).",
    ],
  },
  {
    id: "alg-basic-stack-queue",
    track: "algorithms",
    level: "basic",
    subtopic: "Stack, Queue & Monotonic Deque",
    title: "Monotonic Stack (Next Greater Element) & O(n) Sliding Window Maximum",
    prompt:
      "Given an array of daily temperatures, return for each day how many days you must wait for a warmer temperature in O(n) time. As a follow-up, given an integer array nums and window size k, return the maximum element in every sliding window of size k in strict O(n) time.",
    interviewerIntent:
      "Evaluates monotonic stack/deque invariants, amortized O(n) proof, and storing indices rather than raw values in Java's ArrayDeque.",
    expectedConcepts: [
      "ArrayDeque over legacy synchronized java.util.Stack",
      "Monotonic decreasing stack storing unresolved indices",
      "Amortized O(n) proof: each index pushed once and popped at most once",
      "Monotonic deque evicting expired front indices (<= i - k) and dominated back values",
      "O(n) time & O(k) space vs O(n log k) heap alternative",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public int[] maxSlidingWindow(int[] nums, int k) {\n  // Use a monotonic decreasing ArrayDeque of indices in O(n)\n  return new int[0];\n}`,
    estimatedMinutes: 25,
    seniorAnswer:
      "Use `Deque<Integer> stack = new ArrayDeque<>()` storing indices with decreasing temperatures; whenever `temps[i] > temps[stack.peek()]`, pop `prev` and record `ans[prev] = i - prev`. For Sliding Window Maximum, maintain a monotonic decreasing `ArrayDeque` of indices: evict `peekFirst() <= i - k`, pop back indices while `nums[peekLast()] <= nums[i]`, offer `i`, and read `nums[peekFirst()]` once `i >= k - 1`.",
    staffUpgrade:
      "Prove strict O(n) amortized runtime via charging argument (each element enters once and exits at most once) and compare against a max-heap O(n log k) or Sparse Table / Segment Tree when window sizes vary dynamically across queries.",
    redFlags: [
      "Using `java.util.Stack` (synchronized Vector overhead) or storing values instead of indices in the deque.",
      "Calling `peek()`/`pop()` without checking `!dq.isEmpty()`.",
    ],
    followUpProbes: [
      "What if the window size k changes on every query?",
      "How does a Monotonic Increasing Stack solve Largest Rectangle in Histogram?",
    ],
    tradeOffs: [
      "Monotonic Deque gives O(n) time & O(k) space for fixed/streaming windows, whereas a PriorityQueue is simpler for dynamic arbitrary-priority removals but costs O(n log n).",
    ],
  },
  {
    id: "alg-basic-hashing",
    track: "algorithms",
    level: "basic",
    subtopic: "Hashing & Frequency Patterns",
    title: "Longest Consecutive Sequence & O(n*k) Anagram Grouping",
    prompt:
      "Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence in O(n) expected time (without sorting). Then explain how you would group an array of lowercase strings into anagram buckets in O(n * k) time instead of O(n * k log k).",
    interviewerIntent:
      "Tests trading O(n) space for O(1) lookup, avoiding accidental O(n^2) duplicate walks, and designing collision-free canonical hash keys.",
    expectedConcepts: [
      "HashSet deduplication + expanding only when !set.contains(x - 1)",
      "Iterating over the HashSet (not raw nums) to avoid O(n^2) on duplicate start elements",
      "26-int frequency signature with delimiter '#' for Group Anagrams",
      "HashMap load factor (0.75) & Java 8+ Red-Black Tree bucket treeification",
      "Why int[] cannot be used directly as a HashMap key in Java",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public int longestConsecutive(int[] nums) {\n  // O(n) expected time using HashSet sequence-start detection\n  return 0;\n}`,
    estimatedMinutes: 20,
    seniorAnswer:
      "Load all elements into a `HashSet<Integer>`. Iterate over each unique `x` in the set; if `!set.contains(x - 1)`, count upward (`x + 1, x + 2, ...`) and track the maximum streak. Each element is checked at most twice -> O(n) expected time. For Group Anagrams, build a 26-count array per string and serialize with a `#` delimiter so multi-digit counts never collide.",
    staffUpgrade:
      "Explain why iterating over `nums` instead of `set` degrades to O(n^2) when a start element repeats many times, discuss hash-flooding DoS mitigation (Java 8+ treeified buckets -> O(log n) worst-case), and mention Unicode charset handling via `Map<Character, Integer>`.",
    redFlags: [
      "Iterating over raw `nums` with duplicates instead of the deduplicated `HashSet`.",
      "Concatenating character counts without a delimiter (`'1' + '10'` collides with `'11' + '0'`).",
    ],
    followUpProbes: [
      "What if the input contains arbitrary Unicode characters instead of 'a'..'z'?",
      "How does Java's HashMap handle adversarial hash collisions?",
    ],
    tradeOffs: [
      "HashSet achieves O(n) time & O(n) space vs sorting in O(n log n) time & O(1) extra space.",
    ],
  },
  {
    id: "alg-basic-two-pointers",
    track: "algorithms",
    level: "basic",
    subtopic: "Two Pointers & Partitioning",
    title: "Duplicate-Free 3Sum & In-Place Three-Way Partitioning (Dutch National Flag)",
    prompt:
      "Given an integer array nums, return all unique triplets [nums[i], nums[j], nums[k]] summing to 0 without using a HashSet of triplets. Then implement an in-place one-pass O(n) algorithm to partition an array of 0s, 1s, and 2s (Dutch National Flag).",
    interviewerIntent:
      "Checks sorting + converging pointer invariants, duplicate skipping without extra memory, and 3-way partition pointer discipline.",
    expectedConcepts: [
      "Sort in O(n log n) + fix anchor i + converging lo/hi pointers in O(n) -> O(n^2) total",
      "Early break when nums[i] > 0 and duplicate skipping for anchor, lo, and hi",
      "Dutch National Flag invariant: [0..lo-1]=0, [lo..mid-1]=1, [hi+1..n-1]=2",
      "Why mid is NOT incremented after swapping with hi",
      "O(1) auxiliary space (excluding sort stack & output)",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public List<List<Integer>> threeSum(int[] nums) {\n  // O(n^2) time, no HashSet deduplication\n  return new ArrayList<>();\n}`,
    estimatedMinutes: 25,
    seniorAnswer:
      "Sort `nums`, iterate anchor `i` skipping duplicates (`i > 0 && nums[i] == nums[i-1]`) and breaking when `nums[i] > 0`. Run `lo = i + 1, hi = n - 1`: adjust pointers by sum comparison and advance past duplicate `lo`/`hi` values after recording a match. For Dutch National Flag, maintain `lo = 0, mid = 0, hi = n - 1`: swap 0s with `lo++` & `mid++`, advance `mid++` on 1s, and swap 2s with `hi--` WITHOUT incrementing `mid`.",
    staffUpgrade:
      "Generalize 3Sum cleanly to K-Sum via recursive reduction down to 2Sum base case, and explain how 3-way Dutch National Flag partitioning prevents QuickSort from degrading to O(n^2) on arrays with many duplicate keys.",
    redFlags: [
      "Incrementing `mid` after swapping with `hi` in Dutch National Flag, leaving uninspected 0s/2s out of place.",
      "Missing `lo < hi` guard inside inner duplicate-skipping loops.",
    ],
    followUpProbes: [
      "How would you generalize this cleanly to 4Sum or K-Sum?",
      "How does 3-way partitioning improve QuickSort on duplicate-heavy inputs?",
    ],
    tradeOffs: [
      "Sorting + Two Pointers uses O(1) extra space and clean duplicate skipping, whereas HashSet-based 3Sum avoids sorting input but incurs higher memory and tuple-hashing overhead.",
    ],
  },
  {
    id: "alg-basic-prefix-sum",
    track: "algorithms",
    level: "basic",
    subtopic: "Prefix Sum & Difference Arrays",
    title: "Subarray Sum Equals K (With Negatives) & Difference Array Range Updates",
    prompt:
      "Given an integer array nums (which may contain negative numbers) and an integer k, return the total number of contiguous subarrays whose sum equals k in O(n) time. Explain why Sliding Window fails here. Then design an O(n + q) algorithm to apply q range-addition updates [l, r, delta] to an array of size n.",
    interviewerIntent:
      "Tests recognizing when negative numbers break sliding window monotonicity, seeding prefix frequency maps cleanly, and applying difference arrays.",
    expectedConcepts: [
      "Why negative numbers break Sliding Window monotonicity",
      "Prefix Sum identity: sum(l..r) = P[r+1] - P[l] == k => P[l] = curSum - k",
      "Seeding prefixFreq.put(0, 1) and querying BEFORE inserting curSum",
      "Difference Array: diff[l] += delta, diff[r+1] -= delta, then single prefix sweep",
      "O(n) time & O(n) space vs O(n^2) brute-force",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public int subarraySum(int[] nums, int k) {\n  // O(n) time using Prefix Sum + HashMap\n  return 0;\n}`,
    estimatedMinutes: 20,
    seniorAnswer:
      "Track running `curSum` and a `Map<Integer, Integer> freq` seeded with `(0 -> 1)`. At each element, add `freq.getOrDefault(curSum - k, 0)` to `count`, then increment `freq[curSum]`. For batch range updates `[l, r, delta]`, record `diff[l] += delta` and `diff[r + 1] -= delta` in O(1) per update, then run one O(n) prefix sum sweep to reconstruct the final array.",
    staffUpgrade:
      "Extend to 2D submatrix sum equals target (fixing top/bottom rows and running 1D prefix-sum + HashMap across columns in O(R^2 * C)), and contrast offline Difference Arrays against Fenwick Trees / Segment Trees when range updates and range queries are interleaved online.",
    redFlags: [
      "Attempting Sliding Window on arrays containing negative integers.",
      "Forgetting `freq.put(0, 1)` or inserting `curSum` before querying `curSum - k` (breaks k = 0).",
    ],
    followUpProbes: [
      "What if updates and range-sum queries are interleaved online?",
      "How would you return the LONGEST subarray summing to K instead of the count?",
    ],
    tradeOffs: [
      "Difference Array is O(1) per update and O(n) final read for offline batches; Fenwick Tree (BIT) supports interleaved online updates & queries in O(log n) each.",
    ],
  },
  {
    id: "alg-basic-sorting",
    track: "algorithms",
    level: "basic",
    subtopic: "Sorting, Comparators & Intervals",
    title: "Merge Intervals & O(n) Expected Quickselect for Kth Largest",
    prompt:
      "Given a collection of intervals [start, end], merge all overlapping intervals using an overflow-safe Java Comparator. Then implement an O(n) average-time algorithm to find the Kth largest element in an unsorted array without sorting the entire array.",
    interviewerIntent:
      "Assesses sorting trade-offs (stability, TimSort vs QuickSort), overflow-safe Java comparators, interval merging edge cases, and Quickselect partitioning.",
    expectedConcepts: [
      "Overflow-safe Comparator: Integer.compare(a[0], b[0]) instead of a[0] - b[0]",
      "Handling enclosed intervals via Math.max(last[1], cur[1])",
      "Randomized Quickselect partitioning in O(n) expected time",
      "Merge Sort stability & O(n log n) worst-case vs QuickSort O(n^2) adversarial case",
      "Comparison against size-K Min-Heap O(n log k) for streaming inputs",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public int[][] merge(int[][] intervals) {\n  // Sort by start time safely and merge overlapping intervals\n  return new int[0][];\n}`,
    estimatedMinutes: 25,
    seniorAnswer:
      "Sort intervals with `Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]))`. Iterate through intervals: if the merged list is empty or `last[1] < cur[0]`, append a copy; otherwise extend `last[1] = Math.max(last[1], cur[1])`. For Kth largest, run iterative Quickselect with a random pivot targeting index `n - k` in O(n) average time and O(1) extra space.",
    staffUpgrade:
      "Discuss TimSort's stability guarantee for Java Object sorting vs Dual-Pivot QuickSort for primitives, explain why randomized pivot + 3-way Dutch partition eliminates Quickselect's O(n^2) worst case on duplicate-heavy arrays, and contrast Quickselect (mutable in-memory array) with a size-K Min-Heap (immutable/streaming data).",
    redFlags: [
      "Writing `(a, b) -> a[0] - b[0]`, which overflows on extreme 32-bit ints.",
      "Overwriting `last[1] = cur[1]` instead of `Math.max(last[1], cur[1])`.",
    ],
    followUpProbes: [
      "When would you prefer a size-K Min-Heap over Quickselect for Kth Largest?",
      "How do you count the minimum number of meeting rooms required for overlapping intervals?",
    ],
    tradeOffs: [
      "Quickselect is O(n) average & O(1) space in-place but mutates the array and has O(n^2) worst-case; Min-Heap is guaranteed O(n log k), non-destructive, and works on streams.",
    ],
  },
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
    subtopic: "Linked List & Cache Design",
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
    id: "alg-int-binary-search",
    track: "algorithms",
    level: "intermediate",
    subtopic: "Binary Search & Answer Spaces",
    title: "Search in Rotated Sorted Array & Capacity to Ship Packages in D Days",
    prompt:
      "First, search for a target in a rotated sorted array with distinct integers in O(log n) time. Second, given package weights in order and D days, find the minimum ship capacity required to ship all packages within D days—proving the monotonic feasibility invariant and avoiding overflow.",
    interviewerIntent:
      "Tests bug-free binary search boundary conditions, sorted-half elimination, and recognizing Binary Search on Answer Spaces.",
    expectedConcepts: [
      "Overflow-safe mid = lo + (hi - lo) / 2",
      "Sorted-half check in rotated array (nums[lo] <= nums[mid])",
      "Binary Search on Answer bounds [max(weights), sum(weights)] using long",
      "O(n) greedy feasibility predicate canShip(capacity)",
      "Avoiding infinite loops when pairing hi = mid with lo = mid + 1",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public int shipWithinDays(int[] weights, int days) {\n  // Binary Search on Answer in O(n log(sum(weights)))\n  return 0;\n}`,
    estimatedMinutes: 25,
    seniorAnswer:
      "For rotated array search, check if `nums[lo] <= nums[mid]` (left half sorted): if `target` lies in `[nums[lo], nums[mid])`, move `hi = mid - 1`, else `lo = mid + 1`; symmetrically for the right half. For shipping capacity, set `lo = max(weights)`, `hi = sum(weights)` (as `long`), and run `while (lo < hi)`: if `canShip(mid)` succeeds, tighten `hi = mid`, else `lo = mid + 1`.",
    staffUpgrade:
      "Explain how duplicate elements in a rotated array degrade worst-case search to O(n) (when `nums[lo] == nums[mid] == nums[hi]`), and show how Binary Search on Answer beats O(n^2 * D) DP in both time O(n log Sum) and space O(1).",
    redFlags: [
      "Setting `lo = 0` instead of `max(weights)` or writing `(lo + hi) / 2` with `int`.",
      "Using `lo = mid` with floor-rounded `mid`, causing an infinite loop when `hi == lo + 1`.",
    ],
    followUpProbes: [
      "How does Search in Rotated Sorted Array change if duplicates are allowed?",
      "How do you adapt Binary Search to floating-point answer spaces (precision eps)?",
    ],
    tradeOffs: [
      "Binary Search on Answer achieves O(n log Sum) & O(1) space when greedy verification holds; DP is needed when constraints break monotonicity (e.g., negative weights).",
    ],
  },
  {
    id: "alg-int-tree",
    track: "algorithms",
    level: "intermediate",
    subtopic: "Trees, BSTs & Prefix Trie",
    title: "Validate Binary Search Tree, Lowest Common Ancestor & Prefix Trie",
    prompt:
      "Implement `isValidBST(TreeNode root)` verifying the global BST invariant across all descendants, then implement `lowestCommonAncestor(root, p, q)` on a general binary tree in O(n) time. Finally, design a Prefix Trie supporting `insert`, `search`, and `startsWith` in O(L) time.",
    interviewerIntent:
      "Tests top-down bound propagation vs bottom-up subtree aggregation, exact O(h) space analysis, and Trie memory/speed trade-offs.",
    expectedConcepts: [
      "Top-down (min, max) long bounds for BST validation (handling Integer.MIN/MAX)",
      "Bottom-up postorder LCA returning p, q, split-point root, or null",
      "Exact DFS space complexity O(h): O(log n) balanced vs O(n) skewed",
      "Prefix Trie node array (`TrieNode[26]`) vs HashMap children for Unicode",
      "O(L) prefix lookup independent of total dictionary size N",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public boolean isValidBST(TreeNode root) {\n  // Propagate strict (min, max) bounds top-down\n  return false;\n}`,
    estimatedMinutes: 25,
    seniorAnswer:
      "Validate BST by recursing `valid(node, Long.MIN_VALUE, Long.MAX_VALUE)` and checking `min < node.val < max` before narrowing bounds to `(min, node.val)` left and `(node.val, max)` right. For LCA, return `root` if `root == null || root == p || root == q`; recurse left and right; if both are non-null, `root` is the LCA, otherwise return whichever side is non-null.",
    staffUpgrade:
      "Compare `TrieNode[26]` (fast, predictable array indexing, higher memory when sparse) vs `Map<Character, TrieNode>` (Unicode-safe, compact on sparse prefixes) and Compressed Radix Trees (Patricia Tries) used in HTTP routers and IP routing tables.",
    redFlags: [
      "Checking only immediate children (`left.val < node.val < right.val`) for BST validation.",
      "Using `Integer.MIN_VALUE` / `Integer.MAX_VALUE` as exclusive bounds when a node's value can equal `Integer.MIN_VALUE`.",
    ],
    followUpProbes: [
      "How does LCA simplify if the tree is guaranteed to be a valid BST?",
      "What if `p` or `q` might NOT exist in the tree during LCA?",
    ],
    tradeOffs: [
      "Trie gives O(L) prefix queries and shared prefix compression, whereas a HashSet only supports exact O(L) word lookups (not `startsWith`).",
    ],
  },
  {
    id: "alg-int-recursion",
    track: "algorithms",
    level: "intermediate",
    subtopic: "Recursion & Call Stack",
    title: "Fast Exponentiation (pow(x, n)) & Stack-Safe Iterative Tree Traversal",
    prompt:
      "Implement `myPow(double x, int n)` in O(log n) time safely handling negative exponents including `Integer.MIN_VALUE`. Then explain why deep recursion on a 200,000-node skewed tree crashes in Java even if tail-recursive, and rewrite Inorder Tree Traversal iteratively using an explicit `ArrayDeque`.",
    interviewerIntent:
      "Evaluates divide-and-conquer recurrence analysis, integer edge-case hygiene, and JVM call-stack vs heap-stack engineering judgment.",
    expectedConcepts: [
      "Binary exponentiation recurrence T(n) = T(n/2) + O(1) -> O(log n) time & stack",
      "Widening `int n` to `long exp` before negating `-Integer.MIN_VALUE`",
      "JVM does NOT perform Tail Call Optimization (TCO)",
      "Converting recursive DFS into explicit Heap `ArrayDeque` loop",
      "Distinguishing total work (time) from max call depth (stack space)",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public double myPow(double x, int n) {\n  // O(log n) binary exponentiation, safe for Integer.MIN_VALUE\n  return 1.0;\n}`,
    estimatedMinutes: 20,
    seniorAnswer:
      "Widen `long exp = n`; if `exp < 0`, invert `x = 1.0 / x` and negate `exp = -exp`. Recurse `half = fastPow(x, exp / 2)` and return `exp % 2 == 0 ? half * half : half * half * x` (or run iteratively via bit-shifting `exp >>= 1` in O(1) space). For deep skewed trees, use `Deque<TreeNode> stack = new ArrayDeque<>()` pushing left spines onto the heap to avoid `StackOverflowError`.",
    staffUpgrade:
      "Compare iterative binary exponentiation (O(1) space, zero stack frames) vs recursive (O(log n) stack), and discuss Morris Traversal for O(1) auxiliary space tree traversal (plus why mutating tree pointers temporarily is unsafe under concurrent readers).",
    redFlags: [
      "Negating `int n` directly when `n == Integer.MIN_VALUE`, causing infinite recursion.",
      "Claiming Java optimizes tail-recursive methods to O(1) stack space.",
    ],
    followUpProbes: [
      "Can you implement `myPow` iteratively in O(log n) time and O(1) space?",
      "What are the concurrency trade-offs of Morris Traversal?",
    ],
    tradeOffs: [
      "Recursive DFS is concise and clear for balanced trees (depth <= 10^3); explicit Heap `ArrayDeque` is mandatory in production Java for unbounded-depth graphs/trees.",
    ],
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
    id: "alg-adv-backtracking",
    track: "algorithms",
    level: "advanced",
    subtopic: "Backtracking & Constraint Pruning",
    title: "Combination Sum II (Duplicate Pruning) & N-Queens O(1) Diagonal Tracking",
    prompt:
      "Given an array of candidate integers (which may contain duplicates) and a target, find all unique combinations where each candidate is used at most once, without using a HashSet of lists. Then explain how to prune N-Queens validity checks in O(1) per placement.",
    interviewerIntent:
      "Tests Choose -> Explore -> Unchoose discipline, sorted sibling-level duplicate skipping, snapshot copying, and O(1) constraint sets.",
    expectedConcepts: [
      "Sorting candidates to enable both `a[i] > remain` early break and sibling duplicate skip",
      "Exact guard `i > start && a[i] == a[i - 1]` (vs buggy `i > 0`)",
      "Copying mutable `path` via `new ArrayList<>(path)` at base cases",
      "N-Queens O(1) boolean arrays for `cols[c]`, `diag1[r - c + n]`, `diag2[r + c]`",
      "State-space complexity analysis O(n * 2^n) / O(N!) pruned",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public List<List<Integer>> combinationSum2(int[] candidates, int target) {\n  // Sort + backtrack with sibling duplicate skipping\n  return new ArrayList<>();\n}`,
    estimatedMinutes: 25,
    seniorAnswer:
      "Sort `candidates` and backtrack with `(remain, start, path)`. At `remain == 0`, add `new ArrayList<>(path)`. Loop `i = start..n-1`: break if `a[i] > remain`, continue if `i > start && a[i] == a[i - 1]`, choose `path.add(a[i])`, recurse `i + 1`, and unchoose `path.remove(path.size() - 1)`. For N-Queens, place one queen per row and check `cols[c]`, `diag1[row - col + n]`, and `diag2[row + col]` in O(1).",
    staffUpgrade:
      "Explain bitmask optimization for N-Queens (`cols`, `d1`, `d2` as `int` bitmasks using `avail = ((1 << n) - 1) & ~(cols | d1 | d2)` and lowest-set-bit extraction `bit = avail & -avail`) to speed up pruning by ~10x, and clarify when overlapping subproblems let you switch from Backtracking to DP.",
    redFlags: [
      "Adding `res.add(path)` without copying, producing empty lists at the end.",
      "Writing `i > 0` instead of `i > start` for duplicate skipping.",
    ],
    followUpProbes: [
      "When should you switch from Backtracking to Dynamic Programming?",
      "How would you adapt N-Queens using bitmasks for N <= 32?",
    ],
    tradeOffs: [
      "Sorting + `i > start` duplicate skipping uses O(1) extra memory and prunes entire duplicate subtrees early, whereas post-filtering with a `Set<List<Integer>>` wastes exponential work exploring duplicate branches.",
    ],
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
  ...GENAI_QUESTIONS,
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
