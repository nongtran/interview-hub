import type {
  CheatSheetGuide,
  ReferenceWebsite,
  SeminalWork,
  StudyGuideArticle,
} from "../types/interview";

export const REFERENCE_WEBSITES: ReferenceWebsite[] = [
  // ======================== JAVA & SPRING BOOT ========================
  {
    id: "site-baeldung",
    name: "Baeldung (Spring & Core Java)",
    url: "https://www.baeldung.com/",
    pillar: "java-spring",
    tierRange: "Senior → Staff",
    category: "Framework Deep-Dives",
    bestFor:
      "Granular technical deep-dives on Spring AOP proxies, @Transactional propagation, Spring Security 6 filter chains, custom starters, and JVM internals.",
    signatureSeries:
      "Spring Persistence, Spring Security 6, Java Concurrency & Performance",
    emoji: "☕",
  },
  {
    id: "site-vlad-mihalcea",
    name: "Vlad Mihalcea — High-Performance Java Persistence",
    url: "https://vladmihalcea.com/",
    pillar: "java-spring",
    tierRange: "Staff → Principal",
    category: "JPA, Hibernate & SQL Performance",
    bestFor:
      "The #1 authority on Hibernate/JPA internals, fixing N+1 queries, disabling OSIV, JDBC batching with SEQUENCE IDs, locking, and HikariCP tuning.",
    signatureSeries:
      "High-Performance Java Persistence, Hypersistence Optimizer Guides",
    emoji: "🏎️",
  },
  {
    id: "site-reflectoring",
    name: "Reflectoring.io",
    url: "https://reflectoring.io/",
    pillar: "java-spring",
    tierRange: "Senior → Staff",
    category: "Production Spring Boot Architecture",
    bestFor:
      "Pragmatic architectural guides on slicing Spring Boot monoliths, hexagonal architecture, @WebMvcTest vs @SpringBootTest slicing, and safe configuration.",
    signatureSeries:
      "Spring Boot Testing Slices, Clean/Hexagonal Architecture in Java",
    emoji: "🧱",
  },
  {
    id: "site-spring-blog",
    name: "Spring.io Official Engineering Blog & Spring AI",
    url: "https://spring.io/blog",
    pillar: "java-spring",
    tierRange: "Senior → Principal",
    category: "Official Core Team Engineering",
    bestFor:
      "Core Spring team engineering updates on Spring Boot 3.x/4.x, Micrometer Observation + OpenTelemetry, Spring Modulith, and Spring AI / MCP starters.",
    signatureSeries: "Spring AI Reference, Spring Modulith, This Week in Spring",
    emoji: "🌱",
  },
  {
    id: "site-inside-java",
    name: "Inside Java (OpenJDK Engineering)",
    url: "https://inside.java/",
    pillar: "java-spring",
    tierRange: "Staff → Principal",
    category: "JVM, Project Loom & GC Internals",
    bestFor:
      "Direct articles and JEP deep-dives from OpenJDK architects on Virtual Threads (Project Loom), Scoped Values, Generational ZGC, and JFR profiling.",
    signatureSeries: "JEP Café, Project Loom & Generational ZGC Deep-Dives",
    emoji: "🔬",
  },
  {
    id: "site-java-specialists",
    name: "The Java Specialists' Newsletter (Dr. Heinz Kabutz)",
    url: "https://www.javaspecialists.eu/",
    pillar: "java-spring",
    tierRange: "Staff → Principal",
    category: "Advanced Concurrency & JMM",
    bestFor:
      "Code-heavy explorations of the Java Memory Model, VarHandles, lock contention, ForkJoinPool nuances, and subtle concurrency edge cases.",
    signatureSeries: "300+ Deep Concurrency & JVM Internals Issues",
    emoji: "🧠",
  },
  {
    id: "site-microservices-io",
    name: "Microservices.io (Chris Richardson)",
    url: "https://microservices.io/",
    pillar: "java-spring",
    tierRange: "Senior → Principal",
    category: "Distributed Microservices Patterns",
    bestFor:
      "Canonical pattern catalog for Transactional Outbox, Saga orchestration vs choreography, CQRS, API Gateways, and circuit breakers.",
    signatureSeries: "Microservices Pattern Language & Data Consistency Guides",
    emoji: "🔗",
  },
  {
    id: "site-roadmap-spring",
    name: "Roadmap.sh — Spring Boot & Backend",
    url: "https://roadmap.sh/spring-boot",
    pillar: "java-spring",
    tierRange: "Senior",
    category: "Skill Coverage Checklist",
    bestFor:
      "Structured visual checklist to verify zero blind spots across Spring Security, Actuator, Resilience4j, caching, and distributed tracing.",
    signatureSeries: "Spring Boot, Java, and Software Architect Roadmaps",
    emoji: "🗺️",
  },

  // ======================== SYSTEM DESIGN ========================
  {
    id: "site-hello-interview",
    name: "Hello Interview",
    url: "https://www.hellointerview.com/",
    pillar: "system-design",
    tierRange: "Senior → Principal",
    category: "Staff+ System Design Frameworks",
    bestFor:
      "Modern, high-yield Senior & Staff+ system design breakdowns showing exact pacing, deep-dive calibration, and what separates L5 from L6/L7 hires.",
    signatureSeries:
      "System Design in a Hurry, Staff+ Problem Breakdowns & Delivery Framework",
    emoji: "🎯",
  },
  {
    id: "site-bytebytego",
    name: "ByteByteGo (Alex Xu)",
    url: "https://bytebytego.com/",
    pillar: "system-design",
    tierRange: "Senior → Staff",
    category: "Visual Architecture Library",
    bestFor:
      "Crystal-clear architectural diagrams and step-by-step breakdowns of payment ledgers, distributed queues, rate limiters, and modern ML/AI pipelines.",
    signatureSeries: "System Design Interview Volumes 1 & 2 Digital Library",
    emoji: "📐",
  },
  {
    id: "site-sd-primer",
    name: "The System Design Primer (GitHub)",
    url: "https://github.com/donnemartin/system-design-primer",
    pillar: "system-design",
    tierRange: "Senior",
    category: "Open-Source Study Reference",
    bestFor:
      "Comprehensive open-source cheat sheets on latency numbers, consistency patterns, caching strategies, load balancers, and classic HLD problems.",
    signatureSeries: "Performance vs Scalability & Classic Design Walkthroughs",
    emoji: "📘",
  },
  {
    id: "site-high-scalability",
    name: "High Scalability",
    url: "http://highscalability.com/",
    pillar: "system-design",
    tierRange: "Staff → Principal",
    category: "Real-World Scale Case Studies",
    bestFor:
      "Production architecture case studies and post-mortems detailing how Discord, Netflix, Uber, Stripe, and WhatsApp scale and re-architect under load.",
    signatureSeries: "Real-World Architecture Breakdowns & Outage Lessons",
    emoji: "📈",
  },
  {
    id: "site-infoq-arch",
    name: "InfoQ — Architecture & Design",
    url: "https://www.infoq.com/architecture-design/",
    pillar: "system-design",
    tierRange: "Staff → Principal",
    category: "Enterprise Architecture Case Studies",
    bestFor:
      "Peer-reviewed talks and articles from Principal Engineers on evolutionary architecture, distributed consensus, event streaming, and zero-downtime migrations.",
    signatureSeries: "QCon Principal Architecture Talks & Trends Reports",
    emoji: "🏛️",
  },
  {
    id: "site-designgurus",
    name: "DesignGurus.io (Grokking Advanced System Design)",
    url: "https://www.designgurus.io/",
    pillar: "system-design",
    tierRange: "Senior → Staff",
    category: "Distributed Building Blocks",
    bestFor:
      "Structured deep-dives into distributed primitives (Dynamo, Cassandra, Kafka, Chubby, GFS) and repeatable HLD patterns.",
    signatureSeries: "Grokking the Advanced System Design Interview",
    emoji: "🧩",
  },

  // ======================== AI AGENTS ========================
  {
    id: "site-anthropic-agents",
    name: "Anthropic Engineering — Building Effective Agents & MCP",
    url: "https://www.anthropic.com/engineering/building-effective-agents",
    pillar: "agentic-ai",
    tierRange: "Senior → Principal",
    category: "Foundational Agent Architecture",
    bestFor:
      "The industry gold-standard taxonomy differentiating deterministic LLM workflows from autonomous agents, ACI tool design, and code execution with MCP.",
    signatureSeries:
      "Building Effective Agents, Code Execution with MCP, Context Engineering",
    emoji: "🤖",
  },
  {
    id: "site-mcp-spec",
    name: "Model Context Protocol (MCP) Official Spec",
    url: "https://modelcontextprotocol.io/",
    pillar: "agentic-ai",
    tierRange: "Senior → Principal",
    category: "Agent Protocol Engineering",
    bestFor:
      "Authoritative protocol specification for Tools, Resources, Prompts, Streamable HTTP transport, OAuth authorization, and client/server architecture.",
    signatureSeries: "MCP Core Specification & Security Best Practices",
    emoji: "🔌",
  },
  {
    id: "site-langgraph",
    name: "LangGraph Documentation & Architecture Guides",
    url: "https://langchain-ai.github.io/langgraph/",
    pillar: "agentic-ai",
    tierRange: "Senior → Staff",
    category: "Stateful Agent Runtimes",
    bestFor:
      "Production patterns for cyclic state graphs, Postgres checkpointing, async Human-in-the-Loop interrupts, time-travel debugging, and subgraphs.",
    signatureSeries: "Durable Execution, Persistence & Multi-Agent Patterns",
    emoji: "🕸️",
  },
  {
    id: "site-hamel-evals",
    name: "Hamel Husain — LLM & Agent Evals Field Guide",
    url: "https://hamel.dev/blog/posts/evals/",
    pillar: "agentic-ai",
    tierRange: "Staff → Principal",
    category: "Production Evals & Error Analysis",
    bestFor:
      "The definitive practitioner guide to trace error analysis, axial failure taxonomies, binary LLM-as-a-Judge calibration, and CI/CD for AI systems.",
    signatureSeries: "Your AI Product Needs Evals & LLM Judge Calibration",
    emoji: "🧪",
  },
  {
    id: "site-openai-cookbook",
    name: "OpenAI Cookbook & Agents SDK",
    url: "https://cookbook.openai.com/",
    pillar: "agentic-ai",
    tierRange: "Senior → Staff",
    category: "Evals, Handoffs & Guardrails",
    bestFor:
      "Practical engineering recipes for lightweight agent primitives (Agents, Handoffs, Guardrails, Sessions) and deterministic + model-graded evals.",
    signatureSeries: "Evals Cookbook & Production Agent Handoff Blueprints",
    emoji: "⚡",
  },
  {
    id: "site-owasp-genai",
    name: "OWASP Top 10 for LLM & Agentic Applications",
    url: "https://genai.owasp.org/",
    pillar: "agentic-ai",
    tierRange: "Staff → Principal",
    category: "Agentic Security & Governance",
    bestFor:
      "Enterprise threat models and concrete mitigations for indirect prompt injection, excessive agency, tool poisoning, and sensitive data exfiltration.",
    signatureSeries: "OWASP LLM Top 10 & Agentic AI Threats & Mitigations",
    emoji: "🛡️",
  },

  // ======================== AI-SDLC & STAFF+ LEADERSHIP ========================
  {
    id: "site-martin-fowler",
    name: "Martin Fowler — GenAI, Spec-Driven Dev & Architecture",
    url: "https://martinfowler.com/topics/generative-ai.html",
    pillar: "agentic-ai",
    tierRange: "Staff → Principal",
    category: "AI-SDLC & Enterprise Architecture",
    bestFor:
      "Authoritative essays on Spec-Driven Development (Spec-First / Spec-Anchored / Spec-as-Source), Context & Harness Engineering, and GenAI architecture patterns.",
    signatureSeries:
      "Understanding SDD, Context Engineering for Coding Agents, GenAI Patterns",
    emoji: "✍️",
  },
  {
    id: "site-thoughtworks",
    name: "Thoughtworks — AI-First Software Delivery & Tech Radar",
    url: "https://www.thoughtworks.com/radar",
    pillar: "agentic-ai",
    tierRange: "Staff → Principal",
    category: "Enterprise AI-SDLC Strategy",
    bestFor:
      "Pragmatic enterprise guidance on AI-First Software Delivery (AIFSD), Structured-Prompt-Driven Development, platform guardrails, and Adopt/Hold radar calls.",
    signatureSeries: "Technology Radar & AI-First Software Delivery Insights",
    emoji: "📡",
  },
  {
    id: "site-dora",
    name: "DORA — State of AI-Assisted Software Development",
    url: "https://dora.dev/",
    pillar: "agentic-ai",
    tierRange: "Senior → Principal",
    category: "Empirical Delivery Research",
    bestFor:
      "Rigorous empirical research on how AI impacts Lead Time, Change Failure Rate, Rework Rate, and why Platform Engineering determines AI ROI.",
    signatureSeries: "Annual Accelerate / DORA Report & AI Capabilities Model",
    emoji: "📊",
  },
  {
    id: "site-staffeng",
    name: "StaffEng.com (Will Larson & Tanya Reilly)",
    url: "https://staffeng.com/",
    pillar: "leadership",
    tierRange: "Staff → Principal",
    category: "Staff+ Archetypes & Strategy",
    bestFor:
      "Essential stories and guides on Staff/Principal archetypes (Architect, Tech Lead, Solver, Right Hand), writing high-signal RFCs, and org-level influence.",
    signatureSeries: "Staff Engineer Archetypes, Technical Strategy & Interviews",
    emoji: "🧭",
  },
  {
    id: "site-pragmatic-engineer",
    name: "The Pragmatic Engineer (Gergely Orosz)",
    url: "https://newsletter.pragmaticengineer.com/",
    pillar: "leadership",
    tierRange: "Senior → Principal",
    category: "Big Tech Engineering & AI Practices",
    bestFor:
      "Deep insider analyses of how top tech companies run Staff+ architecture reviews, scale AI coding agents safely, and structure engineering orgs.",
    signatureSeries: "Real-World Engineering Deep-Dives & AI Engineering Surveys",
    emoji: "🗞️",
  },

  // ======================== FORWARD DEPLOYED ENGINEER (FDE) ========================
  {
    id: "site-a16z-fde",
    name: "a16z — Enterprise AI & Forward Deployed Engineers",
    url: "https://a16z.com/trading-margin-for-moat-why-the-forward-deployed-engineer-is-the-hottest-job-in-startups/",
    pillar: "fde",
    tierRange: "Senior → Principal",
    category: "FDE Strategy & Economics",
    bestFor:
      "Definitive industry analysis of why AI startups embed FDEs inside enterprises, the 5-Phase Deployment Lifecycle, and trading short-term services margin for durable platform moat.",
    signatureSeries:
      "Trading Margin for Moat, Enterprise Agentic Stack & FDE Operating Models",
    emoji: "🛰️",
  },
  {
    id: "site-palantir-blog",
    name: "Palantir Blog — Foundry Ontology & AIP Engineering",
    url: "https://www.palantir.com/blog/",
    pillar: "fde",
    tierRange: "Senior → Principal",
    category: "Ontology, Delta & Enterprise Ops",
    bestFor:
      "First-hand case studies from the originators of the Forward Deployed Engineer ('Delta') model—covering operational ontologies, dirty ERP unification, and AIP workflows.",
    signatureSeries:
      "Connecting AI to Decisions with the Ontology & Foundry Field Deployments",
    emoji: "🏛️",
  },
  {
    id: "site-openai-enterprise",
    name: "OpenAI Enterprise & Applied AI Engineering",
    url: "https://openai.com/enterprise",
    pillar: "fde",
    tierRange: "Staff → Principal",
    category: "Frontier AI Deployment",
    bestFor:
      "Enterprise deployment playbooks for taking GenAI pilots into regulated Fortune 50 production: ZDR/VPC security, customer-calibrated golden evals, and rate-limit resilience.",
    signatureSeries: "Enterprise AI Security, Evals & Production Deployment Guides",
    emoji: "⚡",
  },
  {
    id: "site-anthropic-applied",
    name: "Anthropic Engineering — Applied AI & Production Agents",
    url: "https://www.anthropic.com/engineering",
    pillar: "fde",
    tierRange: "Senior → Principal",
    category: "Applied AI & Field Engineering",
    bestFor:
      "Practical field engineering blueprints for building reliable customer agents, tool-use ergonomics (ACI), contextual retrieval, and deterministic safety boundaries.",
    signatureSeries:
      "Building Effective Agents, Contextual Retrieval & Enterprise Tool Patterns",
    emoji: "🤖",
  },
  {
    id: "site-pragmatic-fde",
    name: "The Pragmatic Engineer — FDE & Palantir Analyses",
    url: "https://newsletter.pragmaticengineer.com/",
    pillar: "fde",
    tierRange: "Senior → Principal",
    category: "FDE Org Design & Interviews",
    bestFor:
      "Inside looks at how Palantir, OpenAI, and high-growth enterprise software companies structure Delta/Echo teams, Decomp & Learning rounds, and FDE career ladders.",
    signatureSeries:
      "Inside Palantir Engineering Culture & Modern AI Field Engineering",
    emoji: "🧭",
  },
];

