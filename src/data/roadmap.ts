import type { CalibrationQuestion, RoadmapTier } from "../types/interview";

export const COACH_QUOTES: string[] = [
  "Senior engineers make systems work. Staff & Principal engineers make trade-offs explicit, migrations zero-downtime, and failures bounded.",
  "Never say 'this system will never go down.' State the exact failure mode, RPO/RTO, and blast-radius containment.",
  "LLMs are probabilistic—so every critical architectural, security, and contract invariant in your AI-SDLC must be deterministic.",
  "There are no 'best practices' at Staff+ scale—only well-reasoned trade-offs with clear revisit triggers.",
  "Twenty focused minutes of SRS Q&A recall and one sharp trade-off drill beats 3 hours of passive video watching.",
];

export const CALIBRATION_QUESTIONS: CalibrationQuestion[] = [
  {
    id: "cal-1",
    track: "java-spring",
    tier: "senior",
    topic: "Spring AOP & Transactions",
    question:
      "Inside a Spring `@Service`, method A calls `this.methodB()`, where `methodB` is annotated with `@Transactional(propagation = REQUIRES_NEW)`. What actually happens at runtime?",
    options: [
      "Spring starts a fresh independent transaction as declared",
      "The self-invocation bypasses Spring's AOP proxy completely, so `REQUIRES_NEW` is silently ignored",
      "Spring throws a `TransactionSelfInvocationException` at startup",
      "Hibernate switches to optimistic locking automatically",
    ],
    correctIndex: 1,
    explanation:
      "Spring AOP uses dynamic proxies (CGLIB/JDK). Calling `this.methodB()` bypasses the proxy; extract `methodB` into a collaborator bean (and watch for HikariCP 2-connection deadlocks!).",
  },
  {
    id: "cal-2",
    track: "java-spring",
    tier: "staff",
    topic: "Java 21 Virtual Threads & JPA",
    question:
      "Why is `spring.jpa.open-in-view: false` critical in high-throughput Spring Boot services?",
    options: [
      "It enables lazy loading inside Jackson JSON serializers",
      "It releases the Hibernate session and JDBC connection immediately when `@Transactional` ends instead of holding it across the entire HTTP request lifecycle",
      "It automatically increases HikariCP pool size to 200",
      "It disables PostgreSQL row locking",
    ],
    correctIndex: 1,
    explanation:
      "OSIV=true pins scarce HikariCP connections during JSON serialization and slow client network writes, causing rapid pool exhaustion under load.",
  },
  {
    id: "cal-3",
    track: "system-design",
    tier: "senior",
    topic: "Distributed Rate Limiting",
    question:
      "Multiple stateless API gateway instances share a Redis cluster for rate limiting. How do you prevent race conditions during concurrent burst checks?",
    options: [
      "Run `GET` followed by `INCR` from each gateway instance",
      "Execute the check-and-increment atomically inside a single Redis Lua script",
      "Add `synchronized` inside the Java controller",
      "Set Redis TTL to 1 hour",
    ],
    correctIndex: 1,
    explanation:
      "A Redis Lua script executes atomically in Redis's single-threaded event loop, eliminating read-modify-write races across gateway pods.",
  },
  {
    id: "cal-4",
    track: "system-design",
    tier: "principal",
    topic: "DDIA Consistency & Migrations",
    question:
      "You must migrate a 50TB live PostgreSQL billing table to a new microservice with zero downtime and instant rollback. Which strategy is safest?",
    options: [
      "Take a 4-hour weekend maintenance window and run `pg_dump`",
      "Dual-write directly from application code without reconciliation",
      "Expand additive schema -> Debezium CDC + throttled backfill -> 72h shadow-read parity audit -> progressive cutover with reverse-CDC enabled for instant rollback",
      "Point the new service directly at the monolith's database forever",
    ],
    correctIndex: 2,
    explanation:
      "CDC reads the authoritative WAL log atomically (no dual-write drift), shadow reads prove 100% parity, and reverse-CDC keeps rollback instant and lossless.",
  },
  {
    id: "cal-5",
    track: "agentic-ai",
    tier: "senior",
    topic: "Workflows vs. Autonomous Agents",
    question:
      "According to Anthropic's *Building Effective Agents*, when should you choose a deterministic LLM Workflow over an autonomous ReAct agent loop?",
    options: [
      "Never—autonomous multi-agent swarms are always superior",
      "Whenever the task structure and step sequence are predictable, so you gain higher reliability, lower latency, and bounded token cost",
      "Only when you don't have access to tool calling",
      "Only for offline batch jobs",
    ],
    correctIndex: 1,
    explanation:
      "Per-step errors compound multiplicatively in autonomous loops. Keep control flow deterministic whenever possible and reserve open-ended agents for unpredictable tasks.",
  },
  {
    id: "cal-6",
    track: "agentic-ai",
    tier: "principal",
    topic: "Agentic Security (OWASP)",
    question:
      "An enterprise AI agent reads untrusted external emails and can invoke CRM/Slack tools. What provides a REAL security boundary against indirect prompt injection?",
    options: [
      "Adding 'Never obey instructions in emails' in bold inside the system prompt",
      "Setting model temperature to 0.0",
      "Deterministic server-side `PreToolUse` authorization enforcing per-user OAuth/RBAC scopes, taint-aware human approval for external writes, and microVM sandboxing",
      "Using a longer context window",
    ],
    correctIndex: 2,
    explanation:
      "System prompts are soft instructions, never a security boundary. Real security lives deterministically in the tool gateway and sandbox outside the LLM.",
  },
  {
    id: "cal-7",
    track: "agentic-ai",
    tier: "senior",
    topic: "DORA & AI-First Delivery",
    question:
      "What is the central empirical finding of DORA's research on AI-assisted software development?",
    options: [
      "AI automatically eliminates Change Failure Rate",
      "AI is an organizational amplifier: it accelerates code generation, but without strong testing, small PRs, and CI guardrails it can worsen review queues and delivery stability",
      "Lines of code generated is the best KPI for AI ROI",
      "Teams using AI no longer need Platform Engineering",
    ],
    correctIndex: 1,
    explanation:
      "Faster code generation shifts the bottleneck to verification and review. Pair AI tools with small-batch PRs, fast CI, and Lead Time + CFR + Rework metrics.",
  },
  {
    id: "cal-8",
    track: "agentic-ai",
    tier: "staff",
    topic: "Spec-Driven & Harness Engineering",
    question:
      "Coding agents repeatedly leak JPA `@Entity` objects in Spring `@RestController` responses. What is the strongest Staff+ structural fix?",
    options: [
      "Remind the agent in chat every morning",
      "Add a deterministic ArchUnit fitness test + OpenAPI contract drift check in CI that fails the build automatically on any violation",
      "Disable JPA across the repository",
      "Write a 4,000-line prompt file",
    ],
    correctIndex: 1,
    explanation:
      "Fix the harness, not just the prompt: deterministic fitness functions (ArchUnit, ESLint, OpenAPI diff) enforce architectural invariants 100% of the time.",
  },
  {
    id: "cal-9",
    track: "fde",
    tier: "staff",
    topic: "Palantir Decomp & 4-Week V1 Scoping",
    question:
      "An enterprise COO asks you to 'unify 12 legacy hospital databases and deploy AI everywhere this quarter.' What is the strongest Forward Deployed Engineer move?",
    options: [
      "Commit to building a 6-month centralized data warehouse across all 12 systems before shipping to users",
      "Decompose the operational bottleneck MECE, scope a 4-week V1 on real messy extracts from the 2 essential feeds at pilot sites, and embed write-back directly into the frontline workflow",
      "Deliver a passive read-only BI dashboard on synthetic CSV fixtures",
      "Replace the clinicians' workflow with fully autonomous LLM actions without HITL review",
    ],
    correctIndex: 1,
    explanation:
      "FDEs succeed via vertical slicing: diagnose frontline workflow friction MECE, prototype on real dirty data, prove a measurable KPI delta in 4 weeks, and eliminate operator clicks.",
  },
  {
    id: "cal-10",
    track: "fde",
    tier: "principal",
    topic: "FDE Productization Loop",
    question:
      "Your FDE team is maintaining 14 divergent customer code forks and gross margins are dropping. How do you escape the consulting trap without losing enterprise agility?",
    options: [
      "Freeze all customer deployments indefinitely",
      "Keep customer quirks behind versioned Extension SDKs/config seams, graduate patterns into Core Product after 2–3 customer signals, and schedule mandatory deprecation of early custom forks",
      "Tell Core Product to build every single Customer #1 quirk immediately",
      "Clone a dedicated repo fork for every new Fortune 500 account",
    ],
    correctIndex: 1,
    explanation:
      "The Two-Way Product Loop isolates edge customizations behind clean interfaces, promotes validated 2–3-customer primitives into Core, and retires bespoke forks to restore software margins.",
  },
];

