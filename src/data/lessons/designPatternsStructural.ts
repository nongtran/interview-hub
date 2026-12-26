import type { Lesson } from "../lessons";

export const DESIGN_PATTERNS_STRUCTURAL_LESSONS: Lesson[] = [
  // ===================== 6. ADAPTER =====================
  {
    id: "lesson-dp-adapter",
    track: "design-patterns",
    level: "basic",
    category: "Structural",
    order: 6,
    title: "Adapter Pattern",
    subtitle: "Translating incompatible legacy or third-party interfaces into clean domain ports",
    readMinutes: 7,
    summary:
      "Adapter converts the interface of an existing class into another interface that clients expect. It is the cornerstone of Hexagonal Architecture (Ports & Adapters) and legacy library integration.",
    learningObjectives: [
      "Implement an Object Adapter using composition to isolate third-party SDKs.",
      "Explain why Object Adapter is preferred over Class Adapter in Java.",
      "Distinguish Adapter from Decorator, Proxy, and Facade.",
    ],
    intuition: {
      title: "A Travel Power Plug Adapter",
      body: "Your laptop charger (client) expects a US socket, while the hotel wall (adaptee) provides a European outlet. Rather than rewiring the hotel or buying a new laptop, you snap a compact plug adapter in between.",
    },
    keyTakeaways: [
      "Adapter changes an incompatible interface (A -> B) without modifying either the client or the third-party adaptee.",
      "Always prefer Object Adapter (composition) in Java because Java lacks multiple class inheritance and composition lets you adapt any subclass of the adaptee.",
      "In Clean/Hexagonal Architecture, Adapters isolate your domain from vendor SDK churn (Stripe, AWS, legacy SOAP clients).",
    ],
    sections: [
      {
        heading: "1. Intent & Anti-Corruption Layer",
        body: "Whenever an external SDK uses awkward parameter units (e.g., dollars as `double` instead of minor-unit `long cents`) or vendor-specific exceptions, wrap it in an Adapter that translates both data models and error types into your domain language.",
      },
      {
        heading: "2. Java 21 Object Adapter Implementation",
        body: "Here `LegacyXmlBillingAdapter` adapts a legacy billing client to our modern `PaymentPort` interface.",
        code: {
          language: "java",
          snippet: `// Target interface expected by our domain
public interface PaymentPort {
  PaymentReceipt charge(String orderId, long amountCents);
}

public record PaymentReceipt(String transactionId, boolean approved) {}

// Adaptee: third-party / legacy class we cannot modify
public final class LegacyBankSdk {
  public String submitXmlTransfer(String ref, double amountDollars) {
    return "TXN-" + ref + "-" + Math.round(amountDollars * 100);
  }
}

// Object Adapter using composition
public final class LegacyBankAdapter implements PaymentPort {
  private final LegacyBankSdk sdk;

  public LegacyBankAdapter(LegacyBankSdk sdk) {
    this.sdk = sdk;
  }

  @Override
  public PaymentReceipt charge(String orderId, long amountCents) {
    double dollars = amountCents / 100.0;
    String txnId = sdk.submitXmlTransfer(orderId, dollars);
    return new PaymentReceipt(txnId, txnId.startsWith("TXN-"));
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Comparison",
        body: "JDK examples: `InputStreamReader` (adapts `InputStream` bytes to `Reader` chars), `Arrays.asList()`, and `Collections.enumeration()`. In Spring MVC, `HandlerAdapter` adapts different controller styles (`@RequestMapping`, functional `RouterFunction`, HTTP handlers) to `DispatcherServlet`.",
        table: {
          caption: "Wrapper Patterns Compared",
          headers: ["Pattern", "Interface Change?", "Core Purpose"],
          rows: [
            ["Adapter", "Yes (A -> B)", "Make an incompatible existing class fit a target interface"],
            ["Decorator", "No (A -> A)", "Stack additional behavior dynamically while keeping the same interface"],
            ["Proxy", "No (A -> A)", "Control access, lazy-load, cache, or enforce security/transactions"],
            ["Facade", "Yes (Many -> Simple)", "Provide a simplified entry point over a complex multi-class subsystem"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Adaptee", definition: "The existing class with an incompatible interface that needs to be wrapped." },
      { term: "Anti-Corruption Layer", definition: "A DDD boundary (often built with Adapters) preventing external models from leaking into core domain code." },
    ],
    interviewScript:
      "\"I use an Object Adapter whenever integrating a legacy or third-party SDK so vendor types and exceptions never leak into our core domain. Unlike Decorator—which preserves the same interface to layer behavior—Adapter translates an incompatible interface into our domain port.\"",
    interviewPitfalls: [
      "Leaking adaptee-specific exceptions or DTOs out of the Adapter into domain services.",
      "Confusing Adapter (retrofitting existing code) with Bridge (designed upfront for two independent hierarchies).",
    ],
    quickCheck: [
      {
        question: "Why is Object Adapter (composition) preferred over Class Adapter (inheritance) in Java?",
        options: [
          "Java forbids interfaces from having methods",
          "Java does not support multiple class inheritance, and composition allows adapting the adaptee and all of its subclasses cleanly",
          "Class Adapters cannot be unit tested",
          "Object Adapters run 10x faster in the JIT",
        ],
        correctIndex: 1,
        explanation:
          "Because Java only allows single class inheritance, composing the adaptee via a field is more flexible and works with any subtype or mock.",
      },
      {
        question: "Which JDK class is a textbook example of the Adapter pattern?",
        options: [
          "java.io.InputStreamReader",
          "java.lang.StringBuilder",
          "java.util.HashMap",
          "java.lang.Math",
        ],
        correctIndex: 0,
        explanation:
          "InputStreamReader adapts a byte-oriented InputStream into a character-oriented Reader interface.",
      },
    ],
    linkedQuestionId: "dp-structural-wrappers",
  },

  // ===================== 7. BRIDGE =====================
  {
    id: "lesson-dp-bridge",
    track: "design-patterns",
    level: "intermediate",
    category: "Structural",
    order: 7,
    title: "Bridge Pattern",
    subtitle: "Decoupling two independent dimensions of change to prevent N × M class explosion",
    readMinutes: 8,
    summary:
      "Bridge splits a large class or closely related set of classes into two separate hierarchies—Abstraction (high-level control) and Implementation (low-level platform/transport)—so both can evolve independently via composition.",
    learningObjectives: [
      "Identify Cartesian (N × M) inheritance explosion and refactor it into N + M classes via Bridge.",
      "Explain the exact difference between Bridge and Adapter.",
      "Recognize Bridge in JDBC and SLF4J.",
    ],
    intuition: {
      title: "Remote Controls & TV Brands",
      body: "You have BasicRemote and VoiceRemote (abstraction) and SonyTV, LGTV, and SamsungTV (implementation). Instead of building 6 subclasses like `VoiceSonyRemote`, the remote holds a `Device` reference—so adding a new TV brand or remote type never multiplies classes.",
    },
    keyTakeaways: [
      "Bridge replaces an N × M inheritance matrix with two independent hierarchies connected by composition (N + M).",
      "Bridge is an upfront architectural choice for two orthogonal axes of variation; Adapter is a retroactive fix for incompatible interfaces.",
      "Both sides can be extended or swapped at runtime without recompiling the other.",
    ],
    sections: [
      {
        heading: "1. Intent & Breaking Cartesian Explosion",
        body: "Suppose you have 3 report formats (`ExecutiveReport`, `AuditReport`, `IncidentReport`) and 4 export engines (`PdfExporter`, `CsvExporter`, `HtmlExporter`, `ParquetExporter`). Subclassing yields 12 classes—and adding 1 format forces 4 new classes. Bridge connects `Report` -> `ReportExporter` via composition: just 3 + 4 = 7 classes.",
      },
      {
        heading: "2. Java 21 Implementation",
        body: "The `Alert` abstraction focuses on urgency and retry policy, while `MessageSender` handles the transport channel.",
        code: {
          language: "java",
          snippet: `// Implementation hierarchy (Axis 2: Transport)
public interface MessageSender {
  void deliver(String target, String subject, String body);
}

public final class EmailSender implements MessageSender {
  @Override
  public void deliver(String target, String subject, String body) {
    System.out.printf("[EMAIL] to=%s | %s: %s%n", target, subject, body);
  }
}

public final class PagerDutySender implements MessageSender {
  @Override
  public void deliver(String target, String subject, String body) {
    System.out.printf("[PAGERDUTY] svc=%s | %s: %s%n", target, subject, body);
  }
}

// Abstraction hierarchy (Axis 1: Alert Policy)
public abstract class Alert {
  protected final MessageSender sender; // The "Bridge"

  protected Alert(MessageSender sender) {
    this.sender = sender;
  }

  public abstract void trigger(String target, String details);
}

public final class CriticalAlert extends Alert {
  public CriticalAlert(MessageSender sender) {
    super(sender);
  }

  @Override
  public void trigger(String target, String details) {
    sender.deliver(target, "[SEV-1 IMMEDIATE]", details.toUpperCase());
  }
}

public final class DigestAlert extends Alert {
  public DigestAlert(MessageSender sender) {
    super(sender);
  }

  @Override
  public void trigger(String target, String details) {
    sender.deliver(target, "[Daily Digest]", details);
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Ecosystem Usage",
        body: "JDBC (`Connection`/`Statement` API bridged to vendor `Driver` implementations for Postgres, MySQL, Oracle) and SLF4J (`Logger` API bridged to Logback, Log4j2, or JUL) are iconic Java Bridges.",
        table: {
          caption: "Bridge vs Adapter",
          headers: ["Dimension", "Bridge", "Adapter"],
          rows: [
            ["Design Timing", "Upfront architecture before classes proliferate", "After-the-fact integration with existing code"],
            ["Goal", "Let two hierarchies vary independently (N + M)", "Make one incompatible interface match another"],
            ["Example", "JDBC API <-> Postgres/MySQL Driver", "LegacyBankAdapter <-> LegacyBankSdk"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Cartesian Explosion", definition: "Multiplicative growth of subclasses (N × M) when inheriting across two independent dimensions." },
    ],
    interviewScript:
      "\"Whenever I spot two orthogonal axes of variation—like notification policies across delivery channels, or domain queries across storage drivers—I apply Bridge upfront using composition. That reduces N×M subclasses to N+M and lets both hierarchies evolve independently, just like JDBC separates the SQL API from database drivers.\"",
    interviewPitfalls: [
      "Introducing Bridge prematurely when there is only one implementation and no realistic second axis of change.",
      "Confusing Bridge with Strategy (Bridge structures two full class hierarchies; Strategy swaps a single behavioral algorithm).",
    ],
    quickCheck: [
      {
        question: "If you have 4 notification types and 5 delivery channels, how many concrete classes do you need with Bridge vs pure inheritance?",
        options: [
          "20 with Bridge vs 9 with inheritance",
          "9 (4 + 5) with Bridge vs 20 (4 × 5) with inheritance",
          "5 with Bridge vs 4 with inheritance",
          "Both require 20 classes",
        ],
        correctIndex: 1,
        explanation:
          "Bridge composes the two hierarchies, turning multiplicative N × M class growth into additive N + M growth.",
      },
      {
        question: "Which Java ecosystem architecture is a classic example of the Bridge pattern?",
        options: [
          "JDBC API decoupled from database vendor Driver implementations",
          "String immutable char pooling",
          "ArrayList dynamic array resizing",
          "ThreadLocal per-thread storage",
        ],
        correctIndex: 0,
        explanation:
          "JDBC separates the client-facing abstraction (Connection, Statement) from vendor-specific Driver implementations.",
      },
    ],
    linkedQuestionId: "dp-structural-composition",
  },

  // ===================== 8. COMPOSITE =====================
  {
    id: "lesson-dp-composite",
    track: "design-patterns",
    level: "intermediate",
    category: "Structural",
    order: 8,
    title: "Composite Pattern",
    subtitle: "Treating individual leaf objects and nested tree containers uniformly",
    readMinutes: 7,
    summary:
      "Composite composes objects into tree structures to represent part-whole hierarchies, allowing clients to treat individual leaf objects and composite groups uniformly through a single interface.",
    learningObjectives: [
      "Model recursive tree domains (filesystems, org charts, RBAC policies, pricing bundles) without `instanceof` checks.",
      "Design immutable Composites using Java 21 `sealed interface` and `record`.",
      "Evaluate the Transparency vs Safety trade-off for child-management methods.",
    ],
    intuition: {
      title: "Calculating the Price of Nested Gift Boxes",
      body: "A shipping box can contain single products OR smaller boxes containing more products. Asking `box.priceCents()` works identically whether you hold one headphone or a multi-level pallet—each box simply sums its children.",
    },
    keyTakeaways: [
      "Composite eliminates branching `if (node instanceof Folder)` logic in client code by giving Leaf and Composite the exact same interface.",
      "Using immutable Java 21 `sealed interface` + `record` prevents accidental cycles and makes tree traversal thread-safe.",
      "Safety vs Transparency: putting `add()`/`remove()` only on Composite gives compile-time safety; putting them on Component makes leaves throw `UnsupportedOperationException`.",
    ],
    sections: [
      {
        heading: "1. Intent & Recursive Delegation",
        body: "Use Composite whenever your core domain forms a tree and callers need to run aggregate operations (cost calculation, permission evaluation, rendering, size summation) uniformly across leaves and subtrees.",
      },
      {
        heading: "2. Java 21 Sealed Composite Implementation",
        body: "An immutable RBAC / pricing tree using a `sealed interface` and `record` types guarantees thread safety and zero accidental cycles.",
        code: {
          language: "java",
          snippet: `import java.util.List;

// Component interface
public sealed interface PriceNode permits LineItem, Bundle {
  String label();
  long totalCents();
}

// Leaf
public record LineItem(String label, long unitPriceCents, int quantity) implements PriceNode {
  @Override
  public long totalCents() {
    return unitPriceCents * quantity;
  }
}

// Composite
public record Bundle(String label, List<PriceNode> children, long discountCents)
    implements PriceNode {
  public Bundle {
    children = List.copyOf(children); // immutable & cycle-safe
  }

  @Override
  public long totalCents() {
    long sum = children.stream().mapToLong(PriceNode::totalCents).sum();
    return Math.max(0, sum - discountCents);
  }
}

// Client treats leaf and deeply nested bundle identically
// long total = rootNode.totalCents();`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Trade-Offs",
        body: "Spring uses Composite heavily: `CompositeCacheManager`, `CompositeHealthContributor`, `HandlerMethodArgumentResolverComposite`, and `RequestMatcher` combinators. In the JDK, `java.awt.Component`/`Container` and `javax.swing.JComponent` are classic UI Composites.",
        table: {
          caption: "Composite Design Choice: Safety vs Transparency",
          headers: ["Design Style", "Where add()/remove() Live", "Pros", "Cons"],
          rows: [
            ["Safety-First (Recommended)", "Only on Composite class (or immutable constructor)", "Compile-time safety; leaves cannot be misused", "Client must know Composite type when building the tree"],
            ["Transparency-First", "On base Component interface", "100% uniform API for building & reading", "Leaf.add() must throw UnsupportedOperationException at runtime"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Part-Whole Hierarchy", definition: "A tree where whole containers are composed of smaller parts that share the same abstraction." },
    ],
    interviewScript:
      "\"For tree-shaped domains like nested product bundles, file trees, or RBAC permission groups, I use Composite so callers invoke one uniform method recursively without instanceof branches. I favor safety-first immutable Java 21 records (`List.copyOf`) to eliminate cycle bugs and UnsupportedOperationException surprises.\"",
    interviewPitfalls: [
      "Allowing mutable `addChild()` without cycle detection, causing `StackOverflowError` during recursive traversal.",
      "Forcing `add()`/`remove()` onto leaf classes where calling them fails at runtime.",
    ],
    quickCheck: [
      {
        question: "What is the main advantage of the Composite pattern for client code?",
        options: [
          "It guarantees O(1) lookup by key",
          "Clients treat individual leaf objects and nested groups uniformly without type-checking branches",
          "It automatically persists trees to SQL",
          "It prevents garbage collection of child nodes",
        ],
        correctIndex: 1,
        explanation:
          "Because Leaf and Composite implement the same Component interface, client code operates recursively on the abstraction.",
      },
      {
        question: "What bug occurs if a mutable Composite allows a parent node to be added as a child of its own descendant?",
        options: [
          "ClassCastException",
          "Infinite recursion leading to StackOverflowError during tree traversal",
          "NullPointerException on construction",
          "Deadlock in the JVM class loader",
        ],
        correctIndex: 1,
        explanation:
          "A cycle in a Composite tree causes recursive operations like totalCents() or render() to loop endlessly until the call stack overflows.",
      },
    ],
    linkedQuestionId: "dp-structural-composition",
  },

  // ===================== 9. DECORATOR =====================
  {
    id: "lesson-dp-decorator",
    track: "design-patterns",
    level: "basic",
    category: "Structural",
    order: 9,
    title: "Decorator Pattern",
    subtitle: "Stacking cross-cutting behaviors dynamically at runtime without subclass explosion",
    readMinutes: 8,
    summary:
      "Decorator attaches additional responsibilities to an object dynamically by wrapping it in objects that implement the exact same interface—providing a flexible, composable alternative to subclassing.",
    learningObjectives: [
      "Compose multiple independent behaviors (caching, metrics, retry, encryption) in any order.",
      "Avoid combinatorial subclass explosion (`EncryptedCompressedBufferedStream`).",
      "Recognize ordering dependencies inside Decorator chains.",
    ],
    intuition: {
      title: "Layering Clothes for Winter",
      body: "You start with a base shirt, then layer a sweater, then a waterproof jacket. Each layer adds warmth or rain protection while you are still a 'Person'. You can add or remove layers dynamically without being born a 'WaterproofInsulatedPerson' subclass.",
    },
    keyTakeaways: [
      "A Decorator BOTH implements the target interface AND holds a reference to an instance of that same interface (IS-A + HAS-A).",
      "Stacking order matters! E.g., compress BEFORE encrypting (ciphertext doesn't compress), and log/time at the outermost layer.",
      "Spring's `BeanPostProcessor` and `Resilience4j` decorators wrap service interfaces cleanly without polluting business code.",
    ],
    sections: [
      {
        heading: "1. Intent & Composition Over Inheritance",
        body: "Inheritance is static: every combination of 4 optional features (Metrics, Caching, Retry, CircuitBreaker) would require up to 2⁴ = 16 subclasses. With Decorator, you write 4 small wrapper classes and assemble any pipeline at runtime.",
      },
      {
        heading: "2. Java 21 Decorator Pipeline Implementation",
        body: "Each decorator implements `PriceLookup`, delegates to `delegate`, and adds one focused responsibility.",
        code: {
          language: "java",
          snippet: `import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public interface PriceLookup {
  long fetchPriceCents(String sku);
}

// Concrete Component
public final class RemoteCatalogClient implements PriceLookup {
  @Override
  public long fetchPriceCents(String sku) {
    return 4999L; // simulates remote HTTP call
  }
}

// Decorator 1: In-Memory Caching
public final class CachingPriceLookup implements PriceLookup {
  private final PriceLookup delegate;
  private final Map<String, Long> cache = new ConcurrentHashMap<>();

  public CachingPriceLookup(PriceLookup delegate) {
    this.delegate = delegate;
  }

  @Override
  public long fetchPriceCents(String sku) {
    return cache.computeIfAbsent(sku, delegate::fetchPriceCents);
  }
}

// Decorator 2: Latency Metrics
public final class TimedPriceLookup implements PriceLookup {
  private final PriceLookup delegate;

  public TimedPriceLookup(PriceLookup delegate) {
    this.delegate = delegate;
  }

  @Override
  public long fetchPriceCents(String sku) {
    long start = System.nanoTime();
    try {
      return delegate.fetchPriceCents(sku);
    } finally {
      long elapsedUs = (System.nanoTime() - start) / 1_000;
      System.out.printf("fetchPrice(%s) took %d us%n", sku, elapsedUs);
    }
  }
}

// Assembly: Timed -> Caching -> Remote
// PriceLookup lookup = new TimedPriceLookup(new CachingPriceLookup(new RemoteCatalogClient()));`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Trade-Offs",
        body: "The JDK's `java.io` streams (`new BufferedInputStream(new GZIPInputStream(new FileInputStream(file)))`) and `Collections.synchronizedList()` / `Collections.unmodifiableList()` are textbook Decorators. In Spring, `TransactionAwareCacheDecorator` and `HttpServletRequestWrapper` use Decorator.",
        table: {
          caption: "Decorator vs. Proxy vs. Adapter",
          headers: ["Pattern", "Primary Intent", "Interface Change?", "Stackable?"],
          rows: [
            ["Decorator", "Layer composable behaviors dynamically (logging, gzip, caching)", "No (same interface)", "Yes — arbitrary order"],
            ["Proxy", "Control access, lazy-load, or open transactions transparently", "No (same interface)", "Usually 1–2 layers"],
            ["Adapter", "Translate an incompatible legacy/3rd-party API into your domain interface", "Yes (wraps foreign type)", "No"],
          ],
        },
        callout: {
          type: "tip",
          title: "Watch Decorator Order in Production",
          body: "In Resilience4j and I/O pipelines, order changes semantics: `Retry(Timeout(Call))` retries timed-out attempts, whereas `Timeout(Retry(Call))` bounds total wall-clock time across all retries!",
        },
      },
    ],
    glossary: [
      { term: "IS-A + HAS-A", definition: "A Decorator implements the same interface as the component it wraps (IS-A) and delegates to it via a field (HAS-A)." },
    ],
    interviewScript:
      "\"When I need to layer optional cross-cutting concerns—like caching, timing, or compression—without subclass explosion, I use Decorator. Each wrapper implements the same interface and delegates inward, while keeping an eye on ordering semantics like compressing before encrypting or placing timeouts inside retries.\"",
    interviewPitfalls: [
      "Ignoring wrapper order (e.g., putting Encryption inside Compression, or placing Caching inside Retry).",
      "Relying on object identity (`==`) or `instanceof ConcreteType` when objects may be wrapped by Decorators.",
    ],
    quickCheck: [
      {
        question: "In an I/O Decorator pipeline that both compresses and encrypts a payload, which order is correct?",
        options: [
          "Encrypt first, then compress",
          "Compress first, then encrypt",
          "Order makes no difference",
          "You cannot combine two Decorators on the same stream",
        ],
        correctIndex: 1,
        explanation:
          "Properly encrypted ciphertext looks like high-entropy random bytes and will barely compress; always compress plaintext before encrypting.",
      },
      {
        question: "Which JDK API is the most famous example of the Decorator pattern?",
        options: [
          "java.io.BufferedInputStream wrapping FileInputStream",
          "java.lang.Integer.valueOf()",
          "java.util.regex.Pattern.compile()",
          "java.nio.file.Files.walkFileTree()",
        ],
        correctIndex: 0,
        explanation:
          "java.io InputStream/OutputStream wrappers share the same base type and stack buffering, gzip, and data decoding dynamically.",
      },
    ],
    linkedQuestionId: "dp-structural-wrappers",
  },

  // ===================== 10. FACADE =====================
  {
    id: "lesson-dp-facade",
    track: "design-patterns",
    level: "basic",
    category: "Structural",
    order: 10,
    title: "Facade Pattern",
    subtitle: "Providing a clean, coarse-grained entry point over a complex multi-service subsystem",
    readMinutes: 6,
    summary:
      "Facade defines a simplified, unified high-level interface to a set of interfaces in a subsystem—reducing coupling between callers and internal orchestration details while still letting advanced callers access subsystems directly if needed.",
    learningObjectives: [
      "Encapsulate multi-step subsystem coordination behind a crisp service boundary.",
      "Differentiate Facade from Adapter and Mediator.",
      "Prevent a Facade from degrading into a bloated God Object.",
    ],
    intuition: {
      title: "A Hotel Concierge",
      body: "Instead of calling the airline, taxi dispatch, restaurant, and theater box office yourself, you make one call to the concierge: `planEvening()`. The concierge coordinates every subsystem behind the scenes.",
    },
    keyTakeaways: [
      "Facade simplifies usage for the 90% common case without hiding or locking away underlying subsystems.",
      "In Spring Boot, an application-layer `CheckoutFacade` coordinates inventory, payment, tax, and email services cleanly.",
      "Keep Facades thin—delegate business rules to domain services so the Facade does not become a God Object.",
    ],
    sections: [
      {
        heading: "1. Intent & Boundary Hygiene",
        body: "When every controller or caller has to inject 6 subsystem services and invoke them in a fragile sequence, coupling explodes. A Facade centralizes that workflow behind one expressive method.",
      },
      {
        heading: "2. Java 21 Checkout Facade Implementation",
        body: "Callers invoke a single `placeOrder(request)` method instead of wiring four independent subsystems.",
        code: {
          language: "java",
          snippet: `public record OrderRequest(String sku, int qty, String customerEmail, long unitCents) {}
public record OrderConfirmation(String orderId, String receiptId) {}

public interface InventoryService { void reserve(String sku, int qty); }
public interface TaxCalculator { long computeTaxCents(long subtotalCents); }
public interface BillingService { String charge(String email, long totalCents); }
public interface ReceiptMailer { void sendConfirmation(String email, String orderId); }

// Facade coordinates the subsystem cleanly
public final class CheckoutFacade {
  private final InventoryService inventory;
  private final TaxCalculator tax;
  private final BillingService billing;
  private final ReceiptMailer mailer;

  public CheckoutFacade(
      InventoryService inventory,
      TaxCalculator tax,
      BillingService billing,
      ReceiptMailer mailer
  ) {
    this.inventory = inventory;
    this.tax = tax;
    this.billing = billing;
    this.mailer = mailer;
  }

  public OrderConfirmation placeOrder(OrderRequest req) {
    inventory.reserve(req.sku(), req.qty());
    long subtotal = req.unitCents() * req.qty();
    long total = subtotal + tax.computeTaxCents(subtotal);
    String receiptId = billing.charge(req.customerEmail(), total);
    String orderId = "ORD-" + receiptId;
    mailer.sendConfirmation(req.customerEmail(), orderId);
    return new OrderConfirmation(orderId, receiptId);
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Trade-Offs",
        body: "SLF4J (`LoggerFactory`) is a Facade over logging frameworks; Spring's `JdbcTemplate` and `RestClient` act as ergonomic Facades over low-level JDBC/HTTP plumbing; Tomcat's `RequestFacade` shields apps from internal Catalina request objects.",
        table: {
          caption: "Facade vs Mediator",
          headers: ["Aspect", "Facade", "Mediator"],
          rows: [
            ["Direction", "One-way (client -> Facade -> subsystems)", "Multidirectional (colleagues <-> Mediator)"],
            ["Subsystem Awareness", "Subsystems do NOT know the Facade exists", "Colleagues explicitly reference the Mediator"],
            ["Primary Goal", "Simplify a complex API for external callers", "Decouple peer-to-peer communication"],
          ],
        },
      },
    ],
    glossary: [
      { term: "God Object", definition: "An anti-pattern where one class accumulates too much business logic and knows too many internals." },
    ],
    interviewScript:
      "\"I introduce a Facade at module boundaries—like a `CheckoutFacade` or `OnboardingFacade`—when callers would otherwise orchestrate 4–6 subsystem services in a brittle order. The key discipline is keeping domain logic inside the subsystems so the Facade stays a thin coordinator, not a God Object.\"",
    interviewPitfalls: [
      "Stuffing complex business rules and SQL queries directly into the Facade instead of delegating to cohesive domain services.",
      "Confusing Facade (unidirectional simplification) with Mediator (bidirectional peer coordination).",
    ],
    quickCheck: [
      {
        question: "How does a Facade differ from a Mediator?",
        options: [
          "Facade is only for UI components",
          "Subsystems are unaware of a Facade (one-way simplification), whereas colleagues explicitly communicate through a Mediator",
          "Facade requires inheritance while Mediator uses composition",
          "Mediator cannot have more than two colleagues",
        ],
        correctIndex: 1,
        explanation:
          "A Facade simplifies external calls into a subsystem without the subsystem knowing about it; a Mediator coordinates bidirectional interactions between peers.",
      },
      {
        question: "What is the biggest architectural risk when using the Facade pattern?",
        options: [
          "Stack overflow from recursion",
          "Letting the Facade accumulate business logic and grow into a tightly coupled God Object",
          "Breaking Java serialization",
          "Preventing Garbage Collection",
        ],
        correctIndex: 1,
        explanation:
          "A Facade should remain a thin orchestration layer; split it into cohesive domain facades if it grows too wide.",
      },
    ],
    linkedQuestionId: "dp-structural-wrappers",
  },

  // ===================== 11. FLYWEIGHT =====================
  {
    id: "lesson-dp-flyweight",
    track: "design-patterns",
    level: "advanced",
    category: "Structural",
    order: 11,
    title: "Flyweight Pattern",
    subtitle: "Slashing JVM heap footprint by sharing immutable intrinsic state across millions of objects",
    readMinutes: 8,
    summary:
      "Flyweight minimizes memory usage when an application creates massive numbers of similar objects by splitting state into shared immutable Intrinsic state (cached in a factory) and caller-supplied Extrinsic state (passed at call time).",
    learningObjectives: [
      "Separate Intrinsic (shared, immutable) state from Extrinsic (unique, contextual) state.",
      "Implement a thread-safe Flyweight Factory in Java 21 using `record` and `ConcurrentHashMap`.",
      "Identify JVM-native Flyweights (`Integer.valueOf`, String Pool) and cache-eviction caveats.",
    ],
    intuition: {
      title: "Rendering 1,000,000 Trees in a Forest Map",
      body: "Storing a 2 MB 3D mesh and bark texture inside every single `Tree` object would need 2 TB of RAM. Instead, you store 5 shared `TreeType` flyweights (Oak, Pine, Birch...) and each of the 1,000,000 trees only stores its tiny `(x, y)` coordinates plus a pointer to its `TreeType`.",
    },
    keyTakeaways: [
      "Intrinsic state MUST be strictly immutable—mutating a shared flyweight corrupts every object referencing it.",
      "Extrinsic state (coordinates, user ID, timestamp) is never stored in the flyweight; pass it as method arguments.",
      "Only apply Flyweight after heap profiling confirms object duplication is a real bottleneck—it trades CPU lookup & readability for RAM.",
    ],
    sections: [
      {
        heading: "1. Intent & Intrinsic vs Extrinsic State",
        body: "Flyweight shines in text editors (glyph styles), game engines (particles/tiles), map renderers, and high-throughput telemetry tags where millions of instances share only a few dozen distinct configurations.",
        callout: {
          type: "warning",
          title: "Watch for Unbounded Cache Leaks",
          body: "If the intrinsic key space is unbounded (e.g., arbitrary user input), a `ConcurrentHashMap` flyweight cache will leak memory forever. Use bounded eviction (Caffeine) or `WeakHashMap` when cardinality is uncontrolled.",
        },
      },
      {
        heading: "2. Java 21 Flyweight Implementation",
        body: "A `GlyphStyle` record holds shared immutable font metadata, while `GlyphStyleFactory` interns instances thread-safely.",
        code: {
          language: "java",
          snippet: `import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

// Flyweight: strictly immutable Intrinsic state
public record GlyphStyle(String fontFamily, int sizePt, String hexColor) {
  public void render(char ch, int x, int y) { // Extrinsic state passed per call
    System.out.printf("Draw '%c' at (%d,%d) [%s %dpt %s]%n",
        ch, x, y, fontFamily, sizePt, hexColor);
  }
}

// Flyweight Factory
public final class GlyphStyleFactory {
  private final Map<GlyphStyle, GlyphStyle> pool = new ConcurrentHashMap<>();

  public GlyphStyle get(String fontFamily, int sizePt, String hexColor) {
    GlyphStyle key = new GlyphStyle(fontFamily, sizePt, hexColor);
    return pool.computeIfAbsent(key, k -> k);
  }

  public int uniqueStylesCount() {
    return pool.size();
  }
}

// Lightweight context holding only Extrinsic state + Flyweight reference
public record PlacedGlyph(char character, int x, int y, GlyphStyle style) {
  public void draw() {
    style.render(character, x, y);
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK Usage & Trade-Offs",
        body: "The JVM uses Flyweight everywhere: `Integer.valueOf(-128..127)` (IntegerCache), `Boolean.valueOf()`, `Character.valueOf()`, and the String Constant Pool (`String.intern()`).",
        table: {
          caption: "Flyweight State Classification",
          headers: ["State Kind", "Characteristics", "Where It Lives", "Example"],
          rows: [
            ["Intrinsic", "Shared across many objects, strictly immutable", "Inside Flyweight instance in Factory pool", "Font family, size, color, 3D mesh"],
            ["Extrinsic", "Unique per occurrence, context-dependent", "Passed by caller or stored in tiny Context", "(x, y) coordinates, character, timestamp"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Intrinsic State", definition: "Context-independent, immutable data safely shared among many flyweight consumers." },
      { term: "Extrinsic State", definition: "Context-specific data supplied by the client on each operation rather than stored in the flyweight." },
    ],
    interviewScript:
      "\"I reach for Flyweight only when heap profiling shows millions of objects duplicating identical immutable metadata. By factoring shared immutable intrinsic state into a pooled `record` factory and passing extrinsic coordinates at call time—just like `Integer.valueOf()` caches `-128..127`—we can cut heap usage by an order of magnitude.\"",
    interviewPitfalls: [
      "Allowing setters on a shared Flyweight object, causing silent cross-tenant or cross-thread data corruption.",
      "Applying Flyweight prematurely for a few hundred objects where the factory complexity isn't justified.",
    ],
    quickCheck: [
      {
        question: "Why must Intrinsic state inside a Flyweight object be strictly immutable?",
        options: [
          "Java records forbid methods on mutable classes",
          "Because the same Flyweight instance is shared across many callers, mutating it would silently corrupt all of them",
          "Mutable objects cannot be stored in a ConcurrentHashMap",
          "Immutable objects skip the JVM heap entirely",
        ],
        correctIndex: 1,
        explanation:
          "Sharing a single instance across thousands of contexts is only safe when no caller can alter its internal fields.",
      },
      {
        question: "Why does `Integer.valueOf(100) == Integer.valueOf(100)` evaluate to `true` in Java, whereas `Integer.valueOf(200) == Integer.valueOf(200)` is `false`?",
        options: [
          "Java only compares 8-bit integers with ==",
          "Integer.valueOf uses a Flyweight cache for values in [-128, 127], returning the exact same cached instance",
          "200 overflows a signed byte",
          "The JIT optimizes 100 into a primitive",
        ],
        correctIndex: 1,
        explanation:
          "IntegerCache pools boxed Integer instances from -128 to 127 as a built-in JVM Flyweight optimization.",
      },
    ],
    linkedQuestionId: "dp-structural-proxy-flyweight",
  },

  // ===================== 12. PROXY =====================
  {
    id: "lesson-dp-proxy",
    track: "design-patterns",
    level: "intermediate",
    category: "Structural",
    order: 12,
    title: "Proxy Pattern",
    subtitle: "Controlling access, lazy loading, and Spring AOP via Static & JDK Dynamic Proxies",
    readMinutes: 9,
    summary:
      "Proxy provides a surrogate or placeholder for another object to control access to it—enabling lazy initialization (Virtual Proxy), authorization (Protection Proxy), caching, remote RPC stubs, and Spring AOP (`@Transactional`, `@Cacheable`).",
    learningObjectives: [
      "Implement both a static Protection/Virtual Proxy and a JDK `InvocationHandler` Dynamic Proxy.",
      "Explain how Spring Boot uses JDK Dynamic Proxies vs CGLIB subclass proxies.",
      "Articulate why self-invocation (`this.method()`) bypasses Spring AOP proxies.",
    ],
    intuition: {
      title: "A Credit Card as a Proxy for Your Bank Account",
      body: "A credit card speaks the exact same 'payment' interface as cash, yet it intercepts every transaction to verify PIN/fraud rules, enforce spending limits, and defer the actual bank settlement until billing.",
    },
    keyTakeaways: [
      "Common Proxy types: Virtual (lazy-load heavy resources), Protection (RBAC checks), Caching, Logging/Metrics, and Remote (gRPC/Feign stubs).",
      "JDK Dynamic Proxy (`Proxy.newProxyInstance`) requires an interface; CGLIB subclasses the target class (and therefore cannot intercept `final` or `private` methods).",
      "Proxy vs Decorator: structurally similar, but Proxy manages access/lifecycle of a target (often instantiating it internally), whereas Decorator composes caller-chosen enhancements.",
    ],
    sections: [
      {
        heading: "1. Intent & Proxy Varieties",
        body: "Use Proxy when you need to intercept method invocations transparently without changing the client or real subject—such as enforcing role checks, lazily initializing expensive DB/GPU resources, or wrapping calls in transactions.",
      },
      {
        heading: "2. Java 21 Static Protection Proxy & JDK Dynamic Proxy",
        body: "Below is a static Protection Proxy for explicit RBAC control alongside a reusable JDK Dynamic Proxy for transparent audit logging.",
        code: {
          language: "java",
          snippet: `import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Proxy;

public interface DocumentVault {
  String readSecret(String docId, String role);
}

public final class RealDocumentVault implements DocumentVault {
  @Override
  public String readSecret(String docId, String role) {
    return "CONFIDENTIAL_PAYLOAD(" + docId + ")";
  }
}

// 1) Static Protection Proxy
public final class RbacDocumentProxy implements DocumentVault {
  private final DocumentVault realVault;

  public RbacDocumentProxy(DocumentVault realVault) {
    this.realVault = realVault;
  }

  @Override
  public String readSecret(String docId, String role) {
    if (!"ADMIN".equals(role)) {
      throw new SecurityException("Access denied for role: " + role);
    }
    return realVault.readSecret(docId, role);
  }
}

// 2) JDK Dynamic Proxy (works on any interface)
public final class AuditProxies {
  @SuppressWarnings("unchecked")
  public static <T> T withAudit(T target, Class<T> iface) {
    InvocationHandler handler = (proxy, method, args) -> {
      System.out.println("AUDIT invoke: " + method.getName());
      return method.invoke(target, args);
    };
    return (T) Proxy.newProxyInstance(
        iface.getClassLoader(), new Class<?>[] { iface }, handler);
  }
}`,
        },
      },
      {
        heading: "3. Real-World Spring AOP & Hibernate Usage",
        body: "Spring `@Transactional`, `@Async`, `@Cacheable`, and Hibernate lazy `@ManyToOne` associations are all built on Proxies. Because Spring wraps beans in a proxy, calling `this.annotatedMethod()` inside the same bean bypasses the proxy completely!",
        table: {
          caption: "JDK Dynamic Proxy vs CGLIB Proxy (Spring AOP)",
          headers: ["Mechanism", "How It Works", "Limitation", "Default In"],
          rows: [
            ["JDK Dynamic Proxy", "Implements target interface via InvocationHandler", "Target must implement at least one interface", "Pure JDK / Spring when proxyTargetClass=false"],
            ["CGLIB Subclass Proxy", "Generates bytecode subclass at runtime", "Cannot proxy final classes, final methods, or private methods", "Spring Boot 2/3 default (proxyTargetClass=true)"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Virtual Proxy", definition: "A proxy that defers creating an expensive real object until its first method is actually invoked." },
      { term: "Self-Invocation Bypass", definition: "Calling this.method() inside a proxied Spring bean executes on the raw target, skipping AOP interceptors." },
    ],
    interviewScript:
      "\"Proxy controls access to a target behind the exact same interface—whether for RBAC protection, lazy initialization, or cross-cutting AOP. In Spring Boot, understanding CGLIB vs JDK Dynamic Proxies directly explains production bugs like `@Transactional` failing on `private`/`final` methods or self-invocation.\"",
    interviewPitfalls: [
      "Annotating a `private` or `final` method with `@Transactional` and expecting Spring's CGLIB proxy to intercept it.",
      "Failing to articulate the intent difference between Proxy (access/lifecycle control) and Decorator (composable behavior layering).",
    ],
    quickCheck: [
      {
        question: "Why does calling `this.saveInNewTx()` inside the same Spring `@Service` bypass `@Transactional`?",
        options: [
          "Java forbids calling methods on `this` inside services",
          "The internal call invokes the raw target object directly rather than passing through the Spring AOP proxy",
          "Spring disables transactions on nested calls",
          "CGLIB deletes the method at runtime",
        ],
        correctIndex: 1,
        explanation:
          "Transaction interception only fires when a caller enters through the Spring-managed proxy; `this` points to the unproxied target instance.",
      },
      {
        question: "Which Proxy variant defers allocating an expensive object (e.g., a large image or DB connection) until it is first used?",
        options: [
          "Protection Proxy",
          "Virtual Proxy",
          "Remote Proxy",
          "Smart Reference Proxy",
        ],
        correctIndex: 1,
        explanation:
          "A Virtual Proxy acts as a lightweight placeholder and lazily instantiates the heavy real subject on first demand.",
      },
    ],
    linkedQuestionId: "dp-structural-proxy-flyweight",
  },
];
