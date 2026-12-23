import type { Lesson } from "../lessons";

export const SYSTEM_DESIGN_LESSONS_PART_3: Lesson[] = [
  // ===================== LESSON 16 [NEW] =====================
  {
    id: "lesson-sd-int-clean-core-domain",
    track: "system-design",
    level: "intermediate",
    category: "Web Architecture",
    order: 16,
    title: "Web Application Architecture: Separating Core Domain from Infrastructure",
    subtitle:
      "The 2 Core Code rules, Transaction Script decay, Domain Models (Entities & Value Objects) & Repository Pattern",
    readMinutes: 11,
    summary:
      "Most web applications turn into painful legacy codebases not because of scale, but because business logic is tangled with SQL queries, HTTP requests, and framework annotations. Learn the exact boundary between Core Code and Infrastructure Code, how to enforce invariants inside Domain Models, and how the Repository Pattern unlocks millisecond in-memory testing.",
    learningObjectives: [
      "Classify any method as Core Code or Infrastructure Code using the 2 strict independence rules.",
      "Spot the 'Leaky Abstraction Trap' where hiding SQL behind a DB-shaped interface still pollutes core code.",
      "Refactor a mixed 'Transaction Script' controller into an invariant-enforcing Domain Model (Entities + immutable Value Objects).",
      "Isolate persistence behind a Domain Repository interface implemented by an Infrastructure adapter (and an in-memory fake for tests).",
    ],
    intuition: {
      title: "Business Story vs. Technical Plumbing",
      body: "Reading core domain code should immediately tell the business story ('place e-book order, calculate total, enforce valid email, save order')—not force you to mentally reverse-engineer raw SQL inserts, HTTP request parsing, and framework session calls. If a piece of code can execute cleanly inside a standalone Java main() using only CPU and RAM, it is Core Code; the moment it reaches out to a database, network, filesystem, system clock, or framework container, that boundary is Infrastructure.",
    },
    keyTakeaways: [
      "Core Code obeys 2 rules: (1) zero direct dependency on external systems (DB, HTTP APIs, files, SMTP, system clock), and (2) zero requirement for a special runtime/framework context (Spring web container, HTTP Session).",
      "Abstraction alone does NOT make infrastructure code into core code: calling `DbConnection.insert(\"orders\", map)` still couples business logic to database table/column schemas.",
      "Entities have a unique identity and mutable lifecycle (`Order`); Value Objects have no identity, compare by value, and are strictly immutable (`EmailAddress`, `Money` Java 21 records).",
      "The Repository Pattern defines a collection-like contract in Domain (`OrderRepository.save(order)`) and isolates SQL/JPA mapping inside Infrastructure (`JdbcOrderRepository`), enabling zero-DB unit tests with `InMemoryOrderRepository`.",
    ],
    sections: [
      {
        heading: "1. The Two Rules of Core Code vs. Infrastructure Code",
        body: "When deciding where a class belongs, ignore which folder it currently lives in (`utils/`, `services/`, `models/`) and apply two functional tests: **(1) Does it touch any external system (DB, network, disk, system clock)?** and **(2) Does it require a web framework or runtime container to execute?** If the answer to both is NO, it is **Core Code**; if either answer is YES, it is **Infrastructure Code**.\n\nNotice how decoupling pays off over any system living longer than ~2 years: frameworks, ORMs, and payment providers evolve on completely different schedules than your business rules.",
        table: {
          caption: "Mixed 'Transaction Script' Controller vs. Decoupled Core & Infrastructure",
          headers: ["Dimension", "Mixed Controller (Transaction Script)", "Decoupled Core + Infrastructure"],
          rows: [
            ["Readability", "Business rules buried under SQL, HTTP params & session writes", "Domain methods express exact business intent directly"],
            ["Data Invariants", "Invalid email or negative quantity can slip straight into SQL", "Entity/Value Object constructors reject invalid state immediately"],
            ["Automated Testing", "Requires live DB, Spring context & mocked HTTP sessions (slow/flaky)", "Core runs in isolated RAM unit tests in milliseconds; adapters get targeted integration tests"],
            ["Tech & Framework Upgrades", "Switching DB or upgrading Spring/ORM ripples across business logic", "Changes stay contained inside outer Infrastructure adapter classes"],
            ["Reusability", "Logic trapped inside HTTP controller; duplicated for CLI/queues", "Same core logic runs from REST API, CLI batch jobs, or Kafka consumers"],
          ],
        },
        callout: {
          type: "warning",
          title: "Watch Out for the Leaky Abstraction Trap",
          body: "Wrapping JDBC behind an interface like `SqlConnection.insert(String table, Map<String, Object> row)` does NOT turn your registration service into Core Code—it still knows about database tables and column names! True decoupling hides persistence behind domain-level ports (`OrderRepository.save(Order)`) and wraps even system time behind a `Clock` interface (`clock.instant()`).",
        },
      },
      {
        heading: "2. Domain Model (Entities & Value Objects) + Repository Pattern",
        body: "Instead of passing raw maps or anemic ORM tables through controllers, promote core concepts to first-class Domain objects that enforce their own invariants at construction time. Distinguish **Entities** (tracked by ID, e.g., `Order`) from **Value Objects** (immutable self-validating values like `EmailAddress` or `Money`—natural fits for Java 21 `record`s).\n\nHere is a classic E-book Order flow refactored from a mixed controller into pure Core Domain (`Order`, `EmailAddress`, `OrderRepository`) plus an isolated Infrastructure adapter (`JdbcOrderRepository`):",
        code: {
          language: "java",
          title: "Domain Value Object, Entity, Port & Infrastructure Adapter (Java 21)",
          snippet: `// ===== DOMAIN LAYER (Pure Java — zero Spring/SQL/HTTP imports) =====
public record EmailAddress(String value) {
  public EmailAddress {
    if (value == null || !value.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
      throw new IllegalArgumentException("Invalid customer email");
    }
  }
}

public final class Order {
  private final long ebookId;
  private final EmailAddress customerEmail;
  private final int quantity;
  private final long pricePerUnitCents;
  private final long totalAmountCents;

  public Order(long ebookId, EmailAddress email, int quantity, long pricePerUnitCents) {
    if (ebookId <= 0) throw new IllegalArgumentException("ebookId must be > 0");
    if (quantity <= 0) throw new IllegalArgumentException("quantity must be > 0");
    if (pricePerUnitCents < 0) throw new IllegalArgumentException("price must be >= 0");
    this.ebookId = ebookId;
    this.customerEmail = email;
    this.quantity = quantity;
    this.pricePerUnitCents = pricePerUnitCents;
    this.totalAmountCents = Math.multiplyExact(quantity, pricePerUnitCents);
  }
  // Getters & domain behaviors (e.g., applyDiscount, confirm) — no DB/HTTP code
}

public interface OrderRepository {
  long save(Order order);
  Order getById(long orderId);
}

// ===== INFRASTRUCTURE LAYER (Isolated SQL / Spring JDBC adapter) =====
public final class JdbcOrderRepository implements OrderRepository {
  private final JdbcClient jdbc;
  public JdbcOrderRepository(JdbcClient jdbc) { this.jdbc = jdbc; }

  @Override
  public long save(Order order) {
    return jdbc.sql("INSERT INTO orders (ebook_id, email, quantity, amount_cents) VALUES (?, ?, ?, ?) RETURNING id")
        .params(order.ebookId(), order.customerEmail().value(), order.quantity(), order.totalAmountCents())
        .query(Long.class).single();
  }
}`,
        },
      },
      {
        heading: "3. Testing Benefit: Millisecond Unit Tests + Focused Integration Tests",
        body: "Because `Order` and `OrderRepository` carry zero framework dependencies, you split verification cleanly along architectural seams:",
        steps: [
          "Pure Domain Unit Tests (<5ms): Instantiate `new Order(...)` and `new EmailAddress(...)` directly in JUnit 5—verify boundary invariants (quantity = 0, malformed email, total calculation) with zero Spring Boot startup.",
          "Use-Case Tests with In-Memory Fake: Implement `InMemoryOrderRepository` backed by a `HashMap<Long, Order>` to test end-to-end orchestration without Docker or PostgreSQL.",
          "Targeted Adapter Integration Tests: Test `JdbcOrderRepository` once against a real PostgreSQL container (Testcontainers) to verify SQL column mapping, constraints, and `getById` hydration.",
        ],
      },
    ],
    glossary: [
      { term: "Core Code", definition: "Pure domain and use-case code that executes in memory with zero external I/O or framework runtime requirements." },
      { term: "Transaction Script", definition: "Procedural style writing validation, SQL queries, and HTTP response logic sequentially inside a controller method." },
      { term: "Entity vs. Value Object", definition: "Entities are distinguished by unique identity and lifecycle; Value Objects are immutable and compared strictly by value." },
      { term: "Repository Pattern", definition: "Collection-like domain interface abstracting entity persistence so core logic never knows whether storage is SQL, NoSQL, or RAM." },
    ],
    interviewScript:
      "\"I enforce a strict boundary between Core Domain code and Infrastructure code: Core must run purely in RAM with zero database, HTTP, or framework dependencies. I model domain invariants inside Entity and immutable Value Object constructors rather than procedural controller scripts, hide persistence behind a domain `OrderRepository` interface, and keep SQL/JPA mapping isolated in an Infrastructure adapter—giving us millisecond unit tests with an in-memory fake and low-risk framework upgrades.\"",
    interviewPitfalls: [
      "Thinking a class is 'Core Code' simply because it sits in a `service/` package, even though it injects `JdbcTemplate`, `HttpServletRequest`, or `RestTemplate`.",
      "Passing raw unvalidated primitives/maps through controllers instead of validating invariants at Entity / Value Object creation time.",
      "Exposing JPA `@Entity` classes directly as both persistence schema and domain model across every layer without protecting domain invariants.",
    ],
    quickCheck: [
      {
        question:
          "A class `UserRegistration` lives in `domain/service/` and avoids calling JDBC directly, instead calling an injected `DbConnection.insert(\"users\", rowMap)` interface. Is `UserRegistration` pure Core Code?",
        options: [
          "Yes, because it uses a Java interface",
          "No — the interface leaks database table/schema details, so `UserRegistration` is still coupled to infrastructure concerns",
          "Yes, as long as it uses Spring Boot",
          "Only if `rowMap` is a `HashMap`",
        ],
        correctIndex: 1,
        explanation:
          "Abstraction alone does not decouple infrastructure. Only a domain-level contract like `UserRepository.save(User)` hides storage technology and schema details from core code.",
      },
      {
        question:
          "What is the primary distinction between a Domain Entity (`Order`) and a Value Object (`EmailAddress` or `Money`)?",
        options: [
          "Value Objects are stored in NoSQL while Entities are stored in SQL",
          "Entities have a distinct identity and mutable lifecycle over time, whereas Value Objects have no identity, are immutable, and are equal whenever their values match",
          "Entities cannot have constructors",
          "Value Objects are only used in frontend React components",
        ],
        correctIndex: 1,
        explanation:
          "Two `Money(100, USD)` instances are interchangeable (Value Object), whereas two `Order` instances with identical items are distinct orders because of their unique `OrderId` (Entity).",
      },
      {
        question:
          "Why does enforcing invariants inside the `Order` constructor (e.g., rejecting `quantity <= 0` or invalid email) beat checking them ad-hoc before SQL inserts?",
        options: [
          "It guarantees no half-initialized or invalid `Order` object can ever exist anywhere in memory or reach persistence",
          "It eliminates the need for database indexes",
          "Java compilers automatically generate SQL migrations from constructors",
          "It removes the need for HTTP status codes",
        ],
        correctIndex: 0,
        explanation:
          "Validating invariants at construction prevents invalid domain state from spreading across services and duplicating defensive checks everywhere.",
      },
    ],
    linkedQuestionId: "sd-int-clean-core-domain",
    references: [
      { label: "Martin Fowler — Patterns of Enterprise Application Architecture (Repository)", url: "https://martinfowler.com/eaaCatalog/repository.html" },
    ],
  },

  // ===================== LESSON 17 [NEW] =====================
  {
    id: "lesson-sd-int-cqrs-read-models-commands",
    track: "system-design",
    level: "intermediate",
    category: "Web Architecture",
    order: 17,
    title: "Read Models, View Models (CQRS) & Application Services with Commands",
    subtitle:
      "Separating Write Entities from Read/View DTOs, thin controllers, Command Objects & DI vs Service Locator",
    readMinutes: 10,
    summary:
      "Reusing mutable domain entities to render UI screens and JSON APIs bloats your core model and leaks state-changing methods to presentation code. Learn how Read Models & View Models pave a pragmatic path to CQRS, and how Application Services + Command Objects make use cases completely framework-agnostic.",
    learningObjectives: [
      "Explain why reusing mutable Write Entities for read/UI rendering violates least capability and causes legacy bloat.",
      "Distinguish Write Models, Read Models, and View Models (DTOs)—and apply pragmatic shared-DB CQRS before jumping to dual databases.",
      "Extract use-case orchestration out of fat controllers into framework-agnostic Application Services accepting Command DTOs.",
      "Contrast Constructor Dependency Injection (Composition Root) against the Service Locator anti-pattern.",
    ],
    intuition: {
      title: "Don't Hand Restaurant Customers the Keys to the Kitchen",
      body: "A Write Entity (`Ebook`) carries powerful state-changing operations like `changePrice()` or `archive()`. Passing that live entity to a storefront page that only needs to print a title and formatted price hands the UI layer unnecessary mutation power and forces one class to satisfy contradictory read/write demands. Instead, serve immutable Read/View DTOs tailored to each screen, and route state changes through explicit Command Objects handled by Application Services.",
    },
    keyTakeaways: [
      "Write Models (Entities/Aggregates) exist to protect invariants during mutations; Read Models & View Models are lightweight, immutable DTOs optimized purely for queries and UI/JSON serialization.",
      "You don't need two separate databases to benefit from CQRS: start pragmatically with dedicated Read Repositories executing lean SQL projections (`SELECT ... JOIN ...`) into immutable Java `record` ViewModels on the same database.",
      "Application Services (`PlaceOrderService`) orchestrate a single use case via an explicit Command DTO (`PlaceOrderCommand`), keeping HTTP Controllers thin (parse request → build command → call service → map response).",
      "Always inject dependencies via constructors (wired at the Composition Root) rather than pulling them dynamically through a Service Locator (`applicationContext.getBean(...)`), which hides dependencies and hurts testability.",
    ],
    sections: [
      {
        heading: "1. Write Model vs. Read Model vs. View Model (Pragmatic CQRS)",
        body: "When one `Order` class tries to serve checkout transactions, admin dashboards, CSV exports, and mobile JSON APIs simultaneously, it turns into an unmaintainable god-object carrying sensitive internal fields and dozens of ad-hoc getters. Splitting reads from writes unlocks **CQRS (Command Query Responsibility Segregation)** incrementally without premature distributed complexity:",
        table: {
          caption: "Write Model vs. Read Model vs. View Model",
          headers: ["Model Type", "Mutability & Purpose", "Data Source Strategy", "Example"],
          rows: [
            ["Write Model (Entity / Aggregate)", "Mutable state + business invariants & domain behaviors", "Loaded & saved via Domain Repository (`OrderRepository`)", "`Order.confirm()`, `Ebook.changePrice(Money)`"],
            ["Read Model (Query Projection)", "Immutable; exact subset of fields required for a query/report", "Dedicated Read Repository (lean SQL query or event-synced read table/index)", "`EbookPriceReadModel(id, priceCents)` or `GetPrice.ofEbook(id)`"],
            ["View Model (UI / API DTO)", "Immutable primitives/strings formatted for HTML or JSON serialization", "Built directly by `OrderListViewRepository` with multi-table `JOIN`s", "`OrderListViewModel(orderId, orderDate, customerName, formattedTotal)`"],
          ],
        },
        callout: {
          type: "tip",
          title: "Shared-DB Read Repositories vs. Separate CQRS Read Stores",
          body: "Start simple: let `SqlOrderListViewRepository` run an optimized multi-table `JOIN` directly against the primary DB (adding an integration test so read mappings stay in sync when write schemas evolve). Only graduate to a separate event-synced read store (Elasticsearch / materialized projection table via Domain Events) when read scale or query latency genuinely demands it.",
        },
      },
      {
        heading: "2. Application Services, Command Objects & Thin Controllers",
        body: "A fat controller mixes HTTP parsing, validation, stock checks, domain creation, DB writes, and response formatting—trapping business workflows inside HTTP. By introducing an **Application Service** (`PlaceOrderService`) and a **Command Object** (`PlaceOrderCommand` representing user intent—not a CLI command!), the exact same use case can be invoked from a REST API, a background queue worker, a CLI import job, or a JUnit test:",
        code: {
          language: "java",
          title: "Command DTO, Framework-Agnostic Application Service & Thin Controller (Java 21)",
          snippet: `// 1. Command Object (immutable user intent DTO)
public record PlaceOrderCommand(long customerId, long productId, int quantity, String email) {}

// 2. Application Service (Application Layer — orchestrates Domain & Ports, zero HTTP/Request code)
public final class PlaceOrderService {
  private final OrderRepository orderRepo;
  private final ProductRepository productRepo;

  // Constructor Injection (NOT Service Locator!)
  public PlaceOrderService(OrderRepository orderRepo, ProductRepository productRepo) {
    this.orderRepo = orderRepo;
    this.productRepo = productRepo;
  }

  public OrderId handle(PlaceOrderCommand cmd) {
    Product product = productRepo.getById(cmd.productId());
    if (!product.isInStock(cmd.quantity())) {
      throw new OutOfStockException(cmd.productId());
    }
    Money total = product.price().multiply(cmd.quantity());
    OrderId orderId = orderRepo.nextIdentity();
    Order order = Order.create(orderId, cmd.customerId(), product, cmd.quantity(), total);
    orderRepo.save(order);
    return orderId;
  }
}

// 3. Thin REST Controller (Infrastructure / Delivery Layer)
@RestController
@RequestMapping("/api/orders")
public class OrderController {
  private final PlaceOrderService placeOrderService;
  private final OrderListViewRepository orderListViews;

  public OrderController(PlaceOrderService placeOrderService, OrderListViewRepository orderListViews) {
    this.placeOrderService = placeOrderService;
    this.orderListViews = orderListViews;
  }

  @PostMapping
  public ResponseEntity<Map<String, String>> placeOrder(@Valid @RequestBody PlaceOrderRequest req) {
    OrderId id = placeOrderService.handle(
        new PlaceOrderCommand(req.customerId(), req.productId(), req.quantity(), req.email()));
    return ResponseEntity.status(201).body(Map.of("orderId", id.value()));
  }

  @GetMapping("/recent")
  public List<OrderListViewModel> recentOrders(@RequestParam(defaultValue = "20") int limit) {
    return orderListViews.findRecentOrders(limit); // Direct immutable ViewModel — never returns Write Entity!
  }
}`,
        },
      },
      {
        heading: "3. Dependency Injection vs. Service Locator",
        body: "Application Services depend on interfaces (`OrderRepository`, `Mailer`). Never fetch them inside a method via a global **Service Locator** (e.g., `SpringContext.getBean(OrderRepository.class)` or Laravel's `app()->make(...)`): Service Locators hide class dependencies, tie core services to the framework container, and fail late at runtime. Instead, declare every collaborator explicitly in the constructor and wire concrete implementations once at the **Composition Root** (Spring `@Configuration` / DI container).",
      },
    ],
    glossary: [
      { term: "CQRS", definition: "Command Query Responsibility Segregation—separating state-mutating write models (Commands) from query-optimized read models (Queries)." },
      { term: "View Model (DTO)", definition: "Immutable, serialization-ready projection containing only the exact formatted fields a UI screen or JSON endpoint requires." },
      { term: "Application Service", definition: "Framework-agnostic use-case orchestrator that takes a Command DTO, coordinates Domain objects & Repositories, and manages transactions." },
      { term: "Composition Root", definition: "The single startup location where concrete Infrastructure adapters are bound to Domain/Application interfaces via Dependency Injection." },
    ],
    interviewScript:
      "\"I separate Write Models from Read/View Models so mutable domain entities never leak into JSON APIs or bloat with reporting fields. For reads, dedicated Read Repositories project lean immutable ViewModels directly from optimized SQL queries (graduating to event-synced read stores only if scale requires). For writes, thin HTTP controllers translate requests into explicit `Command` DTOs and delegate to framework-agnostic Application Services wired via constructor Dependency Injection.\"",
    interviewPitfalls: [
      "Returning JPA/Domain Write Entities straight from `@RestController`—accidentally exposing sensitive internal fields (`internalNotes`, password hashes) or triggering lazy-load exceptions.",
      "Assuming CQRS always mandates two separate databases + Kafka on Day 1 instead of starting with separated Read/Write models over a shared database.",
      "Putting complex domain calculations inside the Application Service instead of pushing business rules down into Domain Entities / Domain Services.",
    ],
    quickCheck: [
      {
        question:
          "Why is returning a mutable Domain Write Entity (`Order` or `Ebook`) directly to a UI template or JSON endpoint considered an architectural anti-pattern?",
        options: [
          "Java cannot serialize classes with private fields",
          "It leaks state-mutating methods and sensitive internal fields to presentation layers, bloats one class with competing read/write needs, and couples API responses to domain refactors",
          "It disables SQL transactions",
          "View Models cannot contain strings or numbers",
        ],
        correctIndex: 1,
        explanation:
          "Immutable Read/View Models expose only the exact fields a screen or API contract needs, letting write entities stay focused on invariants and business behavior.",
      },
      {
        question:
          "What is the biggest practical benefit of wrapping use-case inputs in a `PlaceOrderCommand` DTO and delegating from `OrderController` to `PlaceOrderService`?",
        options: [
          "The use case becomes framework-agnostic—callable identically from REST APIs, CLI commands, queue workers, and fast in-memory unit tests without HTTP mocks",
          "It eliminates the need for input validation",
          "It automatically shards PostgreSQL tables",
          "It replaces HTTPS with gRPC",
        ],
        correctIndex: 0,
        explanation:
          "Decoupling use-case orchestration from HTTP `Request`/`Session` objects keeps controllers thin and makes core workflows reusable and trivial to unit test.",
      },
      {
        question:
          "Why is Constructor Dependency Injection preferred over calling a global Service Locator (`app.getBean(OrderRepository.class)`) inside `PlaceOrderService`?",
        options: [
          "Service Locators cannot instantiate interfaces",
          "Constructor Injection makes all collaborators explicit at compile time, removes framework container coupling from Application Services, and allows passing mocks/fakes cleanly in unit tests",
          "Constructor Injection runs without a JVM",
          "Service Locators prevent using PostgreSQL",
        ],
        correctIndex: 1,
        explanation:
          "Service Locators conceal hidden dependencies until runtime and tie application classes to a global container; Constructor Injection enforces explicit, testable contracts.",
      },
    ],
    linkedQuestionId: "sd-int-cqrs-application-services",
    references: [
      { label: "Martin Fowler — CQRS", url: "https://martinfowler.com/bliki/CQRS.html" },
    ],
  },

  // ===================== LESSON 18 [NEW] =====================
  {
    id: "lesson-sd-adv-layered-hexagonal-architecture",
    track: "system-design",
    level: "advanced",
    category: "Web Architecture",
    order: 18,
    title: "Modern Layered Architecture & Hexagonal Architecture (Ports & Adapters)",
    subtitle:
      "Domain-Application-Infrastructure Dependency Rule, Driving vs Driven Ports, 1-to-N Adapters & Bounded Contexts",
    readMinutes: 11,
    summary:
      "Traditional 3-tier architectures frequently degrade into database-driven Active Record coupling or 'lasagna code'. Master modern DDD Layered Architecture (Domain → Application → Infrastructure) and Alistair Cockburn's Hexagonal Architecture (Ports & Adapters) to keep core business logic portable, testable, and resilient to technology churn.",
    learningObjectives: [
      "Contrast traditional bottom-up 3-tier architectures with Modern DDD Layered Architecture and the strict one-way Dependency Rule.",
      "Design Primary/Driving (Input) Ports vs. Secondary/Driven (Output) Ports and 1-to-N swappable Adapters.",
      "Structure a production Java/Spring Boot Hexagonal codebase with Composition Root bindings for prod vs. test environments.",
      "Isolate cross-Bounded-Context integrations behind Anti-Corruption Ports while avoiding over-engineering on trivial CRUD.",
    ],
    intuition: {
      title: "The USB Port & Plug Principle",
      body: "Think of your application core as a laptop and Ports as standardized USB slots on its sides. The laptop doesn't care whether you plug in a mouse, flash drive, or webcam (Adapters)—as long as the plug obeys the USB protocol. Likewise, your core domain defines abstract Ports (`OrderRepository`, `OrderNotification`), and outer Adapters plug in PostgreSQL, MongoDB, SMTP, Slack, or in-memory test fakes without changing a single line of business logic.",
    },
    keyTakeaways: [
      "Modern Layered Architecture reverses traditional DB-first dependencies via the Dependency Rule: `Infrastructure/UI → Application → Domain`. Domain depends on NOTHING (Hollywood Principle: 'Don't call us, we'll call you').",
      "Hexagonal Architecture complements layering by explicitly naming every external boundary as a **Port** (interface/contract) paired with **1-to-N Adapters** (real prod adapters + in-memory fake adapters for fast testing).",
      "Driving (Primary/Input) Adapters push requests INTO the core (REST Controllers, CLI CSV importers, Test runners); Driven (Secondary/Output) Adapters are called BY the core (SQL repos, SMTP mailers, Stripe clients).",
      "Apply Hexagonal Architecture pragmatically: invest in Ports & Adapters around volatile integrations, complex domains, Bounded Context edges, and hard-to-test I/O—skip ceremony on trivial static CRUD.",
    ],
    sections: [
      {
        heading: "1. Traditional 3-Tier Pitfalls vs. Modern DDD Layered Architecture",
        body: "Classic 3-tier (`Presentation → Business → Data Access`) often fails in two ways: **spaghetti code** (controllers hitting DB directly, leaking logic across layers) or **bottom-up DB-first design** (generating Active Record models from SQL tables so business logic becomes a 'slave to the database'). Modern DDD / Clean Architecture flips the arrow using Dependency Inversion so **Domain** sits completely independent at the center:\n\n- **Domain Layer**: Entities, Aggregates, Value Objects, Domain Events, Domain Services, and Repository interfaces—100% pure language code, zero framework imports.\n- **Application Layer**: Use-case Handlers (`PlaceOrderHandler`), Command/Query DTOs, Transaction boundaries, and Application Event Listeners—depends ONLY on Domain.\n- **Infrastructure Layer**: Web Controllers, CLI commands, JPA/JDBC Repository implementations, Email/Payment gateways, and Spring `@Configuration` bindings—implements inner interfaces and absorbs all messy I/O.",
        code: {
          language: "architecture",
          title: "One-Way Compile-Time Dependency Rule (Inward Only)",
          snippet: `[ Presentation / UI ]  -->  [ Application Layer ]  -->  [ Domain Layer ]  <--  [ Infrastructure ]
  (REST / CLI / GUI)         (Use Cases / Tx / DTOs)     (Entities, Rules,       (JPA, SQL, SMTP,
                                                          Port Interfaces)        Stripe, Spring)

Runtime Flow:
  HTTP POST /orders -> OrderController (Infra) -> PlaceOrderHandler (App) -> Order (Domain)
                                                    |-> OrderRepository port -> JpaOrderRepository (Infra)
                                                    |-> OrderNotification port -> EmailOrderNotification (Infra)`,
        },
      },
      {
        heading: "2. Hexagonal Architecture: Primary (Input) vs. Secondary (Output) Ports",
        body: "Proposed by Alistair Cockburn (2005) specifically to make applications runnable and testable in isolation from UIs and databases, the hexagon's 6 sides are just a metaphor meaning 'multiple distinct interaction boundaries'. Each Port supports **1-to-N Adapters** (e.g., swapping Email → SMS, adding a CSV CLI import alongside REST, or dual-writing to SQL + NoSQL during a migration):",
        table: {
          caption: "Hexagonal Ports & 1-to-N Swappable Adapters",
          headers: ["Side / Direction", "Port (Contract in Core)", "Production Adapter(s) (Infra)", "Test / Dev Adapter (Infra)"],
          rows: [
            ["Primary / Driving (Input)", "Use-Case Input Port (`PlaceOrderUseCase` / Handler API)", "`OrderRestController` (HTTP), `ImportOrderCliCommand` (CSV CLI)", "JUnit 5 Direct Test Driver calling `handler.handle(cmd)`"],
            ["Secondary / Driven (Persistence)", "`OrderRepository` (Output Port in Domain)", "`JpaOrderRepository` (PostgreSQL), `MongoOrderRepository`", "`InMemoryOrderRepository` (Java `HashMap`)"],
            ["Secondary / Driven (Notification)", "`OrderNotification` (Output Port in Application)", "`SmtpEmailOrderNotification`, `SmsOrderNotification`", "`FakeLogOrderNotification` (records sent alerts in RAM)"],
            ["Secondary / Driven (Bounded Context)", "`CustomerContextPort` (`findCustomerById`)", "`CustomerContextHttpAdapter` (REST/gRPC client to Customer service)", "`StubCustomerContextAdapter` (fixed test fixture)"],
          ],
        },
      },
      {
        heading: "3. Spring Boot Package Layout, Port Wiring & Pragmatic Boundaries",
        body: "Organize packages by Bounded Context (`order/`) and layer so ArchUnit tests can deterministically forbid `domain` from importing `org.springframework.*` or `infrastructure.*`. Bind concrete adapters in one `@Configuration` class (and override them in test setups):",
        code: {
          language: "java",
          title: "Hexagonal Spring Boot Wiring & Zero-Framework Use-Case Unit Test (Java 21)",
          snippet: `// Package structure (enforced by ArchUnit):
// com.shop.order.domain        -> Order, Money, OrderPlacedEvent, OrderRepository (port)
// com.shop.order.application   -> PlaceOrderCommand, PlaceOrderHandler, OrderNotification (port)
// com.shop.order.infrastructure
//   .ui.http                   -> OrderRestController (Primary Adapter)
//   .ui.cli                    -> ImportOrderCsvCommand (Primary Adapter #2)
//   .persistence               -> JpaOrderRepository, InMemoryOrderRepository (Secondary Adapters)
//   .notifications             -> EmailOrderNotification, FakeOrderNotification (Secondary Adapters)
//   .config                    -> OrderHexagonConfig (Composition Root)

@Configuration
public class OrderHexagonConfig {
  @Bean
  PlaceOrderHandler placeOrderHandler(OrderRepository repo, OrderNotification notification) {
    return new PlaceOrderHandler(repo, notification); // Pure core wired to prod adapters
  }
}

// Fast isolated Unit Test — NO @SpringBootTest, NO PostgreSQL, NO SMTP server!
@Test
void placesOrderAndTriggersNotificationInMemory() {
  var fakeRepo = new InMemoryOrderRepository();
  var fakeNotify = new FakeOrderNotification();
  var handler = new PlaceOrderHandler(fakeRepo, fakeNotify);

  OrderId id = handler.handle(new PlaceOrderCommand(42L, 7L, 2, "ada@example.com"));

  assertThat(fakeRepo.getById(id)).isNotNull();
  assertThat(fakeNotify.notifiedOrderIds()).containsExactly(id);
}`,
        },
        callout: {
          type: "warning",
          title: "Avoid Over-Engineering ('Lasagna Architecture')",
          body: "Hexagonal Architecture adds interfaces, mappers, and files. Do NOT blindly create 6 layers and 4 DTO mappers for a trivial read-only lookup table! Focus Ports & Adapters on core business modules, volatile external integrations (payments, notifications, partner APIs), cross-Bounded-Context boundaries, and workflows that require fast isolated testing.",
        },
      },
    ],
    glossary: [
      { term: "Dependency Rule", definition: "Architectural invariant requiring source-code dependencies to point strictly inward toward Domain—never outward to frameworks or DBs." },
      { term: "Primary vs. Secondary Port", definition: "Primary (Driving) Ports receive external triggers (Web/CLI/Tests); Secondary (Driven) Ports let the core invoke outbound I/O (DB/Mail/APIs)." },
      { term: "Adapter (1-to-N)", definition: "Concrete Infrastructure implementation plugging a specific technology (or in-memory test fake) into an abstract Port." },
      { term: "Bounded Context Port", definition: "Anti-corruption output port isolating one domain context from another context's database or API schema." },
    ],
    interviewScript:
      "\"I combine Modern DDD Layering (`Infrastructure → Application → Domain`) with Hexagonal Ports & Adapters on core business modules. Domain defines pure entities and output port interfaces with zero framework imports; Infrastructure plugs in swappable adapters for REST, CLI, JPA, SMTP, or cross-context HTTP clients. In tests, we swap in `InMemoryRepository` and fake notification adapters for millisecond verification—while keeping trivial CRUD screens pragmatic to avoid lasagna over-engineering.\"",
    interviewPitfalls: [
      "Allowing the Domain layer to import Spring/JPA/Hibernate annotations, breaking the inward Dependency Rule and re-coupling business logic to database schema.",
      "Skipping integration tests for real adapters (`JpaOrderRepository`, `StripePaymentAdapter`) because unit tests with in-memory fakes pass—both layers need verification.",
      "Applying heavy Hexagonal ceremony indiscriminately to trivial CRUD admin tables, creating 'lasagna code' that slows the team down.",
    ],
    quickCheck: [
      {
        question:
          "In Modern Layered / Hexagonal Architecture, which direction must compile-time source-code dependencies ALWAYS point?",
        options: [
          "From Domain outward to Infrastructure and Framework controllers",
          "Strictly inward: Infrastructure and UI depend on Application and Domain, while Domain depends on nothing external",
          "Bidirectionally between Domain and ORM entities",
          "From Database tables upward to Business Logic",
        ],
        correctIndex: 1,
        explanation:
          "By inverting dependencies via Port interfaces owned by Domain/Application, outer Infrastructure adapters depend on the core while the core stays completely framework- and DB-agnostic.",
      },
      {
        question:
          "Your product team wants to add bulk order creation via uploaded CSV files alongside the existing web checkout UI. Under Hexagonal Architecture, what changes are required?",
        options: [
          "Rewrite the `Order` entity and `PlaceOrderHandler` to inspect whether input came from CSV or HTTP",
          "Add a new Primary/Driving Input Adapter (`ImportOrderCsvCommand`) that parses CSV rows into `PlaceOrderCommand` objects and invokes the existing `PlaceOrderHandler` untouched",
          "Duplicate the SQL insert statements inside a new CLI script",
          "Replace PostgreSQL with MongoDB",
        ],
        correctIndex: 1,
        explanation:
          "Because the core use case is exposed via an input port independent of HTTP, adding a new channel (CLI, Kafka consumer, partner API) only requires writing a new Driving Adapter.",
      },
      {
        question:
          "When Context A (`Order`) needs customer profile data owned by Context B (`Customer`), how does Hexagonal Architecture preserve Bounded Context isolation?",
        options: [
          "Query Context B's database tables directly inside Context A's `Order` entity",
          "Define a Secondary Output Port (`CustomerContextPort`) in Context A and implement an adapter (`CustomerContextHttpAdapter`) in Infrastructure so transport changes never touch Order's core",
          "Merge both services into one shared controller",
          "Store customer data in HTTP cookies",
        ],
        correctIndex: 1,
        explanation:
          "An output port acts as an anti-corruption seam: if integration later switches from REST to gRPC or an event-replicated local cache, only the Infrastructure adapter changes.",
      },
    ],
    linkedQuestionId: "sd-adv-hexagonal-ports-adapters",
    references: [
      { label: "Alistair Cockburn — Hexagonal Architecture (Ports & Adapters)", url: "https://alistair.cockburn.us/hexagonal-architecture/" },
      { label: "Reflectoring.io — Hexagonal Architecture with Java & Spring", url: "https://reflectoring.io/spring-hexagonal/" },
    ],
  },
];