export const SEMINAL_WORKS: SeminalWork[] = [
  {
    id: "work-ddia",
    title: "Designing Data-Intensive Applications (DDIA)",
    author: "Martin Kleppmann",
    kind: "Book",
    pillar: "system-design",
    url: "https://dataintensive.net/",
    whyStaffInterviewersCare:
      "The undisputed Staff/Principal system design bible—interviewers directly borrow questions on LSM-trees, replication lag, linearizability, consensus, and stream processing.",
    keyTakeaways: [
      "Understand exact boundaries between Read Committed, Snapshot Isolation, and Serializable.",
      "Know why `W + R > N` in Dynamo-style stores does NOT automatically guarantee linearizability.",
      "Master CDC & event logs as the backbone of derived data systems.",
    ],
    emoji: "📕",
  },
  {
    id: "work-hard-parts",
    title: "Software Architecture: The Hard Parts",
    author: "Neal Ford, Mark Richards, Pramod Sadalage & Zhamak Dehghani",
    kind: "Book",
    pillar: "system-design",
    url: "https://www.oreilly.com/library/view/software-architecture-the/9781492086888/",
    whyStaffInterviewersCare:
      "Teaches the exact Principal trade-off framing: decomposing monoliths, distributed transactions/sagas, data ownership, and Architectural Fitness Functions.",
    keyTakeaways: [
      "There are no best practices in distributed systems—only least-worst trade-offs.",
      "Choose Modular Monolith vs Microservices using concrete architectural quanta and coupling metrics.",
      "Automate architectural governance via CI Fitness Functions (e.g., ArchUnit).",
    ],
    emoji: "⚖️",
  },
  {
    id: "work-db-internals",
    title: "Database Internals",
    author: "Alex Petrov",
    kind: "Book",
    pillar: "system-design",
    url: "https://www.databass.dev/",
    whyStaffInterviewersCare:
      "Equips you to explain how B-Trees vs. LSM-Trees, WAL, failure detectors, and Raft/Paxos actually behave when disks slow down or networks partition.",
    keyTakeaways: [
      "B-Trees optimize in-place random reads; LSM-Trees optimize sequential writes via MemTable + SSTables + compaction.",
      "Gossip protocols + Phi Accrual failure detectors enable decentralized cluster membership.",
    ],
    emoji: "🗄️",
  },
  {
    id: "work-hpjp",
    title: "High-Performance Java Persistence",
    author: "Vlad Mihalcea",
    kind: "Book",
    pillar: "java-spring",
    url: "https://vladmihalcea.com/books/high-performance-java-persistence/",
    whyStaffInterviewersCare:
      "Covers every real-world Spring Data JPA, Hibernate, HikariCP, and SQL locking trap that distinguishes Staff Java engineers.",
    keyTakeaways: [
      "Disable OSIV, size HikariCP to DB cores, and use `SEQUENCE` IDs for JDBC batching.",
      "Prefer DTO projections for read-only views and `@Transactional(readOnly = true)` to skip dirty checking.",
    ],
    emoji: "☕",
  },
  {
    id: "work-dynamo",
    title: "Dynamo: Amazon's Highly Available Key-Value Store",
    author: "DeCandia et al. (Amazon, SOSP 2007)",
    kind: "Paper",
    pillar: "system-design",
    url: "https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf",
    whyStaffInterviewersCare:
      "Introduces consistent hashing with virtual nodes, sloppy quorums, hinted handoff, vector clocks, and Merkle-tree anti-entropy repair.",
    keyTakeaways: [
      "Virtual nodes eliminate load skew when nodes join/leave a consistent hash ring.",
      "Merkle trees synchronize diverged replicas with minimal network bandwidth.",
    ],
    emoji: "📄",
  },
  {
    id: "work-spanner",
    title: "Spanner: Google's Globally-Distributed Database",
    author: "Corbett et al. (Google, OSDI 2012)",
    kind: "Paper",
    pillar: "system-design",
    url: "https://research.google/pubs/spanner-googles-globally-distributed-database/",
    whyStaffInterviewersCare:
      "Essential for Principal multi-region discussions: how external consistency (strict serializability) works across continents via TrueTime bounded clock uncertainty.",
    keyTakeaways: [
      "Commit-wait over bounded GPS/atomic clock uncertainty guarantees global linearizable timestamps.",
      "Shows the real latency cost of global strong consistency vs. geo-pinned regional primaries.",
    ],
    emoji: "🌐",
  },
  {
    id: "work-kafka",
    title: "Kafka: A Distributed Messaging System for Log Processing",
    author: "Kreps, Narkhede & Rao (LinkedIn)",
    kind: "Paper",
    pillar: "system-design",
    url: "https://kafka.apache.org/documentation/",
    whyStaffInterviewersCare:
      "Explains append-only partitioned logs, zero-copy `sendfile`, consumer-group pull offsets, and high-throughput durable event streaming.",
    keyTakeaways: [
      "Sequential disk I/O + OS page cache + zero-copy transfer delivers millions of msgs/sec.",
      "Ordering is strictly per-partition; pick partition keys carefully to avoid hot partitions.",
    ],
    emoji: "📨",
  },
  {
    id: "work-react",
    title: "ReAct: Synergizing Reasoning and Acting in Language Models",
    author: "Yao et al. (ICLR 2023)",
    kind: "Paper",
    pillar: "agentic-ai",
    url: "https://arxiv.org/abs/2210.03629",
    whyStaffInterviewersCare:
      "The foundational paper behind modern tool-calling agents (interleaving Thought -> Action -> Observation to ground reasoning in external reality).",
    keyTakeaways: [
      "Interleaving reasoning traces with environment observations dramatically reduces hallucination vs. pure Chain-of-Thought.",
      "Requires explicit step/token budgets and clean observation formatting in production.",
    ],
    emoji: "🤖",
  },
  {
    id: "work-mcp",
    title: "Model Context Protocol (MCP) Architecture & Spec",
    author: "Anthropic & Open Source Community",
    kind: "Specification",
    pillar: "agentic-ai",
    url: "https://modelcontextprotocol.io/",
    whyStaffInterviewersCare:
      "Open standard decoupling agent runtimes from enterprise tools/data via JSON-RPC Tools, Resources, and Prompts.",
    keyTakeaways: [
      "Eliminates N×M custom tool connectors across agent frameworks.",
      "At scale (>50 tools), use scoped toolkits or sandboxed code execution with MCP to avoid context bloat.",
    ],
    emoji: "🔌",
  },
  {
    id: "work-dora",
    title: "DORA Report: State of AI-Assisted Software Development",
    author: "Google Cloud DORA Research Team",
    kind: "Report",
    pillar: "agentic-ai",
    url: "https://dora.dev/",
    whyStaffInterviewersCare:
      "Empirical proof that AI amplifies organizational engineering maturity—giving you hard data for Principal AI-SDLC interviews.",
    keyTakeaways: [
      "Track Lead Time, Deployment Frequency, CFR, and Rework Rate—never lines of code.",
      "Strong internal platforms and small batch sizes turn AI speed into stable delivery.",
    ],
    emoji: "📊",
  },
  {
    id: "work-staff-eng",
    title: "Staff Engineer: Leadership Beyond the Management Track",
    author: "Will Larson",
    kind: "Book",
    pillar: "leadership",
    url: "https://staffeng.com/book",
    whyStaffInterviewersCare:
      "Defines the exact archetypes, technical strategy artifacts, and executive alignment skills evaluated in Staff/Principal behavioral rounds.",
    keyTakeaways: [
      "Work on what matters (avoid 'snack' low-leverage tasks); write crisp technical strategies & RFCs.",
      "Lead through influence, data, and sponsor alignment rather than title authority.",
    ],
    emoji: "🧭",
  },
  {
    id: "work-a16z-fde",
    title: "The Rise of the Forward Deployed Engineer (Trading Margin for Moat)",
    author: "Joe Schmidt & Andreessen Horowitz (a16z)",
    kind: "Report",
    pillar: "fde",
    url: "https://a16z.com/trading-margin-for-moat-why-the-forward-deployed-engineer-is-the-hottest-job-in-startups/",
    whyStaffInterviewersCare:
      "Articulates the exact economic and architectural thesis behind modern AI FDE teams—explaining the 5-Phase Lifecycle and how field work feeds Core Product leverage.",
    keyTakeaways: [
      "FDEs operate on 'one customer, many capabilities' to discover product truth that Core Product turns into 'one capability, many customers.'",
      "Prototype on messy real production extracts early, prove a concrete KPI delta in weeks, and graduate repeatable primitives back to Core.",
    ],
    emoji: "🛰️",
  },
  {
    id: "work-palantir-ontology-delta",
    title: "Foundry Ontology & The Delta Deployment Model",
    author: "Palantir Engineering",
    kind: "Specification",
    pillar: "fde",
    url: "https://medium.com/palantir/connecting-ai-to-decisions-with-the-palantir-ontology-bca74b60905a",
    whyStaffInterviewersCare:
      "Shows why operational AI fails when glued onto raw SQL dumps—and how a typed semantic Ontology (Objects, Links, Actions, Write-Back) turns messy ERPs into safe real-time decisions.",
    keyTakeaways: [
      "Map dirty multi-ERP tables into canonical business Objects + Actions with lineage, RBAC, and audit logs before adding LLM reasoning.",
      "Close the loop back into frontline workflows (Actions & Write-Back) rather than building passive read-only dashboards.",
    ],
    emoji: "🧬",
  },
];

