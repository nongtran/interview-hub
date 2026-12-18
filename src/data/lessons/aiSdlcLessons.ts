import type { Lesson } from "../lessons";

export const AI_SDLC_LESSONS: Lesson[] = [
  {
    id: "lesson-aisdlc-dora-aifsd",
    track: "ai-sdlc",
    level: "intermediate",
    order: 1,
    title: "AI-First Software Delivery (AIFSD) & DORA Empirical Realities",
    subtitle:
      "Why AI amplifies engineering maturity, the speed-vs-stability paradox, and measuring real delivery ROI",
    readMinutes: 9,
    summary:
      "Modern Staff and Principal interviews increasingly ask how you scale AI across engineering teams without drowning in technical debt. Grounding your answer in Thoughtworks' AI-First Software Delivery and empirical DORA findings separates real technical leaders from hype chasers.",
    learningObjectives: [
      "Explain DORA's central finding: AI is an organizational amplifier that boosts speed while exposing weak verification/stability pipelines",
      "Diagnose downstream bottlenecks created by AI coding tools (PR review congestion, large batch sizes, elevated rework & change failure rate)",
      "Design an executive-grade AI-SDLC measurement framework beyond vanity metrics like 'lines of code generated'",
      "Connect Platform Engineering paved roads to safe, high-velocity AI adoption",
    ],
    intuition: {
      title: "Faster Code Generation Shifts the Bottleneck to Verification & Review",
      body: "Writing syntax was rarely the only constraint in enterprise delivery. When coding agents increase raw code volume by 2–3x, any team without fast automated tests, small-batch discipline, and strong CI guardrails immediately jams at PR review and suffers higher Change Failure Rates.",
    },
    keyTakeaways: [
      "DORA Research: AI magnifies existing strengths and weaknesses—high-performing platform teams gain leverage, while weak teams accumulate fragile 'vibe-coded' technical debt faster.",
      "Never measure AI success by lines of code or suggestion acceptance rate; track DORA four keys (Deployment Frequency, Lead Time, Change Failure Rate, Failed Deployment Recovery Time) plus PR review time and code churn/rework.",
      "Keep PR batch sizes small even when agents can produce 2,000-line diffs—large unreviewable PRs correlate directly with production regressions.",
      "Invest in Internal Developer Platforms (IDPs) that give both humans and agents fast local feedback loops, ephemeral test environments, and automated security/contract checks.",
    ],
    sections: [
      {
        heading: "1. Vanity Metrics vs. Principal-Grade AI-SDLC Metrics",
        body: "When an interviewer asks 'How would you prove our AI coding rollout is actually working across 200 engineers?', contrast output metrics against outcome and stability metrics.",
        table: {
          caption: "Measuring AI-SDLC Effectiveness (DORA / Thoughtworks Framework)",
          headers: ["Dimension", "Vanity Metric (Avoid)", "Principal Outcome Metric (Track)"],
          rows: [
            [
              "Velocity",
              "Lines of AI code generated / acceptance %",
              "PR Cycle Time & Lead Time for Changes (idea -> prod)",
            ],
            [
              "Quality & Stability",
              "Number of prompts run per day",
              "Change Failure Rate (CFR), Rework Rate (code reverted/edited <14d), Escaped Defects",
            ],
            [
              "Review Flow",
              "Total PRs opened",
              "PR Size Distribution (p90 LOC), Time-to-First-Review, Review Bottleneck Queue",
            ],
            [
              "Developer Experience",
              "Tool license seats assigned",
              "Cognitive load survey, build/test feedback time, time spent on unplanned incident firefighting",
            ],
          ],
        },
      },
      {
        heading: "2. The Theory of Constraints in an AI-Assisted SDLC",
        body: "AI accelerates Phase 3 (Implementation) dramatically. Staff+ engineers rebalance investment across the entire lifecycle:",
        steps: [
          "Upstream Clarity (Specs & Architecture): Ambiguous requirements multiplied by fast agents produce wrong features faster. Invest in crisp specs and contract-first interfaces.",
          "Automated Verification (CI & Testing): Move quality verification left into deterministic test suites, static analysis, and architecture fitness functions (ArchUnit, contract tests).",
          "PR Hygiene & Staged Rollouts: Enforce stacked small PRs, AI-assisted first-pass static/security review, and progressive delivery (feature flags, canary rollouts, auto-rollback).",
        ],
      },
    ],
    interviewScript:
      "DORA's empirical research shows AI acts as an amplifier, not a silver bullet—it boosts individual coding speed, but if your testing and deployment guardrails are weak, it increases batch sizes, clogs PR review, and drives up Change Failure Rate. To roll out AI-SDLC safely at scale, I refuse to optimize for lines of code. Instead, I pair coding agents with small-PR discipline, fast deterministic CI gates, and platform paved roads, measuring end-to-end Lead Time alongside Rework Rate and CFR.",
    interviewPitfalls: [
      "Pitching 'AI doubled our lines of code' as a success metric—more code is often a liability, not an asset.",
      "Ignoring the PR review bottleneck when every engineer suddenly opens massive AI-generated pull requests.",
      "Treating AI adoption as buying IDE licenses rather than upgrading architecture, testing, and specification discipline.",
    ],
    quickCheck: [
      {
        question:
          "According to DORA research on AI-assisted software development, what commonly happens when teams adopt AI coding tools without strengthening automated testing and small-batch delivery?",
        options: [
          "Change Failure Rate automatically drops to zero",
          "Code generation speeds up, but PR review bottlenecks, batch sizes, and delivery instability often worsen",
          "Engineers stop needing CI/CD pipelines",
          "Legacy technical debt disappears automatically",
        ],
        correctIndex: 1,
        explanation:
          "AI acts as an amplifier: faster code output stresses downstream code review and testing pipelines unless deterministic verification and small-batch practices are reinforced.",
      },
    ],
    linkedQuestionId: "aisdlc-int-dora-metrics",
    references: [
      {
        label: "DORA — Research on AI-Assisted Software Development",
        url: "https://dora.dev/",
      },
      {
        label: "Thoughtworks — AI-First Software Delivery & Tech Radar",
        url: "https://www.thoughtworks.com/radar",
      },
    ],
  },
  {
    id: "lesson-aisdlc-spec-driven-dev",
    track: "ai-sdlc",
    level: "advanced",
    order: 2,
    title: "Spec-Driven Development (SDD): Spec-First, Spec-Anchored & Spec-as-Source",
    subtitle:
      "Martin Fowler's SDD taxonomy, OpenAPI contract locks, and turning human intent into executable agent specs",
    readMinutes: 10,
    summary:
      "In traditional development, docs rot while code stays truth. In AI-SDLC, writing crisp, version-controlled specifications before coding agents touch the repo dramatically raises first-pass accuracy and aligns humans, backend, and frontend on exact invariants.",
    learningObjectives: [
      "Differentiate Martin Fowler's three levels of Spec-Driven Development: Spec-First, Spec-Anchored, and Spec-as-Source",
      "Design lightweight, high-signal change specifications (Problem, Invariants, OpenAPI/Contract Delta, Edge Cases, Acceptance Criteria)",
      "Use Contract-First (OpenAPI / Protobuf / JSON Schema) locks to run parallel backend + frontend coding agents safely",
      "Avoid over-specifying into waterfall bureaucracy while preventing under-specified 'vibe coding'",
    ],
    intuition: {
      title: "A 1-Page Crisp Spec Prevents 10 Rounds of Agent Rework",
      body: "Coding agents excel when intent, constraints, interfaces, and acceptance criteria are explicit—and hallucinate subtle edge cases when requirements live only in vague 1-line chat prompts. Spec-Anchored development keeps a concise, living specification in Git right beside the code.",
    },
    keyTakeaways: [
      "Spec-First writes a rigorous spec before agent coding, then lets code evolve independently; Spec-Anchored keeps the spec versioned in Git as a living contract for future agent edits; Spec-as-Source treats the spec as the sole human-edited artifact.",
      "For most production enterprise teams today, Spec-Anchored with adaptive sizing (S/M/L) hits the sweet spot—avoiding both waterfall bloat and 'vibe coding' chaos.",
      "Locking the API contract first (OpenAPI 3.1 / Protobuf) enables deterministic type generation and lets backend (Java/Spring) and frontend (React/TS) agents build in parallel without integration drift.",
      "Every spec should include non-goals, security/data invariants, failure modes, and testable Given/When/Then acceptance criteria.",
    ],
    sections: [
      {
        heading: "1. Martin Fowler's Three Levels of Spec-Driven Development",
        body: "Be ready to explain the practical trade-offs of each SDD maturity level in Staff/Principal architecture discussions.",
        table: {
          caption: "Comparing Spec-Driven Development Levels",
          headers: ["SDD Level", "Source of Truth", "Best Fit", "Key Risk"],
          rows: [
            [
              "Spec-First",
              "Code (spec guides initial generation)",
              "Small/medium features, rapid prototypes",
              "Spec drifts from code after subsequent bugfixes",
            ],
            [
              "Spec-Anchored (Sweet Spot)",
              "Versioned Spec + Code kept in sync via delta updates & CI",
              "Production microservices, full-stack teams using coding agents",
              "Requires team discipline to update delta specs on changes",
            ],
            [
              "Spec-as-Source",
              "Spec exclusively (code is regenerated build output)",
              "Bounded DSLs, API SDKs, CRUD/schema-driven workflows",
              "Hard to debug low-level performance edge cases in generated code",
            ],
          ],
        },
      },
      {
        heading: "2. Anatomy of an Agent-Ready Feature Spec & Contract Lock",
        body: "Structure specs so both senior reviewers and AI coding agents can verify every requirement unambiguously:",
        code: {
          language: "spec",
          snippet: `# Change Spec: Idempotent Refund API (CHG-042)
## 1. Invariants (Must Never Break)
- Double-entry ledger balance invariant: sum(debits) == sum(credits)
- Every POST /v1/refunds MUST require Idempotency-Key header (UUID)
- Same key + different payload hash -> HTTP 409 Conflict (RFC 9457 ProblemDetail)

## 2. OpenAPI Contract Delta (Locked Before Wave 1)
- Endpoint: POST /api/v1/refunds
- Request DTO: { orderId: UUID, amountCents: int (>0), reason: enum }
- Response 201: { refundId: UUID, status: "PENDING" | "COMPLETED" }

## 3. Executable Acceptance Criteria
- GIVEN a completed order of 5000 cents
  WHEN POST /v1/refunds is retried 3x with the same Idempotency-Key
  THEN only 1 ledger debit row is inserted and all 3 calls return identical refundId.
- GIVEN an invalid amountCents <= 0
  THEN return 400 ProblemDetail without opening a DB transaction.

## 4. Non-Goals
- Multi-currency FX conversion (handled in CHG-049)`,
        },
      },
    ],
    interviewScript:
      "I use Spec-Anchored Development with adaptive sizing: trivial bugfixes stay lightweight, while medium and large features start with a concise Git-versioned spec covering invariants, non-goals, OpenAPI contract deltas, and executable Given/When/Then acceptance criteria. Locking the contract first lets humans review the design before a single line of code is written—and lets backend and frontend agents execute in parallel against generated types with zero integration drift.",
    interviewPitfalls: [
      "Confusing Spec-Driven Development with 40-page Big-Design-Up-Front waterfall documents—good agent specs are 1–2 pages of dense invariants and contracts.",
      "Letting frontend and backend agents hand-copy DTO interfaces instead of generating types from a locked OpenAPI/Protobuf spec.",
      "Skipping explicit Non-Goals, which invites coding agents to speculatively refactor unrelated modules ('scope creep slop').",
    ],
    quickCheck: [
      {
        question:
          "What distinguishes 'Spec-Anchored' development from 'Spec-First' development in Martin Fowler's SDD taxonomy?",
        options: [
          "Spec-Anchored forbids writing unit tests",
          "Spec-Anchored preserves and evolves the specification in version control alongside the codebase as a living contract for future edits",
          "Spec-Anchored only works with Python",
          "Spec-First requires regenerating all code on every build",
        ],
        correctIndex: 1,
        explanation:
          "In Spec-First, the spec drives initial code generation and may be discarded; in Spec-Anchored, the spec remains versioned and updated in sync with the codebase.",
      },
    ],
    linkedQuestionId: "aisdlc-adv-spec-driven-dev",
    references: [
      {
        label: "Martin Fowler — Understanding Spec-Driven Development & GenAI",
        url: "https://martinfowler.com/topics/generative-ai.html",
      },
    ],
  },
  {
    id: "lesson-aisdlc-harness-tdd-guardrails",
    track: "ai-sdlc",
    level: "advanced",
    order: 3,
    title: "Context Engineering, Harness Engineering & Agentic TDD Guardrails",
    subtitle:
      "Repository memory, deterministic Red-Green-Refactor loops, ArchUnit fitness functions, and eliminating AI slop",
    readMinutes: 11,
    summary:
      "Because LLMs are probabilistic, production safety nets MUST be deterministic. Harness Engineering—curating repository context, tool boundaries, and automated verification loops—is the defining Staff+ discipline of the agentic engineering era.",
    learningObjectives: [
      "Design high-signal Repository Context (AGENTS.md / rules / skills / scoped MCP) without overloading context windows",
      "Enforce Pragmatic Slice TDD (RED -> GREEN -> REFACTOR) with coding agents to eliminate silent hallucinations",
      "Convert recurring AI mistakes into permanent structural guards (ArchUnit, ESLint, OpenAPI diff checks, strict TypeScript)",
      "Prevent codebase entropy ('AI slop') through scoped diffs and scheduled refactoring/garbage collection",
    ],
    intuition: {
      title: "Fix the Harness, Not Just the Prompt",
      body: "When an agent makes the same architectural mistake twice (e.g., leaking JPA entities in REST controllers or bypassing a shared auth middleware), telling it 'please remember next time' is fragile. Turning that lesson into an ArchUnit test or ESLint rule guarantees neither humans nor agents can ever break it again.",
    },
    keyTakeaways: [
      "Context Engineering curates just-in-time architecture truth: keep root instructions concise (<200 lines), store domain specs/ADRs modularly, and attach deterministic verification scripts.",
      "Agentic TDD (write a failing JUnit/@WebMvcTest or Vitest test first, verify RED, implement minimal GREEN code, then REFACTOR) anchors probabilistic code generation to objective pass/fail feedback.",
      "Structural Fitness Functions (Java ArchUnit, TypeScript strict mode, OpenAPI schema diffing, Semgrep security rules) catch architectural drift automatically in CI.",
      "Fresh Verification Gate: never accept an agent's claim that 'tests pass' without observing fresh command execution exit code 0 on the current git diff.",
    ],
    sections: [
      {
        heading: "1. Converting Agent Mistakes into Permanent Structural Guards",
        body: "Use this escalation ladder whenever a review uncovers a recurring defect from coding agents or engineers:",
        table: {
          caption: "Prevention Ladder (Weakest -> Strongest Guardrail)",
          headers: ["Layer", "Example Guard", "Enforcement"],
          rows: [
            [
              "1. Repo Lesson Note",
              "Document subtle invariant in `.factory/lessons.md` or `AGENTS.md`",
              "Advisory (loaded into agent context)",
            ],
            [
              "2. Static Lint / Type Rule",
              "ESLint `no-restricted-imports`, `tsc --noEmit`, Checkstyle",
              "Deterministic (blocks PR in <5s)",
            ],
            [
              "3. Architecture Fitness Test",
              "Java ArchUnit test banning JPA `@Entity` return types in `@RestController`",
              "Deterministic (runs in JUnit suite)",
            ],
            [
              "4. Contract & Slice Integration Test",
              "OpenAPI drift check + `@WebMvcTest` / Testcontainers regression test",
              "Deterministic (blocks merge in CI)",
            ],
          ],
        },
      },
      {
        heading: "2. Example: Java ArchUnit Fitness Function Stopping Agent Drift",
        body: "A single 12-line ArchUnit test permanently enforces layered boundaries across every human and AI-generated PR:",
        code: {
          language: "java",
          snippet: `@AnalyzeClasses(packages = "com.caliber.billing")
class ArchitectureGuardTest {

  @ArchTest
  static final ArchRule controllers_must_not_expose_jpa_entities =
      noClasses()
          .that().areAnnotatedWith(RestController.class)
          .should().dependOnClassesThat().areAnnotatedWith(Entity.class)
          .because("REST controllers must expose immutable record DTOs, never JPA entities.");

  @ArchTest
  static final ArchRule services_must_use_constructor_injection =
      noFields()
          .should().beAnnotatedWith(Autowired.class)
          .because("Use constructor injection for immutability and clean unit testing.");
}`,
        },
      },
    ],
    interviewScript:
      "My philosophy for Harness Engineering is simple: LLMs are probabilistic, so every critical invariant must be enforced deterministically. I structure repo context concisely, mandate Red-Green-Refactor TDD so agents verify behavior against real failing tests, and turn recurring review comments into permanent structural guards—like ArchUnit tests in Spring Boot, strict OpenAPI type-sync checks, and ESLint rules—so architectural quality compounds instead of decaying.",
    interviewPitfalls: [
      "Stuffing a 3,000-line mega-prompt into `AGENTS.md`, which wastes context and causes the model to ignore rules in the middle.",
      "Letting coding agents write implementation and mocked-out tautological tests together after the fact instead of verifying a real failing test first.",
      "Skipping code review or 'garbage collection' sprints, allowing duplicated helper functions and dead abstractions to balloon across the repo.",
    ],
    quickCheck: [
      {
        question:
          "A coding agent repeatedly returns JPA `@Entity` objects directly from Spring `@RestController` endpoints. What is the strongest Principal-level fix?",
        options: [
          "Remind the agent politely in chat each session",
          "Add an ArchUnit test in CI that fails the build whenever any `@RestController` depends on `@Entity` classes, and document the DTO convention concisely in repo rules",
          "Disable JPA across the project",
          "Switch to a different IDE",
        ],
        correctIndex: 1,
        explanation:
          "Encoding architectural invariants as deterministic fitness functions (ArchUnit + CI) makes violations impossible to merge regardless of which human or agent wrote the code.",
      },
    ],
    linkedQuestionId: "aisdlc-adv-harness-tdd",
    references: [
      {
        label: "Martin Fowler — Context & Harness Engineering for Coding Agents",
        url: "https://martinfowler.com/topics/generative-ai.html",
      },
      {
        label: "ArchUnit — Architecture Fitness Functions for Java",
        url: "https://www.archunit.org/",
      },
    ],
  },
  {
    id: "lesson-aisdlc-principal-leadership-governance",
    track: "ai-sdlc",
    level: "advanced",
    order: 4,
    title: "Principal Engineering Leadership in the AI Era: Governance, Platform & Strategy",
    subtitle:
      "Org-wide AI rollout playbooks, security/IP governance, StaffEng archetypes, and defending architectural RFCs",
    readMinutes: 10,
    summary:
      "At Staff and Principal levels, technical excellence alone is not enough. Interviewers probe how you align executives and skeptical teams around a multi-quarter AI-SDLC roadmap, manage compliance/IP risk, and exert influence without formal authority.",
    learningObjectives: [
      "Design a phased enterprise AI-SDLC adoption roadmap (Pilot -> Paved Road -> Org Scale) with clear governance",
      "Address enterprise compliance, IP ownership, zero-data-retention (ZDR) agreements, and shadow-AI risks",
      "Apply Will Larson & Tanya Reilly's Staff+ archetypes (Architect, Tech Lead, Solver, Right Hand) in leadership interviews",
      "Structure high-signal RFCs / ADRs that drive cross-team consensus under ambiguity",
    ],
    intuition: {
      title: "Paved Roads Beat Mandates and Bans",
      body: "Banning AI tools drives engineers straight into unsanctioned Shadow AI on personal accounts. Conversely, forcing a top-down tool mandate breeds resentment. Principal engineers build secure, fast, zero-friction 'paved roads' (enterprise ZDR gateways, vetted MCP servers, golden templates) so the safest path is also the easiest path.",
    },
    keyTakeaways: [
      "Roll out AI-SDLC in 3 stages: (1) Enterprise ZDR gateway + baseline security policy, (2) 2–3 lighthouse teams proving measurable Lead Time & CFR impact, (3) Internal Platform paved roads + champions network.",
      "Governance essentials: Zero-Data-Retention (ZDR) LLM enterprise contracts, secret scanning pre-commit hooks, license/SBOM scanning, and full audit telemetry for autonomous agents.",
      "Principal RFC structure: Context & Quantified Problem -> Explicit Non-Goals -> Options Considered with Trade-Off Matrix -> Proposed Architecture & Failure Modes -> Migration/Rollback Plan -> Success Metrics.",
      "In behavioral rounds, demonstrate how you navigated disagreement with data, reduced organizational risk, and multiplied the impact of 3+ teams rather than being a lone hero coder.",
    ],
    sections: [
      {
        heading: "1. Phased Enterprise AI-SDLC Rollout Blueprint",
        body: "Use this concrete 90-day / 3-phase rollout when asked 'As Principal Engineer, how do you safely adopt AI agents across a 150-engineer regulated fintech org?'",
        steps: [
          "Phase 1 — Foundation & Risk Controls (Weeks 1–4): Provision enterprise LLM gateway with Zero-Data-Retention (ZDR), SSO, spend budgets, secret redaction, and clear policy classifying Green (boilerplate/tests), Yellow (core logic with mandatory human review), and Red (auth/crypto/PII schemas requiring Staff sign-off) zones.",
          "Phase 2 — Lighthouse Pilots & Baselines (Weeks 5–8): Instrument DORA + PR cycle time + rework rate baselines on 2–3 volunteer teams; codify repo harness (`AGENTS.md`, ArchUnit, OpenAPI contract checks, fast CI).",
          "Phase 3 — Paved Roads & Institutional Literacy (Weeks 9–12+): Publish internal starter kits, vetted internal MCP servers, and peer-led brown-bags sharing real failure postmortems and winning workflows.",
        ],
      },
      {
        heading: "2. The Staff+ RFC / ADR Defense Checklist",
        body: "Before walking into a Principal Architecture Review or System Design Defense, make sure your narrative explicitly covers these 5 questions:",
        table: {
          caption: "What Principal Panels Listen For in Architecture Defense",
          headers: ["Dimension", "What Strong Staff/Principal Candidates Say"],
          rows: [
            [
              "Explicit Trade-Offs",
              "'We chose Option B over Option A because we can tolerate 500ms eventual consistency to save $40k/mo and cut cross-region p99 by 60ms.'",
            ],
            [
              "Reversibility (One-Way vs Two-Way Doors)",
              "'The API contract and DB schema are one-way doors we lock carefully; the underlying LLM provider is a two-way door behind an adapter.'",
            ],
            [
              "Zero-Downtime Migration",
              "'We migrate incrementally via Strangler Fig + shadow reads + dual-write verification before flipping traffic.'",
            ],
            [
              "Org & Team Boundaries",
              "'Matches Conway's Law: clear ownership per bounded context with documented SLAs and on-call runbooks.'",
            ],
            [
              "Kill Switch & Rollback",
              "'Feature flag + canary at 1% -> 10% -> 50% with automated rollback if p99 latency or error budget burns >2x.'",
            ],
          ],
        },
      },
    ],
    interviewScript:
      "When leading an org-wide AI-SDLC transformation, I avoid both bans—which create Shadow AI—and blind mandates. I start by securing an enterprise Zero-Data-Retention gateway and clear risk tiers, baseline DORA and rework metrics with two lighthouse teams, and then scale via Platform Engineering paved roads with automated CI/ArchUnit guardrails. That turns AI from a governance risk into a measurable organizational multiplier.",
    interviewPitfalls: [
      "Answering Principal leadership questions purely with tool names instead of addressing governance, metrics, team psychology, and incremental migration.",
      "Ignoring regulatory, IP, or data-residency constraints (GDPR/SOC2/PCI) when proposing LLM workflows.",
      "Framing architectural decisions as 'obviously best' instead of articulating rejected alternatives and reversal costs.",
    ],
    quickCheck: [
      {
        question:
          "Why is banning all AI coding tools across an engineering organization usually counterproductive?",
        options: [
          "It increases unit test coverage automatically",
          "It incentivizes Shadow AI (engineers pasting proprietary code into personal consumer accounts) instead of channeling usage through audited Zero-Data-Retention enterprise gateways",
          "It eliminates technical debt",
          "It makes hiring Staff engineers easier",
        ],
        correctIndex: 1,
        explanation:
          "Providing a secure, fast, enterprise-governed paved road (ZDR gateway + vetted tools + CI guardrails) eliminates Shadow AI while giving security teams full visibility.",
      },
    ],
    linkedQuestionId: "aisdlc-adv-rfc-org-rollout",
    references: [
      {
        label: "StaffEng.com — Staff+ Archetypes & Leadership Guides",
        url: "https://staffeng.com/",
      },
      {
        label: "The Pragmatic Engineer — AI Engineering & Org Scale",
        url: "https://newsletter.pragmaticengineer.com/",
      },
    ],
  },
];
