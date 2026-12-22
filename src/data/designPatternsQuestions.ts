import type { InterviewQuestion } from "../types/interview";

export const DESIGN_PATTERNS_QUESTIONS: InterviewQuestion[] = [
  {
    id: "dp-creational-singleton-factory",
    track: "design-patterns",
    level: "basic",
    subtopic: "Creational Patterns",
    title: "Thread-Safe Singleton & Factory Method in Modern Java",
    prompt:
      "You are designing a payment gateway SDK in Java 21. Explain how to implement a truly thread-safe Singleton (and when Spring DI makes manual Singletons unnecessary), and show how Factory Method decouples caller code from concrete gateway implementations (Stripe, Adyen, PayPal).",
    interviewerIntent:
      "Verifies JMM visibility awareness (volatile / holder idiom / enum), anti-pattern awareness around global state, and clean Open/Closed extensibility via Factory Method.",
    expectedConcepts: [
      "Enum Singleton (serialization & reflection safety) vs Initialization-on-Demand Holder idiom",
      "Why Double-Checked Locking requires volatile in the Java Memory Model",
      "Spring singleton bean scope vs GoF Singleton (testability & lifecycle)",
      "Factory Method delegates object creation to subclasses or dedicated creator interfaces",
      "Eliminating scattered if/else or switch instantiation blocks",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public interface PaymentGateway {
  String charge(long amountCents, String currency);
}

public abstract class PaymentProcessor {
  protected abstract PaymentGateway createGateway();

  public String process(long amountCents, String currency) {
    return createGateway().charge(amountCents, currency);
  }
}`,
    estimatedMinutes: 15,
    seniorAnswer:
      "For a pure-Java Singleton, prefer a single-element enum (immune to reflection and serialization attacks) or the Bill Pugh Initialization-on-Demand Holder class (lazy, lock-free via JVM class-initialization guarantees). In Spring Boot, avoid static Singletons altogether—register a standard @Service bean so tests can inject mocks. Use Factory Method when a workflow needs to construct a domain product whose concrete type varies by provider or subclass, keeping the core orchestration closed for modification.",
    staffUpgrade:
      "Call out that static Singletons are hidden global dependencies that couple unit tests and break multi-tenancy. Pair Factory Method with a Spring Map<String, PaymentGatewayFactory> or ServiceLoader SPI so new payment providers register without touching existing switch statements.",
    redFlags: [
      "Implementing Double-Checked Locking without volatile (partially constructed object publication bug)",
      "Using Singleton everywhere as a glorified global variable bag",
    ],
    followUpProbes: [
      "How does JVM class initialization make the static holder idiom thread-safe without synchronized?",
      "When would you escalate from Factory Method to Abstract Factory?",
    ],
    tradeOffs: [
      "Enum Singleton is concise and reflection-safe, but cannot lazily defer heavy initialization if other enum constants exist or extend a base class.",
      "Factory Method adds a parallel creator hierarchy; for simple cases, a static factory method or Supplier<T> registry is lighter.",
    ],
  },
  {
    id: "dp-creational-abstract-builder",
    track: "design-patterns",
    level: "intermediate",
    subtopic: "Creational Patterns",
    title: "Builder, Abstract Factory & Prototype for Complex Object Graphs",
    prompt:
      "Your multi-cloud provisioning engine must construct immutable ClusterConfig objects with 12 optional settings, create coherent families of cloud resources (AWS vs GCP networking + compute + storage), and clone validated baseline templates for staging environments. Show how Builder, Abstract Factory, and Prototype solve each concern in Java 21.",
    interviewerIntent:
      "Tests ability to pick the right creational pattern for telescoping constructors, product-family consistency, and deep-copy cloning.",
    expectedConcepts: [
      "Builder eliminates telescoping constructors and validates invariants in build()",
      "Abstract Factory enforces family consistency across related products (e.g., AWS VPC + EC2 + EBS)",
      "Prototype avoids expensive initialization by cloning configured templates",
      "Why Java's Object.clone() / Cloneable is broken (shallow copy, checked exception, bypasses constructors) vs copy constructors / record withers",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public interface CloudResourceFactory {
  ComputeNode createCompute(String size);
  ObjectStore createStorage(String bucket);
}`,
    estimatedMinutes: 20,
    seniorAnswer:
      "Use a fluent Builder (or Step Builder for compile-time required fields) returning an immutable Java record so ClusterConfig is validated atomically at build() time. Use Abstract Factory to bundle matching cloud primitives behind one factory interface so AWS compute can never be accidentally wired to GCP storage. Use Prototype via explicit copy constructors or deep-copy factories (never Object.clone()) to spawn customized environments from a pre-validated baseline.",
    staffUpgrade:
      "Highlight how Java records plus compact constructors validate invariants cleanly, and how Abstract Factory trades easy addition of new product families (adding Azure) against harder addition of new product types (adding a ManagedQueue method to every factory).",
    redFlags: [
      "Implementing Prototype with Object.clone() and forgetting deep-copy semantics for mutable collections",
      "Confusing Builder (step-by-step construction of one complex object) with Abstract Factory (family of related objects)",
    ],
    followUpProbes: [
      "How do you enforce required fields at compile time in a Java Builder?",
      "What happens when you add a 4th product type to an Abstract Factory with 5 cloud providers?",
    ],
    tradeOffs: [
      "Step Builder gives compile-time safety at the cost of extra interface boilerplate.",
      "Abstract Factory prevents mismatched product families, but extending the product interface touches every concrete factory.",
    ],
  },
  {
    id: "dp-structural-wrappers",
    track: "design-patterns",
    level: "basic",
    subtopic: "Structural Patterns",
    title: "Adapter vs Decorator vs Facade in Production Java APIs",
    prompt:
      "All three patterns wrap other objects—yet they solve completely different architectural problems. Design a document-export service that integrates a legacy XML library (Adapter), adds optional compression and AES encryption layers (Decorator), and exposes a single simple exportInvoice() entry point (Facade).",
    interviewerIntent:
      "Classic interview differentiator testing whether the candidate truly understands structural intent rather than memorizing UML boxes.",
    expectedConcepts: [
      "Adapter changes an incompatible interface into the target interface expected by the client",
      "Decorator preserves the exact same interface while dynamically stacking responsibilities",
      "Facade provides a simplified, coarse-grained interface over a complex subsystem",
      "JDK examples: InputStreamReader (Adapter), BufferedInputStream/GZIPOutputStream (Decorator), SLF4J LoggerFactory / Spring JdbcTemplate (Facade)",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public interface DataSink {
  void write(byte[] payload);
}

// Implement a compressing Decorator and a legacy Adapter`,
    estimatedMinutes: 15,
    seniorAnswer:
      "Adapter translates interface A into interface B so legacy or third-party code fits our domain port without modifying vendor classes. Decorator implements the exact same DataSink interface and delegates to an inner DataSink, letting callers compose new GzipDecorator(new AesEncryptDecorator(baseSink)) in any order without class explosion. Facade sits in front of multiple subsystems (billing repo, PDF renderer, sink pipeline, audit logger) and exposes one clean exportInvoice(id) method.",
    staffUpgrade:
      "Point out ordering sensitivity in Decorator chains (compress BEFORE encrypting—encrypted ciphertext has high entropy and will not compress!) and warn against turning a Facade into a God Object that leaks subsystem internals.",
    redFlags: [
      "Saying Adapter and Decorator are interchangeable",
      "Encrypting before compressing in a Decorator pipeline example",
    ],
    followUpProbes: [
      "How does java.io demonstrate both Adapter and Decorator?",
      "When does a Facade become an anti-pattern?",
    ],
    tradeOffs: [
      "Decorator avoids N×M subclass explosion, but deep wrapper stacks make debugging and identity checks (==) harder.",
      "Facade decouples clients from subsystem churn, while still allowing power users to bypass it if needed.",
    ],
  },
  {
    id: "dp-structural-composition",
    track: "design-patterns",
    level: "intermediate",
    subtopic: "Structural Patterns",
    title: "Bridge & Composite — Favoring Composition Over Inheritance",
    prompt:
      "Explain how Bridge prevents Cartesian class explosion when a Notification abstraction (Alert, Digest, Marketing) must work across multiple DeliveryChannels (Email, Slack, SMS), and how Composite models nested organizational units or RBAC permission trees uniformly.",
    interviewerIntent:
      "Evaluates mastery of composition over inheritance and recursive tree modeling with clean type safety.",
    expectedConcepts: [
      "Bridge splits an abstraction hierarchy from an implementation hierarchy connected via composition (N + M classes instead of N * M)",
      "Bridge is designed upfront for two independent axes of change (unlike Adapter, which retrofits existing incompatible code)",
      "Composite treats leaf nodes and composite containers uniformly through a shared component interface",
      "Real-world examples: JDBC DriverManager/Driver & SLF4J (Bridge), java.awt.Container / Spring CompositeCacheManager (Composite)",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public interface DeliveryChannel {
  void send(String recipient, String body);
}

public abstract class Notification {
  protected final DeliveryChannel channel;
  protected Notification(DeliveryChannel channel) { this.channel = channel; }
  public abstract void notifyUser(String recipient, String message);
}`,
    estimatedMinutes: 18,
    seniorAnswer:
      "Bridge separates 'what' (Notification policy/formatting) from 'how' (DeliveryChannel transport) so adding a new channel or notification type grows linearly (N + M) rather than quadratically (N × M). Composite defines a common interface like PermissionNode with both Leaf (SinglePermission) and Composite (PermissionGroup holding List<PermissionNode>) so callers evaluate hasPermission() recursively without instanceof checks.",
    staffUpgrade:
      "Discuss cycle protection in Composite graphs, immutable trees with Java sealed interfaces, and the safety-vs-transparency trade-off (whether add/remove methods live on the base Component interface or only on Composite).",
    redFlags: [
      "Confusing Bridge with Adapter",
      "Allowing unbounded cyclic references in Composite without cycle detection or immutability",
    ],
    followUpProbes: [
      "Should child-management methods like add()/remove() live on the Component interface or only on Composite?",
      "How does JDBC embody the Bridge pattern?",
    ],
    tradeOffs: [
      "Bridge adds an indirection layer—overkill if there is only one implementation axis.",
      "Composite simplifies client traversal, but enforcing leaf-only constraints requires either runtime checks or narrower interfaces.",
    ],
  },
  {
    id: "dp-structural-proxy-flyweight",
    track: "design-patterns",
    level: "advanced",
    subtopic: "Structural Patterns",
    title: "Dynamic Proxies (Spring AOP) & Flyweight Memory Optimization",
    prompt:
      "Deep-dive into how Java's Proxy pattern powers Spring @Transactional and lazy Hibernate entities (JDK Dynamic Proxy vs CGLIB), and explain how Flyweight cuts heap footprint when rendering millions of objects by separating intrinsic vs extrinsic state.",
    interviewerIntent:
      "Tests senior/staff JVM & Spring internals alongside practical memory optimization judgment.",
    expectedConcepts: [
      "Proxy controls access (Virtual/Lazy, Protection, Caching, Logging, Remote) behind the same interface",
      "JDK Dynamic Proxy (interface-based via InvocationHandler) vs CGLIB subclass proxy (fails on final classes/methods and self-invocation)",
      "Flyweight shares immutable intrinsic state in a factory cache while passing extrinsic state as method parameters",
      "JDK Flyweight examples: Integer.valueOf(-128..127), String intern pool, Font/Glyph caches",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public record GlyphStyle(String fontFamily, int sizePt, boolean bold) {}

public final class GlyphStyleFactory {
  private final Map<GlyphStyle, GlyphStyle> cache = new ConcurrentHashMap<>();
  public GlyphStyle intern(String font, int size, boolean bold) {
    GlyphStyle key = new GlyphStyle(font, size, bold);
    return cache.computeIfAbsent(key, k -> k);
  }
}`,
    estimatedMinutes: 20,
    seniorAnswer:
      "A Proxy stands in for a real subject to add cross-cutting control (auth, lazy loading, transactions) transparently. In Spring Boot, AOP wraps beans in JDK Dynamic Proxies or CGLIB subclasses—which is why calling this.internalMethod() bypasses @Transactional. Flyweight dramatically reduces heap pressure when millions of objects share repeated immutable attributes (intrinsic state) by pooling them in a ConcurrentHashMap factory and supplying unique coordinates/context (extrinsic state) at call time.",
    staffUpgrade:
      "Contrast Proxy vs Decorator (Proxy usually manages the target's lifecycle or access policy; Decorator composes user-chosen behaviors). For Flyweight, warn about unbounded cache memory leaks (use WeakReference/Caffeine eviction if key cardinality is unbounded) and thread-safety requirements for shared intrinsic state (must be strictly immutable).",
    redFlags: [
      "Storing mutable extrinsic state inside a shared Flyweight object (silent cross-caller corruption)",
      "Being unable to explain why Spring AOP proxies break on private/final methods or self-invocation",
    ],
    followUpProbes: [
      "How do Decorator and Proxy differ structurally vs by intent?",
      "Why does Integer.valueOf(127) == Integer.valueOf(127) return true while 128 returns false?",
    ],
    tradeOffs: [
      "Flyweight trades CPU lookup/parameter passing and code complexity for huge RAM savings—only adopt after profiling heap dumps.",
      "Dynamic proxies add reflection/method-invocation overhead and stack-trace complexity, but eliminate boilerplate cross-cutting code.",
    ],
  },
  {
    id: "dp-behavioral-strategy-state",
    track: "design-patterns",
    level: "basic",
    subtopic: "Behavioral Patterns",
    title: "Strategy vs State vs Template Method",
    prompt:
      "Compare Strategy, State, and Template Method in Java 21. Show how Strategy handles pluggable pricing/shipping algorithms (including lambdas), how State models an Order lifecycle (DRAFT -> PAID -> SHIPPED -> DELIVERED) without brittle if/else trees, and when Template Method is preferable.",
    interviewerIntent:
      "Checks whether the candidate can distinguish three closely related behavioral patterns and leverage modern Java functional interfaces & sealed types.",
    expectedConcepts: [
      "Strategy encapsulates interchangeable algorithms chosen by the client/context (composition, often a @FunctionalInterface)",
      "State encapsulates state-dependent behavior AND transitions; states often know their valid successor states",
      "Template Method fixes an invariant algorithm skeleton in a base class and lets subclasses override hook steps (inheritance)",
      "Modern Java: Strategy via lambdas/Map<Key, Function>, State via sealed interfaces + exhaustive switch or state objects",
    ],
    recommendedLanguage: "java",
    starterTemplate: `@FunctionalInterface
public interface DiscountStrategy {
  long apply(long subtotalCents);
}`,
    estimatedMinutes: 18,
    seniorAnswer:
      "Strategy and State look nearly identical in UML, but their intent differs: in Strategy, the caller selects an independent algorithm (e.g., FlatDiscount vs PercentageDiscount) and strategies never know about each other; in State, the object's internal lifecycle drives behavior and transitions (e.g., PaidOrder.ship() transitions to ShippedOrder, while CancelledOrder.ship() rejects it). Template Method uses inheritance to lock down a multi-step skeleton (e.g., Spring JdbcTemplate / AbstractApplicationContext.refresh()) while letting subclasses fill in specific steps.",
    staffUpgrade:
      "Note that Spring itself modernized Template Method into Strategy + Callbacks (JdbcTemplate takes RowMapper/PreparedStatementCallback lambdas instead of forcing subclassing). For State machines in Java 21, combine sealed interface OrderState with immutable state records so illegal states are unrepresentable.",
    redFlags: [
      "Conflating Strategy and State because both use an interface field",
      "Creating deep Template Method inheritance hierarchies when composition with callbacks is cleaner",
    ],
    followUpProbes: [
      "Why did Spring's JdbcTemplate favor callbacks (Strategy) over pure Template Method subclassing?",
      "How do you handle invalid state transitions cleanly in a production order system?",
    ],
    tradeOffs: [
      "Template Method enforces strict invariants via final methods, but couples subclasses to the parent class lifecycle.",
      "State eliminates giant switch blocks, at the cost of more small classes for trivial 2-state flags.",
    ],
  },
  {
    id: "dp-behavioral-observer-iterator",
    track: "design-patterns",
    level: "basic",
    subtopic: "Behavioral Patterns",
    title: "Observer & Iterator in Event-Driven Java",
    prompt:
      "Design an in-process domain event bus using Observer (discussing memory leaks, exception isolation, and async delivery) and implement a lazy paginated Iterator over a remote API or database cursor without loading all pages into memory.",
    interviewerIntent:
      "Tests practical mastery of two foundational JDK/Spring patterns and their real-world production failure modes.",
    expectedConcepts: [
      "Observer decouples event publishers from subscribers (one-to-many notification)",
      "Spring ApplicationEventPublisher / @TransactionalEventListener(phase = AFTER_COMMIT)",
      "Observer hazards: lapsed listener memory leaks, slow listener blocking publisher, exception propagation",
      "Iterator encapsulates traversal mechanics cleanly (lazy streaming, fail-fast ConcurrentModificationException via modCount)",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public interface EventListener<E> {
  void onEvent(E event);
}`,
    estimatedMinutes: 16,
    seniorAnswer:
      "Observer lets a subject broadcast domain events (e.g., OrderPlaced) to decoupled listeners (email, analytics, inventory) via CopyOnWriteArrayList or Spring's ApplicationEventPublisher. Always isolate listener exceptions and dispatch slow I/O asynchronously (or after DB commit with @TransactionalEventListener). Iterator hides pagination/tree-traversal state behind hasNext()/next() so callers consume millions of rows lazily in O(pageSize) memory using standard for-each loops.",
    staffUpgrade:
      "Explain the lapsed listener memory leak (forgetting to unsubscribe keeps strong references alive) and why java.util.Observer was deprecated in Java 9 (not generic, concrete class instead of interface, coarse-grained). Contrast fail-fast iterators (ArrayList) with weakly consistent iterators (ConcurrentHashMap).",
    redFlags: [
      "Recommending deprecated java.util.Observer / Observable",
      "Eagerly fetching all pages inside an Iterator constructor, defeating lazy traversal",
    ],
    followUpProbes: [
      "Why was java.util.Observer deprecated in Java 9?",
      "How does ConcurrentHashMap's iterator avoid throwing ConcurrentModificationException?",
    ],
    tradeOffs: [
      "Synchronous Observer is simple and transactional, but couples publisher latency to the slowest listener.",
      "External Iterator gives the caller pull-control (pause/break early), whereas internal iteration (Stream.forEach) enables parallelization.",
    ],
  },
  {
    id: "dp-behavioral-pipeline-command",
    track: "design-patterns",
    level: "intermediate",
    subtopic: "Behavioral Patterns",
    title: "Chain of Responsibility & Command for Resilient Workflows",
    prompt:
      "Build an HTTP/request validation pipeline using Chain of Responsibility (auth -> rate limit -> schema validation -> handler) and an undoable/queueable action executor using Command. Explain how both patterns appear in Servlet Filters, Spring Security, and distributed task queues.",
    interviewerIntent:
      "Assesses clean pipeline decomposition, short-circuit semantics, and encapsulating operations as first-class objects for undo, audit, and retry.",
    expectedConcepts: [
      "Chain of Responsibility passes a request along a sequence of handlers that can process, enrich, or short-circuit",
      "Servlet FilterChain & Spring Security SecurityFilterChain as production Chain of Responsibility",
      "Command encapsulates an operation + receiver + parameters as an object supporting execute(), undo(), logging, and queuing",
      "Macro commands (Composite + Command) and idempotency for retried commands",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public interface Command {
  void execute();
  void undo();
}`,
    estimatedMinutes: 18,
    seniorAnswer:
      "Chain of Responsibility decouples a request sender from the ordered chain of processors—each handler inspects the context, optionally enriches or rejects it (short-circuiting on 401/429), and forwards to next.handle(req). Command turns an action into a self-contained object with execute() and undo(), enabling undo/redo stacks, audit logs, and asynchronous job queues.",
    staffUpgrade:
      "Highlight the difference between a pure GoF Chain (exactly one handler handles it) and an Interceptor/Filter Chain (every handler runs before/after around the target, like Servlet FilterChain). For Command in distributed systems, contrast reversible undo() with compensating transactions (Saga) when side effects cannot be rolled back in-memory.",
    redFlags: [
      "Forgetting a terminal/default handler in a Chain of Responsibility so requests silently drop",
      "Storing unbounded undo history in Command without bounding stack size",
    ],
    followUpProbes: [
      "How does Spring Security's FilterChainProxy implement Chain of Responsibility?",
      "When should you pair Command with Memento for undo?",
    ],
    tradeOffs: [
      "Chain of Responsibility makes adding/reordering middleware trivial, but order dependencies between filters can cause subtle bugs if not tested.",
      "Command decouples invoker from receiver and unlocks queuing/undo, at the cost of extra command classes for simple direct calls.",
    ],
  },
  {
    id: "dp-behavioral-mediator-memento",
    track: "design-patterns",
    level: "intermediate",
    subtopic: "Behavioral Patterns",
    title: "Mediator & Memento for Stateful Orchestration",
    prompt:
      "Explain how Mediator tames N*(N-1) spaghetti communication among interacting components (e.g., an air-traffic or checkout UI coordinator), and how Memento captures and restores an object's internal state without violating encapsulation.",
    interviewerIntent:
      "Tests architectural decomposition of many-to-many interactions and encapsulation-preserving state snapshots.",
    expectedConcepts: [
      "Mediator centralizes many-to-many coordination into a hub (O(N) links instead of O(N^2))",
      "Mediator vs Observer (Mediator coordinates bidirectional workflow logic; Observer broadcasts one-way events)",
      "Memento uses Originator, immutable Memento snapshot, and Caretaker (which stores snapshots without inspecting internals)",
      "Keeping Caretaker opaque via package-private/nested Memento classes or narrow marker interfaces",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public final class DocumentEditor {
  private String content = "";
  public record Snapshot(String content) {}
  public Snapshot save() { return new Snapshot(content); }
  public void restore(Snapshot s) { this.content = s.content; }
}`,
    estimatedMinutes: 16,
    seniorAnswer:
      "Mediator removes direct cross-references between colleagues so each component only talks to the mediator, collapsing O(N²) mesh dependencies into a clean star topology. Memento separates state capture into three roles: the Originator creates and restores immutable snapshots, while the Caretaker manages history (undo stack, checkpointing) without coupling to the Originator's private fields.",
    staffUpgrade:
      "Warn about the classic Mediator pitfall: letting the mediator grow into an untestable God Object (mitigate by keeping domain logic inside colleagues and limiting the mediator to routing/coordination). For Memento at scale, mention storing incremental diffs/deltas or bounding snapshot history to prevent heap exhaustion.",
    redFlags: [
      "Exposing mutable internal collections inside a Memento so the Caretaker can corrupt Originator state",
      "Confusing Mediator with Facade (Facade is one-way simplification; Mediator coordinates peer-to-peer interactions)",
    ],
    followUpProbes: [
      "How do you prevent a Caretaker from reading or mutating a Memento's internals in Java?",
      "How does Mediator compare to an Event Bus (Observer)?",
    ],
    tradeOffs: [
      "Mediator simplifies colleague reuse and removes cyclic dependencies, but concentrates complexity in the hub.",
      "Memento preserves strict encapsulation for rollback, but deep-copying large object graphs frequently can pressure GC.",
    ],
  },
  {
    id: "dp-behavioral-visitor-interpreter",
    track: "design-patterns",
    level: "advanced",
    subtopic: "Behavioral Patterns",
    title: "Visitor Double Dispatch, Interpreter & Java 21 Sealed Hierarchies",
    prompt:
      "Explain how Visitor uses double dispatch to add new operations across a stable AST or document hierarchy without modifying element classes, how Interpreter evaluates domain expressions, and how Java 21 sealed interfaces + exhaustive pattern matching modernize (or replace) classic Visitor.",
    interviewerIntent:
      "Staff-level language design and extensibility trade-offs (the Expression Problem: adding new types vs adding new operations).",
    expectedConcepts: [
      "Single dispatch (runtime receiver type) vs Double dispatch (element.accept(visitor) -> visitor.visit(this))",
      "The Expression Problem: OOP polymorphism makes adding new types easy; Visitor makes adding new operations easy",
      "Java 21 sealed interface + record + exhaustive switch pattern matching as a zero-boilerplate alternative to Visitor",
      "Interpreter models small grammar ASTs (e.g., feature-flag or pricing rules, Spring SpEL) and when to switch to ANTLR",
    ],
    recommendedLanguage: "java",
    starterTemplate: `public sealed interface Expr permits Num, Add, Mul {}
public record Num(int value) implements Expr {}
public record Add(Expr left, Expr right) implements Expr {}
public record Mul(Expr left, Expr right) implements Expr {}`,
    estimatedMinutes: 20,
    seniorAnswer:
      "Interpreter represents grammar rules as an AST of Expression nodes with an interpret(Context) method—great for compact DSLs like permission or discount rules. Visitor separates algorithms (pretty-print, type-check, evaluate, JSON export) from a stable element hierarchy using double dispatch: element.accept(visitor) calls visitor.visit(this), resolving both runtime types. In Java 21, when the node hierarchy is closed (sealed interface + records), exhaustive pattern-matching switch expressions achieve Visitor's compile-time exhaustiveness without accept()/visit() boilerplate.",
    staffUpgrade:
      "Frame the choice via the Expression Problem: if you frequently add new data types, prefer standard polymorphic methods; if your types are stable (like an AST) and you frequently add new operations, prefer Java 21 sealed pattern matching (or classic Visitor when targeting older JVMs or open plugin-style hierarchies). Note JDK examples: java.nio.file.FileVisitor and javax.lang.model.element.ElementVisitor.",
    redFlags: [
      "Using Interpreter to hand-roll a complex general-purpose language instead of using ANTLR/parser generators",
      "Using classic Visitor when new element subclasses are added every sprint (forces editing every Visitor implementation)",
    ],
    followUpProbes: [
      "Why does Java need double dispatch for classic Visitor?",
      "When does classic Visitor still beat Java 21 sealed switch pattern matching?",
    ],
    tradeOffs: [
      "Classic Visitor works on any Java version and supports stateful visitors cleanly, but adds accept() boilerplate and breaks encapsulation if elements expose internals.",
      "Java 21 sealed pattern matching is concise and compiler-checked, but requires all permitted subtypes to be known within the same module/package.",
    ],
  },
];
