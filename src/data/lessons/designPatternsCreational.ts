import type { Lesson } from "../lessons";

export const DESIGN_PATTERNS_CREATIONAL_LESSONS: Lesson[] = [
  // ===================== 1. SINGLETON =====================
  {
    id: "lesson-dp-singleton",
    track: "design-patterns",
    level: "basic",
    category: "Creational",
    order: 1,
    title: "Singleton Pattern",
    subtitle: "Guaranteeing a single thread-safe instance — Enum, Bill Pugh Holder & Spring DI trade-offs",
    readMinutes: 7,
    summary:
      "Singleton ensures a class has only one instance and provides a global access point to it. In modern Java interviews, knowing how the Java Memory Model (JMM), reflection, serialization, and Dependency Injection interact with Singletons is what separates juniors from seniors.",
    learningObjectives: [
      "Implement thread-safe Singletons using Enum and the Initialization-on-Demand Holder idiom.",
      "Explain why Double-Checked Locking (DCL) fails without the volatile keyword.",
      "Distinguish GoF static Singletons from Spring's ApplicationContext singleton bean scope.",
    ],
    intuition: {
      title: "One Air-Traffic Control Tower per Airport",
      body: "You want exactly one authoritative coordinator for shared resources like a metrics registry, runtime configuration, or hardware clock—two competing instances would cause split-brain state and wasted memory.",
    },
    keyTakeaways: [
      "Joshua Bloch's single-element Enum Singleton is the safest pure-Java implementation: thread-safe, serialization-safe, and reflection-proof.",
      "The Bill Pugh Initialization-on-Demand Holder idiom provides lazy, lock-free initialization by relying on JVM class-loading guarantees.",
      "Double-Checked Locking (DCL) MUST mark the instance field volatile to prevent instruction reordering from publishing a half-constructed object.",
      "In Spring Boot, avoid static getInstance() Singletons—register a regular @Service bean so tests can inject mocks cleanly.",
    ],
    sections: [
      {
        heading: "1. Intent & Concurrency Traps",
        body: "A naive lazy Singleton with `if (instance == null) instance = new Singleton();` breaks under concurrent threads, creating multiple instances. Synchronizing the entire `getInstance()` method fixes safety but adds lock contention on every read. Modern Java solves this without per-call locking.",
        callout: {
          type: "warning",
          title: "Why DCL Needs volatile",
          body: "Without volatile, the JVM can reorder `new ConfigRegistry()` so another thread sees a non-null reference before the constructor finishes writing fields.",
        },
      },
      {
        heading: "2. Idiomatic Java 21 Implementations",
        body: "Use the Enum pattern when you want bulletproof safety with zero boilerplate, or the static Holder idiom when you need lazy initialization or inheritance.",
        code: {
          language: "java",
          snippet: `import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

// 1) Recommended: Enum Singleton (thread-safe, serialization & reflection proof)
public enum FeatureFlagRegistry {
  INSTANCE;

  private final Map<String, Boolean> flags = new ConcurrentHashMap<>();

  public void setFlag(String key, boolean enabled) {
    flags.put(key, enabled);
  }

  public boolean isEnabled(String key) {
    return flags.getOrDefault(key, false);
  }
}

// 2) Lazy & Lock-Free: Initialization-on-Demand Holder (Bill Pugh)
public final class MetricsCollector {
  private MetricsCollector() {}

  private static final class Holder {
    // Loaded & initialized atomically by JVM only on first getInstance() call
    private static final MetricsCollector INSTANCE = new MetricsCollector();
  }

  public static MetricsCollector getInstance() {
    return Holder.INSTANCE;
  }

  public void record(String metric, long valueMs) {
    System.out.printf("metric=%s value=%dms%n", metric, valueMs);
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Comparison",
        body: "In the JDK, `Runtime.getRuntime()` and `Desktop.getDesktop()` are classic Singletons. In Spring Boot, beans default to singleton scope per `ApplicationContext`—giving you single-instance efficiency without hardcoding global static calls.",
        table: {
          caption: "Comparing Java Singleton Approaches",
          headers: ["Approach", "Lazy?", "Reflection/Serialization Safe?", "Best Use Case"],
          rows: [
            ["Enum Singleton", "No (on class load)", "Yes (built into JVM)", "Pure-Java registries, stateless helpers"],
            ["Static Holder (Bill Pugh)", "Yes", "Needs readResolve() / guard", "Lazy heavy initialization without locks"],
            ["Double-Checked Locking", "Yes (needs volatile)", "Needs readResolve() / guard", "Legacy codebases; prefer Holder instead"],
            ["Spring @Service (DI)", "Configurable (@Lazy)", "Managed by container", "99% of enterprise backend services"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Bill Pugh Holder", definition: "Using a private static inner class so the JVM initializes the singleton lazily and thread-safely on first access." },
      { term: "Double-Checked Locking", definition: "Checking null before and inside a synchronized block; requires volatile in Java 5+." },
    ],
    interviewScript:
      "\"In pure Java, I use a single-element Enum Singleton for reflection and serialization safety, or the Bill Pugh static holder idiom when lazy initialization is required without synchronized overhead. In Spring applications, I avoid static Singletons completely and rely on container-managed singleton beans with constructor injection for clean testability.\"",
    interviewPitfalls: [
      "Forgetting `volatile` in Double-Checked Locking, which introduces a subtle JMM publication bug.",
      "Overusing static Singletons for stateful services, making parallel unit tests interfere with each other.",
    ],
    quickCheck: [
      {
        question: "Why does the Bill Pugh static inner Holder idiom guarantee thread safety without synchronized?",
        options: [
          "Inner classes run on a single dedicated GC thread",
          "The JVM guarantees atomic, thread-safe class initialization when the Holder class is first referenced",
          "Static fields are automatically wrapped in ReentrantLock on every read",
          "The compiler converts inner classes into enums",
        ],
        correctIndex: 1,
        explanation:
          "Per the JVM specification, class initialization (<clinit>) is synchronized by the JVM once per class loader, giving zero-overhead thread-safe lazy instantiation.",
      },
      {
        question: "Which pure-Java Singleton implementation is inherently resistant to both reflection and Java serialization attacks?",
        options: [
          "Lazy non-synchronized Singleton",
          "Double-Checked Locking with volatile",
          "Single-element Enum Singleton",
          "Public static final field",
        ],
        correctIndex: 2,
        explanation:
          "The JVM prevents reflective instantiation of enum types and guarantees enum deserialization resolves to the exact same singleton constant.",
      },
    ],
    linkedQuestionId: "dp-creational-singleton-factory",
  },

  // ===================== 2. FACTORY METHOD =====================
  {
    id: "lesson-dp-factory-method",
    track: "design-patterns",
    level: "basic",
    category: "Creational",
    order: 2,
    title: "Factory Method Pattern",
    subtitle: "Delegating object instantiation to subclasses or creators for Open/Closed extensibility",
    readMinutes: 7,
    summary:
      "Factory Method defines an interface for creating an object, but lets subclasses or concrete creators decide which class to instantiate. It removes brittle `new ConcreteClass()` coupling from core business workflows.",
    learningObjectives: [
      "Decouple high-level orchestration from concrete product instantiation.",
      "Contrast Simple Factory, Factory Method, and Abstract Factory clearly.",
      "Apply Factory Method with modern Java 21 records and interfaces.",
    ],
    intuition: {
      title: "A Logistics Platform Adding Sea & Air Carriers",
      body: "Your shipment workflow (validate -> pack -> dispatch -> track) stays identical whether a parcel moves by Truck, Ship, or Drone. Factory Method lets each logistics division supply its own Transport implementation without rewriting the dispatch workflow.",
    },
    keyTakeaways: [
      "Program to a Product interface, not a concrete implementation, so adding a new product never modifies existing orchestration logic (Open/Closed Principle).",
      "Unlike a Simple Factory (a single static switch/if method), Factory Method uses polymorphism so new product types are added via new creator classes.",
      "In modern Java, you can also pass a `Supplier<Product>` or inject a `Map<String, Creator>` in Spring to avoid deep creator inheritance trees.",
    ],
    sections: [
      {
        heading: "1. Intent & When to Use It",
        body: "Use Factory Method when a class cannot anticipate the exact concrete class of objects it must create, or when you want library users to plug in custom implementations while reusing the surrounding lifecycle template.",
      },
      {
        heading: "2. Java 21 Implementation",
        body: "Here a `NotificationDispatcher` orchestrates formatting, auditing, and delivery while delegating the creation of the concrete `NotificationChannel` to subclasses.",
        code: {
          language: "java",
          snippet: `// Product interface
public interface NotificationChannel {
  String send(String recipient, String message);
}

// Concrete products
public final class EmailChannel implements NotificationChannel {
  @Override
  public String send(String recipient, String message) {
    return "EMAIL -> " + recipient + ": " + message;
  }
}

public final class SlackChannel implements NotificationChannel {
  @Override
  public String send(String recipient, String message) {
    return "SLACK -> #" + recipient + ": " + message;
  }
}

// Creator with core workflow + Factory Method
public abstract class NotificationDispatcher {
  protected abstract NotificationChannel createChannel();

  public final String dispatch(String recipient, String rawMessage) {
    String sanitized = rawMessage.strip();
    NotificationChannel channel = createChannel();
    return channel.send(recipient, sanitized);
  }
}

// Concrete Creators
public final class EmailDispatcher extends NotificationDispatcher {
  @Override
  protected NotificationChannel createChannel() {
    return new EmailChannel();
  }
}

public final class SlackDispatcher extends NotificationDispatcher {
  @Override
  protected NotificationChannel createChannel() {
    return new SlackChannel();
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Trade-Offs",
        body: "Classic JDK examples include `Collection.iterator()`, `Calendar.getInstance()`, `NumberFormat.getInstance()`, and `URLStreamHandlerFactory.createURLStreamHandler()`. In Spring, `FactoryBean<T>` is a direct embodiment of Factory Method.",
        table: {
          caption: "Simple Factory vs Factory Method vs Abstract Factory",
          headers: ["Pattern", "Mechanism", "Extensibility", "Typical Scope"],
          rows: [
            ["Simple Factory", "Static method with switch/if", "Must edit factory to add new type", "Small, fixed set of types"],
            ["Factory Method", "Polymorphic creator method", "Add new Creator subclass (OCP)", "One product hierarchy + shared workflow"],
            ["Abstract Factory", "Factory interface with N methods", "Add new family of related products", "Coherent suites (AWS vs GCP, Light vs Dark UI)"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Creator", definition: "The base class or interface declaring the factory method alongside core business logic." },
      { term: "Open/Closed Principle", definition: "Modules should be open for extension (new subclasses/implementations) and closed for modification." },
    ],
    interviewScript:
      "\"I use Factory Method when a core workflow stays stable but the concrete product it creates varies by domain or plugin. Instead of scattering `new StripeGateway()` or switch statements across services, the workflow calls an abstract `createGateway()` hook—or a Spring-injected factory registry—keeping orchestration closed for modification.\"",
    interviewPitfalls: [
      "Confusing a static `switch`-based Simple Factory with the true GoF Factory Method.",
      "Creating an unnecessary creator subclass hierarchy when a single `Supplier<T>` lambda passed into the constructor would suffice.",
    ],
    quickCheck: [
      {
        question: "How does Factory Method differ from a Simple Factory static method?",
        options: [
          "Factory Method cannot return interfaces",
          "Factory Method delegates instantiation polymorphically to subclasses/creators, avoiding modification of a central switch block",
          "Simple Factory always returns a Singleton",
          "Factory Method only works with abstract classes and never with interfaces",
        ],
        correctIndex: 1,
        explanation:
          "Factory Method adheres to the Open/Closed Principle by letting new creators supply new products without editing existing conditional logic.",
      },
      {
        question: "Which JDK method is a classic example of Factory Method?",
        options: [
          "Math.max(a, b)",
          "Collection.iterator()",
          "String.length()",
          "Object.hashCode()",
        ],
        correctIndex: 1,
        explanation:
          "Every Collection subclass (ArrayList, HashSet, TreeSet) overrides iterator() to return its own concrete Iterator implementation behind a uniform interface.",
      },
    ],
    linkedQuestionId: "dp-creational-singleton-factory",
  },

  // ===================== 3. ABSTRACT FACTORY =====================
  {
    id: "lesson-dp-abstract-factory",
    track: "design-patterns",
    level: "intermediate",
    category: "Creational",
    order: 3,
    title: "Abstract Factory Pattern",
    subtitle: "Creating coherent families of related objects without coupling to concrete classes",
    readMinutes: 8,
    summary:
      "Abstract Factory provides an interface for creating families of related or dependent objects without specifying their concrete classes—preventing incompatible combinations (like wiring an AWS VPC to a GCP Load Balancer).",
    learningObjectives: [
      "Model multi-product families that must always match each other at runtime.",
      "Recognize the core trade-off: easy to add new families, costly to add new product types.",
      "Implement a clean Java 21 Abstract Factory for multi-cloud infrastructure.",
    ],
    intuition: {
      title: "A Furniture Showroom by Style",
      body: "If you furnish a room in Modern style, you want a ModernChair, ModernSofa, and ModernTable—not a Victorian chair next to a minimalist glass table. An Abstract Factory guarantees every piece you request belongs to the same matching family.",
    },
    keyTakeaways: [
      "Abstract Factory groups multiple factory methods under one interface so all created products are guaranteed to be compatible.",
      "Adding a new product family (e.g., `AzureCloudFactory`) requires zero edits to existing code.",
      "Adding a new product kind (e.g., `createQueue()`) forces updating the factory interface and every concrete factory implementation.",
    ],
    sections: [
      {
        heading: "1. Intent & Family Consistency",
        body: "Use Abstract Factory when your system must be independent of how its products are created and must enforce that related products are used together (e.g., cloud providers, SQL dialect components, cross-platform UI toolkits).",
      },
      {
        heading: "2. Java 21 Implementation",
        body: "A deployment orchestrator accepts a single `CloudFactory` and provisions compatible compute and storage resources without knowing whether it runs on AWS or GCP.",
        code: {
          language: "java",
          snippet: `// Abstract Products
public interface ComputeInstance {
  String launch(String instanceType);
}

public interface ObjectStorage {
  String createBucket(String name);
}

// Abstract Factory
public interface CloudFactory {
  ComputeInstance createCompute();
  ObjectStorage createStorage();
}

// AWS Family
public final class AwsCloudFactory implements CloudFactory {
  @Override
  public ComputeInstance createCompute() {
    return type -> "AWS EC2 launched (" + type + ")";
  }
  @Override
  public ObjectStorage createStorage() {
    return name -> "AWS S3 bucket created: s3://" + name;
  }
}

// GCP Family
public final class GcpCloudFactory implements CloudFactory {
  @Override
  public ComputeInstance createCompute() {
    return type -> "GCP Compute Engine launched (" + type + ")";
  }
  @Override
  public ObjectStorage createStorage() {
    return name -> "GCP Cloud Storage bucket created: gs://" + name;
  }
}

// Client code stays 100% cloud-agnostic
public final class EnvironmentProvisioner {
  private final CloudFactory factory;

  public EnvironmentProvisioner(CloudFactory factory) {
    this.factory = factory;
  }

  public void provision(String appName) {
    System.out.println(factory.createCompute().launch("medium"));
    System.out.println(factory.createStorage().createBucket(appName + "-assets"));
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Trade-Offs",
        body: "In the JDK, `javax.xml.parsers.DocumentBuilderFactory` and `java.sql.Connection` (creating matching `Statement`, `PreparedStatement`, and `CallableStatement` for a specific DB vendor) use Abstract Factory. In Spring, `BeanFactory` acts as a generalized factory for application objects.",
        table: {
          caption: "Abstract Factory Extensibility Matrix",
          headers: ["Change Type", "Impact", "Explanation"],
          rows: [
            ["Add new Family (e.g. Azure)", "Low (1 new class)", "Implement CloudFactory without touching client or AWS/GCP code"],
            ["Add new Product (e.g. Queue)", "High (edit all factories)", "Must add createQueue() to CloudFactory and every concrete factory"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Product Family", definition: "A set of distinct product interfaces designed to interoperate (e.g., AWS EC2 + S3 + IAM)." },
    ],
    interviewScript:
      "\"Whenever multiple components must belong to the same compatible family—like multi-cloud providers or vendor-specific DB primitives—I bundle their creation behind an Abstract Factory. The client receives one factory via DI, making mismatched combinations impossible while keeping it trivial to onboard a new provider.\"",
    interviewPitfalls: [
      "Using Abstract Factory when there is only a single product type (Factory Method or a simple interface is cleaner).",
      "Forgetting to mention the trade-off when adding a brand-new product method across many concrete factories.",
    ],
    quickCheck: [
      {
        question: "What is the primary architectural problem Abstract Factory solves that Factory Method does not?",
        options: [
          "Ensuring a class has only one instance",
          "Enforcing that multiple related product types created by a client belong to the same compatible family",
          "Adding responsibilities to an object dynamically at runtime",
          "Cloning existing objects without calling constructors",
        ],
        correctIndex: 1,
        explanation:
          "Abstract Factory groups creation methods for a cohesive family of products so incompatible concrete products are never mixed.",
      },
      {
        question: "What is the main maintenance downside of Abstract Factory?",
        options: [
          "It prevents unit testing with mocks",
          "Adding a new product type requires modifying the Abstract Factory interface and every concrete factory",
          "It cannot be used with Dependency Injection",
          "It requires static synchronized methods",
        ],
        correctIndex: 1,
        explanation:
          "Because every concrete factory implements the full product-creation contract, extending the contract with a new product ripples to all implementations.",
      },
    ],
    linkedQuestionId: "dp-creational-abstract-builder",
  },

  // ===================== 4. BUILDER =====================
  {
    id: "lesson-dp-builder",
    track: "design-patterns",
    level: "basic",
    category: "Creational",
    order: 4,
    title: "Builder Pattern",
    subtitle: "Eliminating telescoping constructors with fluent, immutable Java 21 Builders",
    readMinutes: 7,
    summary:
      "Builder separates the step-by-step construction of a complex, immutable object from its representation. In Java, it is the gold standard for classes with many optional parameters and cross-field validation invariants.",
    learningObjectives: [
      "Replace telescoping constructors and mutable JavaBeans setters with an immutable Builder.",
      "Enforce required fields at compile time via constructor parameters or a Step Builder.",
      "Combine Java 21 records with compact constructors and fluent Builders.",
    ],
    intuition: {
      title: "Ordering a Custom Espresso Drink",
      body: "Instead of memorizing a 9-argument constructor `new Coffee(size, milk, shots, decaf, iced, syrup, foam, ...)` where booleans get swapped easily, you specify only what you want by name—`Coffee.builder(Size.LARGE).oatMilk().extraShot().build()`—and receive a finished, immutable cup.",
    },
    keyTakeaways: [
      "Builder prevents telescoping constructors and eliminates the inconsistent-state window of setter-based JavaBeans.",
      "Pass mandatory fields into the `Builder` constructor (or use a Step Builder) so callers cannot forget them.",
      "Validate cross-field invariants (e.g., `connectTimeout <= readTimeout`) atomically inside `build()` or a Java `record` compact constructor.",
    ],
    sections: [
      {
        heading: "1. Intent & Why JavaBeans Setters Hurt",
        body: "When an object has 5+ optional parameters, overloaded constructors become unreadable (`new HttpClient(5000, 10000, 3, true, false)`). Mutating setters fixes readability but breaks immutability and thread safety. Builder gives you named parameters, sensible defaults, and an immutable result.",
      },
      {
        heading: "2. Idiomatic Java 21 Record + Fluent Builder",
        body: "Pairing a Java 21 `record` with a static `Builder` keeps the target immutable and concise while enforcing invariants in one place.",
        code: {
          language: "java",
          snippet: `import java.time.Duration;
import java.util.Map;

public record HttpClientConfig(
    String baseUrl,
    Duration connectTimeout,
    Duration readTimeout,
    int maxRetries,
    Map<String, String> defaultHeaders
) {
  // Compact constructor enforces invariants even if constructed directly
  public HttpClientConfig {
    if (baseUrl == null || baseUrl.isBlank()) {
      throw new IllegalArgumentException("baseUrl is required");
    }
    if (maxRetries < 0) {
      throw new IllegalArgumentException("maxRetries must be >= 0");
    }
    defaultHeaders = Map.copyOf(defaultHeaders); // defensive immutable copy
  }

  public static Builder builder(String baseUrl) {
    return new Builder(baseUrl);
  }

  public static final class Builder {
    private final String baseUrl;
    private Duration connectTimeout = Duration.ofSeconds(3);
    private Duration readTimeout = Duration.ofSeconds(10);
    private int maxRetries = 2;
    private Map<String, String> defaultHeaders = Map.of();

    private Builder(String baseUrl) {
      this.baseUrl = baseUrl;
    }

    public Builder connectTimeout(Duration d) { this.connectTimeout = d; return this; }
    public Builder readTimeout(Duration d) { this.readTimeout = d; return this; }
    public Builder maxRetries(int retries) { this.maxRetries = retries; return this; }
    public Builder defaultHeaders(Map<String, String> h) { this.defaultHeaders = h; return this; }

    public HttpClientConfig build() {
      return new HttpClientConfig(
          baseUrl, connectTimeout, readTimeout, maxRetries, defaultHeaders
      );
    }
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Trade-Offs",
        body: "Builder is everywhere in modern Java: `java.net.http.HttpRequest.newBuilder()`, `StringBuilder`, `Stream.builder()`, `Locale.Builder`, and Spring's `UriComponentsBuilder`, `ResponseEntity.ok().header(...).body(...)`, and `WebClient.builder()`.",
        table: {
          caption: "Object Construction Options in Java",
          headers: ["Approach", "Immutability", "Readability (Many Optional Fields)", "Boilerplate"],
          rows: [
            ["Telescoping Constructors", "Yes", "Poor (easy to swap args of same type)", "Medium"],
            ["JavaBeans (setters)", "No (thread-unsafe)", "Good", "Low"],
            ["Fluent Builder + Record", "Yes (thread-safe)", "Excellent", "Medium (or @Builder via Lombok)"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Telescoping Constructor", definition: "An anti-pattern of chaining many overloaded constructors with increasing parameter counts." },
      { term: "Step Builder", definition: "A Builder variant using chained interfaces so the compiler enforces required fields in a strict order." },
    ],
    interviewScript:
      "\"Whenever a domain object or configuration has more than 3–4 optional parameters—especially of the same primitive type—I pair an immutable Java record with a fluent Builder. Required fields go into `builder(required...)`, optional fields get safe defaults, and `build()` validates cross-field invariants and defensively copies collections.\"",
    interviewPitfalls: [
      "Forgetting to defensively copy mutable collections (`Map.copyOf` / `List.copyOf`) when building an 'immutable' object.",
      "Using a Builder for a tiny 2-field value object where a plain `record` constructor is simpler.",
    ],
    quickCheck: [
      {
        question: "What is the best way to ensure callers cannot forget a mandatory field when using a Java Builder?",
        options: [
          "Leave it null and hope for the best",
          "Pass mandatory fields into the Builder's constructor (or use a Step Builder) and validate in build()",
          "Make all fields public non-final",
          "Use Object.clone() instead",
        ],
        correctIndex: 1,
        explanation:
          "Requiring mandatory parameters in `builder(requiredField)` catches omissions at compile time rather than failing later at runtime.",
      },
      {
        question: "Why should `build()` call `Map.copyOf()` or `List.copyOf()` on collections passed to a Builder?",
        options: [
          "To sort the keys alphabetically",
          "To prevent callers from mutating the original collection after build() and breaking immutability",
          "Because Java records cannot hold Map fields",
          "To speed up garbage collection",
        ],
        correctIndex: 1,
        explanation:
          "Without a defensive copy, a caller holding a reference to the input collection could mutate the built object's internal state.",
      },
    ],
    linkedQuestionId: "dp-creational-abstract-builder",
  },

  // ===================== 5. PROTOTYPE =====================
  {
    id: "lesson-dp-prototype",
    track: "design-patterns",
    level: "basic",
    category: "Creational",
    order: 5,
    title: "Prototype Pattern",
    subtitle: "Cloning pre-configured object graphs safely without Java's broken Object.clone()",
    readMinutes: 7,
    summary:
      "Prototype creates new objects by copying an existing prototypical instance rather than constructing from scratch—ideal when initialization is expensive (DB/network/parsing) or when you need runtime copies of polymorphic templates.",
    learningObjectives: [
      "Explain why `Object.clone()` and `Cloneable` are considered broken in Java.",
      "Implement deep-copy Prototypes using copy constructors, copy methods, or immutable records.",
      "Use a Prototype Registry to clone pre-validated templates on demand.",
    ],
    intuition: {
      title: "Duplicating a Battle-Tested Cloud Template",
      body: "Instead of manually re-entering 40 firewall rules and IAM policies every time you spin up a staging environment, you clone the golden Production Baseline template and tweak only the environment name and CIDR block.",
    },
    keyTakeaways: [
      "Avoid `java.lang.Cloneable` and `Object.clone()`: it bypasses constructors, performs shallow copies by default, and breaks `final` fields.",
      "Prefer explicit copy constructors (`new Document(other)`), a `Prototype<T>` interface (`T copy()`), or immutable Java `record` wither methods.",
      "Always decide explicitly between shallow copy and deep copy for nested mutable collections or entities.",
    ],
    sections: [
      {
        heading: "1. Intent & The Shallow vs Deep Copy Trap",
        body: "Use Prototype when creating an object from scratch is costly or when the exact concrete subtype to copy is only known at runtime. A shallow copy duplicates top-level references—meaning mutating a list in the clone corrupts the original template!",
        callout: {
          type: "warning",
          title: "Never Rely on Object.clone() in New Code",
          body: "Effective Java (Item 13) advises against Cloneable: it is a marker interface without a public clone() method, throws checked CloneNotSupportedException, and silently shares mutable nested objects.",
        },
      },
      {
        heading: "2. Java 21 Deep-Copy Prototype & Registry",
        body: "Define a clean `Prototype<T>` interface with explicit deep-copy semantics and a registry that returns isolated clones.",
        code: {
          language: "java",
          snippet: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public interface Prototype<T> {
  T deepCopy();
}

public final class WorkflowTemplate implements Prototype<WorkflowTemplate> {
  private final String name;
  private final List<String> steps; // mutable per instance

  public WorkflowTemplate(String name, List<String> steps) {
    this.name = name;
    this.steps = new ArrayList<>(steps);
  }

  // Copy constructor ensures deep copy of mutable list
  public WorkflowTemplate(WorkflowTemplate source) {
    this.name = source.name;
    this.steps = new ArrayList<>(source.steps);
  }

  public void addStep(String step) {
    this.steps.add(step);
  }

  public List<String> steps() {
    return List.copyOf(steps);
  }

  @Override
  public WorkflowTemplate deepCopy() {
    return new WorkflowTemplate(this);
  }
}

public final class TemplateRegistry {
  private final Map<String, WorkflowTemplate> templates = new ConcurrentHashMap<>();

  public void register(String key, WorkflowTemplate prototype) {
    templates.put(key, prototype.deepCopy());
  }

  public WorkflowTemplate createFrom(String key) {
    WorkflowTemplate proto = templates.get(key);
    if (proto == null) throw new IllegalArgumentException("Unknown template: " + key);
    return proto.deepCopy();
  }
}`,
        },
      },
      {
        heading: "3. Real-World Usage & Comparison",
        body: "Spring's `@Scope(\"prototype\")` creates a fresh bean instance per request (conceptually named after Prototype, though backed by bean-definition instantiation). In Java collections, copy constructors like `new ArrayList<>(existing)` and `Map.copyOf(existing)` follow the safe Prototype philosophy.",
        table: {
          caption: "Java Cloning Techniques",
          headers: ["Technique", "Deep Copy Control", "Works with final Fields?", "Recommendation"],
          rows: [
            ["Object.clone() / Cloneable", "Manual & error-prone", "No", "Avoid in new code"],
            ["Copy Constructor / copy()", "Explicit & type-safe", "Yes", "Recommended for mutable classes"],
            ["Record + wither methods", "Immutable by design", "Yes", "Best for value objects in Java 21"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Shallow Copy", definition: "Copying only field references so original and clone share nested mutable objects." },
      { term: "Deep Copy", definition: "Recursively duplicating nested mutable objects so mutating the clone never affects the prototype." },
    ],
    interviewScript:
      "\"I use Prototype when spawning customized instances from pre-validated templates or expensive-to-initialize objects. In Java, I explicitly avoid `Object.clone()` because of its shallow-copy and constructor-bypass flaws, and instead implement a typed `deepCopy()` method backed by a copy constructor—or immutable records with wither methods.\"",
    interviewPitfalls: [
      "Implementing `Cloneable` without overriding `clone()` deeply, causing subtle shared-list bugs between clones.",
      "Forgetting to deep-copy both on `register()` AND on `createFrom()` in a Prototype Registry.",
    ],
    quickCheck: [
      {
        question: "Why does Effective Java advise against implementing Cloneable / Object.clone()?",
        options: [
          "It is not supported in Java 21",
          "It bypasses constructors, defaults to shallow copies, conflicts with final fields, and uses an awkward marker interface",
          "It always serializes objects to disk",
          "It only works on primitive arrays",
        ],
        correctIndex: 1,
        explanation:
          "Copy constructors and explicit copy() factory methods are type-safe, work with final fields, and make deep-copy semantics obvious.",
      },
      {
        question: "What happens if a Prototype performs a shallow copy of a class containing a mutable `List<String>`?",
        options: [
          "The JVM throws ConcurrentModificationException immediately",
          "Adding an element to the clone's list also mutates the original prototype's list",
          "The list is automatically emptied in the clone",
          "The compiler rejects the class",
        ],
        correctIndex: 1,
        explanation:
          "Both objects point to the exact same List instance on the heap unless a new list is allocated during copying.",
      },
    ],
    linkedQuestionId: "dp-creational-abstract-builder",
  },
];