export const CHEAT_SHEETS: CheatSheetGuide[] = [
  {
    id: "cs-back-of-envelope",
    title: "Back-of-the-Envelope Capacity & Latency Numbers Every Staff Engineer Knows",
    pillar: "system-design",
    tierLabel: "Senior → Principal",
    source: "DDIA • ByteByteGo • Jeff Dean Latency Numbers",
    summary:
      "Anchor every System Design round in 90 seconds of crisp math so your architecture choices (caching, sharding, async queues) feel inevitable rather than guessed.",
    formulaBlock: `1 day  ≈ 86,400 sec ≈ 10^5 sec  (100M req/day ≈ 1,150 RPS avg; Peak ≈ 3–5x = ~5,000 RPS)
Memory / Redis lookup : ~0.1–1 ms    |  NVMe SSD random read : ~0.1–0.5 ms
Same-AZ network RTT   : ~0.5 ms      |  Cross-Region US↔EU   : ~80–120 ms
Single Postgres node  : ~5k–15k RPS  |  Single Redis node    : ~100k RPS
1 KB × 1B rows        = 1 TB         |  1 MB × 1M objects    = 1 TB`,
    highlights: [
      {
        label: "QPS to Peak Rule",
        detail: "Always multiply average RPS by 3x–5x for peak load (and 10x+ for flash-sale / ticket drops).",
      },
      {
        label: "Storage Retention",
        detail: "Multiply daily raw bytes × 365 × 5 years × replication factor (3x) to justify S3 cold tiering vs hot NVMe.",
      },
    ],
    commonMistake: {
      seniorTrap: "Spending 12 minutes doing exact arithmetic down to 4 decimal places.",
      principalFraming: "Round boldly (`86,400 -> 10^5`), finish math in 90 seconds, and immediately translate the number into an architectural decision ('50TB + 40k RPS means we must shard or tier cold data to S3').",
      why: "Interviewers care whether your math *drives* architecture decisions, not whether you can multiply 86,400 by 365 in your head.",
    },
  },
  {
    id: "cs-web-arch-reliability",
    title: "Clean & Hexagonal Web Architecture + Reliability & Caching Formulas",
    pillar: "system-design",
    tierLabel: "Senior → Staff",
    source: "Alistair Cockburn • Martin Fowler • Google SRE Workbook",
    summary:
      "Rapid-recall reference combining reliability math, L4/L7 load balancing, the 5 cache update strategies, and the Clean/Hexagonal Web Architecture dependency rules.",
    formulaBlock: `Reliability Math  : MTBF = Total Uptime / Failures  |  MTTR = Total Downtime / Incidents
Availability Nines: 99.9% = ~8.8 hrs/yr  |  99.99% = ~53 min/yr  |  99.999% = ~5.26 min/yr
Load Balancing    : L4 (IP + TCP/UDP port, fastest) vs. L7 (URL/header/cookie routing + TLS termination)
Cache Strategies  : Cache-Aside (default) | Write-Through (fresh) | Write-Back (fast, RAM loss risk) | Refresh-Ahead | Write-Around
2 Core Code Rules : (1) Zero direct external I/O (DB/HTTP/Files/Clock)  (2) Zero framework/runtime container needed
Dependency Rule   : [UI / Infra Adapters] ──▶ [Application (Use Cases / Commands)] ──▶ [Domain (Entities / VOs / Ports)]`,
    highlights: [
      {
        label: "HA vs. Fault Tolerance",
        detail: "HA uses Active-Passive failover (accepts brief seconds of downtime for lower cost); FT uses Active-Active parallel redundancy for near-zero interruption at 2–3x cost.",
      },
      {
        label: "Monitoring vs. Observability",
        detail: "Monitoring = car dashboard warning light ('what threshold broke?'); Observability = OBD diagnostic scanner under the hood ('why did this novel request fail?' via Metrics + Logs + Traces).",
      },
      {
        label: "Pragmatic CQRS & Ports",
        detail: "Never return mutable Write Entities from GET APIs—project immutable ViewModel DTOs via Read Repositories, and plug 1-to-N Adapters (JPA vs. InMemory) into Domain Ports.",
      },
    ],
    commonMistake: {
      seniorTrap: "Calling a service 'decoupled' because it wraps JDBC behind `DbConnection.insert(table, map)`—or blindly adding 6 Hexagonal layers to a trivial CRUD lookup table.",
      principalFraming: "Own domain-level Ports (`OrderRepository.save(Order)`), enforce the inward Dependency Rule with ArchUnit on core business modules, and keep simple read views pragmatic.",
      why: "True decoupling hides storage schemas behind business language while reserving architectural ceremony for volatile seams and high-value domains.",
    },
  },
  {
    id: "cs-java-concurrency-gc",
    title: "Java 21+ Concurrency, HikariCP & GC Selection Matrix",
    pillar: "java-spring",
    tierLabel: "Staff → Principal",
    source: "Inside Java • Vlad Mihalcea • HikariCP Wiki",
    summary:
      "Quick decision formulas for Virtual Threads, thread pools, database connections, and Garbage Collectors.",
    formulaBlock: `HikariCP Pool Size  ≈ ((DB_CPU_Cores * 2) + Effective_Spindles) / Pod_Count
Spring Boot Prod    : spring.jpa.open-in-view=false | hikari.connection-timeout=3000
Virtual Threads     : Great for blocking I/O; NEVER wrap I/O in synchronized (Java 21) -> use ReentrantLock + Semaphore bulkhead
GC Choice           : G1GC (balanced throughput, ~50ms pause) vs Generational ZGC (<1ms pause, large heaps, +10-15% headroom)`,
    highlights: [
      {
        label: "Transaction Hygiene",
        detail: "Zero HTTP/Kafka/LLM network calls inside `@Transactional`; mark read paths `@Transactional(readOnly = true)`.",
      },
      {
        label: "Hibernate Batching",
        detail: "Switch `IDENTITY` -> `SEQUENCE` (`allocationSize=50`) + `jdbc.batch_size=50` + `order_inserts=true`.",
      },
    ],
    commonMistake: {
      seniorTrap: "Fixing HikariCP timeout errors by bumping `maximum-pool-size` from 20 to 200.",
      principalFraming: "Keep per-pod pools small (10–20), disable OSIV, remove external I/O from `@Transactional`, and add PgBouncer when scaling pod count.",
      why: "Thousands of active DB connections thrash PostgreSQL CPU context switching and LWLock contention, making latency dramatically worse.",
    },
  },
  {
    id: "cs-agent-decision",
    title: "AI Agent Architecture, MCP & Eval Decision Rubric",
    pillar: "agentic-ai",
    tierLabel: "Staff → Principal",
    source: "Anthropic Engineering • MCP Spec • Hamel Husain",
    summary:
      "Use this cheat sheet to frame every AI Agent interview around reliability math, protocol scaling, and deterministic security.",
    formulaBlock: `Reliability Math : P(success) = p^n  (0.93^10 = 48.4% -> bound steps & verify deterministically!)
Control Plane    : Predictable path -> Workflow (Route/Chain/Parallel) | Unpredictable -> Bounded ReAct
MCP Scaling      : <15 tools -> direct | >50 tools -> Scoped Subagents OR Code Execution with MCP
Eval Pyramid     : PR Code Assertions -> Offline Golden Trajectory (pass^3 + binary judge) -> OTel Online Traces`,
    highlights: [
      {
        label: "Prompt Prefix Caching",
        detail: "Keep static instructions & tool schemas identically ordered at top; put dynamic timestamps/user input at the end.",
      },
      {
        label: "Zero-Trust Security",
        detail: "Break the Lethal Trifecta (Private Data + Untrusted Input + External Action) via deterministic `PreToolUse` RBAC + microVMs + HITL.",
      },
    ],
    commonMistake: {
      seniorTrap: "Proposing an unbounded 5-agent swarm and defending security with 'we tell the prompt to ignore injections.'",
      principalFraming: "Start with composable deterministic workflows, bound autonomous loops with step/token/time caps, and enforce RBAC/sandboxing deterministically outside the LLM.",
      why: "Production AI engineering is judged on reliability, unit economics, eval rigor, and CISO-grade security boundaries.",
    },
  },
  {
    id: "cs-aisdlc-sdd-dora",
    title: "AI-SDLC, Spec-Driven Development (SDD) & DORA Playbook",
    pillar: "agentic-ai",
    tierLabel: "Staff → Principal",
    source: "Martin Fowler • Thoughtworks • DORA Report",
    summary:
      "Key frameworks for leading AI-assisted engineering teams without sacrificing architectural integrity.",
    formulaBlock: `SDD Maturity     : Spec-First (ephemeral) -> Spec-Anchored (Git-versioned sweet spot) -> Spec-as-Source (generated)
3-Wave Factory   : Wave 0 (Approved Spec + OpenAPI Lock) -> Wave 1 (Parallel Worktrees + Slice TDD) -> Wave 2 (Zero-Drift CI)
DORA AI Reality  : Track Lead Time + CFR + 14d Rework Rate + p90 PR Size (NEVER lines of code!)
Prevention Ladder: Repo Lesson -> Lint/Typecheck -> ArchUnit Fitness Test -> Contract/Slice CI Gate`,
    highlights: [
      {
        label: "Paved Roads > Bans",
        detail: "Banning AI creates Shadow AI; deploy an enterprise Zero-Data-Retention (ZDR) gateway + Green/Yellow/Red code risk tiers.",
      },
      {
        label: "Fix the Harness",
        detail: "Every recurring agent mistake becomes a permanent ArchUnit/ESLint/CI guard so it can never recur.",
      },
    ],
    commonMistake: {
      seniorTrap: "Measuring AI rollout success by '45% more lines of code written' and accepting giant 2,000-line AI PRs.",
      principalFraming: "Cap PR batch sizes (<350 LOC), invest in fast deterministic CI (<8 min), and prove ROI via faster Lead Time with flat or lower Change Failure Rate.",
      why: "DORA proves AI amplifies existing engineering foundations—speed without verification creates review bottlenecks and instability.",
    },
  },
  {
    id: "cs-fde-decomp-matrix",
    title: "Palantir 6-Step Decomp + a16z 5-Phase Enterprise Deployment Matrix",
    pillar: "fde",
    tierLabel: "Senior → Principal",
    source: "Palantir Engineering • a16z • OpenAI / Anthropic FDE",
    summary:
      "Master the two core FDE mental models: 45-minute Decomposition pacing and enterprise AI productionization from dirty ERP feeds to Core Product leverage.",
    formulaBlock: `6-Step Decomp   : Clarify & Context -> MECE Tree -> Prioritize Wedge -> 4-Wk V1 -> Adoption -> Trade-Offs
5-Phase FDE Loop: Discover -> Prototype (Real Data) -> Prove KPI Delta -> Harden (VPC/Evals) -> Transition
5-Layer AI Stack: Legacy Semantic/Ontology -> ACL Hybrid RAG -> Bounded HITL -> Least-Priv Tools -> Golden Evals
Productization  : Customer 1 (Edge) -> Signal at Customers 2-3 -> Joint Core RFC -> Retire Legacy Fork`,
    highlights: [
      {
        label: "45-Min Learning Round",
        detail: "0–8m Orient (types/tests) -> 8–18m Minimal Repro -> 18–33m Hypothesis-Driven Fix/Extend -> 33–45m Timeouts, Retries & Schema Guards.",
      },
      {
        label: "Dirty Enterprise Data",
        detail: "Anchor batch snapshots at `snapshot_effective_ts`, layer post-cutoff Kafka deltas (`scan_ts > effective_ts`), and quarantine malformed rows without halting sync.",
      },
    ],
    commonMistake: {
      seniorTrap: "Proposing 'First spend 6 months unifying all 12 customer databases into a data lake, then build a custom fork to close the enterprise deal.'",
      principalFraming: "Ship a 4-week vertical V1 on real data across the 2 essential systems with frontline workflow write-back, and isolate customer quirks behind Extension SDKs until 2–3 customers justify Core graduation.",
      why: "FDE value comes from fast, measurable operational outcomes that compound into reusable Core Platform primitives—not endless consulting forks.",
    },
  },
];

