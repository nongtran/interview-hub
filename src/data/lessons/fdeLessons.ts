import type { Lesson } from "../lessons";

export const FDE_LESSONS: Lesson[] = [
  {
    id: "lesson-fde-palantir-decomp-lifecycle",
    track: "fde",
    level: "intermediate",
    order: 1,
    title:
      'The FDE Playbook: Palantir Decomposition ("Decomp") & 5-Phase Deployment',
    subtitle:
      "Palantir's 6-Step Decomp Framework, MECE problem framing, 4-week V1 scoping, and a16z's 5-Phase FDE Lifecycle",
    readMinutes: 10,
    summary:
      "Forward Deployed Engineers bridge the gap between frontier software platforms and messy real-world enterprise operations. In Palantir's classic Decomposition ('Decomp') interview and modern AI FDE loops, interviewers evaluate whether you can turn an ambiguous executive complaint into a tightly scoped, high-leverage 4-week V1 that frontline operators actually use.",
    learningObjectives: [
      "Execute Palantir's 6-Step Decomp Framework under 45-minute interview pressure",
      "Construct a MECE (Mutually Exclusive, Collectively Exhaustive) problem tree anchored in an operational bottleneck",
      "Scope a 4-week V1 around end-to-end decision impact rather than passive dashboards or multi-quarter rewrites",
      "Apply a16z's 5-Phase FDE Lifecycle (Discover -> Prototype on Real Data -> Prove Metric Value -> Harden -> Deploy & Transition)",
    ],
    intuition: {
      title: "Customers Never Buy Software—They Buy Resolved Operational Pain",
      body: "Standard SWE interviews start from a clean technical spec ('Design a rate limiter'). FDE interviews start from dirty reality ('Our 40 hospitals have medication errors and our CEO wants AI'). The winning FDE diagnoses *why* errors happen in the nurse/pharmacist workflow, scopes a thin 4-week vertical slice on real messy data, and proves a measurable KPI delta before building platform breadth.",
    },
    keyTakeaways: [
      "Palantir's 6-Step Decomp: (1) Clarify & Contextualize -> (2) MECE Decomposition -> (3) Prioritize Highest Leverage -> (4) Scoped 4-Week V1 -> (5) Adoption & Change Management -> (6) Explicit Trade-Offs.",
      "a16z's 5-Phase FDE Lifecycle: Discover (shadow frontline operators) -> Prototype on Real Data (week 1–2, never synthetic samples) -> Prove Metric Value (ROI/error drop) -> Harden (security, SLAs, evals) -> Deploy & Transition (hand off or productize).",
      "Never build a 'read-only BI dashboard' as your V1 if the real bottleneck is workflow friction (e.g., alert fatigue or manual cross-system lookup).",
      "Adoption IS architecture: an FDE solution with 99% model accuracy that clinicians bypass because it adds 4 extra clicks has 0% real-world impact.",
    ],
    sections: [
      {
        heading: "1. Palantir's 6-Step Decomposition ('Decomp') Framework",
        body: "Use this exact pacing structure in Decomposition interviews so the interviewer watches you think like a battle-tested Delta engineer:",
        table: {
          caption: "6-Step Decomp Execution Rubric",
          headers: ["Step & Time", "What You Do", "High-Signal FDE Move"],
          rows: [
            [
              "1. Clarify & Contextualize (0–6m)",
              "Identify primary users, current workflow, baseline KPI, data reality, and 4-week constraint",
              "Ask 'Walk me through a shift for a frontline operator today' before mentioning any technology",
            ],
            [
              "2. MECE Decomposition (6–14m)",
              "Break the problem into mutually exclusive root-cause branches",
              "Split e.g. Medication Errors into (a) Prescribing, (b) Pharmacy Verification, (c) Bedside Administration, (d) Handoff Reconciliation",
            ],
            [
              "3. Prioritize Highest Leverage (14–20m)",
              "Score branches by Frequency × Severity × 4-Week Feasibility",
              "Pick ONE high-impact wedge (e.g., high-alert med reconciliation at discharge) and state what you are explicitly deferring",
            ],
            [
              "4. Scoped 4-Week V1 (20–32m)",
              "Design data ingestion, ontology/entity resolution, decision UI/action, and write-back loop",
              "Integrate only the 2 mandatory source systems needed for the wedge—skip the remaining 9 legacy sources for V1",
            ],
            [
              "5. Adoption & Change Mgmt (32–39m)",
              "Design alert thresholds, human override feedback, champion onboarding, and friction removal",
              "Eliminate existing double-entry work so using V1 saves the operator 10 minutes per shift",
            ],
            [
              "6. Explicit Trade-Offs (39–45m)",
              "Call out data staleness, false-positive fatigue, HIPAA/audit bounds, and V2 expansion triggers",
              "Name what breaks at 10x hospital scale and what primitives generalize to the core platform",
            ],
          ],
        },
      },
      {
        heading: "2. a16z's 5-Phase FDE Deployment Lifecycle",
        body: "Unlike traditional product engineering where requirements arrive via PRDs, Forward Deployed teams iterate directly inside customer operations:",
        steps: [
          "Phase 1 — Discover: Sit beside domain operators (dispatchers, claims adjusters, charge nurses), inspect raw schemas and Excel shadow workflows, and capture a single North-Star operational metric.",
          "Phase 2 — Prototype on Real Data (Days 3–10): Never validate on sanitized 20-row mock CSVs. Pull messy production extracts into a secure sandbox immediately to expose missing keys, encoding quirks, and edge cases.",
          "Phase 3 — Prove Metric Value (Weeks 2–4): Ship an actionable V1 loop to 1–2 pilot sites/teams with write-back or decision support; measure baseline vs. pilot delta (e.g., -35% triage time, -40% high-risk discrepancies).",
          "Phase 4 — Harden: Add idempotent ingestion, schema-drift alerts, RBAC/ACL enforcement, golden eval suites (for AI workflows), and graceful fallbacks when upstream customer APIs fail.",
          "Phase 5 — Deploy & Transition: Roll out across remaining sites, train internal customer champions, and extract reusable connectors/primitives back into Core Product.",
        ],
        callout: {
          type: "warning",
          title: "The #1 Decomp Failure Mode: Boiling the Ocean",
          body: "Candidates who propose 'First we build an enterprise-wide data lake unifying all 14 EHR/ERP systems over 6 months' fail FDE loops immediately. FDEs ship a narrow vertical slice end-to-end in 4 weeks, prove measurable value, and earn the trust to expand.",
        },
        codeTabs: [
          {
            label: "4-Week V1: Entity Resolution Pipeline (Python)",
            language: "python",
            title: "med_reconciliation_v1.py",
            variant: "production",
            snippet: `from dataclasses import dataclass
from typing import Optional

@dataclass(frozen=True)
class MedDiscrepancy:
    patient_mrn: str
    drug_rxnorm: str
    severity: str
    ehr_dose: Optional[str]
    pharmacy_dose: Optional[str]

def reconcile_discharge_meds(ehr_orders: list[dict], pharm_fills: list[dict]) -> list[MedDiscrepancy]:
    """4-Week V1 Wedge: join ONLY the 2 mandatory systems (EHR + Pharmacy) on normalized RxNorm."""
    pharm_by_key = {
        (row["mrn"].strip().upper(), row["rxnorm_code"]): row["dose_mg"]
        for row in pharm_fills if row.get("rxnorm_code")
    }
    alerts: list[MedDiscrepancy] = []
    for order in ehr_orders:
        key = (order["mrn"].strip().upper(), order["rxnorm_code"])
        filled_dose = pharm_by_key.get(key)
        if order["high_alert"] and filled_dose != order["dose_mg"]:
            alerts.append(MedDiscrepancy(
                patient_mrn=key[0],
                drug_rxnorm=key[1],
                severity="HIGH_ALERT_MISMATCH",
                ehr_dose=order["dose_mg"],
                pharmacy_dose=filled_dose,
            ))
    return alerts`,
          },
          {
            label: "Actionable Write-Back Audit Table (SQL)",
            language: "sql",
            title: "reconciliation_actions.sql",
            variant: "default",
            snippet: `-- Close the operational loop: capture clinician overrides & measure KPI delta
CREATE TABLE med_reconciliation_actions (
  action_id       UUID PRIMARY KEY,
  patient_mrn     VARCHAR(32) NOT NULL,
  rxnorm_code     VARCHAR(32) NOT NULL,
  decision        VARCHAR(24) NOT NULL CHECK (decision IN ('CONFIRMED_FIX', 'FALSE_POSITIVE', 'DEFERRED')),
  clinician_id    VARCHAR(64) NOT NULL,
  minutes_saved   NUMERIC(5,1),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
          },
        ],
      },
    ],
    glossary: [
      {
        term: "MECE Decomposition",
        definition:
          "Mutually Exclusive, Collectively Exhaustive breakdown of an operational problem into non-overlapping root-cause branches.",
      },
      {
        term: "4-Week Vertical Slice V1",
        definition:
          "Shipping an end-to-end actionable workflow over just the 2 essential source systems on real customer data to prove a measurable KPI delta.",
      },
      {
        term: "Operational Write-Back",
        definition:
          "Closing the loop by persisting operator decisions back into systems of record rather than building passive read-only BI dashboards.",
      },
      {
        term: "Ontology / Entity Resolution",
        definition:
          "Mapping fragmented, dirty identifiers across legacy systems (EHR, ERP, CSVs) into canonical, typed business objects with lineage.",
      },
    ],
    interviewScript:
      "Before proposing architecture or AI, I decompose the operational problem MECE across the frontline workflow to find where errors and delays actually occur. Then I prioritize the single highest-leverage wedge we can prove in a 4-week V1 using real messy customer data—integrating only the two critical source systems, closing the loop back into the operator's existing workflow so adoption saves them time, and setting measurable baseline-vs-pilot KPIs before expanding.",
    interviewPitfalls: [
      "Jumping straight to 'train a custom LLM or build a centralized data warehouse' before understanding the operator's daily workflow.",
      "Designing a passive read-only dashboard when the customer actually needs an actionable decision queue with write-back and auditability.",
      "Assuming clean schemas exist—forgetting nurse workarounds, unrecorded phone orders, or mismatched patient/SKU identifiers.",
    ],
    quickCheck: [
      {
        question:
          "During a Palantir Decomposition round, a VP says 'Unify all 12 hospital databases into an AI platform in Q1.' What is the strongest FDE move?",
        options: [
          "Agree to spend 6 months building a universal schema across all 12 systems before launching",
          "Decompose errors MECE across the clinical workflow, pick the single highest-leverage bottleneck, and scope a 4-week V1 across the 2 essential systems with a measurable KPI",
          "Build a read-only PowerBI dashboard on synthetic sample data",
          "Tell the VP their data is too messy for software",
        ],
        correctIndex: 1,
        explanation:
          "FDE impact comes from vertical slicing: diagnose the workflow bottleneck MECE, ship a thin end-to-end V1 on real data in ~4 weeks, and prove metric value before scaling.",
      },
      {
        question:
          "In a16z's 5-Phase FDE Lifecycle, why must prototyping happen on real customer production data extracts rather than clean synthetic fixtures?",
        options: [
          "Synthetic data is illegal in Python",
          "Real enterprise extracts immediately expose dirty encoding, missing foreign keys, undocumented null codes, and edge-case business rules that break naive prototypes",
          "Real data skips the need for RBAC security",
          "Synthetic data cannot be stored in SQL",
        ],
        correctIndex: 1,
        explanation:
          "Enterprise environments fail on messy long-tail data realities; prototyping on real extracts (inside secure boundaries) eliminates nasty surprises right before launch.",
      },
    ],
    linkedQuestionId: "fde-int-palantir-decomp-hospital",
    references: [
      {
        label: "a16z — Trading Margin for Moat: Rise of the Forward Deployed Engineer",
        url: "https://a16z.com/trading-margin-for-moat-why-the-forward-deployed-engineer-is-the-hottest-job-in-startups/",
      },
      {
        label: "Palantir Engineering — Ontology & Delta Deployment",
        url: "https://medium.com/palantir/connecting-ai-to-decisions-with-the-palantir-ontology-bca74b60905a",
      },
    ],
  },
  {
    id: "lesson-fde-learning-round-debugging",
    track: "fde",
    level: "intermediate",
    order: 2,
    title:
      "The FDE Learning Round: Unfamiliar Codebases, Undocumented APIs & Live Debugging",
    subtitle:
      "45-minute protocol for absorbing an unfamiliar SDK/DSL without panicking, hypothesis-driven debugging, and pragmatic hardening",
    readMinutes: 9,
    summary:
      "Palantir, OpenAI, and Scale AI FDE loops feature a signature 'Learning Round' where you are dropped into an unfamiliar query DSL, undocumented customer API, or buggy legacy repo under a 45–60 minute clock. Interviewers care less about memorized trivia and intensely about how fast you form, test, and revise mental models aloud.",
    learningObjectives: [
      "Follow a structured 4-phase 45-minute Learning Round protocol to orient rapidly in unknown codebases",
      "Narrate explicit hypothesis -> probe -> revision loops aloud when documentation contradicts runtime behavior",
      "Spot classic undocumented API traps: silent 200-OK error envelopes, cursor pagination off-by-ones, rate-limit bursts, and silent type coercions",
      "Harden brittle customer scripts pragmatically with strict schema parsing, timeouts, jittered retries, and dead-letter visibility",
    ],
    intuition: {
      title: "Your Debugging Process IS the Product Being Evaluated",
      body: "On customer site at 2 PM, nobody has written clean Swagger docs for the customer's 1998 warehouse API. Interviewers simulate that exact ambiguity. Candidates who guess randomly or freeze lose signal immediately; candidates who read types/tests first, build a 5-line minimal repro, and state 'I expected X, observed Y, so my mental model updates to Z' score Strong Hire.",
    },
    keyTakeaways: [
      "Minutes 0–8 (Orient): Inspect directory layout, entry points, existing unit/integration tests, and actual response fixtures before touching implementation code.",
      "Minutes 8–18 (Minimal Repro): Run the smallest executable command or single test case to verify your assumptions against real runtime behavior.",
      "Minutes 18–33 (Hypothesis-Driven Extension): State one falsifiable hypothesis per edit; inspect edge cases (nulls, empty pages, case sensitivity, timezone shifts).",
      "Minutes 33–45 (Pragmatic Hardening): Add request timeouts, bounded exponential backoff on 429/503, schema validation (Zod/Pydantic), and non-silent failure logging.",
    ],
    sections: [
      {
        heading: "1. The 45-Minute Learning Round Protocol",
        body: "Use this disciplined cadence whenever handed an unfamiliar DSL, proprietary SDK, or broken customer connector:",
        table: {
          caption: "Learning Round Timebox & Signal Checklist",
          headers: ["Window", "Action", "What Interviewers Score"],
          rows: [
            [
              "0–8 min: Map Surface Area",
              "Read README, types/interfaces, sample payloads, and existing tests",
              "Do you systematically locate invariants rather than grep blindly?",
            ],
            [
              "8–18 min: Probe Runtime Truth",
              "Execute tests or run a tiny script logging raw request/response shapes",
              "Do you verify undocumented quirks empirically instead of trusting stale comments?",
            ],
            [
              "18–33 min: Debug & Extend",
              "Fix root cause and implement requested DSL/filter extension cleanly",
              "Do you catch subtle edge cases (pagination termination, operator precedence, DST/UTC)?",
            ],
            [
              "33–45 min: Production Hardening",
              "Add timeouts, bounded retries, schema guards, and regression test",
              "Would you trust this script unattended in a customer VPC tonight?",
            ],
          ],
        },
      },
      {
        heading: "2. Hardening a Brittle Undocumented Customer API Client",
        body: "Notice how real enterprise APIs often return HTTP 200 with an embedded error payload, drop the last page on offset pagination, or coerce numeric IDs inconsistently. Harden the adapter at the boundary:",
        code: {
          language: "typescript",
          snippet: `// Pragmatic FDE boundary hardening for an undocumented customer REST/DSL API
export async function fetchAllCustomerRecords(
  endpoint: string,
  queryDsl: string
): Promise<NormalizedRecord[]> {
  const results: NormalizedRecord[] = [];
  let cursor: string | null = null;
  const seenCursors = new Set<string>();

  for (let page = 0; page < 500; page++) {
    const res = await fetchWithTimeoutAndRetry(
      endpoint,
      { method: "POST", body: JSON.stringify({ query: queryDsl, cursor }) },
      { timeoutMs: 5000, maxRetries: 3 } // Jittered backoff only on 429 / 5xx / network
    );

    const raw = await res.json();
    // Trap: legacy API returns HTTP 200 with { status: "ERR", code: "RATE_LIMIT" }
    if (raw?.status === "ERR") {
      throw new CustomerApiError(raw.code || "UNKNOWN_ENVELOPE_ERR", raw.message);
    }

    const parsed = CustomerPageSchema.safeParse(raw);
    if (!parsed.success) {
      throw new SchemaDriftError(parsed.error.issues);
    }

    results.push(...parsed.data.items.map(normalizeRecord));
    const next = parsed.data.nextCursor ?? null;
    if (!next) break;
    if (seenCursors.has(next)) {
      throw new PaginationLoopError(\`Duplicate cursor detected: \${next}\`);
    }
    seenCursors.add(next);
    cursor = next;
  }
  return results;
}`,
        },
        callout: {
          type: "tip",
          title: "Narrate Mental-Model Updates Explicitly",
          body: "When an undocumented API behaves unexpectedly, never hide confusion. Say aloud: 'The comment says `limit` defaults to 100, but the response actually returned 50 rows with `has_more: true`—so pagination must rely on `nextCursor`, not `items.length < 100`.'",
        },
      },
    ],
    glossary: [
      {
        term: "HTTP 200 Envelope Error",
        definition:
          "Legacy API anti-pattern returning HTTP 200 OK while embedding `{ status: 'ERR' }` inside the JSON body—breaks naive `res.ok` checks.",
      },
      {
        term: "Schema Drift Guard",
        definition:
          "Runtime boundary validation (Zod / Pydantic) failing loudly with diagnostic issues when an undocumented upstream field changes type.",
      },
      {
        term: "Cursor Loop Guard",
        definition:
          "Tracking `seenCursors` in a `Set` to detect buggy APIs that repeat pagination cursors and would otherwise trigger infinite loops.",
      },
      {
        term: "Hypothesis-Driven Debugging",
        definition:
          "Explicitly stating expected vs. observed runtime behavior aloud before each edit rather than making blind trial-and-error changes.",
      },
    ],
    interviewScript:
      "When dropped into an unfamiliar codebase or undocumented API, I spend the first few minutes mapping entry points, types, and tests rather than guessing. Then I run a minimal reproduction to observe ground-truth runtime behavior, explicitly narrating whenever reality diverges from docs. Once the core bug or DSL extension is verified with a regression test, I harden the boundary with timeouts, jittered retries, cursor-loop guards, and strict schema validation so silent data loss can't hit production.",
    interviewPitfalls: [
      "Editing five files before running the existing test suite or executing a single probe request.",
      "Stopping at `items.length < pageSize` on pagination when a flaky API returns partial pages while `nextCursor` is still present.",
      "Retrying HTTP 400 Bad Request or silent schema errors indefinitely instead of failing fast with diagnostic context.",
    ],
    quickCheck: [
      {
        question:
          "During a live FDE debugging round, an undocumented API returns HTTP 200 OK with `{ \"status\": \"ERROR\", \"items\": [] }` under intermittent load. What happens if your client only checks `if (!res.ok)`?",
        options: [
          "The client throws an exception automatically",
          "The pipeline treats the empty array as a valid zero-record sync and silently drops or overwrites customer data",
          "TypeScript catches the runtime envelope error at compile time",
          "HTTP retries handle it automatically",
        ],
        correctIndex: 1,
        explanation:
          "Envelope errors inside HTTP 200 responses are a classic legacy API trap. Validating response shapes with a strict runtime schema (Zod/Pydantic) and inspecting envelope error flags prevents silent data truncation.",
      },
      {
        question:
          "In the first 8 minutes of an FDE Learning Round on an unfamiliar query DSL repository, what is the highest-leverage action?",
        options: [
          "Rewrite the DSL parser from scratch in a language you prefer",
          "Read the parser/evaluator tests, AST types, and execute an existing test case to see live inputs and outputs",
          "Delete all error handling to simplify the code",
          "Skip running code and design a slide deck",
        ],
        correctIndex: 1,
        explanation:
          "Tests and type definitions encode the quickest ground-truth map of invariants and expected behavior in an unknown repo.",
      },
    ],
    linkedQuestionId: "fde-int-learning-round-unfamiliar-api",
    references: [
      {
        label: "The Pragmatic Engineer — Inside Palantir & FDE Engineering Loops",
        url: "https://newsletter.pragmaticengineer.com/",
      },
      {
        label: "a16z — Forward Deployed Engineering Practices",
        url: "https://a16z.com/trading-margin-for-moat-why-the-forward-deployed-engineer-is-the-hottest-job-in-startups/",
      },
    ],
  },
  {
    id: "lesson-fde-enterprise-ai-architecture",
    track: "fde",
    level: "advanced",
    order: 3,
    title:
      "Enterprise AI FDE Architecture: Messy Legacy Data, Air-Gapped VPCs & HITL",
    subtitle:
      "a16z's 5-Layer Enterprise Agentic Stack, OpenAI/Anthropic deployment patterns, and HIPAA/SOC2 production hardening",
    readMinutes: 11,
    summary:
      "Taking a customer GenAI pilot from a 90%-accurate Jupyter notebook into regulated Fortune 50 production is the defining challenge for AI-Era FDEs at OpenAI, Anthropic, and Scale AI. Success requires taming dirty ERP/EHR schemas, enforcing strict ACLs inside air-gapped VPCs, calibrating customer golden evals, and engineering graceful degradation under rate limits.",
    learningObjectives: [
      "Architect a16z's 5-Layer Enterprise Agentic Stack from legacy ERP/SQL semantic layers up to continuous customer evals",
      "Unify messy legacy SAP/ERP tables, SFTP mainframe CSVs, and real-time events via canonical Ontology/Entity Resolution",
      "Satisfy HIPAA/SOC2/air-gapped VPC requirements (private endpoints, zero external egress, customer-managed KMS, audit trails)",
      "Build customer-specific golden eval sets with domain SMEs and design graceful degradation under LLM rate limits or schema drift",
    ],
    intuition: {
      title: "The Model Is Only 15% of an Enterprise AI Deployment",
      body: "Enterprises don't fail on model IQ—they fail because 'Part #A-104' in SAP means something slightly different from 'A104-rev2' in a 2007 mainframe CSV, or because a single-tenant RAG cache leaks HR salaries across departments. An AI FDE builds the semantic ontology, deterministic ACL gates, HITL confidence routing, and customer golden evals that make probabilistic models safe for real operations.",
    },
    keyTakeaways: [
      "a16z's 5-Layer Stack: (1) Legacy ERP/EHR Semantic & Ontology Layer -> (2) Hybrid ACL-Filtered Retrieval -> (3) Bounded Orchestration & HITL -> (4) Least-Privilege Tools -> (5) Continuous Customer Evals & Telemetry.",
      "Never index raw unjoined legacy dumps directly into a vector DB: resolve entities, track source lineage, and handle late-arriving CSV corrections with idempotent watermarks.",
      "In air-gapped / HIPAA / FedRAMP VPCs: deploy via AWS PrivateLink / Azure Private Endpoint / Bedrock / Vertex VPC-SC with zero internet egress, CMEK encryption, and immutable prompt/tool audit logs.",
      "Gate every model/prompt change against a customer-curated Golden Eval Set (100–300 SME-verified cases covering real edge cases) plus confidence-threshold HITL fallback.",
    ],
    sections: [
      {
        heading: "1. a16z's 5-Layer Enterprise Agentic Stack",
        body: "Use this 5-layer blueprint in OpenAI / Anthropic FDE system design rounds to show complete mastery from dirty customer data up to executive observability:",
        table: {
          caption: "5-Layer Enterprise AI Deployment Architecture",
          headers: ["Layer", "Core Responsibility", "FDE Production Invariant"],
          rows: [
            [
              "1. Semantic & Ontology Layer",
              "Unify SAP/ERP, EHR, SFTP CSVs & streams into canonical typed business objects",
              "Preserve source lineage (`source_system`, `ingested_at`, `confidence`) & deterministic entity resolution",
            ],
            [
              "2. ACL-Filtered Hybrid Retrieval",
              "Combine BM25 + dense vector + live SQL/graph lookup",
              "Pre-filter user/group ACLs BEFORE top-k ranking; never share semantic caches across permission groups",
            ],
            [
              "3. Bounded Orchestration & HITL",
              "Route high-confidence vs. ambiguous cases; enforce confidence thresholds",
              "Below confidence threshold or high-dollar/clinical risk -> queue for 1-click SME review with cited evidence",
            ],
            [
              "4. Least-Privilege Action Tools",
              "Typed write-backs into ERP/CRM/EHR via OBO user tokens",
              "Require idempotency keys, dry-run validation, and deterministic schema checks before mutating customer records",
            ],
            [
              "5. Continuous Evals & Observability",
              "Customer golden eval gate + OpenTelemetry traces + fallback routing",
              "Gracefully degrade under 429 rate limits (queue async batch or secondary model/region + rule-based fallback)",
            ],
          ],
        },
      },
      {
        heading: "2. Handling Air-Gapped VPCs, Rate Limits & HITL Confidence Routing",
        body: "Two realities blindside candidates in Staff FDE interviews: air-gapped network boundaries (zero internet egress) and deterministic ACL + HITL confidence routing when enterprise LLMs hit ambiguity or 429 spikes.",
        codeTabs: [
          {
            label: "VPC ACL-Filtered AI + HITL Router (TS)",
            language: "typescript",
            title: "enterprise-ai-gateway.ts",
            variant: "production",
            snippet: `export interface ClaimDecision {
  status: "AUTO_APPROVED" | "ROUTED_TO_HITL";
  confidence: number;
  citations: string[];
}

export async function evaluateEnterpriseClaim(
  user: { id: string; deptAcls: string[] },
  claimId: string
): Promise<ClaimDecision> {
  // 1. Pre-filter vector + SQL retrieval by invoking user's exact ACL groups
  const evidence = await privateVectorDb.hybridSearch({
    query: \`claim policy rules for \${claimId}\`,
    aclFilter: { allowedGroups: user.deptAcls }, // Zero cross-department leakage!
    topK: 8,
  });

  // 2. Call VPC-private LLM endpoint via PrivateLink with timeout + 429 fallback
  const result = await vpcPrivateLlm.extractStructured({
    endpoint: process.env.PRIVATE_LINK_LLM_URL!,
    evidence,
    timeoutMs: 6000,
    fallbackModel: "private-small-classifier",
  });

  // 3. Deterministic HITL gate: low confidence or high dollar amount -> SME queue
  if (result.confidence < 0.92 || result.amountUsd > 10_000) {
    await hitlQueue.enqueue({ claimId, draft: result, citations: evidence.map((e) => e.docId) });
    return { status: "ROUTED_TO_HITL", confidence: result.confidence, citations: result.citations };
  }
  return { status: "AUTO_APPROVED", confidence: result.confidence, citations: result.citations };
}`,
          },
          {
            label: "Air-Gapped VPC Topology",
            language: "architecture",
            title: "air-gapped-vpc-flow",
            variant: "default",
            snippet: `[Air-Gapped Customer VPC (No Public Internet Egress)]
  |-- Ingestion: SAP CDC + SFTP CSV (UTF-8/Latin1 sanitize + Dead-Letter Quarantine)
  |              -> Canonical Ontology Tables (Watermarked Idempotent Upsert)
  |-- Inference: PrivateLink -> VPC-Hosted Endpoint (OpenAI Azure Private / Bedrock / vLLM)
  |              + Token-Bucket Rate Limiter + Priority Queue (Interactive > Batch)
  |              + Circuit Breaker -> Fallback to Smaller Model / Human Queue on 429
  |-- Governance: CMEK KMS Keys | Zero Data Retention | Immutable Audit Log -> Customer SIEM`,
          },
        ],
        callout: {
          type: "example",
          title: "Real-World AI FDE Eval Rule: Build the Customer Golden Set in Week 2",
          body: "Never trust generic public benchmarks (MMLU/HumanEval). Sit with 2 customer SMEs in Week 2 to label 100 real messy edge cases (scanned tables, contradictory ERP codes, out-of-policy claims). Run that golden suite in CI before every prompt or model update.",
        },
      },
    ],
    glossary: [
      {
        term: "ACL Pre-Filtering",
        definition:
          "Enforcing document-level user/group permissions inside the search index query BEFORE top-k ranking so unauthorized chunks never enter the prompt.",
      },
      {
        term: "CMEK (Customer-Managed Encryption Keys)",
        definition:
          "Enterprise compliance control where the customer retains KMS key custody and instant revocation rights over stored embeddings and logs.",
      },
      {
        term: "Customer Golden Eval Set",
        definition:
          "100–300 real, SME-labeled edge cases from the customer's actual ERP/EHR data used as a CI release gate.",
      },
      {
        term: "Watermarked Idempotent Upsert",
        definition:
          "Ingestion pattern keyed by `(source_system, natural_key, effective_ts)` that handles late-arriving mainframe CSV replays without duplicates.",
      },
    ],
    interviewScript:
      "Moving an enterprise GenAI pilot to production means solving the 85% around the model: first, I build a clean semantic/ontology layer with lineage and quarantine queues over dirty ERP/CSV sources. Second, I enforce strict ACL pre-filtering and private-VPC ZDR endpoints with customer-managed KMS keys so compliance signs off. Third, I partner with customer SMEs early to build a golden eval suite, route low-confidence or high-risk actions to HITL with citations, and add priority queuing plus model/rule fallbacks so 429 rate limits never stall critical operations.",
    interviewPitfalls: [
      "Dumping raw legacy CSVs straight into vector embeddings—relational joins, timestamps, and inventory math fail completely without structured ontology/SQL tools.",
      "Assuming public SaaS OpenAI/Anthropic endpoints are allowed in air-gapped or HIPAA VPC environments without PrivateLink/ZDR/BAA controls.",
      "Lacking a fallback plan when an LLM endpoint hits TPM rate limits during a customer month-end spike.",
    ],
    quickCheck: [
      {
        question:
          "A customer's nightly mainframe CSV dump arrives 3 hours late with duplicate rows and two modified historical invoice amounts. How should your FDE ingestion pipeline handle it?",
        options: [
          "Truncate the entire database and fail all user queries until fixed manually",
          "Run idempotent watermarked upserts keyed by `(source_system, natural_key, effective_ts)` with schema validation sending malformed rows to a replayable quarantine DLQ",
          "Embed the raw CSV rows directly into Pinecone",
          "Drop any row older than midnight",
        ],
        correctIndex: 1,
        explanation:
          "Enterprise legacy pipelines must tolerate late arrivals and replays idempotently while isolating poison rows in a replayable quarantine queue without halting healthy records.",
      },
      {
        question:
          "How should an FDE engineer gracefully handle LLM TPM/RPM rate-limit spikes (`429`) during peak enterprise claims processing?",
        options: [
          "Fail the entire claims UI with HTTP 500",
          "Separate interactive priority queues from async batch processing, enable prompt prefix caching, and configure bounded fallback to secondary private capacity or deterministic/HITL triage",
          "Disable rate limiting on the client",
          "Retry in a tight `while(true)` loop with zero delay",
        ],
        correctIndex: 1,
        explanation:
          "Priority isolation, prefix caching (cutting input token load), and graceful degradation to secondary capacity or human queues protect critical SLAs under burst load.",
      },
    ],
    linkedQuestionId: "fde-adv-openai-anthropic-enterprise-ai",
    references: [
      {
        label: "a16z — Enterprise AI & Forward Deployed Engineering",
        url: "https://a16z.com/trading-margin-for-moat-why-the-forward-deployed-engineer-is-the-hottest-job-in-startups/",
      },
      {
        label: "OpenAI Enterprise — Security, Privacy & Production Deployments",
        url: "https://openai.com/enterprise",
      },
      {
        label: "Anthropic Engineering — Building Effective Agents",
        url: "https://www.anthropic.com/engineering/building-effective-agents",
      },
    ],
  },
  {
    id: "lesson-fde-principal-productization",
    track: "fde",
    level: "advanced",
    order: 4,
    title:
      "Principal FDE Strategy: Escaping the Consulting Trap & The Two-Way Product Loop",
    subtitle:
      '"One customer, many capabilities" vs. Core Product\'s "one capability, many customers" — turning field hacks into platform leverage',
    readMinutes: 10,
    summary:
      "Every successful FDE organization hits a critical scaling crisis: after winning 10–20 marquee enterprise logos, FDEs end up maintaining 15 divergent bespoke forks, gross margins sink toward consulting-firm levels, and Core Product resents field requests. Principal FDEs design the Two-Way Product Loop that turns customer-site discoveries into reusable Core Platform primitives.",
    learningObjectives: [
      "Contrast FDE's 'one customer, many capabilities' discovery engine with Core Product's 'one capability, many customers' scaling engine",
      "Operate the Two-Way Product Loop using the Rule of 2–3 Customers before abstracting into Core Platform primitives",
      "Deflect bespoke C-suite/Sales 'one-off feature traps' with commercial gates and architectural reversibility",
      "Measure FDE organizational health by Product Leverage and Time-to-Value compression rather than billable customizations",
    ],
    intuition: {
      title: "FDEs Trade Margin Today ONLY to Discover Platform Moat Tomorrow",
      body: "As a16z explains, deploying FDEs deliberately trades short-term services margin for deep enterprise moat and product truth. If you never generalize field inventions back into Core Product—and never migrate Customer A off their bespoke fork onto the new core primitive—you didn't build a software company; you accidentally built a low-margin Accenture.",
    },
    keyTakeaways: [
      "Core Product builds 'one capability, many customers' (horizontal scale); FDE builds 'one customer, many capabilities' (vertical outcome discovery).",
      "The Rule of 2–3 Signals: Ship Customer A's concrete workaround cleanly inside an isolated extension boundary; generalize into Core Product only after Customers B and C exhibit the same underlying primitive need.",
      "Every Core graduation MUST include a deprecation path migrating Customer A's fork onto the core primitive—otherwise fork debt compounds forever.",
      "Say 'No' to bespoke Sales/C-suite traps by separating 'non-negotiable commercial workflow outcome' from 'unmaintainable implementation demand', offering configuration/extension hooks instead of core forks.",
    ],
    sections: [
      {
        heading: "1. The Two-Way Product Loop: Consulting Trap vs. Platform Leverage",
        body: "At Principal FDE / VP level, clearly contrast a healthy product-led FDE org against an unsustainable consulting trap:",
        table: {
          caption: "Diagnosing FDE Org Health",
          headers: ["Dimension", "The Consulting Trap (Fail)", "Principal Two-Way Product Loop (Win)"],
          rows: [
            [
              "Code Ownership",
              "14 customer repos/branches diverged from `main` with FDEs on permanent support rotation",
              "Core platform + versioned Extension SDK / declarative config; custom logic isolated at the edge",
            ],
            [
              "Abstraction Timing",
              "Either never generalize OR prematurely over-engineer a 'universal framework' for 1 client",
              "Ship Customer 1 cleanly -> validate pattern across Customers 2–3 -> graduate primitive to Core Product",
            ],
            [
              "Fork Retirement",
              "Bespoke customer scripts live forever even after Core ships a better native feature",
              "Mandatory graduation SLA: migrate early pilot accounts onto Core primitive within 1 quarter",
            ],
            [
              "Success KPIs",
              "Count of custom deployments or billable hours",
              "Deployment Lead Time compression (e.g., 8 wks -> 5 days), % reusable core adoption, gross margin",
            ],
          ],
        },
      },
      {
        heading: "2. Saying 'No' to Bespoke C-Suite & Enterprise Sales Traps",
        body: "How a Principal FDE handles 'A $4M prospect will sign Friday if we hardcode their proprietary legacy workflow directly into core':",
        steps: [
          "1. Validate the Commercial & Domain Truth: Separate the underlying business capability (e.g., multi-tier SOX approval rules) from the prospect's literal implementation demand (e.g., hardcoding their internal HR org-chart table).",
          "2. Enforce Architectural Boundaries (Two-Way vs. One-Way Door): Never let customer-specific quirks leak into core schemas or core APIs. Expose an authenticated Webhook / Policy Extension / Config DSL at the boundary.",
          "3. Apply the Productization Gate: Require either (a) clear 3-customer market repeatability for Core roadmap funding, OR (b) explicit time-boxed commercial pricing + sunset clause for true single-tenant edge adapters.",
          "4. Publish Shared FDE <-> Core RFCs: Pair one Staff FDE with one Core Staff Engineer each quarter as 'Graduation Captains' responsible for converting top field friction into durable platform SDKs.",
        ],
        codeTabs: [
          {
            label: "Anti-Pattern: Hardcoded Core Fork",
            language: "typescript",
            title: "core-fork-trap.ts",
            variant: "anti-pattern",
            snippet: `// CONSULTING TRAP: Customer-specific quirks hardcoded inside Core Platform!
export function evaluateApproval(tenantId: string, invoice: Invoice): boolean {
  if (tenantId === "acme-bank") {
    return invoice.amount < 5000 || invoice.legacySapFlag === "X9";
  } else if (tenantId === "globex-health") {
    return invoice.wardCode !== "ICU" && invoice.vpSigned;
  }
  // Every new logo adds fragile branches and breaks core upgrades!
  return invoice.amount < 1000;
}`,
          },
          {
            label: "Production: Core Extension SDK Primitive",
            language: "typescript",
            title: "approval-policy-sdk.ts",
            variant: "production",
            snippet: `// PRODUCTIZED CORE PRIMITIVE: Declarative extension boundary + versioned SDK
export interface ApprovalPolicyExtension {
  readonly policyVersion: string;
  evaluate(ctx: { tenantId: string; invoice: CanonicalInvoice }): Promise<{
    decision: "APPROVE" | "REQUIRE_ESCALATION";
    reasonCode: string;
  }>;
}

// Core engine stays 100% tenant-agnostic; field FDEs plug in isolated, testable adapters
export class CoreApprovalEngine {
  constructor(private readonly registry: Map<string, ApprovalPolicyExtension>) {}

  async run(tenantId: string, invoice: CanonicalInvoice) {
    const ext = this.registry.get(tenantId) ?? DEFAULT_POLICY;
    return ext.evaluate({ tenantId, invoice });
  }
}`,
          },
        ],
      },
    ],
    glossary: [
      {
        term: "Two-Way Product Loop",
        definition:
          "Operating model where FDEs discover real operational primitives in the field and Core Product generalizes them into reusable platform APIs.",
      },
      {
        term: "Rule of 2–3 Signals",
        definition:
          "Isolating Customer 1's solution at the edge and promoting it into Core Product only once Customers 2–3 confirm the same underlying primitive.",
      },
      {
        term: "Consulting Trap",
        definition:
          "Failure mode where an FDE org maintains dozens of divergent customer forks, collapsing software gross margins into services margins.",
      },
      {
        term: "Fork Graduation SLA",
        definition:
          "Commitment to migrate early pilot accounts off bespoke field scripts onto the newly shipped Core primitive within one quarter.",
      },
    ],
    interviewScript:
      "FDE teams exist to solve 'one customer, many capabilities' at high speed so Core Product learns what 'one capability, many customers' to build next. To avoid the consulting trap, I isolate customer-specific logic behind clean extension hooks instead of forking core, apply a 2-to-3 customer validation rule before promoting a pattern into the Core Platform, and require a migration plan retiring early customer workarounds once the core primitive lands—measuring success by how fast each subsequent enterprise deployment becomes.",
    interviewPitfalls: [
      "Celebrating 'we built 15 bespoke customer pipelines this quarter' without measuring reuse, maintenance load, or gross margin.",
      "Prematurely forcing Core Product to build a generic abstraction after hearing a quirk from only 1 customer.",
      "Saying 'no' bluntly to Sales or a customer VP without offering a modular extension path or phased milestone.",
    ],
    quickCheck: [
      {
        question:
          "After deploying a custom SAP reconciliation script for Customer A, what is the Principal FDE rule before asking Core Product to build a generic platform feature?",
        options: [
          "Immediately rewrite Core Product for Customer A alone",
          "Wait until 2–3 customers reveal the same underlying primitive pattern, design the Core API together with Core Product, and schedule Customer A's migration off the bespoke script",
          "Copy-paste the script into 10 customer branches",
          "Hand the custom script to Customer Support with no docs",
        ],
        correctIndex: 1,
        explanation:
          "Waiting for 2–3 customer signals prevents premature wrong abstractions, while graduating and deprecating the early custom fork keeps gross margin and codebase maintainability healthy.",
      },
      {
        question:
          "Which metric best proves that an FDE organization is creating compounding platform leverage rather than acting as a consulting shop?",
        options: [
          "Total custom lines of Python written per customer",
          "Steadily decreasing Time-to-Value for Customer N+1 alongside high Core primitive adoption and shrinking bespoke fork maintenance hours",
          "Number of FDEs permanently embedded on a single account after 18 months",
          "Total support tickets filed per customer",
        ],
        correctIndex: 1,
        explanation:
          "True FDE leverage shows up when each new customer deploys dramatically faster using productized Core primitives rather than needing permanent custom engineering headcount.",
      },
    ],
    linkedQuestionId: "fde-adv-rfc-productization-vs-consulting",
    references: [
      {
        label: "a16z — Trading Margin for Moat: FDE Economics & Productization",
        url: "https://a16z.com/trading-margin-for-moat-why-the-forward-deployed-engineer-is-the-hottest-job-in-startups/",
      },
      {
        label: "The Pragmatic Engineer — How Palantir & AI Labs Run FDE Teams",
        url: "https://newsletter.pragmaticengineer.com/",
      },
    ],
  },
];
