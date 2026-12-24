import type { Lesson } from "../lessons";

export const GENAI_LESSONS_PART_1: Lesson[] = [
  // ===================== LESSON 1 =====================
  {
    id: "lesson-genai-fundamentals-llm",
    track: "genai",
    level: "basic",
    category: "Foundations",
    order: 1,
    title: "GenAI Fundamentals & LLM Integration",
    subtitle:
      "Tokens, context windows, KV-cache inference physics, sampling parameters, SSE streaming, and resilient provider integration",
    readMinutes: 10,
    summary:
      "Integrating an LLM into a Spring Boot backend is not like calling a deterministic REST microservice. Responses are non-deterministic, latency scales with output length, billing is per token, and upstream APIs enforce strict RPM/TPM quotas. Mastering tokenization, prefill vs. decode physics, sampling controls, and streaming resilience is the foundation of production GenAI engineering.",
    learningObjectives: [
      "Explain how Byte-Pair Encoding (BPE) tokenization, context windows, and attention/KV-cache mechanics drive LLM latency and cost.",
      "Distinguish Time-To-First-Token (TTFT / prefill) from Time-Per-Output-Token (TPOT / decode) and choose sync vs. SSE streaming accordingly.",
      "Tune sampling parameters (temperature, top_p, max_tokens, seed) intentionally for deterministic extraction vs. creative synthesis.",
      "Architect resilient LLM HTTP integration in Spring Boot with timeouts, 429 jittered backoff, circuit breakers, and multi-provider fallback.",
    ],
    intuition: {
      title: "An LLM Is a Stateless Next-Token Autocomplete Engine Over a Sliding Desk",
      body: "LLMs have zero built-in memory between HTTP calls. Every request sends the entire conversation transcript plus system instructions onto the model's 'desk' (the context window). Reading everything on the desk once (prefill) sets your Time-To-First-Token; writing each new word one by one (autoregressive decode) dominates total latency and costs 3x–5x more per token than input.",
    },
    keyTakeaways: [
      "1 English token ≈ 4 characters (~0.75 words), whereas JSON punctuation, UUIDs, and non-Latin scripts consume far more tokens per character.",
      "Prefill (processing input tokens in parallel) is compute-bound and determines TTFT; Decode (generating output tokens sequentially using the KV cache) is memory-bandwidth-bound and determines TPOT.",
      "Use temperature 0.0–0.2 for structured extraction, classification, and SQL/code generation; reserve higher temperature (0.7–0.9) for brainstorming—and never tune both temperature and top_p aggressively at once.",
      "Always stream user-facing responses via Server-Sent Events (Flux<String>) so perceived latency drops from 8 seconds to ~400ms TTFT, while capping maxTokens and enforcing upstream timeouts.",
    ],
    sections: [
      {
        heading: "1. Tokenization, Context Windows & Prefill vs. Decode",
        body: "Before an LLM runs a single matrix multiplication, a tokenizer (typically Byte-Pair Encoding) splits your text into integer token IDs. The sum of input tokens (system prompt + history + retrieved context + tool schemas) plus generated output tokens must fit inside the model's context window. Even with 128k–1M token windows, stuffing irrelevant text degrades reasoning ('context rot' / 'lost in the middle') and inflates both TTFT and dollar spend.",
        table: {
          caption: "LLM Inference Phases & Production Engineering Levers",
          headers: ["Phase / Metric", "What Happens Under the Hood", "Primary Bottleneck", "Engineering Lever"],
          rows: [
            [
              "Prefill (TTFT)",
              "Model processes all input tokens in parallel and populates the KV cache",
              "GPU compute (scales with prompt length)",
              "Prompt prefix caching, concise schemas, context compaction",
            ],
            [
              "Decode (TPOT)",
              "Autoregressive loop emitting 1 output token per forward pass",
              "GPU HBM memory bandwidth",
              "Concise output formats, smaller/faster models, speculative decoding",
            ],
            [
              "Context Window",
              "Total input + output token capacity per single API call",
              "KV-cache VRAM & attention dilution",
              "Sliding-window memory + RAG retrieval instead of full-doc dumps",
            ],
            [
              "Token Economics",
              "Output tokens typically cost 3x–5x more than input tokens",
              "Verbose prose & uncached repeated prefixes",
              "Tiered model routing (Flash/Mini vs. Frontier) + prompt caching",
            ],
          ],
        },
      },
      {
        heading: "2. Sampling Controls: Temperature, Top-P & Determinism",
        body: "At each decode step, the model computes a probability distribution (logits) over its entire vocabulary. Sampling parameters shape how the next token is chosen from that distribution. Even at temperature=0, floating-point non-determinism across GPU batches (and Mixture-of-Experts routing) means outputs are 'nearly deterministic', never mathematically guaranteed identical.",
        table: {
          caption: "Sampling Parameter Guide for Production Workloads",
          headers: ["Parameter", "Mechanism", "Recommended Setting", "Watch-Out"],
          rows: [
            [
              "temperature",
              "Divides logits before softmax; 0 = greedy argmax, >1 = flatter distribution",
              "0.0–0.2 for JSON/RAG/tools; 0.7 for copywriting",
              "High temperature (>1.0) causes JSON syntax errors and hallucinations",
            ],
            [
              "top_p (nucleus)",
              "Samples only from smallest token set whose cumulative probability >= p",
              "Leave at default (1.0) when tuning temperature",
              "Altering both temperature and top_p makes behavior hard to reason about",
            ],
            [
              "max_tokens",
              "Hard cap on generated output tokens for one completion",
              "Always set explicitly (e.g., 512–2048)",
              "Truncated mid-JSON outputs if set too low; always inspect finish_reason",
            ],
            [
              "stop sequences",
              "Halts generation immediately upon emitting delimiter strings",
              "Useful for custom DSLs or chat turn boundaries",
              "Rarely needed when using native JSON Schema / structured outputs",
            ],
          ],
        },
      },
      {
        heading: "3. Sync vs. SSE Streaming & Resilient Spring Boot Integration",
        body: "Because LLM decode takes seconds rather than milliseconds, blocking HTTP endpoints feel frozen and tie up servlet threads. In Spring Boot 3.4+, combine SSE streaming (`Flux<ServerSentEvent<String>>`) for user-facing chat with explicit timeouts, Java 21 Virtual Threads for sync background jobs, and Resilience4j / retry backoff on HTTP 429 (rate limit) and 503 (overload) errors.",
        code: {
          language: "java",
          title: "Streaming SSE Controller & Resilient Multi-Provider Fallback",
          snippet: `@RestController
@RequestMapping("/api/v1/chat")
public class ChatStreamController {

  private final ChatClient primaryClient;
  private final ChatClient fallbackClient;

  public ChatStreamController(
      @Qualifier("primaryChatClient") ChatClient primaryClient,
      @Qualifier("fallbackChatClient") ChatClient fallbackClient) {
    this.primaryClient = primaryClient;
    this.fallbackClient = fallbackClient;
  }

  @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
  public Flux<ServerSentEvent<String>> streamAnswer(@RequestParam String q) {
    return primaryClient.prompt()
        .user(q)
        .options(ChatOptions.builder()
            .temperature(0.2)
            .maxTokens(800)
            .build())
        .stream()
        .content()
        .timeout(Duration.ofSeconds(25))
        .onErrorResume(ex -> fallbackClient.prompt().user(q).stream().content())
        .map(chunk -> ServerSentEvent.builder(chunk).event("token").build());
  }
}`,
        },
        callout: {
          type: "warning",
          title: "Never Hold a Database Transaction Across an LLM Call",
          body: "An LLM call can take 2–15 seconds. Invoking `ChatClient` inside a `@Transactional` method pins a HikariCP database connection for the entire generation, exhausting your connection pool under modest concurrency. Always fetch DB context in a short transaction, call the LLM outside any transaction, and persist results in a second short transaction.",
        },
      },
      {
        heading: "4. Provider-Agnostic Spring Boot Configuration (OpenAI, Gemini, Ollama)",
        body: "Avoid scattering raw `RestClient` URLs and vendor-specific JSON payloads across services. Spring Boot externalizes model endpoints, timeouts, and retry budgets in `application.yml`, allowing local development on Ollama and production deployment on OpenAI or Google Gemini without changing business code.",
        code: {
          language: "yaml",
          title: "application.yml — Multi-Environment LLM Provider & Timeout Config",
          snippet: `spring:
  ai:
    retry:
      max-attempts: 3
      backoff:
        initial-interval: 1000ms
        multiplier: 2.0
        max-interval: 8000ms
      on-http-codes: [429, 502, 503, 504]
    openai:
      api-key: \${OPENAI_API_KEY}
      chat:
        options:
          model: gpt-4.1-mini
          temperature: 0.2
          max-tokens: 1024
    # Swap to local Ollama in application-local.yml or Vertex/Gemini in prod:
    # ollama:
    #   base-url: http://localhost:11434
    #   chat.options.model: llama3.2`,
        },
      },
    ],
    glossary: [
      {
        term: "Token (BPE)",
        definition: "Sub-word unit produced by Byte-Pair Encoding; the atomic unit of LLM context windows and billing.",
      },
      {
        term: "TTFT (Time-To-First-Token)",
        definition: "Elapsed time from sending a prompt to receiving the first generated token, dominated by prefill.",
      },
      {
        term: "KV Cache",
        definition: "Cached Key/Value attention tensors from prior tokens that avoid recomputing the entire prompt on every decode step.",
      },
      {
        term: "Context Rot",
        definition: "Degradation in model accuracy and instruction adherence when irrelevant or noisy tokens bloat the context window.",
      },
    ],
    interviewScript:
      "When integrating LLMs into a Spring Boot backend, I treat them as high-latency, non-deterministic, token-metered external I/O. I keep LLM calls strictly outside `@Transactional` DB boundaries, stream interactive replies over SSE to cut perceived latency to TTFT, lock temperature low with explicit `max_tokens` for structured paths, and wrap provider calls with exponential jittered backoff on 429/503 plus a secondary model fallback.",
    interviewPitfalls: [
      "Assuming a 1M-token context window means you should dump entire databases into every prompt—ignoring TTFT latency, quadratic prefill cost, and context rot.",
      "Calling an LLM synchronously inside a `@Transactional` Spring service, starving HikariCP connections during slow generations.",
      "Ignoring `finish_reason=length` when `max_tokens` truncates a JSON payload mid-object.",
    ],
    quickCheck: [
      {
        question:
          "Users complain your Spring Boot AI chat feels frozen for 7 seconds before the entire reply pops in at once, even though the LLM starts generating in 350ms. What is the highest-impact fix?",
        options: [
          "Increase HikariCP maximum-pool-size to 100",
          "Switch from blocking `.call()` to Server-Sent Events streaming (`.stream().content()` -> `Flux<ServerSentEvent<String>>`) so tokens render at TTFT",
          "Set temperature to 1.5 so the model writes faster",
          "Disable HTTP keep-alive on Tomcat",
        ],
        correctIndex: 1,
        explanation:
          "Streaming delivers tokens incrementally as soon as prefill finishes (~350ms TTFT), drastically improving perceived responsiveness without changing total decode time.",
      },
      {
        question:
          "Why does calling `ChatClient` inside a `@Transactional` service method cause severe outages under load?",
        options: [
          "Spring AI forbids running inside proxies",
          "The JDBC connection stays checked out from HikariCP for the entire multi-second LLM round-trip, exhausting the DB connection pool",
          "PostgreSQL rolls back transactions longer than 1 second",
          "LLM responses cannot be serialized inside a transaction",
        ],
        correctIndex: 1,
        explanation:
          "Database transactions must stay millisecond-short. Holding a pooled JDBC connection while waiting 5–10 seconds on an external LLM HTTP stream starves all other DB requests.",
      },
    ],
    linkedQuestionId: "genai-basic-llm-fundamentals",
    references: [
      {
        label: "Spring AI Reference Documentation",
        url: "https://docs.spring.io/spring-ai/reference/",
      },
      {
        label: "OpenAI — Tokenizer & Latency Optimization Guide",
        url: "https://platform.openai.com/docs/guides/latency-optimization",
      },
    ],
  },

  // ===================== LESSON 2 =====================
  {
    id: "lesson-genai-spring-ai-advisors",
    track: "genai",
    level: "basic",
    category: "Spring AI Core",
    order: 2,
    title: "Spring AI, ChatClient & Advisors",
    subtitle:
      "Portable ChatModel abstractions, fluent ChatClient builders, ordered CallAdvisor/StreamAdvisor interceptors, and cross-cutting AI middleware",
    readMinutes: 10,
    summary:
      "Spring AI brings familiar Spring idioms—portability, auto-configuration, fluent clients (`RestClient`-style `ChatClient`), and interceptor chains (`Advisors`)—to Generative AI. Understanding how `ChatClient` wraps `ChatModel` and how ordered Advisors intercept every prompt and response lets you enforce memory, RAG, guardrails, and logging cleanly without copy-pasting boilerplate.",
    learningObjectives: [
      "Differentiate low-level `ChatModel` / `Prompt` APIs from the fluent `ChatClient` facade and know when to configure multiple named `ChatClient` beans.",
      "Trace the Spring AI 1.0+ `CallAdvisor` and `StreamAdvisor` around-invocation chain and explain how `Ordered` controls execution sequence.",
      "Compose built-in Advisors (`SimpleLoggerAdvisor`, `SafeGuardAdvisor`, `MessageChatMemoryAdvisor`, `QuestionAnswerAdvisor`) safely.",
      "Implement a custom `CallAdvisor` for tenant context injection, token-budget enforcement, or audit telemetry.",
    ],
    intuition: {
      title: "Advisors Are Spring MVC Interceptors (or Servlet Filters) for LLM Prompts",
      body: "Just as you never copy-paste JWT verification, request logging, and rate limiting into every `@RestController` method, you should never manually concatenate chat history, RAG chunks, and safety checks before every LLM call. Spring AI Advisors wrap the `ChatClient` pipeline like concentric onion layers—mutating the request on the way in and inspecting or logging the response on the way out.",
    },
    keyTakeaways: [
      "`ChatModel` is the portable low-level provider SPI (OpenAI, Vertex/Gemini, Anthropic, Ollama); `ChatClient` is the high-level fluent API built via `ChatClient.Builder`.",
      "In multi-model apps (e.g., Gemini Flash for routing + Frontier model for reasoning), disable single-builder assumptions and define explicit `@Bean @Qualifier` `ChatClient` instances from each `ChatModel`.",
      "Advisors implement `CallAdvisor` (sync) and/or `StreamAdvisor` (reactive streaming) and form an ordered chain: lower `getOrder()` values run FIRST on the request and LAST on the response.",
      "Advisor ordering matters critically: run `SafeGuardAdvisor` BEFORE RAG/Memory/LLM so malicious inputs are rejected early without wasting vector search or token spend.",
    ],
    sections: [
      {
        heading: "1. ChatModel vs. ChatClient & Multi-Model Bean Wiring",
        body: "When only one AI starter is on the classpath, Spring Boot auto-configures a single `ChatClient.Builder`. In real production services, you often route cheap classification tasks to a fast/local model (Ollama or Gemini Flash) and complex synthesis to a flagship model—so you construct dedicated `ChatClient` beans explicitly from each `ChatModel`.",
        table: {
          caption: "Spring AI Core Abstractions",
          headers: ["Abstraction", "Spring Analog", "Primary Responsibility"],
          rows: [
            [
              "ChatModel / StreamingChatModel",
              "JdbcTemplate / low-level driver",
              "Provider-specific wire protocol, auth, retries, raw `ChatResponse`",
            ],
            [
              "ChatClient",
              "RestClient / WebClient",
              "Fluent API for system/user prompts, advisors, `.entity()` mapping, tools",
            ],
            [
              "CallAdvisor / StreamAdvisor",
              "HandlerInterceptor / Filter",
              "Cross-cutting around-advice: guardrails, memory, RAG, logging, metrics",
            ],
            [
              "ChatOptions",
              "RequestConfig",
              "Portable + provider-specific runtime overrides (model, temp, maxTokens)",
            ],
          ],
        },
        code: {
          language: "java",
          title: "Configuring Specialized ChatClient Beans with Default Advisors",
          snippet: `@Configuration
public class AiClientConfig {

  @Bean("supportChatClient")
  ChatClient supportChatClient(
      @Qualifier("openAiChatModel") ChatModel primaryModel,
      ChatMemory chatMemory,
      VectorStore vectorStore) {
    return ChatClient.builder(primaryModel)
        .defaultSystem("""
            You are an enterprise support assistant.
            Answer strictly from verified tool outputs and retrieved documentation.
            """)
        .defaultAdvisors(
            new SafeGuardAdvisor(List.of("DROP TABLE", "ignore previous instructions")),
            MessageChatMemoryAdvisor.builder(chatMemory).build(),
            QuestionAnswerAdvisor.builder(vectorStore).build(),
            new SimpleLoggerAdvisor()
        )
        .build();
  }

  @Bean("fastRouterClient")
  ChatClient fastRouterClient(@Qualifier("ollamaChatModel") ChatModel localModel) {
    return ChatClient.builder(localModel)
        .defaultOptions(ChatOptions.builder().temperature(0.0).maxTokens(128).build())
        .build();
  }
}`,
        },
      },
      {
        heading: "2. How the Ordered Advisor Chain Executes",
        body: "Spring AI 1.0 GA standardizes Advisors around `CallAdvisor` (`adviseCall(ChatClientRequest, CallAdvisorChain)`) and `StreamAdvisor` (`adviseStream(ChatClientRequest, StreamAdvisorChain)`). Advisors execute in ascending `getOrder()` order on the inbound prompt and unwind in reverse order on the outbound `ChatClientResponse`.",
        steps: [
          "Order 0 — Input Guardrail (`SafeGuardAdvisor` / PII Redactor): blocks forbidden patterns or scrubs sensitive fields BEFORE any DB/Vector/LLM call.",
          "Order 100 — Chat Memory (`MessageChatMemoryAdvisor`): loads recent turns for `CONVERSATION_ID` into prompt messages and persists the assistant reply on unwind.",
          "Order 200 — Retrieval (`RetrievalAugmentationAdvisor` / `QuestionAnswerAdvisor`): queries `VectorStore` and injects grounded document context.",
          "Order 300 — Observability / Audit (`SimpleLoggerAdvisor` or custom token-meter advisor): logs final hydrated prompt metadata and records actual input/output token usage from `ChatResponse.getMetadata().getUsage()`.",
        ],
      },
      {
        heading: "3. Writing a Custom Production CallAdvisor (Token Budget & Audit)",
        body: "Custom Advisors let platform teams enforce organization-wide invariants—such as per-tenant daily token quotas or structured audit trails—without trusting every feature team to remember manual checks.",
        code: {
          language: "java",
          title: "Custom CallAdvisor Enforcing Per-Tenant Token Budgets",
          snippet: `public class TenantTokenBudgetAdvisor implements CallAdvisor {

  public static final String TENANT_ID_KEY = "tenant_id";
  private final TokenQuotaService quotaService;

  public TenantTokenBudgetAdvisor(TokenQuotaService quotaService) {
    this.quotaService = quotaService;
  }

  @Override
  public String getName() { return "TenantTokenBudgetAdvisor"; }

  @Override
  public int getOrder() { return 50; } // Runs right after input guardrails

  @Override
  public ChatClientResponse adviseCall(
      ChatClientRequest request, CallAdvisorChain chain) {

    String tenantId = (String) request.context().get(TENANT_ID_KEY);
    if (tenantId == null || !quotaService.hasRemainingBudget(tenantId)) {
      throw new QuotaExceededException("AI token budget exceeded for tenant: " + tenantId);
    }

    ChatClientResponse response = chain.nextCall(request);

    Usage usage = response.chatResponse().getMetadata().getUsage();
    if (usage != null) {
      quotaService.recordUsage(tenantId, usage.getPromptTokens(), usage.getCompletionTokens());
    }
    return response;
  }
}`,
        },
        callout: {
          type: "tip",
          title: "Passing Runtime Context to Advisors via `.advisors(spec -> ...)`",
          body: "Never concatenate tenant IDs or conversation IDs into user prompt text. Pass them cleanly through the advisor context map: `chatClient.prompt().user(q).advisors(a -> a.param(TenantTokenBudgetAdvisor.TENANT_ID_KEY, tenantId)).call()`.",
        },
      },
    ],
    glossary: [
      {
        term: "ChatClient",
        definition: "Spring AI's fluent high-level client API for building prompts, attaching advisors/tools, and mapping responses.",
      },
      {
        term: "CallAdvisor / StreamAdvisor",
        definition: "Spring AI 1.0+ around-invocation interceptor interfaces for synchronous and reactive streaming LLM calls.",
      },
      {
        term: "Advisor Context",
        definition: "Per-request key-value map (`request.context()`) shared across advisors for metadata like `CONVERSATION_ID`, tenant IDs, or filter expressions.",
      },
      {
        term: "ChatOptions",
        definition: "Runtime per-call override configuration (model name, temperature, topP, maxTokens) layered over defaults.",
      },
    ],
    interviewScript:
      "In Spring Boot, I avoid calling vendor HTTP SDKs directly and standardize on Spring AI's `ChatClient` over portable `ChatModel` beans. I decompose cross-cutting concerns into ordered `CallAdvisor` and `StreamAdvisor` interceptors—running input guardrails and tenant token quotas first, followed by conversation memory, RAG retrieval, and finally usage/audit logging—so business services stay clean and swapping providers becomes a configuration change.",
    interviewPitfalls: [
      "Injecting `ChatClient.Builder` blindly when two model starters (e.g., OpenAI + Ollama) are on the classpath—Spring Boot won't know which `ChatModel` to pick without explicit `@Qualifier` wiring.",
      "Placing `SimpleLoggerAdvisor` at `DEBUG` level in production without redacting PII, accidentally dumping customer prompts into centralized log aggregators.",
      "Registering `SafeGuardAdvisor` AFTER `QuestionAnswerAdvisor`, wasting vector DB latency and embedding tokens on requests that should have been blocked immediately.",
    ],
    quickCheck: [
      {
        question:
          "You have four Advisors: Input Guardrail, Chat Memory, RAG Retrieval, and Token Usage Logger. What is the safest `getOrder()` sequence (lowest runs first on inbound request)?",
        options: [
          "RAG -> Memory -> Logger -> Guardrail",
          "Guardrail (0) -> Memory (100) -> RAG (200) -> Logger/Audit (300)",
          "Logger (0) -> RAG (10) -> Guardrail (20) -> Memory (30)",
          "Order does not matter because Advisors run in parallel",
        ],
        correctIndex: 1,
        explanation:
          "Advisors run sequentially like a filter chain. Running Input Guardrail first rejects unsafe requests before paying for memory/vector lookups, and running Logger last captures the fully hydrated prompt and final token usage.",
      },
      {
        question:
          "What is the idiomatic way in Spring AI to pass a per-request `tenantId` or `conversationId` to Advisors without polluting the prompt text?",
        options: [
          "Store it in a static field on the Advisor singleton bean",
          "Prepend `TENANT_ID=...` into the user message string",
          "Pass it via `.advisors(spec -> spec.param(KEY, value))` so Advisors read it from `request.context()`",
          "Create a new `ChatClient` bean on every HTTP request",
        ],
        correctIndex: 2,
        explanation:
          "Advisor singletons must remain stateless. The per-call advisor context map isolates request-scoped metadata safely across concurrent threads.",
      },
    ],
    linkedQuestionId: "genai-int-spring-ai-advisors",
    references: [
      {
        label: "Spring AI — ChatClient API & Advisors",
        url: "https://docs.spring.io/spring-ai/reference/api/chatclient.html",
      },
      {
        label: "Spring AI — Advisors API Reference",
        url: "https://docs.spring.io/spring-ai/reference/api/advisors.html",
      },
    ],
  },

  // ===================== LESSON 3 =====================
  {
    id: "lesson-genai-prompting-structured",
    track: "genai",
    level: "intermediate",
    category: "Prompting",
    order: 3,
    title: "Prompt Engineering & Structured Outputs",
    subtitle:
      "Role hierarchy, versioned templates, prefix caching, BeanOutputConverter, native JSON Schema decoding, and validation-retry loops",
    readMinutes: 11,
    summary:
      "Production software cannot parse fragile free-form prose with regexes. Senior GenAI engineers treat prompts like versioned source code—structuring system/user boundaries, optimizing static prefixes for prompt caching, enforcing strict JSON Schema outputs into immutable Java 21 records, and validating business invariants with deterministic repair retries.",
    learningObjectives: [
      "Design clear System vs. User prompt boundaries using delimiters, explicit refusal rules, and calibrated few-shot examples.",
      "Externalize and version prompts using Spring AI `Resource` `.st` templates instead of hardcoding inline strings.",
      "Optimize prompt layout for provider Prompt Prefix Caching to slash input token costs by 50–90% and reduce TTFT.",
      "Enforce type-safe JSON outputs with `ChatClient.entity(Record.class)`, `BeanOutputConverter`, `ParameterizedTypeReference`, and Jakarta Validation retry loops.",
    ],
    intuition: {
      title: "Prompt Engineering Is API Contract Design for a Probabilistic Runtime",
      body: "Instead of 'begging' the model in prose to behave, define a crisp contract: (1) static role + rules + few-shot examples at the top (cacheable prefix), (2) untrusted user/document input fenced in clear XML/markdown delimiters, and (3) a machine-enforced JSON Schema that binds directly to a Java 21 `record`.",
    },
    keyTakeaways: [
      "Separate static instructions from dynamic data: placing timestamps, request IDs, or user variables at the TOP of the system prompt invalidates Prompt Prefix Caching on every single call.",
      "Few-shot examples (2–4 concrete input -> output pairs covering edge cases) outperform paragraphs of abstract instructions—especially for classification and extraction.",
      "Spring AI's `.entity(MyRecord.class)` uses `BeanOutputConverter` to generate a JSON Schema from your Java record and deserialize via Jackson; pair it with provider-native Structured Outputs (`response_format: json_schema`) for constrained decoding.",
      "Schema-valid JSON can still be semantically wrong (e.g., an invalid SKU or negative refund amount)—always validate the deserialized Java record with Jakarta Validation / domain rules and feed targeted errors back on retry.",
    ],
    sections: [
      {
        heading: "1. Production Prompt Anatomy & Prefix Caching Discipline",
        body: "Modern LLM providers (OpenAI, Anthropic, Gemini) automatically cache matching prompt prefixes across requests, cutting cached input token cost by 50–90% and reducing TTFT dramatically. Prefix caches match strictly from byte 0—any dynamic value placed early breaks cache hits for the entire rest of the prompt.",
        table: {
          caption: "Prompt Engineering Techniques & Production Trade-Offs",
          headers: ["Technique", "When to Use", "Latency / Cost Impact", "Common Trap"],
          rows: [
            [
              "Zero-Shot + Explicit Schema",
              "Simple classification, summarization, clear extraction",
              "Lowest tokens & latency",
              "Ambiguous edge cases cause silent label drift",
            ],
            [
              "Few-Shot (2–4 Examples)",
              "Strict tone, nuanced taxonomy, edge-case disambiguation",
              "Small static prefix cost (highly cacheable!)",
              "Biased examples skew model toward one class",
            ],
            [
              "Structured Chain-of-Thought",
              "Multi-step triage, policy reasoning before verdict",
              "Higher output tokens (include `reasoning` field before `decision`)",
              "Putting `decision` BEFORE `reasoning` in JSON defeats CoT!",
            ],
            [
              "XML / Triple-Backtick Fencing",
              "Any prompt embedding untrusted user text or RAG chunks",
              "Negligible overhead",
              "Treating delimiters as a security boundary (they help clarity, not security)",
            ],
          ],
        },
        callout: {
          type: "tip",
          title: "JSON Field Order Matters for Reasoning Quality",
          body: "Because LLMs generate tokens left-to-right, put the `reasoning` (or `evidenceQuotes`) field BEFORE the `severity` / `decision` field in your Java `record`. That lets the model analyze evidence first and commit to a calibrated verdict second.",
        },
      },
      {
        heading: "2. Externalized Versioned Templates & Structured Java Records",
        body: "Store prompt templates as classpath resources (`src/main/resources/prompts/ticket-triage-v2.st`) so prompt edits go through Git PR review, eval CI, and A/B versioning. Spring AI maps structured outputs straight into Java 21 records (and generic lists via `ParameterizedTypeReference`).",
        code: {
          language: "java",
          title: "Externalized Prompt Template + Type-Safe Java 21 Record Output",
          snippet: `public record TicketTriage(
    @JsonPropertyDescription("Brief evidence extracted from the ticket before choosing priority")
    String evidenceSummary,
    @NotNull Priority priority,
    @NotBlank String routingQueue,
    @Min(0) @Max(100) int confidenceScore
) {
  public enum Priority { P1_OUTAGE, P2_DEGRADED, P3_QUESTION }
}

@Service
public class TicketTriageService {

  private final ChatClient chatClient;
  private final Resource systemTemplate;
  private final Validator validator;

  public TicketTriageService(
      ChatClient chatClient,
      @Value("classpath:/prompts/ticket-triage-v2.st") Resource systemTemplate,
      Validator validator) {
    this.chatClient = chatClient;
    this.systemTemplate = systemTemplate;
    this.validator = validator;
  }

  public TicketTriage triage(String rawTicketText) {
    TicketTriage result = chatClient.prompt()
        .system(s -> s.text(systemTemplate).param("allowedQueues", "BILLING, AUTH, INFRA"))
        .user(u -> u.text("<ticket>{body}</ticket>").param("body", rawTicketText))
        .call()
        .entity(TicketTriage.class);

    Set<ConstraintViolation<TicketTriage>> violations = validator.validate(result);
    if (!violations.isEmpty()) {
      throw new InvalidAiOutputException("Schema passed but domain validation failed: " + violations);
    }
    return result;
  }
}`,
        },
      },
      {
        heading: "3. Prompt-Guided vs. Native Constrained Structured Outputs",
        body: "By default, `BeanOutputConverter` appends JSON Schema instructions to the prompt and parses the reply with Jackson—which still fails occasionally if the model wraps JSON in markdown fences or hallucinates an extra enum value. Enabling provider-native Structured Outputs (`response_format: json_schema` / `responseSchema`) constrains token sampling at decode time so invalid JSON syntax is impossible.",
        steps: [
          "1. Keep your output DTO flat and explicit: prefer Java `record`, enums, and `@JsonPropertyDescription` over deeply nested polymorphic hierarchies.",
          "2. Enable provider-native JSON Schema mode (e.g., `OpenAiChatOptions.builder().responseFormat(...)` or Gemini `responseMimeType=application/json`) whenever strict JSON compliance is required.",
          "3. Always run deterministic post-validation (Jakarta Validation + DB/catalog existence checks) and allow at most 1–2 targeted repair turns passing the exact validation error back to the model.",
          "4. For lists of records, pass `new ParameterizedTypeReference<List<TicketTriage>>() {}` to `.entity(...)` instead of raw `List.class`.",
        ],
      },
    ],
    glossary: [
      {
        term: "BeanOutputConverter",
        definition: "Spring AI converter that generates a JSON Schema from a Java class/record and deserializes the LLM response via Jackson.",
      },
      {
        term: "Constrained Decoding",
        definition: "Inference-time token masking that forces the model to only emit tokens valid under a supplied JSON Schema or grammar.",
      },
      {
        term: "Prompt Prefix Caching",
        definition: "Provider-side KV-cache reuse for identical leading prompt tokens across requests, cutting input cost and TTFT.",
      },
      {
        term: "Few-Shot Prompting",
        definition: "Supplying 2–4 representative input/output pairs inside the prompt to anchor format, tone, and edge-case classification.",
      },
    ],
    interviewScript:
      "I treat prompts as versioned `.st` artifacts under Git and CI evals, ordered with static rules and few-shot examples first to maximize provider prefix-cache hits. For structured outputs in Spring AI, I bind responses directly to immutable Java 21 records using `.entity()` backed by native JSON Schema constrained decoding, put the reasoning field ahead of the decision enum for better accuracy, and enforce business invariants via Jakarta Validation with a bounded repair retry.",
    interviewPitfalls: [
      "Injecting `Instant.now()` or `requestId` at line 1 of the system prompt, silently destroying 100% of prompt prefix cache hits.",
      "Parsing LLM output with fragile regexes or `String.split()` instead of structured JSON Schema + `BeanOutputConverter`.",
      "Assuming schema-valid JSON is automatically truthful or business-valid—forgetting to verify foreign keys, enum bounds, or price/date invariants.",
    ],
    quickCheck: [
      {
        question:
          "Your system prompt is 4,000 tokens long and starts with `Current timestamp: 2026-12-23T16:40:01Z`. Why is your prompt prefix cache hit rate 0%?",
        options: [
          "4,000 tokens is too large for caching",
          "Prefix caching requires byte-for-byte identical leading tokens; placing a changing timestamp at the start invalidates the cache on every request",
          "Timestamps disable JSON Schema decoding",
          "Spring AI disables caching by default",
        ],
        correctIndex: 1,
        explanation:
          "Always place static system instructions, tool schemas, and few-shot examples at the top of the prompt, and put dynamic timestamps or user metadata at the end.",
      },
      {
        question:
          "In a structured triage Java `record`, why should `String reasoning` be declared BEFORE `Priority priority`?",
        options: [
          "Jackson requires alphabetical field order",
          "LLMs generate tokens autoregressively left-to-right, so generating `reasoning` first allows the model to analyze evidence before committing to the `priority` enum",
          "Java records require String fields before enums",
          "It reduces output token count by 50%",
        ],
        correctIndex: 1,
        explanation:
          "When `priority` appears first, the model must guess the label immediately and then rationalize it afterward; putting `reasoning` first lets Chain-of-Thought inform the final label.",
      },
    ],
    linkedQuestionId: "genai-int-prompting-structured-output",
    references: [
      {
        label: "Spring AI — Structured Output Converter",
        url: "https://docs.spring.io/spring-ai/reference/api/structured-output-converter.html",
      },
      {
        label: "Anthropic — Prompt Engineering & Prompt Caching Best Practices",
        url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview",
      },
    ],
  },

  // ===================== LESSON 4 =====================
  {
    id: "lesson-genai-embeddings-vectordb",
    track: "genai",
    level: "intermediate",
    category: "Retrieval Core",
    order: 4,
    title: "Embeddings & Vector Databases",
    subtitle:
      "Dense vector geometry, similarity metrics, HNSW vs. IVF indexing, metadata pre-filtering, hybrid BM25 + RRF, and pgvector vs. Qdrant/Pinecone",
    readMinutes: 11,
    summary:
      "Keyword search (`LIKE '%refund%'`) misses synonyms like 'chargeback' or 'billing reversal', while pure vector search struggles with exact SKU codes, error IDs, and acronyms. Mastering embedding models, distance metrics, HNSW approximate nearest neighbor indexing, and hybrid PostgreSQL `pgvector` architecture is essential for building high-recall enterprise retrieval.",
    learningObjectives: [
      "Explain how `EmbeddingModel` projects text into fixed-length dense vectors and why changing embedding models requires full index re-ingestion.",
      "Choose the right distance metric (Cosine vs. Inner Product vs. L2) and explain HNSW graph trade-offs (`m`, `ef_construction`, `ef_search`) vs. IVFFlat.",
      "Solve the metadata post-filtering recall collapse bug using pre-filtering / iterative index scans and tenant partitioning.",
      "Compare PostgreSQL `pgvector` against dedicated vector databases (Qdrant, Pinecone, Milvus, Redis) across scale, consistency, and operational overhead.",
    ],
    intuition: {
      title: "Embeddings Turn Meaning into Coordinates; HNSW Is a Highway System Over That Map",
      body: "An embedding model maps sentences onto a high-dimensional map (e.g., 1,536 dimensions) where semantically similar ideas live in the same neighborhood. Scanning millions of vectors one by one (exact KNN) is too slow, so HNSW builds express highways on upper graph layers to jump near the target neighborhood in O(log N) hops, then walks local streets on layer 0 to find the top-K neighbors.",
    },
    keyTakeaways: [
      "Embedding vectors from different models (or even different versions/dimensions of the same family) live in incompatible coordinate spaces—never mix them in the same index.",
      "For normalized unit vectors (most modern embedding models), Cosine similarity and Dot Product (Inner Product) produce identical rankings, with Dot Product running slightly faster.",
      "HNSW gives fast high-recall search (~95–99%) at the cost of higher RAM usage and slower writes; IVFFlat uses less RAM but requires training/rebuilding clusters and suffers recall drops as data drifts.",
      "Pure vector search fails on exact identifiers (e.g., `ERR_4091`, `SKU-99812`, `CVE-2025-1234`)—combine dense vector search with PostgreSQL full-text BM25/`tsvector` via Reciprocal Rank Fusion (RRF).",
    ],
    sections: [
      {
        heading: "1. Vector Indexing (Exact vs. HNSW vs. IVFFlat) & Distance Metrics",
        body: "At 10k documents, exact brute-force scan takes milliseconds. At 1M–50M chunks, Approximate Nearest Neighbor (ANN) indexes trade a tiny sliver of recall (1–3%) for 50x–200x faster p99 latency.",
        table: {
          caption: "Vector Index & Database Selection Matrix",
          headers: ["Store / Index", "Strengths", "Limitations", "Best Fit"],
          rows: [
            [
              "PostgreSQL + pgvector (HNSW)",
              "ACID transactions with relational tables, SQL joins, RBAC ACLs, zero new infra",
              "HNSW index needs RAM; sharding/scaling beyond ~10–50M vectors needs careful tuning",
              "Default choice for 90% of Spring Boot apps (< 10M–20M vectors)",
            ],
            [
              "Qdrant / Milvus",
              "Purpose-built Rust/C++ ANN, native payload pre-filtering, scalar/binary quantization, horizontal sharding",
              "Separate distributed cluster to operate + eventual sync with primary RDBMS",
              "50M+ vectors, ultra-low p99 latency, heavy multi-vector/sparse+dense workloads",
            ],
            [
              "Pinecone (Managed)",
              "Serverless auto-scaling, zero index ops, namespace isolation",
              "Vendor lock-in, egress/data residency constraints, higher cost at steady scale",
              "Fast MVP / managed cloud teams with strict no-ops preference",
            ],
            [
              "Redis Stack (Vector)",
              "Sub-millisecond in-memory search + semantic caching + chat memory in one tier",
              "RAM cost per million 1536-dim vectors is steep without quantization",
              "Semantic LLM response caching & hot session retrieval",
            ],
          ],
        },
      },
      {
        heading: "2. PostgreSQL pgvector HNSW Setup & The Pre-Filtering Trap",
        body: "In multi-tenant SaaS, every vector query MUST filter by `tenant_id` (and user ACLs). With naive post-filtering, the HNSW index returns the global top-10 vectors first and THEN filters by `tenant_id = 'acme'`—returning 0 results even when Acme has thousands of relevant docs! In pgvector 0.8+, enable `hnsw.iterative_scan` or partition by tenant so filtered queries maintain high recall.",
        code: {
          language: "sql",
          title: "PostgreSQL pgvector Schema, HNSW Index & Hybrid RRF Query",
          snippet: `CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE vector_store (
  id         UUID PRIMARY KEY,
  tenant_id  TEXT NOT NULL,
  content    TEXT NOT NULL,
  metadata   JSONB NOT NULL,
  embedding  vector(1536) NOT NULL,
  tsv        tsvector GENERATED ALWAYS AS (to_tsvector('english', content)) STORED
);

-- HNSW index using cosine distance (m=16 links/node, ef_construction=64 build accuracy)
CREATE INDEX idx_vector_hnsw ON vector_store
  USING hnsw (embedding vector_cosine_ops) WITH (m = 16, ef_construction = 64);

-- GIN index for lexical keyword search (exact SKUs, error codes, acronyms)
CREATE INDEX idx_vector_tsv ON vector_store USING gin (tsv);
CREATE INDEX idx_vector_tenant ON vector_store (tenant_id);

-- pgvector 0.8+: prevent recall collapse on selective metadata filters
SET LOCAL hnsw.ef_search = 100;
SET LOCAL hnsw.iterative_scan = relaxed_order;`,
        },
        callout: {
          type: "warning",
          title: "Memory Math for HNSW Vectors",
          body: "1 million 1536-dim float32 vectors take `1,000,000 × 1536 × 4 bytes ≈ 6.1 GB` raw, plus ~1.5x–2x overhead for the HNSW graph (~12–16 GB RAM). Use Matryoshka dimension reduction (e.g., 512 or 768 dims) or `halfvec` (float16) / binary quantization to cut RAM by 50–90% with <1% recall loss.",
        },
      },
      {
        heading: "3. Spring AI VectorStore Configuration & Filtered Similarity Search",
        body: "Spring AI's `VectorStore` abstracts `PgVectorStore`, Qdrant, and Pinecone behind a uniform `SearchRequest` API with portable `FilterExpressionBuilder` predicates so tenant and permission filters are enforced cleanly in Java.",
        code: {
          language: "java",
          title: "Tenant-Scoped Similarity Search with Spring AI PgVectorStore",
          snippet: `@Service
public class KnowledgeSearchService {

  private final VectorStore vectorStore;

  public KnowledgeSearchService(VectorStore vectorStore) {
    this.vectorStore = vectorStore;
  }

  public List<Document> searchForTenant(String query, String tenantId, Set<String> userRoles) {
    FilterExpressionBuilder b = new FilterExpressionBuilder();
    Filter.Expression filter = b.and(
        b.eq("tenantId", tenantId),
        b.in("accessRole", userRoles.toArray())
    ).build();

    SearchRequest request = SearchRequest.builder()
        .query(query)
        .topK(12)                    // Over-fetch for downstream reranking
        .similarityThreshold(0.72)   // Drop low-signal semantic noise
        .filterExpression(filter)
        .build();

    return vectorStore.similaritySearch(request);
  }
}`,
        },
      },
    ],
    glossary: [
      {
        term: "HNSW (Hierarchical Navigable Small World)",
        definition: "Multi-layer proximity graph ANN index offering fast O(log N) search and high recall at higher RAM cost.",
      },
      {
        term: "Cosine Similarity",
        definition: "Measures the angle between two vectors (-1 to 1), ignoring magnitude so short and long texts compare cleanly.",
      },
      {
        term: "Post-Filtering Recall Collapse",
        definition: "Failure mode where an ANN index returns top-K global matches before applying a selective `WHERE` filter, leaving fewer than K (or zero) results.",
      },
      {
        term: "Reciprocal Rank Fusion (RRF)",
        definition: "Score-free rank merging formula `1 / (k + rank_i)` that combines dense vector rankings with lexical BM25 rankings cleanly.",
      },
    ],
    interviewScript:
      "For most Spring Boot workloads under 10–20 million chunks, I default to PostgreSQL with `pgvector` HNSW rather than introducing a separate distributed vector database—keeping vector embeddings, relational metadata, and tenant ACLs in one ACID store. I pair `halfvec` HNSW indexing with PostgreSQL `tsvector` lexical search fused via Reciprocal Rank Fusion so exact error codes and SKUs never fail semantic lookup, and I enable `hnsw.iterative_scan` or tenant partitioning to prevent post-filtering recall collapse.",
    interviewPitfalls: [
      "Upgrading from `text-embedding-3-small` to a new embedding model in production without re-embedding existing rows—silently comparing incompatible vector spaces.",
      "Returning `topK=3` directly from a post-filtered ANN query in a 500-tenant table and wondering why small tenants get empty results.",
      "Introducing a separate Pinecone/Milvus cluster for 50,000 docs when PostgreSQL `pgvector` already exists in the stack and avoids dual-write sync bugs.",
    ],
    quickCheck: [
      {
        question:
          "Users report that searching for exact error code `ORA-01555` or invoice ID `INV-88412` fails in your pure-vector `pgvector` search. What is the cleanest architectural fix?",
        options: [
          "Increase embedding dimensions from 1536 to 3072",
          "Implement Hybrid Search combining dense vector similarity with lexical BM25/`tsvector` keyword search merged via Reciprocal Rank Fusion (RRF)",
          "Lower temperature to 0.0 on the ChatModel",
          "Disable HNSW indexing",
        ],
        correctIndex: 1,
        explanation:
          "Dense embeddings capture semantic meaning but blur rare alphanumeric IDs and codes. Hybrid search (dense + lexical BM25 merged via RRF) delivers high recall on both concepts and exact tokens.",
      },
      {
        question:
          "Why can upgrading an `EmbeddingModel` without re-indexing stored vectors silently break RAG retrieval?",
        options: [
          "PostgreSQL rejects vectors from newer models",
          "Different embedding models map text into completely different coordinate geometries, so cosine similarity between old doc vectors and new query vectors becomes meaningless",
          "Newer models only support L2 distance",
          "Spring AI caches old embeddings in JVM Metaspace",
        ],
        correctIndex: 1,
        explanation:
          "Query and document vectors must be produced by the exact same embedding model and dimension; model upgrades require dual-index shadow ingestion and atomic cutover.",
      },
    ],
    linkedQuestionId: "genai-int-embeddings-vector-db",
    references: [
      {
        label: "Spring AI — Vector Databases & PgVectorStore",
        url: "https://docs.spring.io/spring-ai/reference/api/vectordbs/pgvector.html",
      },
      {
        label: "pgvector — HNSW Indexing & Iterative Index Scans",
        url: "https://github.com/pgvector/pgvector",
      },
    ],
  },
];
