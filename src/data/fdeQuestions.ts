import type { InterviewQuestion } from "../types/interview";

export const FDE_QUESTIONS: InterviewQuestion[] = [
  {
    id: "fde-int-palantir-decomp-hospital",
    track: "fde",
    level: "intermediate",
    subtopic: "Decomposition (Decomp) Round",
    title:
      "Palantir Decomp Round — Reducing Medication Errors Across a 40-Hospital Network",
    prompt:
      "You are deployed as a Forward Deployed Engineer at a 40-hospital network. The Chief Medical Officer says: 'Wrong-dose and duplicate-medication incidents rose 18% this year, and our EHRs (28 hospitals on Epic, 12 on Cerner) don't talk to each other. Build us an AI solution in 4 weeks.' Walk through your Palantir-style Decomposition, scoped 4-week V1 architecture, and clinician adoption plan.",
    interviewerIntent:
      "Evaluates classic Palantir Decomp discipline: clarifying frontline workflows before jumping to AI, MECE root-cause breakdown, ruthless 4-week V1 scoping, messy EHR integration, and change management.",
    expectedConcepts: [
      "Clarify frontline clinician/pharmacist shift workflow & baseline error taxonomy first",
      "MECE decomposition (Prescribing, Pharmacy Verification, Bedside Admin, Discharge/Transfer Handoff)",
      "Prioritize single highest-leverage 4-week wedge (e.g., high-alert med reconciliation at ICU/ED handoff)",
      "Scoped V1 connecting only the 2 critical data feeds (HL7/FHIR orders + eMAR/barcode overrides) at 2 pilot hospitals",
      "Adoption & workflow integration: reduce nurse/pharmacist clicks & alert fatigue rather than adding a separate dashboard",
      "Explicit trade-offs, HIPAA/clinical safety human-in-the-loop bounds, and V2 rollout triggers",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `# Palantir 6-Step Decomp: 40-Hospital Medication Safety
## 1. Clarify & Contextualize (Operators, Baseline KPI, Constraints):

## 2. MECE Error Tree & Highest-Leverage 4-Week Wedge:

## 3. Scoped V1 Architecture (Only Essential Feeds + Write-Back):

## 4. Clinician Adoption, Alert Fatigue Prevention & V2 Triggers:`,
    estimatedMinutes: 28,
    seniorAnswer:
      "First I'd ask clarifying questions about which medication error stage drives the 18% spike (prescribing, pharmacy review, bedside barcode override, or transfer reconciliation) and shadow charge nurses and clinical pharmacists for 2 days. Decomposing MECE, I'd target the highest-severity wedge—say, transfer/discharge medication reconciliation across high-alert drug classes (anticoagulants, insulin, opioids) at 2 pilot hospitals. For the 4-week V1, I'd ingest only active FHIR/HL7 medication orders and pharmacy dispense logs, map drug codes to canonical RxNorm identifiers, surface prioritized discrepancy alerts inside the existing EHR/pharmacist verification queue (never a separate passive BI dashboard), and measure discrepancy catch rate and nurse alert override rate.",
    staffUpgrade:
      "I separate **discovery truth** from **executive AI hype**: clinicians frequently ignore 85% of drug alerts because legacy EHRs fire noisy alerts without context, causing barcode-scan workarounds. Rather than spending 6 months unifying all 40 hospitals' legacy schemas or deploying autonomous prescribing AI (high clinical/FDA risk), I execute a sharp 4-week vertical slice: (1) **MECE Wedge**: isolate transfer/ICU handoff reconciliation for the top 15 high-harm RxNorm drug classes across 2 representative hospitals (1 Epic, 1 Cerner); (2) **Canonical Ontology & Dirty Data**: normalize NDC -> RxNorm codes, link cross-EHR patient identities probabilistically + MRN deterministic checks, and log nurse override timestamps to detect shift bottlenecks; (3) **Zero-Friction Adoption**: pre-populate the pharmacist's existing verification screen with one-click 'Accept / Clarify with MD' actions and a pre-drafted rationale—saving 8 minutes per transfer instead of adding clicks; (4) **Explicit Trade-Offs**: V1 accepts 5-minute HL7 near-real-time lag and covers only 2 hospitals and 15 drug classes, with a strict exit gate (>=30% drop in high-risk reconciliation discrepancies and <15% false-positive dismissal rate) before scaling to all 40 hospitals.",
    redFlags: [
      "Proposing 'First spend 6 months building a unified 40-hospital data warehouse and custom LLM' before talking to nurses or pharmacists.",
      "Designing a read-only analytics dashboard that tells leadership errors happened instead of changing the live clinical verification workflow.",
      "Letting an LLM auto-modify medication orders without deterministic RxNorm dosing bounds and pharmacist/physician sign-off.",
    ],
    followUpProbes: [
      "What happens if Epic sends free-text dosing strings like '5mg BID PRN pain' while Cerner sends structured fields—how do you handle normalization safely in 4 weeks?",
      "If nurses keep scanning a laminated spare barcode on the cart instead of the patient wristband because the Wi-Fi drops in Wing B, how does your Decomp uncover and solve that?",
    ],
    tradeOffs: [
      "Scoping V1 to 2 hospitals and 15 high-alert drug classes leaves 38 hospitals untouched for 4 weeks, but proves real clinical impact and exposes Epic/Cerner mapping edge cases before network-wide rollout.",
    ],
    sourceLabel: "Palantir Engineering — Decomposition & Delta Model",
    sourceUrl: "https://www.palantir.com/blog/",
  },
  {
    id: "fde-int-learning-round-unfamiliar-api",
    track: "fde",
    level: "intermediate",
    subtopic: "Learning & Debugging Round",
    title:
      "FDE Learning Round — Extending & Debugging an Unfamiliar Customer Query DSL Under Time Pressure",
    prompt:
      "In a 45-minute Learning Round, you inherit a customer's undocumented internal telemetry query SDK + ingestion adapter. The sync job silently drops the final ~30% of records on Mondays, throws unhandled crashes on malformed `duration_ms` strings, and needs a new `NOT IN` tag filter added to the DSL. Walk through how you orient, debug, extend, and harden the adapter cleanly.",
    interviewerIntent:
      "Simulates Palantir / OpenAI / Scale AI Learning Rounds: systematic codebase orientation, empirical debugging over guessing, mental-model updates aloud, DSL extension edge cases, and production hardening.",
    expectedConcepts: [
      "Structured 45-min orientation: inspect types, tests, AST/evaluator, and actual HTTP fixture payloads first",
      "Diagnose silent pagination bug (stopping on partial page length vs cursor/hasMore, or duplicate cursor loops)",
      "Catch HTTP 200 error envelopes and silent type coercions via strict runtime schema validation (Zod/Pydantic)",
      "Extend DSL parser/evaluator cleanly with operator precedence, case/null semantics, and regression unit tests",
      "Harden client boundary: timeouts, bounded jittered retries on 429/503 only, dead-letter quarantine for poison records",
    ],
    recommendedLanguage: "typescript",
    starterTemplate: `// Legacy customer adapter snippet — identify bugs & harden:
export async function syncTelemetry(client: LegacyApi, dsl: string) {
  const out: TelemetryRow[] = [];
  let page = 1;
  while (true) {
    const res = await client.post("/query", { dsl, page, limit: 100 });
    // Bug 1: No check for res.status === "RATE_LIMITED" inside HTTP 200
    // Bug 2: Partial page returned on Monday burst causes early break!
    out.push(...res.rows.map((r: any) => ({ ...r, ms: Number(r.duration_ms) })));
    if (res.rows.length < 100) break;
    page++;
  }
  return out;
}`,
    estimatedMinutes: 25,
    seniorAnswer:
      "I would spend the first 5–8 minutes reading the DSL AST types, existing test suite, and captured API response fixtures, then run a minimal repro script against a failing payload. For the Monday truncation bug, checking `rows.length < 100` breaks prematurely whenever the server returns variable-sized pages (e.g., filtered or rate-capped batches) while `nextCursor`/`hasMore` is still truthy. I'd switch to cursor/hasMore termination with a seen-cursor loop guard, validate incoming records with Zod (quarantining malformed `duration_ms` strings like `'12ms'` or `'N/A'` rather than producing `NaN`), add bounded timeouts + exponential backoff retries on 429/5xx, and implement the `NOT IN` DSL node in the lexer/parser/evaluator with unit tests covering empty sets and nulls.",
    staffUpgrade:
      "I explicitly narrate my hypothesis-probe-revision loop so the interviewer tracks my reasoning: (1) **Orient & Prove**: inspect test fixtures first—observing that legacy endpoints frequently return HTTP 200 with `{ status: 'PARTIAL_ERR', rows: [...], nextCursor: '...' }` under Monday load; (2) **Pagination & Idempotency**: replace `rows.length < 100` with explicit `!res.hasMore || !res.nextCursor`, guard against infinite cursor cycles via `seenCursors`, and persist sync checkpoints per batch so a crash at page 42 doesn't restart from page 1; (3) **DSL Extension Hygiene**: clarify `NOT IN` three-valued null logic (`tag NOT IN ('a', 'b')` when `tag` is `null` or array-valued!) and empty-list edge cases (`NOT IN ()`), adding focused boundary tests before touching evaluator code; (4) **Non-Silent Hardening**: enforce strict `AbortSignal.timeout(5000)`, retry *only* transient 429/502/503 with jitter (`Retry-After` respected), parse `duration_ms` cleanly (`'45ms'` -> `45`, unparseable -> quarantine DLQ metric + structured warning) so Monday dashboards never silently drop 30% of data.",
    redFlags: [
      "Rewriting the entire DSL or adapter from scratch before running existing tests or reading sample responses.",
      "Retrying HTTP 400 syntax errors or infinite-looping on a stuck pagination cursor.",
      "Coercing malformed strings blindly with `Number(val)` -> `NaN` propagating into database aggregations.",
    ],
    followUpProbes: [
      "What should `tags NOT IN ['prod', 'canary']` evaluate to when a telemetry record has `tags: null` or `tags: []`?",
      "If the server drops a `429 Retry-After: 4` on page 35 of 50, how do you avoid losing pages 1–34 or duplicating already-written rows?",
    ],
    tradeOffs: [
      "Quarantining malformed records into a dead-letter log keeps the 99.9% healthy pipeline moving on Monday mornings, requiring an automated alert so schema drift gets fixed promptly rather than ignored.",
    ],
    sourceLabel: "Palantir Learning Round & Pragmatic Engineer",
    sourceUrl: "https://newsletter.pragmaticengineer.com/",
  },
  {
    id: "fde-adv-openai-anthropic-enterprise-ai",
    track: "fde",
    level: "advanced",
    subtopic: "Enterprise AI Deployment",
    title:
      "OpenAI / Anthropic FDE — Taking an Enterprise GenAI Pilot into Air-Gapped Production",
    prompt:
      "A Fortune 50 health insurer loves your 2-week Claims Adjudication GenAI pilot (91% accuracy on 50 clean sample claims). Now you must take it to HIPAA/SOC2 production inside an air-gapped VPC serving 80,000 claims/day with strict auditability, zero cross-department data leakage, customer-calibrated eval gates, and graceful degradation when private LLM endpoints hit TPM/RPM ceilings.",
    interviewerIntent:
      "Tests OpenAI / Anthropic Applied AI FDE system design depth: a16z's 5-Layer Enterprise Agentic Stack, VPC/air-gap compliance, ACL retrieval, SME golden evals, HITL thresholds, and rate-limit resilience.",
    expectedConcepts: [
      "a16z 5-Layer Stack: Semantic/Ontology -> ACL Hybrid Retrieval -> Bounded Orchestration/HITL -> Least-Privilege Tools -> Continuous Evals",
      "Air-gapped / HIPAA VPC compliance: PrivateLink/VPC-SC private inference endpoints, zero internet egress, CMEK KMS, ZDR/BAA, immutable audit logs",
      "Strict pre-filtered ACLs & tenant/department isolation on vector/hybrid indexes and semantic caches",
      "Customer-specific Golden Eval Set (150–300 SME-labeled edge-case claims) + pass^3 / regression CI gate before prompt/model swaps",
      "Graceful degradation: priority lanes (interactive adjuster vs batch), prompt prefix caching, multi-region/smaller-model fallback, confidence-based HITL routing",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `# Enterprise GenAI Production Architecture (80k claims/day, Air-Gapped HIPAA VPC)
## 1. Network, KMS & Compliance Boundary (Zero Egress):

## 2. Semantic Layer & ACL-Filtered Hybrid Retrieval:

## 3. Bounded Orchestration, Confidence Thresholds & HITL UI:

## 4. Customer Golden Evals & Rate-Limit Graceful Degradation:`,
    estimatedMinutes: 32,
    seniorAnswer:
      "I would deploy inference strictly inside the insurer's VPC using PrivateLink/Azure Private Endpoint or VPC-hosted models with Zero Data Retention (ZDR), customer-managed KMS keys, and zero public internet egress. For retrieval over policy manuals and prior claims, I'd use hybrid search (BM25 + vector) with mandatory pre-filtered user/department ACLs so adjusters never retrieve restricted claims. Rather than auto-approving payouts, I'd route outputs by calibrated confidence + dollar threshold to a Human-in-the-Loop (HITL) adjuster UI showing exact cited policy clauses. Before go-live, I'd partner with their claims SMEs to build a 200-case golden eval suite covering tricky policy exclusions and run it on every prompt/model change, while adding Redis priority queues and fallback routing for 429 rate-limit spikes.",
    staffUpgrade:
      "I anchor the design in **a16z's 5-Layer Enterprise Agentic Stack** and production economics at 80k claims/day (~1–3 RPS average, ~15 RPS peak): (1) **Data & Semantic Layer**: clean scanned OCR tables and normalize ICD-10/CPT codes deterministically *before* LLM reasoning—never ask an LLM to guess scanned table boundaries without structured extraction + checksum validation; (2) **Air-Gapped Security & Isolation**: run inside an isolated VPC with PrivateLink model endpoints (or self-hosted vLLM on private GPUs if strict zero-vendor-network is mandated), isolate semantic caches strictly by `(policy_version, dept_acl_hash)`, and emit immutable W3C-traced audit records (input hash, retrieved doc IDs, prompt version, model digest, adjuster decision) to their SIEM for 7-year HIPAA auditability; (3) **Customer Golden Evals**: the 91% notebook score on 50 clean claims hides 25% failures on multi-plan coordination-of-benefits edge cases—spend Week 1–2 building a 250-case stratified SME golden dataset measuring deterministic policy rule checks + binary judge faithfulness + calibration curve (ECE) so confidence scores actually map to error probability; (4) **Graceful Degradation Under 429s**: keep static policy instructions at the top for 70%+ prompt prefix caching, separate real-time adjuster appeals (high priority) from nightly batch ingestion (low priority queue), and fail over under burst saturation to a distilled/smaller VPC model on low-complexity claims or directly to the existing deterministic rules + human queue with pre-extracted OCR fields.",
    redFlags: [
      "Sending PHI/claims over public OpenAI/Anthropic SaaS APIs without PrivateLink/ZDR/BAA or citing air-gap compatibility without explaining private VPC inference.",
      "Trusting the 91% accuracy on 50 clean pilot samples as launch readiness without building a stratified SME golden eval set.",
      "Allowing an agent to issue claims payouts autonomously without deterministic policy caps and HITL audit trails.",
    ],
    followUpProbes: [
      "An adjuster asks 'Why did the AI flag Claim #8821 yesterday?' six months later during a state insurance audit—what exact telemetry and versioning must you have stored?",
      "If the insurer updates a 400-page benefit plan PDF on January 1st, how do you prevent stale semantic cache or stale vector chunks from adjudicating claims under last year's rules?",
    ],
    tradeOffs: [
      "Self-hosting open-weight models in a strict zero-vendor-network VPC gives total data control but requires dedicated GPU capacity provisioning and MLOps on-call vs. managed VPC endpoints (Bedrock / Azure OpenAI PrivateLink).",
    ],
    sourceLabel: "a16z Enterprise AI & OpenAI / Anthropic FDE Patterns",
    sourceUrl: "https://openai.com/enterprise",
  },
  {
    id: "fde-adv-legacy-erp-integration",
    track: "fde",
    level: "advanced",
    subtopic: "Dirty Enterprise Data & Legacy Integration",
    title:
      "Dirty Enterprise Integration — Unifying Legacy SAP/ERP, Mainframe CSVs & Real-Time Streams in 4 Weeks",
    prompt:
      "A global manufacturer needs a live 'Inventory-at-Risk & Order Allocation' operational app in 4 weeks. Source data lives across 3 regional SAP ERP instances (each using different SKU formatting and plant codes), a nightly mainframe SFTP CSV drop that frequently arrives 3 hours late with Latin-1 encoding bugs and retroactive adjustments, and a real-time Kafka warehouse-scan stream. You CANNOT modify SAP schemas or impact ERP write performance. Design the integration and reconciliation pipeline.",
    interviewerIntent:
      "Tests gritty FDE data engineering: working safely around brittle legacy ERPs, canonical Ontology modeling, idempotent late-arriving data reconciliation, schema drift quarantine, and 4-week pragmatism.",
    expectedConcepts: [
      "Read-only zero-impact SAP extraction (CDC / read replica / scheduled delta OData) protecting ERP OLTP latency",
      "Canonical Ontology / Golden Entity Mapping (normalizing 3 regional SKU formats + plant IDs with confidence & lineage)",
      "Idempotent watermarked upserts + bitemporal event time vs ingestion time to handle 3-hour-late mainframe corrections",
      "Boundary sanitization (encoding conversion, strict schema validation, replayable Dead-Letter Quarantine instead of halting sync)",
      "Reconciliation & Staleness UX: explicitly showing source freshness/lag and automated discrepancy alerts when SAP vs Kafka drift",
    ],
    recommendedLanguage: "architecture",
    starterTemplate: `# 4-Week Dirty ERP + Mainframe + Kafka Integration
## 1. Zero-Impact Extraction & Boundary Quarantine (SAP / SFTP / Kafka):

## 2. Canonical Ontology & Cross-ERP SKU Entity Resolution:

## 3. Late-Arriving Mainframe Corrections & Bitemporal Reconciliation:

## 4. Staleness Signals, Replayability & Safe Write-Back:`,
    estimatedMinutes: 30,
    seniorAnswer:
      "I would never query or lock live SAP OLTP tables heavily during business hours; instead, extract SAP inventory/order snapshots via CDC or off-peak read-replica OData deltas into a staging layer. For the SFTP mainframe CSVs, sanitize encoding (Latin-1 -> UTF-8), validate rows against strict schemas, and route malformed lines into a replayable quarantine table so bad rows never block valid ones. Then map all 3 regional SKU formats into a canonical Product/Plant Ontology table via deterministic normalization rules + curated lookup overrides, and merge batch SAP/CSV snapshots with real-time Kafka scan deltas using event timestamps and idempotent upserts.",
    staffUpgrade:
      "The killer trap in legacy manufacturing FDE projects is **bitemporal race conditions between nightly batch snapshots and real-time Kafka scans**: if the 02:00 AM mainframe CSV arrives late at 05:15 AM, blindly overwriting the canonical `inventory_on_hand` column clobbers 3 hours of real-time Kafka warehouse scans! I solve this cleanly in 4 weeks: (1) **Ledgered / Watermarked State Separation**: store the mainframe's authoritative baseline anchored at its `snapshot_effective_ts` (02:00 AM) and apply Kafka warehouse deltas *strictly with `scan_ts > snapshot_effective_ts`* via a deterministic materialized view or event-sourced projection—never letting a late CSV overwrite newer physical scans; (2) **Canonical Ontology with Lineage**: maintain an explicit `sku_xref(source_system, raw_sku -> canonical_sku_id)` crosswalk table preserving raw IDs for write-back (critical when pushing allocation overrides back into Regional SAP #2!) and tracking `data_freshness_ts` per plant; (3) **Quarantine & Drift Detection**: compute SHA-256 file hashes for SFTP idempotency, quarantine unparseable rows with line-level diagnostics for ops review, and surface a visual staleness badge (`Mainframe delayed 3h — showing projected inventory`) right in the planner's allocation UI so operators never make blind commitments on stale data.",
    redFlags: [
      "Overwriting live inventory state with a late-arriving batch CSV without comparing `effective_ts` against real-time Kafka events.",
      "Running unthrottled `JOIN` queries directly against production SAP ECC/S4HANA transactional tables.",
      "Discarding raw regional SKU/plant IDs during normalization (makes safe write-back into the originating SAP instance impossible).",
    ],
    followUpProbes: [
      "What happens when the mainframe drops a CSV containing a negative adjustment for an invoice from 5 days ago (`retroactive correction`)?",
      "If Planner A clicks 'Reallocate 500 units from Plant Munich to Plant Austin', how do you execute that write-back safely into SAP without creating duplicate orders?",
    ],
    tradeOffs: [
      "Separating `snapshot_effective_ts` baselines from post-cutoff Kafka deltas adds query/projection complexity over a naive `UPSERT`, but eliminates daily 5 AM inventory phantom spikes/drops.",
    ],
    sourceLabel: "Palantir Foundry Ontology & Enterprise Data Integration",
    sourceUrl: "https://medium.com/palantir/connecting-ai-to-decisions-with-the-palantir-ontology-bca74b60905a",
  },
  {
    id: "fde-adv-rfc-productization-vs-consulting",
    track: "fde",
    level: "advanced",
    subtopic: "Principal FDE Strategy & RFC",
    title:
      "Principal FDE RFC Defense — Escaping the Custom Consulting Trap & Building Platform Leverage",
    prompt:
      "After hyper-growth to 25 enterprise customers, your 18-person FDE team is maintaining 14 divergent customer code forks and custom pipelines. Gross margins dropped 14%, Core Product engineers refuse to absorb FDE tickets ('you're building one-off consulting hacks'), and Enterprise Sales demands a bespoke single-tenant workflow fork by Friday to close a $4M ACV bank deal. Author and defend your Principal RFC establishing the Two-Way Product Loop, fork-graduation governance, and commercial guardrails.",
    interviewerIntent:
      "Principal FDE leadership & RFC defense round: bridging Core Product, FDE, and Sales; escaping consulting-trap economics; defining clean extension seams and 2-3 customer graduation criteria.",
    expectedConcepts: [
      "Structural diagnosis: FDE 'one customer, many capabilities' vs Core 'one capability, many customers'",
      "Architectural separation: freeze core forks; move customer-specific logic to versioned Extension SDK / declarative config / webhooks",
      "Two-Way Product Loop & Rule of 2–3 Customers before Core Product commits to platformizing a field primitive",
      "Mandatory Graduation & Fork-Sunset SLA (migrating Customer A onto new Core primitive within 1 quarter)",
      "Handling the $4M Bank Deal: separate commercial outcome from core-fork demand; time-boxed edge adapter or commercial SOW guardrail",
      "Leverage KPIs: Time-to-Value for Customer N+1, % core reuse, FDE support-to-build ratio, gross margin recovery",
    ],
    recommendedLanguage: "spec",
    starterTemplate: `# RFC: Escaping the FDE Consulting Trap via the Two-Way Product Loop
## 1. Root Cause & Margin Economics Diagnosis:

## 2. Architectural Boundary (Core Primitives vs. Customer Extension Seams):

## 3. Two-Way Product Loop (2–3 Customer Rule & Fork Graduation SLA):

## 4. Handling the $4M Bank Deal & Aligning Core Product + Sales:`,
    estimatedMinutes: 30,
    isRfcDefense: true,
    seniorAnswer:
      "I would stop creating new Core repository forks immediately and introduce an isolated Extension/Plugin boundary (webhooks, config DSLs, and custom connector adapters) so FDE work never blocks core upgrades. For the Two-Way Product Loop, FDEs prototype fast in the field for Customer 1, and once 2–3 customers share the same pattern, a joint FDE + Core Product RFC promotes that capability into the Core Platform—followed by migrating the early customers off their custom code. For the $4M bank deal, I'd partner with Sales to deliver the bank's required business workflow via an isolated edge adapter rather than forking core, with clear SOW scope and pricing.",
    staffUpgrade:
      "I reframe the conflict so Core Product, FDE, and Sales share one incentive model: **FDEs trade short-term services margin solely to discover durable Core Product moat—never to operate permanent bespoke forks.** My RFC locks down four structural rules: (1) **Zero Core Forks, Boundary Extensions Only**: all 14 legacy forks are placed on a 90-day sunset/consolidation plan; new customer customizations must live strictly outside Core behind versioned REST/gRPC/Event Extension SDKs and declarative YAML/Ontology rules so Core ships weekly with zero per-customer regression testing; (2) **The Two-Way Graduation Loop (Rule of 2–3)**: FDEs solve Customer 1 pragmatically at the edge; when 2–3 marquee accounts hit the same friction (e.g., multi-stage SOX approval routing or SAP CDC connectors), a joint Core+FDE Staff pair authors a 2-page RFC graduating the primitive into Core—AND receives dedicated sprint allocation to migrate Customers 1–3 onto the new native primitive and delete their bespoke scripts; (3) **The $4M Bank Deal Protocol**: sit with the CRO and bank sponsor to separate *why* they want the feature (audit compliance workflow) from *how* they phrased it—deliver Day-1 compliance via our Extension SDK + time-boxed edge adapter priced into the deal with an explicit contract clause transitioning onto Q3 Core GA; (4) **Platform Leverage Metrics**: track Customer N+1 Time-to-Production (target: 8 weeks -> 10 days), % of deployed pipelines running unmodified Core primitives, and FDE hours spent maintaining old accounts (<20%).",
    redFlags: [
      "Saying 'ban all FDE customizations' (loses the $4M enterprise deal and destroys field discovery velocity).",
      "Saying 'keep writing custom forks because enterprise ARR pays the bills' (turns a software valuation into a low-margin services shop).",
      "Asking Core Product to generalize every single Customer #1 quirk immediately without waiting for 2–3 customer validation.",
    ],
    followUpProbes: [
      "Why do early FDE teams fail to delete Customer A's custom fork even AFTER Core Product builds the generalized feature—and how do you fix that incentive?",
      "If Core Product's roadmap is already 100% booked for Q3, how do you get capacity to productize a high-leverage FDE discovery without political warfare?",
    ],
    tradeOffs: [
      "Enforcing an Extension SDK boundary slows down a raw 'hack directly inside core DB tables' by a few days upfront, but eliminates catastrophic multi-tenant upgrade freezes across 25 customers.",
    ],
    sourceLabel: "a16z FDE Economics & Palantir Delta Strategy",
    sourceUrl: "https://a16z.com/trading-margin-for-moat-why-the-forward-deployed-engineer-is-the-hottest-job-in-startups/",
  },
];

export const FDE_SEEDED_SRS_IDS: string[] = [
  "fde-int-palantir-decomp-hospital",
  "fde-adv-openai-anthropic-enterprise-ai",
  "fde-adv-rfc-productization-vs-consulting",
];
