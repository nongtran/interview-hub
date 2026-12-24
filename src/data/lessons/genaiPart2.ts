import type { Lesson } from "../lessons";

export const GENAI_LESSONS_PART_2: Lesson[] = [
  // ===================== LESSON 5 =====================
  {
    id: "lesson-genai-rag-ingestion-chunking",
    track: "genai",
    level: "intermediate",
    category: "RAG Pipeline",
    order: 5,
    title: "RAG, Document Ingestion & Chunking",
    subtitle:
      "Spring AI ETL pipeline, chunking trade-offs, incremental idempotent indexing, RetrievalAugmentationAdvisor, query rewriting, and reranking",
    readMinutes: 12,
    summary:
      "Most 'bad RAG' systems do not suffer from a weak LLM—they suffer from broken ingestion, naive fixed-size chunking that slices tables and headings in half, stale deleted documents, and unranked noisy context. Mastering both the Offline ETL Ingestion Plane and the Online Advanced RAG Query Plane separates toy demos from enterprise knowledge systems.",
    learningObjectives: [
      "Architect Spring AI's ETL pipeline (`DocumentReader` -> `DocumentTransformer` -> `DocumentWriter`) with deterministic content hashing for idempotent updates and deletes.",
      "Compare fixed-token, recursive structural, semantic, and parent-child (small-to-big) chunking strategies and size overlap scientifically.",
      "Upgrade from basic `QuestionAnswerAdvisor` to modular `RetrievalAugmentationAdvisor` with query rewriting, multi-query expansion, and cross-encoder reranking.",
      "Prevent RAG hallucinations via strict grounding prompts, explicit 'I don't know' abstention, and verifiable chunk-ID citations.",
    ],
    intuition: {
      title: "RAG Is 80% Search & Data Engineering, 20% LLM Generation",
      body: "An LLM is only as accurate as the top 3–5 chunks placed in front of it. If your PDF parser scrambles a pricing table, your chunker splits a policy exception away from its rule, or your index still serves a deleted 2023 document, even the smartest frontier model will confidently hallucinate.",
    },
    keyTakeaways: [
      "Split RAG into two decoupled planes: an Offline Incremental ETL pipeline (change detection, parsing, chunking, metadata enrichment, upsert/tombstone delete) and a low-latency Online Query pipeline.",
      "Parent-Child (Small-to-Big) chunking solves the core retrieval tension: embed small 200–300 token child chunks for sharp vector precision, then expand to their 1,000-token parent section before sending to the LLM for rich context.",
      "Use a two-stage retrieve-then-rerank funnel: recall top 25–40 candidates cheaply via Hybrid Search, then score them with a Cross-Encoder reranker (e.g., Cohere Rerank / BGE Reranker) to pass only the top 5 highest-signal chunks.",
      "Always store `sourceId`, `contentHash`, `updatedAt`, and `accessRole` in chunk metadata so updated documents replace old chunks cleanly instead of creating duplicate ghost versions.",
    ],
    sections: [
      {
        heading: "1. Chunking Strategies Compared",
        body: "Chunk size is a direct precision-vs-context trade-off. Chunks that are too large blur multiple topics into one noisy vector; chunks that are too small lose pronouns, headings, and surrounding conditions.",
        table: {
          caption: "Production Chunking Strategy Matrix",
          headers: ["Strategy", "How It Splits", "Pros", "Cons / Best Fit"],
          rows: [
            [
              "Fixed-Token (`TokenTextSplitter`)",
              "Splits every N tokens (e.g., 400) with 10–15% overlap",
              "Fast, predictable, built into Spring AI",
              "Cuts mid-paragraph/table; best as baseline for plain prose",
            ],
            [
              "Structure-Aware / Recursive",
              "Splits on Markdown headers (`#`, `##`), HTML tags, paragraphs, then sentences",
              "Preserves sections, code blocks, and tables; injects heading breadcrumb into each chunk",
              "Requires format-specific parsers (Markdown, PDF layout, AST for code)",
            ],
            [
              "Parent-Child (Small-to-Big)",
              "Indexes small child chunks (200 tok) linked to larger parent block (1,000 tok)",
              "Sharp vector match precision + complete surrounding context for generation",
              "Requires parent store lookup (Postgres table) after vector hit",
            ],
            [
              "Contextual Retrieval",
              "Prepends a short LLM-generated 1–2 sentence doc summary to each chunk before embedding",
              "Eliminates orphan chunks ('Revenue grew 3%' -> 'ACME Q3 2026 Revenue grew 3%')",
              "Extra one-time offline ingestion cost (mitigated via prompt caching)",
            ],
          ],
        },
      },
      {
        heading: "2. Idempotent Spring AI ETL Ingestion Pipeline",
        body: "A classic production bug is re-ingesting an edited Wiki page and leaving the old chunks in `pgvector`, causing the LLM to contradict itself. Hash each source document, delete stale chunks by `sourceId` inside a transaction (or mark tombstones), enrich metadata, and batch-write new chunks.",
        code: {
          language: "java",
          title: "Incremental Spring AI ETL Pipeline with Metadata Enrichment",
          snippet: `@Service
public class DocumentIngestionPipeline {

  private final VectorStore vectorStore;
  private final TokenTextSplitter splitter;

  public DocumentIngestionPipeline(VectorStore vectorStore) {
    this.vectorStore = vectorStore;
    this.splitter = TokenTextSplitter.builder()
        .withChunkSize(450)
        .withMinChunkSizeChars(150)
        .withKeepSeparator(true)
        .build();
  }

  public void ingestPdf(Resource pdfResource, String sourceId, String tenantId, String role) {
    // 1. EXTRACT: Parse PDF into page-level Documents
    PagePdfDocumentReader reader = new PagePdfDocumentReader(pdfResource);
    List<Document> rawDocs = reader.get();

    // 2. TRANSFORM: Split + stamp deterministic metadata & breadcrumb context
    List<Document> chunks = splitter.apply(rawDocs);
    for (int i = 0; i < chunks.size(); i++) {
      Document chunk = chunks.get(i);
      chunk.getMetadata().putAll(Map.of(
          "sourceId", sourceId,
          "tenantId", tenantId,
          "accessRole", role,
          "chunkIndex", i,
          "ingestedAt", Instant.now().toString()
      ));
    }

    // 3. LOAD (Idempotent): Remove previous version's chunks before writing new ones
    Filter.Expression staleFilter = new FilterExpressionBuilder()
        .eq("sourceId", sourceId).build();
    vectorStore.delete(staleFilter);
    vectorStore.add(chunks); // Batches embedding calls under the hood
  }
}`,
        },
      },
      {
        heading: "3. Modular Advanced RAG with RetrievalAugmentationAdvisor",
        body: "Simple `QuestionAnswerAdvisor` embeds the raw user message directly—which fails on conversational follow-ups like 'What about for enterprise tier?' (zero standalone meaning!). Spring AI's modular `RetrievalAugmentationAdvisor` chains pre-retrieval Query Transformation (rewriting conversational follow-ups into standalone search queries), filtered retrieval, post-retrieval reranking, and empty-context abstention.",
        code: {
          language: "java",
          title: "Modular RetrievalAugmentationAdvisor with Query Rewriting & Abstention",
          snippet: `@Bean
Advisor enterpriseRagAdvisor(ChatClient.Builder rewriteBuilder, VectorStore vectorStore) {
  return RetrievalAugmentationAdvisor.builder()
      // 1. Pre-Retrieval: Rewrite vague follow-up into standalone search query
      .queryTransformers(RewriteQueryTransformer.builder()
          .chatClientBuilder(rewriteBuilder)
          .build())
      // 2. Retrieval: Pull top-20 candidates with similarity threshold
      .documentRetriever(VectorStoreDocumentRetriever.builder()
          .vectorStore(vectorStore)
          .similarityThreshold(0.70)
          .topK(20)
          .build())
      // 3. Post-Retrieval: Cross-encoder rerank -> keep top 5 highest-signal chunks
      .documentPostProcessors(new CrossEncoderRerankPostProcessor(5))
      // 4. Generation Guard: Refuse to hallucinate when no grounded docs match
      .queryAugmenter(ContextualQueryAugmenter.builder()
          .allowEmptyContext(false)
          .build())
      .build();
}`,
        },
        callout: {
          type: "example",
          title: "Why Two-Stage Retrieve + Cross-Encoder Rerank Works So Well",
          body: "Bi-encoder embeddings encode query and chunk independently (fast O(log N) lookup, slightly lower nuance). A Cross-Encoder reads `[query + chunk]` jointly through full self-attention—far too slow for 1M docs, but takes only ~40ms on the top 20 candidates and routinely lifts top-5 precision by 15–30%.",
        },
      },
    ],
    glossary: [
      {
        term: "RAG (Retrieval-Augmented Generation)",
        definition: "Architecture that retrieves fresh, permissioned domain chunks at query time and grounds LLM generation in them.",
      },
      {
        term: "Parent-Child Chunking",
        definition: "Indexing small chunks for precise vector search while returning their larger parent section to the LLM for complete context.",
      },
      {
        term: "Cross-Encoder Reranker",
        definition: "Second-stage scoring model that jointly attends over `(query, candidate_chunk)` pairs to sort top-K retrieval hits accurately.",
      },
      {
        term: "ContextualQueryAugmenter",
        definition: "Spring AI component that merges retrieved documents into the prompt and handles empty-context abstention cleanly.",
      },
    ],
    interviewScript:
      "I architect RAG as two decoupled planes. Offline, an idempotent Spring AI ETL pipeline parses layout-preserving structure, applies parent-child or header-aware chunking with metadata breadcrumbs, and atomically replaces stale chunks by `sourceId`. Online, I use `RetrievalAugmentationAdvisor` to rewrite conversational follow-ups into standalone queries, run tenant-filtered hybrid search to fetch top-20 candidates, rerank down to top-5 with a cross-encoder, and enforce strict grounding with `allowEmptyContext(false)` and chunk-ID citations.",
    interviewPitfalls: [
      "Embedding raw follow-up messages like 'Does that apply in Europe?' without a query-rewriting step—producing garbage vector hits.",
      "Appending updated documents to `VectorStore` without deleting prior chunks for that `sourceId`, causing conflicting policy answers.",
      "Passing 20 unranked chunks straight into the LLM prompt, inflating latency and triggering 'lost-in-the-middle' hallucinations.",
    ],
    quickCheck: [
      {
        question:
          "A user asks 'What is the SLA for Pro tier?' and then follows up with 'How much does it cost?'. Naive vector retrieval for the second question returns irrelevant billing docs. Which RAG stage fixes this?",
        options: [
          "Increasing `TokenTextSplitter` chunk size to 2,000 tokens",
          "Pre-retrieval Query Transformation (`RewriteQueryTransformer`) using conversation history to rewrite the query into 'What is the pricing cost of the Pro tier?'",
          "Raising LLM temperature to 0.8",
          "Switching from Cosine to L2 distance",
        ],
        correctIndex: 1,
        explanation:
          "Standalone query rewriting resolves pronouns ('it') from chat history before embedding, ensuring the vector store searches for the actual subject.",
      },
      {
        question:
          "Why is Parent-Child (Small-to-Big) chunking preferred over a single large 1,500-token chunk size?",
        options: [
          "Small chunks compress 10x better in PostgreSQL",
          "Small child chunks give sharper, higher-precision vector similarity matches, while fetching their larger parent section preserves surrounding context for the LLM",
          "LLMs cannot read chunks larger than 300 tokens",
          "Parent-Child chunking eliminates the need for embeddings",
        ],
        correctIndex: 1,
        explanation:
          "Large chunks average too many topics into one embedding vector (hurting recall), while small chunks alone can lack context—Parent-Child gets the best of both.",
      },
    ],
    linkedQuestionId: "genai-int-rag-ingestion-chunking",
    references: [
      {
        label: "Spring AI — ETL Pipeline & Retrieval Augmentation",
        url: "https://docs.spring.io/spring-ai/reference/api/etl-pipeline.html",
      },
      {
        label: "Anthropic — Contextual Retrieval Engineering Guide",
        url: "https://www.anthropic.com/news/contextual-retrieval",
      },
    ],
  },

  // ===================== LESSON 6 =====================
  {
    id: "lesson-genai-memory-tools-mcp",
    track: "genai",
    level: "advanced",
    category: "Stateful & Tools",
    order: 6,
    title: "Chat Memory, Tool Calling & MCP",
    subtitle:
      "Durable JdbcChatMemoryRepository, declarative @Tool & ToolContext security, and Spring AI Model Context Protocol (MCP) Client/Server",
    readMinutes: 12,
    summary:
      "Stateless Q&A bots quickly hit a ceiling. Real enterprise AI assistants remember multi-turn conversations across pod restarts, invoke live internal Java services via type-safe Tool Calling, and connect to dozens of external systems cleanly via the open Model Context Protocol (MCP)—without ever letting the LLM forge user identities or bloat its context window.",
    learningObjectives: [
      "Architect multi-tier chat memory in Spring AI (`MessageWindowChatMemory` + `JdbcChatMemoryRepository` in PostgreSQL) with strict `CONVERSATION_ID` and tenant isolation.",
      "Implement declarative Spring AI 1.0+ `@Tool` / `@ToolParam` methods and explain the full Model <-> Application tool execution loop.",
      "Prevent IDOR / privilege escalation in tool calling by injecting authenticated identity via `ToolContext` instead of LLM-supplied parameters.",
      "Integrate external capabilities via Spring AI MCP Client (`SyncMcpToolCallbackProvider`) and expose internal APIs via Spring AI MCP Server over stdio or Streamable HTTP.",
    ],
    intuition: {
      title: "The LLM Never Executes Your Code—It Emits a Structured Request for Your App to Authorize and Run",
      body: "Tool calling is a controlled handshake: your Spring Boot app sends JSON tool schemas to the LLM, the LLM pauses generation and returns `{tool: 'getOrderStatus', args: {orderId: 'ORD-42'}}`, YOUR server validates permissions and executes the Java method, and then sends the observation back to the LLM to synthesize the final answer. MCP standardizes that exact handshake across any language or vendor.",
    },
    keyTakeaways: [
      "Never use `InMemoryChatMemoryRepository` in production—pod restarts and load-balanced horizontal scaling lose conversation state. Back `MessageWindowChatMemory` with `JdbcChatMemoryRepository` (PostgreSQL) or Redis, and pair with summarization for long sessions.",
      "In Spring AI 1.0 GA, annotate Java service methods with `@Tool(description = ...)` and `@ToolParam(description = ...)`—clear descriptions act as the prompt that determines tool selection accuracy.",
      "SECURITY INVARIANT: Never accept `userId` or `tenantId` as an LLM-controlled `@ToolParam`. Pass authenticated principal claims through Spring AI's `ToolContext` (invisible to the LLM) so prompt injection cannot read another user's records.",
      "MCP (Model Context Protocol) replaces N×M bespoke tool wrappers with JSON-RPC primitives (Tools, Resources, Prompts) over stdio (local CLI/IDE) or Streamable HTTP (remote enterprise services).",
    ],
    sections: [
      {
        heading: "1. Production Chat Memory Architecture (Window + Persistence)",
        body: "Chat memory must balance coherence against token budget. Keeping every message forever hits context limits and explodes input costs; `MessageWindowChatMemory` retains the last N messages (e.g., 10–20) in `JdbcChatMemoryRepository` keyed by a server-verified `conversationId`.",
        table: {
          caption: "Memory Tiers for Production Spring AI Assistants",
          headers: ["Memory Tier", "Backing Store", "What It Holds", "Key Trade-Off"],
          rows: [
            [
              "Short-Term Sliding Window",
              "PostgreSQL (`JdbcChatMemoryRepository`) or Redis",
              "Last N user/assistant turns per `CONVERSATION_ID`",
              "Bounded token cost; older details drop off unless summarized",
            ],
            [
              "Rolling Summary Memory",
              "PostgreSQL + async background summarizer",
              "Compressed summary of turns 1..(N-10) + verbatim recent turns",
              "Preserves long-session context; must keep exact IDs/constraints verbatim",
            ],
            [
              "Long-Term Semantic Memory",
              "`PgVectorStore` scoped by `userId` / `tenantId`",
              "Extracted user preferences, past resolutions, domain facts",
              "Requires TTL, decay/correction, and GDPR right-to-delete support",
            ],
          ],
        },
      },
      {
        heading: "2. Secure Declarative `@Tool` Calling with `ToolContext`",
        body: "Notice how `orderId` comes from the LLM (`@ToolParam`), while `tenantId` and `userId` come strictly from server-side `ToolContext` populated from Spring Security's `SecurityContextHolder`—making cross-tenant prompt injection impossible at the tool layer.",
        code: {
          language: "java",
          title: "Spring AI 1.0+ @Tool with Server-Enforced ToolContext Identity",
          snippet: `@Component
public class OrderTools {

  private final OrderRepository orderRepo;

  public OrderTools(OrderRepository orderRepo) {
    this.orderRepo = orderRepo;
  }

  @Tool(description = "Look up delivery status and carrier tracking for a customer's order ID.")
  public OrderStatusDto getOrderStatus(
      @ToolParam(description = "Order identifier, e.g. ORD-94821") String orderId,
      ToolContext toolContext) {

    // Server-verified identity — NEVER accepted from LLM arguments!
    String tenantId = (String) toolContext.getContext().get("tenantId");
    String userId   = (String) toolContext.getContext().get("userId");

    return orderRepo.findByOrderIdAndTenantIdAndOwnerId(orderId, tenantId, userId)
        .map(OrderStatusDto::from)
        .orElseThrow(() -> new ToolExecutionException(
            "Order " + orderId + " not found for current user."));
  }
}

// Invocation in ChatService:
public String chat(String conversationId, String message, AuthUser user) {
  return chatClient.prompt()
      .user(message)
      .tools(orderTools)
      .toolContext(Map.of("tenantId", user.tenantId(), "userId", user.id()))
      .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversationId))
      .call()
      .content();
}`,
        },
        callout: {
          type: "warning",
          title: "Return Concise, Actionable Errors & Compact DTOs from Tools",
          body: "Never return a 50-field JPA entity or raw stack trace from a `@Tool` method. Return a lean Java `record` DTO (only fields the LLM needs) and clear error messages so the model can self-correct without bloating context tokens.",
        },
      },
      {
        heading: "3. Model Context Protocol (MCP) in Spring AI",
        body: "Instead of writing custom Java connectors for Jira, GitHub, Slack, and internal microservices, Spring AI provides first-class MCP Client (`spring-ai-starter-mcp-client`) and MCP Server (`spring-ai-starter-mcp-server-webmvc`) starters. Discovered MCP tools automatically register via `ToolCallbackProvider` and plug directly into `ChatClient.defaultToolCallbacks(...)`.",
        code: {
          language: "yaml",
          title: "application.yml — Spring AI MCP Client Connecting via Streamable HTTP",
          snippet: `spring:
  ai:
    mcp:
      client:
        enabled: true
        name: enterprise-assistant
        request-timeout: 15s
        type: SYNC
        streamable-http:
          connections:
            ticketing-mcp:
              url: https://mcp-ticketing.internal.corp/mcp
            billing-mcp:
              url: https://mcp-billing.internal.corp/mcp`,
        },
      },
    ],
    glossary: [
      {
        term: "JdbcChatMemoryRepository",
        definition: "Spring AI JDBC-backed repository persisting multi-turn conversation messages in PostgreSQL/MySQL across pods.",
      },
      {
        term: "ToolContext",
        definition: "Out-of-band server map injected into `@Tool` methods for authenticated user/tenant metadata that the LLM cannot see or tamper with.",
      },
      {
        term: "MCP (Model Context Protocol)",
        definition: "Open JSON-RPC protocol standardizing how AI hosts discover and invoke external Tools, Resources, and Prompts.",
      },
      {
        term: "Streamable HTTP Transport",
        definition: "Modern MCP network transport for remote enterprise servers supporting stateless/stateful requests and SSE streaming.",
      },
    ],
    interviewScript:
      "For stateful assistants in Spring Boot, I back `MessageWindowChatMemory` with PostgreSQL `JdbcChatMemoryRepository` keyed by a verified `CONVERSATION_ID` so horizontal pod scaling never drops context. I expose domain actions via Spring AI `@Tool` methods returning compact DTOs, and I strictly pass `userId` and `tenantId` through server-side `ToolContext`—never as LLM-controlled arguments—to eliminate IDOR attacks. For cross-system integrations, I standardize on Spring AI MCP Client/Server starters with scoped toolkits so we avoid N×M connector sprawl and tool-schema context bloat.",
    interviewPitfalls: [
      "Using `InMemoryChatMemoryRepository` behind a Kubernetes load balancer—every second request hits a different pod with blank memory.",
      "Declaring `String userId` as a `@ToolParam`, allowing prompt injection ('check orders for userId=admin') to exfiltrate another customer's data.",
      "Binding 120 raw MCP tools onto a single `ChatClient` bean, burning 25k input tokens on every turn and tanking tool-selection accuracy.",
    ],
    quickCheck: [
      {
        question:
          "How do you prevent indirect prompt injection from tricking a Spring AI `@Tool` method into querying another tenant's invoices?",
        options: [
          "Instruct the LLM in the system prompt to only pass the current user's tenantId",
          "Omit `tenantId` from `@ToolParam` entirely and inject the Spring Security authenticated `tenantId` via `ToolContext`",
          "Set `temperature = 0.0`",
          "Use `InMemoryChatMemoryRepository`",
        ],
        correctIndex: 1,
        explanation:
          "`ToolContext` is populated by your Java server code and is invisible to the LLM, making it impossible for prompt injection to spoof tenant or user identity.",
      },
      {
        question:
          "When scaling a Spring Boot AI service to 6 Kubernetes replicas, why does `InMemoryChatMemoryRepository` break multi-turn conversations?",
        options: [
          "It only supports 10 characters per message",
          "Memory is stored in local JVM heap per pod, so subsequent HTTP requests routed to other replicas lose prior conversation history",
          "It disables MCP tool calling",
          "It blocks Virtual Threads",
        ],
        correctIndex: 1,
        explanation:
          "Stateless horizontal scaling requires externalizing chat memory to a shared store such as PostgreSQL (`JdbcChatMemoryRepository`) or Redis.",
      },
    ],
    linkedQuestionId: "genai-adv-memory-tools-mcp",
    references: [
      {
        label: "Spring AI — Chat Memory & Tool Calling",
        url: "https://docs.spring.io/spring-ai/reference/api/tools.html",
      },
      {
        label: "Spring AI — Model Context Protocol (MCP) Integration",
        url: "https://docs.spring.io/spring-ai/reference/api/mcp/mcp-overview.html",
      },
    ],
  },

  // ===================== LESSON 7 =====================
  {
    id: "lesson-genai-agents-workflows",
    track: "genai",
    level: "advanced",
    category: "Agentic Systems",
    order: 7,
    title: "AI Agents & Agentic Workflows",
    subtitle:
      "Deterministic Spring AI workflows (Chaining, Routing, Parallelization, Evaluator-Optimizer) vs. bounded autonomous ReAct loops",
    readMinutes: 11,
    summary:
      "Adding 'multi-agent' complexity where a deterministic workflow suffices is the #1 architectural mistake in modern GenAI systems. Spring AI's `ChatClient` combined with Java 21 Virtual Threads and `CompletableFuture` makes composing deterministic agentic workflows clean, fast, and testable—reserving open-ended autonomous loops strictly for unpredictable tasks wrapped in hard step, token, and HITL budgets.",
    learningObjectives: [
      "Decide objectively between a single Augmented LLM call, a deterministic Agentic Workflow, and an autonomous ReAct Agent using compounding reliability math.",
      "Implement Anthropic's 5 core agentic workflows (Chaining, Routing, Parallelization, Orchestrator-Workers, Evaluator-Optimizer) cleanly in Java 21 + Spring AI.",
      "Engineer bounded autonomous loops with `maxSteps`, token budgets, per-tool timeouts, idempotency keys, and Human-in-the-Loop (HITL) approval gates.",
      "Avoid runaway cost, infinite critique oscillation, and partial-failure inconsistency in multi-step LLM pipelines.",
    ],
    intuition: {
      title: "Keep Control Flow in Java Code Whenever You Know the Shape of the Task",
      body: "If each autonomous LLM step is 93% reliable, an unverified 10-step agent succeeds only `0.93^10 ≈ 48%` of the time—while multiplying latency and token cost by 10x. Putting branching, retries, and fan-out in deterministic Java code (and using the LLM only for the reasoning/synthesis step inside each node) gives you predictable SLAs and unit-testable state transitions.",
    },
    keyTakeaways: [
      "Escalation ladder: Single `ChatClient` call (with RAG/tools) -> Deterministic Workflow (Chain / Route / Parallel / Evaluator-Optimizer) -> Bounded Autonomous Agent ONLY when step count and order cannot be known upfront.",
      "Parallelization in Java 21 is effortless: fan out independent LLM calls (e.g., draft answer + policy check + entity extraction) on Virtual Threads via `CompletableFuture.allOf(...)` to cut wall-clock latency to `max(t_i)` instead of `sum(t_i)`.",
      "Evaluator-Optimizer loops (Generator `ChatClient` + Critic `ChatClient` or deterministic compiler/SQL checker) must enforce a strict `maxIterations` (e.g., 2–3) to prevent oscillation loops.",
      "Every autonomous or write-capable agent step needs: (1) hard step & token budget, (2) idempotency keys on mutating tools, (3) durable state checkpoints, and (4) HITL approval before irreversible external actions.",
    ],
    sections: [
      {
        heading: "1. Choosing the Right Pattern in Spring AI",
        body: "Use this decision matrix to defend your architecture in Senior/Staff interviews rather than defaulting to heavy multi-agent frameworks:",
        table: {
          caption: "Agentic Workflow vs. Autonomous Agent Selection Matrix (Java / Spring AI)",
          headers: ["Pattern", "Spring Boot / Java Primitive", "Ideal Use Case", "Guardrail Required"],
          rows: [
            [
              "Prompt Chaining",
              "Sequential service methods + typed Java records between steps",
              "Extract claims -> verify against DB -> draft customer email",
              "Deterministic schema/business gate between every link",
            ],
            [
              "Routing",
              "Fast `ChatClient` returning an `enum Route` -> Java `switch`",
              "Billing vs. Tech Support vs. Refund specialist prompts & models",
              "Fallback `UNKNOWN` branch + confidence threshold",
            ],
            [
              "Parallelization",
              "Java 21 Virtual Threads + `CompletableFuture.allOf`",
              "Sectioning (multi-doc review) or Voting (safety + main reply)",
              "Bounded `Semaphore` concurrency limit to respect upstream RPM",
            ],
            [
              "Evaluator-Optimizer",
              "Bounded `for` loop (`maxRetries = 3`) with Generator + Critic/Verifier",
              "SQL/JPQL generation checked by `EXPLAIN` or JSON/policy refinement",
              "Hard iteration cap + deterministic verifier preferred over LLM critic",
            ],
            [
              "Bounded ReAct Agent",
              "Spring AI `ChatClient` with manual tool loop or Orchestrator-Workers",
              "Open-ended incident root-cause investigation across logs/metrics/code",
              "Max steps, token/cost cap, wall-clock deadline, HITL for writes",
            ],
          ],
        },
      },
      {
        heading: "2. Implementing Routing + Parallel Fan-Out + Evaluator-Optimizer in Java 21",
        body: "You do not need an opaque black-box agent framework to build sophisticated agentic workflows in Spring Boot. Composing focused `ChatClient` calls with Java 21 records and Virtual Threads keeps control flow explicit, observable, and easy to debug.",
        code: {
          language: "java",
          title: "Bounded Evaluator-Optimizer Workflow with Spring AI ChatClient",
          snippet: `public record DraftAndCritique(String sqlQuery, boolean approved, String feedback) {}

@Service
public class SqlGeneratorWorkflow {

  private final ChatClient generatorClient;
  private final ChatClient evaluatorClient;
  private final SqlExplainValidator explainValidator; // Deterministic Postgres EXPLAIN check

  public String generateVerifiedSql(String businessQuestion, String schemaDdl) {
    String feedback = "None";
    String latestSql = "";

    for (int attempt = 1; attempt <= 3; attempt++) {
      latestSql = generatorClient.prompt()
          .user("""
              Schema: %s
              Question: %s
              Previous feedback to fix: %s
              Return ONLY a read-only SELECT SQL query.
              """.formatted(schemaDdl, businessQuestion, feedback))
          .call()
          .content();

      // 1. Deterministic verifier FIRST (fast, zero tokens, 100% accurate syntax/plan)
      ValidationResult dbCheck = explainValidator.dryRunExplain(latestSql);
      if (!dbCheck.valid()) {
        feedback = "PostgreSQL EXPLAIN error: " + dbCheck.errorMessage();
        continue;
      }

      // 2. Semantic Critic SECOND (checks whether SQL actually answers the question)
      DraftAndCritique verdict = evaluatorClient.prompt()
          .user("Question: %s\nSQL: %s\nDoes this accurately answer the question?"
              .formatted(businessQuestion, latestSql))
          .call()
          .entity(DraftAndCritique.class);

      if (verdict.approved()) {
        return latestSql;
      }
      feedback = verdict.feedback();
    }
    throw new WorkflowExhaustedException("Failed to produce verified SQL after 3 attempts");
  }
}`,
        },
      },
      {
        heading: "3. Controlling Autonomous Loops & Human-in-the-Loop (HITL)",
        body: "When an agent genuinely needs open-ended tool discovery, disable blind unbounded execution and manage the loop explicitly (in Spring AI, set `internalToolExecutionEnabled(false)` on `ToolCallingChatOptions` when you need custom step budgets, policy checks, or HITL suspension between tool calls).",
        steps: [
          "1. Bound Every Dimension: enforce `maxSteps <= 8`, `maxTotalTokens <= 30_000`, and `deadline <= 30s` per run.",
          "2. Inspect Before Executing Writes: intercept tool calls in Java; auto-execute read-only tools, but pause and persist a `PENDING_APPROVAL` DB state for mutating tools (refunds, ticket closes, prod changes).",
          "3. Enforce Idempotency Keys: attach a deterministic `(runId, stepIndex)` idempotency key to every side-effecting tool call so retries after crashes never double-charge or double-send.",
          "4. Compact Observations: truncate or summarize large tool outputs before appending back into conversation history.",
        ],
        callout: {
          type: "tip",
          title: "Use `internalToolExecutionEnabled(false)` for Full Loop Control",
          body: "By default, Spring AI's `ChatModel` executes `@Tool` calls internally in a loop until the model stops requesting tools. Setting `ToolCallingChatOptions.builder().internalToolExecutionEnabled(false).build()` hands control of the tool-execution loop back to your Java service so you can enforce step caps, pause for human approval, and checkpoint state to PostgreSQL between turns.",
        },
      },
    ],
    glossary: [
      {
        term: "Agentic Workflow",
        definition: "Multi-step LLM pipeline where deterministic application code orchestrates routing, parallelism, and verification.",
      },
      {
        term: "ReAct Loop",
        definition: "Reason -> Act (Tool Call) -> Observe iterative loop where the LLM dynamically decides its next action.",
      },
      {
        term: "Evaluator-Optimizer",
        definition: "Bounded generate-and-critique loop pairing a generator LLM with a deterministic verifier or critic LLM.",
      },
      {
        term: "HITL (Human-in-the-Loop)",
        definition: "Durable pause-and-resume gate requiring explicit human confirmation before high-impact agent actions execute.",
      },
    ],
    interviewScript:
      "I follow a strict simplicity ladder in Spring Boot: I start with an augmented `ChatClient` call, graduate to deterministic workflows—Routing, Virtual-Thread Parallelization, or a bounded Evaluator-Optimizer with deterministic verifiers—and only use an open-ended ReAct loop when the step sequence is truly unpredictable. For autonomous or mutating agents, I disable internal auto-looping (`internalToolExecutionEnabled(false)`), enforce hard step/token/timeout budgets, checkpoint state to Postgres for HITL approvals, and attach idempotency keys to every write tool.",
    interviewPitfalls: [
      "Building a 4-agent autonomous swarm for a predictable 3-step pipeline (Extract -> Validate -> Format), tripling latency and cutting reliability in half.",
      "Using an LLM critic alone to verify SQL or code when a deterministic `EXPLAIN` or compiler check is faster, cheaper, and 100% exact.",
      "Leaving Spring AI's automatic tool execution loop unbounded with mutating write tools—one hallucinated retry loop can spam external APIs or drain budgets.",
    ],
    quickCheck: [
      {
        question:
          "You need a Spring Boot service to generate a PostgreSQL report query from natural language, verify it is valid read-only SQL, and refine it if invalid. Which architecture is best?",
        options: [
          "An unbounded 5-agent autonomous debate swarm",
          "A bounded Evaluator-Optimizer workflow (max 3 attempts) pairing a generator `ChatClient` with a deterministic PostgreSQL `EXPLAIN` validator before returning",
          "A single zero-shot prompt at temperature 0.9 with no validation",
          "Embedding the entire database rows into pgvector",
        ],
        correctIndex: 1,
        explanation:
          "A bounded Evaluator-Optimizer with a deterministic `EXPLAIN` verifier catches 100% of syntax/schema errors cheaply and guarantees bounded latency and cost.",
      },
      {
        question:
          "Why would a Staff engineer set `internalToolExecutionEnabled(false)` on Spring AI's `ToolCallingChatOptions` for a financial refund agent?",
        options: [
          "To disable `@Tool` annotations completely",
          "To take explicit application-level control of the tool loop—enforcing max steps, persisting checkpoints, and pausing for Human-in-the-Loop approval before executing mutating refund tools",
          "Because `ChatClient` cannot call more than 1 tool otherwise",
          "To make the LLM run inside the JVM",
        ],
        correctIndex: 1,
        explanation:
          "User-controlled tool execution lets your Spring service inspect every requested tool call, enforce policy/budget limits, and suspend for human approval before executing side effects.",
      },
    ],
    linkedQuestionId: "genai-adv-agents-workflows",
    references: [
      {
        label: "Spring AI — Building Effective Agents in Java",
        url: "https://spring.io/blog/2025/01/21/spring-ai-agentic-patterns",
      },
      {
        label: "Anthropic — Building Effective Agents",
        url: "https://www.anthropic.com/engineering/building-effective-agents",
      },
    ],
  },

  // ===================== LESSON 8 =====================
  {
    id: "lesson-genai-security-evals-obs",
    track: "genai",
    level: "advanced",
    category: "Production AI",
    order: 8,
    title: "AI Security, Evaluation & Observability",
    subtitle:
      "OWASP LLM Top 10 defenses, PII redaction, Spring AI Evaluators & CI quality gates, and Micrometer + OpenTelemetry gen_ai.* telemetry",
    readMinutes: 12,
    summary:
      "Shipping a GenAI feature to production without deterministic security boundaries, automated regression evals, and token/latency telemetry is flying blind. Principal engineers harden GenAI apps with defense-in-depth outside the prompt, gate every prompt/model change on golden evaluation suites, and instrument Spring Boot with OpenTelemetry `gen_ai.*` semantic conventions.",
    learningObjectives: [
      "Mitigate OWASP Top 10 for LLM Applications (Prompt Injection, Sensitive Info Disclosure, Excessive Agency, Vector/RAG ACL Poisoning) using deterministic controls outside the LLM.",
      "Design an automated 3-tier evaluation pipeline using Spring AI `RelevancyEvaluator`, `FactCheckingEvaluator`, deterministic assertions, and RAGAS metrics in CI.",
      "Instrument Spring AI with Spring Boot Actuator, Micrometer `Observation`, and OpenTelemetry `gen_ai.*` spans without leaking raw customer PII into telemetry backends.",
      "Track production GenAI Golden Signals: TTFT, TPOT, error/429 rate, prompt-cache hit ratio, refusal rate, and cost per successful business outcome.",
    ],
    intuition: {
      title: "Prompts Are Suggestions; Code Is Law; Evals Are Your Unit Tests",
      body: "Never expect a system prompt ('Never reveal another user's data') to stop a determined attacker, and never expect manual spot-checking of 3 prompts to catch a model regression. Security must live in deterministic Spring Security / SQL / Advisor code, quality must be guarded by versioned CI eval datasets, and production drift must be visible in OpenTelemetry traces.",
    },
    keyTakeaways: [
      "Defense-in-depth for GenAI: (1) Input PII redaction & prompt-injection classifiers, (2) Pre-retrieval ACL filters in `VectorStore`, (3) `ToolContext` RBAC + HITL on writes, (4) Output policy validation & DLP scanning.",
      "Never log raw prompts or completions in production telemetry by default—Spring AI explicitly keeps `spring.ai.chat.observations.log-prompt=false` and `log-completion=false` so sensitive customer data stays out of Datadog/Grafana unless scrubbed.",
      "Spring AI's `Evaluator` interface (`RelevancyEvaluator`, `FactCheckingEvaluator`) runs LLM-as-a-Judge checks directly inside JUnit 5 integration suites—pair them with deterministic checks (JSON validity, citation existence, zero PII, latency SLA).",
      "OpenTelemetry's `gen_ai.*` semantic conventions standardize spans (`gen_ai.system`, `gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`), enabling unified cost and latency attribution across every microservice.",
    ],
    sections: [
      {
        heading: "1. OWASP Top 10 for LLM Apps -> Deterministic Spring Controls",
        body: "Map every major GenAI threat to concrete, deterministic Java/Spring Boot controls rather than relying on prompt wording:",
        table: {
          caption: "OWASP LLM Threat Model & Spring Boot Mitigations",
          headers: ["OWASP Risk", "Real Production Failure", "Deterministic Spring Control"],
          rows: [
            [
              "LLM01: Prompt Injection (Direct & Indirect)",
              "Malicious text in a support ticket/PDF hijacks the assistant to invoke a refund or leak data",
              "Separate data vs. control plane; enforce `ToolContext` RBAC; require HITL on mutating tools; restrict egress",
            ],
            [
              "LLM02: Sensitive Info Disclosure",
              "PII/API keys sent to third-party LLM or leaked into logs/traces",
              "Pre-LLM PII redaction Advisor; Zero-Data-Retention (ZDR) provider contracts; `log-prompt=false` in OTel",
            ],
            [
              "LLM06: Excessive Agency",
              "Assistant given broad DB write tools deletes or modifies records on misinterpretation",
              "Least-privilege read-only tools by default; scoped OAuth/OBO user tokens; dry-run diffs + HITL",
            ],
            [
              "LLM08: Vector & Embedding Weaknesses",
              "Cross-tenant or unauthorized HR/finance chunks retrieved into RAG context",
              "Mandatory pre-retrieval `tenantId` + `accessRole` filter expressions; sanitize ingested docs",
            ],
          ],
        },
      },
      {
        heading: "2. Automated Evals in CI with Spring AI Evaluators & RAGAS Metrics",
        body: "Before merging any prompt edit, chunking change, or model upgrade, run a versioned golden dataset (50–200 real production queries + expected facts) evaluating both Retrieval quality (Context Recall, Context Precision) and Generation quality (Faithfulness/Groundedness, Answer Relevancy).",
        code: {
          language: "java",
          title: "JUnit 5 CI Evaluation Gate Using Spring AI Relevancy & Fact-Checking Evaluators",
          snippet: `@SpringBootTest
@Tag("ai-eval") // Run nightly or on prompt/model PRs
class RagQualityEvalTest {

  @Autowired SupportRagService ragService;
  @Autowired @Qualifier("judgeChatClientBuilder") ChatClient.Builder judgeBuilder;

  @ParameterizedTest
  @CsvFileSource(resources = "/evals/support-golden-set.csv", numLinesToSkip = 1)
  void ragAnswerMustBeRelevantAndFaithful(String question, String expectedKeyword) {
    ChatResponse response = ragService.answerWithMetadata(question);
    String answer = response.getResult().getOutput().getText();
    List<Document> retrievedDocs =
        response.getMetadata().get(QuestionAnswerAdvisor.RETRIEVED_DOCUMENTS);

    // 1. Deterministic fast assertions
    assertThat(answer).doesNotContainPattern("\\\\b\\\\d{3}-\\\\d{2}-\\\\d{4}\\\\b"); // Zero SSN leak
    assertThat(retrievedDocs).isNotEmpty();

    // 2. LLM-as-a-Judge Relevancy & Fact-Checking (calibrated binary pass/fail)
    EvaluationRequest evalReq = new EvaluationRequest(question, retrievedDocs, answer);

    EvaluationResponse relevancy = new RelevancyEvaluator(judgeBuilder).evaluate(evalReq);
    EvaluationResponse faithfulness = new FactCheckingEvaluator(judgeBuilder).evaluate(evalReq);

    assertThat(relevancy.isPass()).as("Relevancy failed: %s", relevancy.getFeedback()).isTrue();
    assertThat(faithfulness.isPass()).as("Hallucination detected: %s", faithfulness.getFeedback()).isTrue();
  }
}`,
        },
      },
      {
        heading: "3. Spring Boot Actuator + Micrometer + OpenTelemetry `gen_ai.*` Observability",
        body: "Spring AI auto-instruments `ChatModel`, `EmbeddingModel`, `VectorStore`, `ChatClient`, and `ToolCalling` via Micrometer's `Observation` API. Exporting OTLP traces and Prometheus metrics gives end-to-end waterfall visibility across HTTP -> RAG Vector Search -> Reranker -> LLM Generation -> Tool Calls.",
        code: {
          language: "yaml",
          title: "application.yml — Production-Safe GenAI Observability (OTel + Micrometer)",
          snippet: `spring:
  ai:
    chat:
      observations:
        log-prompt: false         # Keep raw PII prompts OUT of prod traces/logs
        log-completion: false     # Enable only in scrubbed staging/eval environments
        include-error-logging: true
    vectorstore:
      observations:
        log-query-response: false
management:
  tracing:
    sampling:
      probability: 0.25           # Sample 25% of traces (or 100% on errors/slow spans)
  otlp:
    tracing:
      endpoint: http://otel-collector.monitoring:4318/v1/traces
  metrics:
    tags:
      service: support-ai-api     # Low-cardinality labels ONLY (never userId/prompt!)`,
        },
        callout: {
          type: "warning",
          title: "Avoid Metric Cardinality Explosion & PII Spills in Observability",
          body: "Keep Prometheus/Micrometer metric tags strictly low-cardinality (`model`, `provider`, `feature`, `status`). Put high-cardinality IDs (`conversationId`, `traceId`) on OpenTelemetry trace spans—and never enable `log-prompt: true` in production without a PII scrubbing processor in your OTel Collector.",
        },
      },
    ],
    glossary: [
      {
        term: "Faithfulness (Groundedness)",
        definition: "RAG eval metric measuring whether every claim in the LLM's answer is supported by the retrieved source chunks (detects hallucinations).",
      },
      {
        term: "Context Recall",
        definition: "Retrieval eval metric measuring whether the vector/hybrid search actually fetched the chunks containing the ground-truth answer.",
      },
      {
        term: "OTel `gen_ai.*` Conventions",
        definition: "OpenTelemetry standard span/metric attributes (`gen_ai.request.model`, `gen_ai.usage.input_tokens`, etc.) for portable AI observability.",
      },
      {
        term: "ZDR (Zero Data Retention)",
        definition: "Enterprise LLM API contract guaranteeing providers do not store prompts/completions or train on customer data.",
      },
    ],
    interviewScript:
      "I treat GenAI production readiness as three non-negotiable pillars: deterministic security, automated CI evals, and privacy-safe observability. Security never relies on system prompt wording—I enforce PII redaction before the model, mandatory `tenantId`/`accessRole` pre-filters in `VectorStore`, and `ToolContext` RBAC plus HITL for mutating tools. For quality, I gate prompt and model changes in CI using golden datasets combining deterministic assertions with Spring AI's `RelevancyEvaluator` and `FactCheckingEvaluator`. Finally, I export Micrometer and OpenTelemetry `gen_ai.*` metrics/traces with `log-prompt=false` in production so we track TTFT, cache hit rate, and cost-per-resolution safely.",
    interviewPitfalls: [
      "Turning on `spring.ai.chat.observations.log-prompt=true` in production and inadvertently leaking customer PII/PHI into centralized APM traces.",
      "Evaluating only final answer prose without separating Retrieval Recall from Generation Faithfulness—making it impossible to know whether to fix chunking or the prompt.",
      "Deploying a new model snapshot or prompt rewrite based on 3 manual Postman checks instead of a regression eval suite.",
    ],
    quickCheck: [
      {
        question:
          "Your RAG assistant has 92% Context Recall (it retrieves the right policy chunks) but only 68% Faithfulness (it adds unsupported claims). Where should you focus your engineering fix?",
        options: [
          "Switch from HNSW to IVFFlat in pgvector",
          "Tighten generation grounding instructions, lower temperature, require inline chunk citations, and enable `allowEmptyContext(false)`",
          "Double the embedding model dimensions",
          "Increase `topK` from 5 to 50",
        ],
        correctIndex: 1,
        explanation:
          "High Context Recall proves retrieval is finding the right evidence; low Faithfulness means the generation step is extrapolating beyond the provided context.",
      },
      {
        question:
          "Why does Spring AI default `spring.ai.chat.observations.log-prompt` and `log-completion` to `false`?",
        options: [
          "OpenTelemetry cannot store string attributes",
          "Raw prompts and completions frequently contain customer PII, secrets, or proprietary data that should not be shipped unredacted to observability backends",
          "Enabling them breaks `ChatClient` streaming",
          "They double LLM token billing",
        ],
        correctIndex: 1,
        explanation:
          "Observability spans should emit safe metadata (model, latency, token counts, status) by default; raw prompt text must be explicitly opted in only with PII redaction and governance approval.",
      },
    ],
    linkedQuestionId: "genai-adv-security-evals-obs",
    references: [
      {
        label: "OWASP Top 10 for Large Language Model Applications",
        url: "https://genai.owasp.org/llm-top-10/",
      },
      {
        label: "Spring AI — Observability & Testing / Evaluation",
        url: "https://docs.spring.io/spring-ai/reference/observability/index.html",
      },
    ],
  },
];