export const STUDY_GUIDES: StudyGuideArticle[] = [
  {
    id: "guide-staff-design-pacing",
    title: "The 45-Minute Staff/Principal System Design Pacing Playbook",
    subtitle:
      "How to command ambiguity, quantify trade-offs, and leave 15 minutes for Staff+ deep dives",
    pillar: "system-design",
    tierLabel: "Staff L6 → L7",
    source: "Synthesized from Hello Interview & StaffEng",
    readMinutes: 5,
    intro:
      "Most Senior engineers fail Staff System Design interviews not because they lack knowledge, but because they spend 30 minutes drawing standard boxes and run out of time before demonstrating trade-off depth, failure modes, and migration reality.",
    paragraphs: [
      "Minutes 0–7 (Drive Ambiguity & Invariants): Never wait passively for the interviewer to hand you requirements. Clarify read/write ratios, peak QPS, p99 latency SLAs, data residency, and—most importantly—where strong consistency is mandatory vs. where eventual consistency buys availability and cost.",
      "Minutes 7–15 (API, Data Model & Clean High-Level Flow): Nail the core entities, partition keys, and synchronous vs. asynchronous boundaries quickly. Avoid wasting time on generic login/auth boxes unless security is the core problem.",
      "Minutes 15–35 (Proactive Staff+ Deep Dives): Volunteer the 2–3 hardest bottlenecks before the interviewer even asks—hot-partition mitigation, cache stampede defense, idempotent retries, or storage engine choice (LSM vs. B-Tree). Name the runner-up option you rejected and WHY.",
      "Minutes 35–45 (Day-2 Operations, Cost & Zero-Downtime Migration): Close like a Principal Engineer. State your multi-region RPO/RTO, highlight the biggest cloud cost driver, and explain how you would migrate live traffic incrementally with shadow reads and a rollback switch.",
    ],
    linkedQuestionIds: [
      "sd-adv-staff-migration-multiregion",
      "sd-adv-payment-ledger",
    ],
    quiz: [
      {
        id: "g1-q1",
        question:
          "What is the #1 reason strong Senior engineers get down-leveled from Staff (L6) to Senior (L5) in System Design interviews?",
        options: [
          "They forgot to draw a CDN icon",
          "They spend too long on generic happy-path boxes and fail to proactively drive ambiguity, quantify trade-offs, and address failure modes/migrations",
          "They rounded 86,400 seconds to 10^5",
          "They used PostgreSQL instead of MongoDB",
        ],
        correctIndex: 1,
        explanation:
          "Staff+ calibration looks for proactive leadership over ambiguity, explicit trade-off matrices, and Day-2 operational/migration depth.",
      },
    ],
  },
  {
    id: "guide-eval-pyramid",
    title: "How to Pass AI Agent Interviews: Reliability Math, MCP & Evals",
    subtitle:
      "The 4 signals AI Staff interviewers listen for (and the hype traps that get candidates rejected)",
    pillar: "agentic-ai",
    tierLabel: "Senior → Principal",
    source: "Synthesized from Anthropic Engineering & Hamel Husain",
    readMinutes: 5,
    intro:
      "AI engineering interviews have matured rapidly past prompt tricks. Interviewers now evaluate whether you treat LLM agents as real distributed systems with reliability budgets, evaluation harnesses, and zero-trust security.",
    paragraphs: [
      "Signal 1 — Restraint (Workflows before Swarms): Open by checking if deterministic control flow (Routing, Chaining, Parallelization) solves 80% of the problem before introducing an autonomous ReAct loop.",
      "Signal 2 — Durable Execution & Protocol Hygiene: Explain how multi-step agents survive crashes (Postgres checkpointing + idempotency keys) and how you prevent 100+ MCP tools from bloating context windows (scoped subagents or sandboxed code execution with MCP).",
      "Signal 3 — Evals Before Production: Describe Hamel Husain's workflow—manual trace error analysis first, fast deterministic PR assertions second, human-calibrated binary LLM-as-a-Judge trajectory evals third, and OpenTelemetry cost/latency telemetry in production.",
      "Signal 4 — Deterministic Security: Explicitly state that system prompts are never a security boundary. Enforce per-user OAuth RBAC, taint-aware HITL approvals, and microVM sandboxes in code.",
    ],
    linkedQuestionIds: [
      "agent-int-workflow-vs-agent",
      "agent-adv-evals-observability",
      "agent-adv-security-sandboxing",
    ],
    quiz: [
      {
        id: "g2-q1",
        question:
          "What should be the VERY FIRST step when building an evaluation suite for an existing AI agent?",
        options: [
          "Configure a 1–5 star LLM judge immediately",
          "Perform manual Error Analysis on real production/staging traces to categorize concrete failure modes",
          "Switch to a larger model",
          "Increase system prompt length by 5x",
        ],
        correctIndex: 1,
        explanation:
          "Reading real failure traces reveals your actual domain-specific failure taxonomy so you write targeted deterministic assertions and calibrated binary graders.",
      },
    ],
  },
  {
    id: "guide-principal-rfc-defense",
    title: "Winning Principal RFC Defense & AI-SDLC Leadership Rounds",
    subtitle:
      "How to frame architectural disagreements, AI governance, and org-wide impact at L7+",
    pillar: "agentic-ai",
    tierLabel: "Staff → Principal",
    source: "Synthesized from StaffEng, Martin Fowler & DORA",
    readMinutes: 5,
    intro:
      "At Principal (L7+) level, technical breadth is table stakes. Panels probe whether you can multiply the effectiveness of 5+ teams, defuse executive/security deadlocks, and institutionalize high engineering standards in the AI era.",
    paragraphs: [
      "Anchor Every Story in Stakes & Reversibility: Open your project deep-dive with quantified business stakes, clarify what YOU personally drove, and classify decisions into One-Way Doors (schemas, public contracts, security boundaries) vs. Two-Way Doors (internal frameworks, swappable LLM providers).",
      "Lead AI-SDLC with Paved Roads, Not Mandates: When asked how to scale AI coding agents across 200 engineers, show why blanket bans create Shadow AI and blind mandates inflate Change Failure Rate. Pitch a secure ZDR gateway, Green/Yellow/Red code risk tiers, Spec-Anchored contracts, and ArchUnit/CI fitness functions.",
      "Convert Skeptics into Co-Authors: When a respected Staff peer pushes back on your RFC, never pull rank. Incorporate their sharpest failure-mode critiques into your deterministic guardrails and pre-committed rollback triggers.",
    ],
    linkedQuestionIds: [
      "sd-adv-rfc-defense-monolith-vs-micro",
      "aisdlc-adv-rfc-org-rollout",
    ],
    quiz: [
      {
        id: "g3-q1",
        question:
          "In a Principal RFC defense, why should you explicitly highlight the runner-up architecture you REJECTED and the trigger that would make you revisit it?",
        options: [
          "To fill extra time",
          "It proves intellectual honesty, trade-off clarity, and evolutionary thinking rather than dogmatic technology preference",
          "To show you couldn't make up your mind",
          "Because interviewers always prefer Option B",
        ],
        correctIndex: 1,
        explanation:
          "Principal engineers recognize every decision is contextual; naming rejected options and objective revisit triggers proves disciplined architectural judgment.",
      },
    ],
  },
  {
    id: "guide-fde-playbook",
    title:
      "Acing Palantir, OpenAI & Anthropic FDE Loops: Decomp, Learning & Take-Home Defense",
    subtitle:
      "How to pass all four FDE interview signals—without falling into pure consulting or ivory-tower SWE traps",
    pillar: "fde",
    tierLabel: "Senior → Principal",
    source: "Synthesized from Palantir Delta, a16z & Pragmatic Engineer",
    readMinutes: 6,
    intro:
      "Forward Deployed Engineer loops reject two opposite failure modes: 'Ivory-Tower SWEs' who design clean distributed platforms disconnected from messy operators and 4-week deadlines, and 'Pure Consultants' who hack one-off customer scripts with zero architectural rigor or Core Product leverage.",
    paragraphs: [
      "1. The Palantir Decomp Round (Minutes 0–45): Never recite generic system design templates before asking how a nurse, logistics planner, or claims adjuster actually works a shift. Build a MECE error tree, pick ONE high-leverage wedge, integrate only the 2 critical feeds in a 4-week V1, and embed write-back into their existing screen so adoption removes clicks rather than adding a new dashboard.",
      "2. The Learning Round (Unfamiliar SDK / DSL / Buggy Adapter): Spend 5–8 minutes reading AST types, tests, and raw payload fixtures first. Run a minimal repro, narrate every mental-model correction aloud ('I expected X, observed Y, so I'm updating Z'), check edge cases (HTTP 200 error envelopes, cursor off-by-ones, null semantics), and harden with timeouts + Zod/Pydantic validation.",
      "3. Enterprise AI FDE & Take-Home Defense: OpenAI, Anthropic, and Scale AI FDE panels test whether you can take a 90% notebook demo into air-gapped HIPAA/SOC2 production. Emphasize clean semantic/ontology layers over raw CSV vector dumps, pre-filtered ACLs + isolated caches, PrivateLink/ZDR VPC endpoints, SME-calibrated Golden Eval Sets in Week 2, and graceful fallback when TPM limits spike.",
      "4. Principal FDE Strategy (The Two-Way Product Loop): Show that you understand FDE economics—FDEs solve 'one customer, many capabilities' strictly to discover what Core Product should turn into 'one capability, many customers.' Isolate bespoke edge code behind Extension SDKs, apply the 2–3 customer validation rule before core promotion, and always schedule retirement of early customer forks.",
    ],
    linkedQuestionIds: [
      "fde-int-palantir-decomp-hospital",
      "fde-int-learning-round-unfamiliar-api",
      "fde-adv-openai-anthropic-enterprise-ai",
      "fde-adv-legacy-erp-integration",
      "fde-adv-rfc-productization-vs-consulting",
    ],
    quiz: [
      {
        id: "g4-q1",
        question:
          "During an FDE Decomp round, why does embedding a 1-click action inside an operator's existing tool beat building a standalone analytics dashboard?",
        options: [
          "Standalone dashboards cannot use SQL",
          "Adoption IS architecture: dashboards report problems passively while embedded write-back saves operator time and directly drives the target KPI delta in 4 weeks",
          "Operators love switching between 6 browser tabs",
          "Dashboards require Kubernetes",
        ],
        correctIndex: 1,
        explanation:
          "FDE success is measured by operational KPI impact and frontline adoption; reducing operator friction inside existing workflows is essential.",
      },
      {
        id: "g4-q2",
        question:
          "What distinguishes a Principal FDE from an embedded enterprise consultant?",
        options: [
          "Principal FDEs refuse to talk to customers",
          "Principal FDEs isolate customer-specific logic behind extension seams, validate patterns across 2–3 accounts, and graduate reusable primitives back into Core Product while retiring custom forks",
          "Principal FDEs write 10x more custom single-tenant repos",
          "Principal FDEs never write production code",
        ],
        correctIndex: 1,
        explanation:
          "Escaping the consulting trap via the Two-Way Product Loop turns customer-site speed into compounding platform leverage and healthy software margins.",
      },
    ],
  },
];