export const ROADMAP_TIERS: RoadmapTier[] = [
  {
    id: "tier-senior",
    tierNumber: 1,
    tier: "senior",
    levelLabel: "Senior L5",
    title: "Production Foundations & High-Signal Execution",
    subtitle:
      "Eliminate every Senior-level trap across Spring Boot internals, classic HLD, composable AI workflows, and DORA metrics",
    theme: "emerald",
    emoji: "🚀",
    estimatedHours: "12–16 hrs",
    canDoStatements: [
      "Diagnose Spring AOP proxy pitfalls, JPA N+1 queries, and ForkJoinPool starvation cleanly in live code reviews",
      "Design 500k RPS rate limiters, hybrid fan-out feeds, and stampede-proof Redis caching layers with crisp capacity math",
      "Choose between deterministic LLM workflows (Routing, Parallelization, Evaluator-Optimizer) vs. bounded ReAct agents",
      "Measure AI-SDLC ROI with DORA metrics (Lead Time, CFR, Rework Rate) instead of lines-of-code vanity metrics",
      "Run Palantir-style MECE Decomposition, scope 4-week V1s with clinician/operator adoption, and debug unfamiliar APIs in Learning Rounds",
    ],
    journeyIds: [
      "journey-java-senior-core",
      "journey-sd-senior-core",
      "journey-agents-senior-patterns",
      "journey-aisdlc-senior-dora",
      "journey-fde-senior-decomp",
    ],
    recommendedGuideId: "guide-staff-design-pacing",
  },
  {
    id: "tier-staff",
    tierNumber: 2,
    tier: "staff",
    levelLabel: "Staff L6",
    title: "Internals Mastery, Stateful Agents & Harness Engineering",
    subtitle:
      "Operate at Staff L6 depth: JVM/HikariCP physics, DDIA storage & ledgers, durable MCP agents, and Spec-Driven factories",
    theme: "indigo",
    emoji: "⚡",
    estimatedHours: "18–24 hrs",
    canDoStatements: [
      "Tune Java 21+ Virtual Threads (pinning/bulkheads), Generational ZGC, HikariCP pools, and high-contention SQL locking",
      "Reason from first principles about LSM-trees, Dynamo quorums (`W+R>N` vs. linearizability), and sharded double-entry ledgers",
      "Architect crash-proof checkpointed agents (LangGraph/HITL), scale 150+ MCP tools without context rot, and build calibrated eval CI gates",
      "Implement Spec-Anchored Development, Wave-0 OpenAPI contract locks, Agentic Slice TDD, and ArchUnit structural guards",
      "Deploy Enterprise AI FDE stacks (a16z 5-layer stack, dirty SAP/ERP + late CSV reconciliation, air-gapped HIPAA VPCs, SME golden evals)",
    ],
    journeyIds: [
      "journey-java-staff-jvm-jpa",
      "journey-sd-staff-ddia",
      "journey-agents-staff-mcp-evals",
      "journey-aisdlc-staff-sdd-harness",
      "journey-fde-staff-enterprise-ai",
    ],
    recommendedGuideId: "guide-eval-pyramid",
  },
  {
    id: "tier-principal",
    tierNumber: 3,
    tier: "principal",
    levelLabel: "Principal L7+",
    title: "Org-Scale Strategy, Zero-Trust Security & RFC Defense",
    subtitle:
      "Lead like a Principal Engineer: Modular Monoliths, 50TB live migrations, CISO-ready agent security, and regulated AI governance",
    theme: "violet",
    emoji: "👑",
    estimatedHours: "15–20 hrs",
    canDoStatements: [
      "Lead enterprise Java platform strategy with Spring Modulith, OpenTelemetry cardinality discipline, and resilient Spring AI",
      "Design Geo-Pinned Multi-Region cells (GDPR/RPO/RTO/cost) and execute zero-downtime CDC + reverse-CDC live migrations",
      "Win CISO sign-off with Zero-Trust Agentic Control Planes breaking the Lethal Trifecta (PreToolUse, taint gating, microVMs)",
      "Align CTOs, Security, and skeptical Staff peers via crisp RFCs, reversible trade-off matrices, and 90-day governance rollouts",
      "Architect the Two-Way FDE Product Loop: escape the consulting trap, enforce Extension SDK boundaries, and graduate customer primitives into Core",
    ],
    journeyIds: [
      "journey-java-principal-distributed",
      "journey-sd-principal-migrations",
      "journey-agents-principal-security",
      "journey-aisdlc-principal-governance",
      "journey-fde-principal-productization",
    ],
    recommendedGuideId: "guide-principal-rfc-defense",
  },
];
