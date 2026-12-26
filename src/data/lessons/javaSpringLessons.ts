import type { Lesson } from "../lessons";

export const JAVA_SPRING_LESSONS: Lesson[] = [
  // ===================== LESSON 1: JVM, STRING POOL & HASHMAP =====================
  {
    id: "lesson-js-basic-jvm-hashmap",
    track: "java-spring",
    level: "basic",
    category: "Core Java",
    order: 1,
    title: "JVM Memory Model, String Pool & HashMap Internals",
    subtitle:
      "Stack vs. Heap allocation, pass-by-value semantics, String immutability, and Java 8+ HashMap treeification",
    readMinutes: 9,
    summary:
      "Before tackling concurrency or Spring internals, interviewers verify your mental model of Stack vs. Heap memory, String immutability, and how `HashMap` resolves hash collisions in O(1) amortized time without degrading into O(n) bucket scans.",
    learningObjectives: [
      "Trace local primitives, object references, and object instances across JVM Thread Stacks, Heap, Metaspace, and the String Constant Pool.",
      "Prove why Java is strictly pass-by-value even when passing object references.",
      "Explain `HashMap` bit-spreading `(h = key.hashCode()) ^ (h >>> 16)`, bucket indexing `(n - 1) & hash`, and Java 8+ Red-Black Tree treeification (`>= 8` & capacity `>= 64`).",
      "Enforce the `equals()` / `hashCode()` contract using immutable Java 21 `record` keys to prevent stranded map entries.",
    ],
    intuition: {
      title: "Stack Frames Are Private Sticky Notes; the Heap Is a Shared Warehouse",
      body: "Each thread gets its own private Stack holding local variables and reference addresses (like warehouse aisle numbers). All actual objects live on the shared Heap. When you pass an object to a method, Java copies the aisle number onto the callee's sticky note—mutating the box at that aisle affects the caller, but erasing your sticky note to point to a different aisle never changes the caller's note.",
    },
    keyTakeaways: [
      "Java is strictly pass-by-value: for objects, the reference address is copied onto the callee's stack frame.",
      "`HashMap` perturbs hashes via `(h = key.hashCode()) ^ (h >>> 16)` so high bits participate in bucket indexing `(n - 1) & hash` for power-of-two table sizes.",
      "In Java 8+, a bucket linked list treeifies into a Red-Black Tree when bin length `>= 8` (`TREEIFY_THRESHOLD`) AND table capacity `>= 64` (`MIN_TREEIFY_CAPACITY`), improving worst-case lookup from `O(n)` to `O(log n)`.",
      "Mutating a field used inside `hashCode()` after insertion strands the entry in the old bucket—`map.get(key)` and `map.remove(key)` silently return `null`.",
    ],
    sections: [
      {
        heading: "1. JVM Memory Regions & String Constant Pool",
        body: "Each thread owns a private JVM Stack storing stack frames (local primitives, operand stacks, and object references). All object instances and arrays live on the shared Heap, while class metadata and method bytecode reside in native-memory Metaspace. String literals (`\"order\"`) are interned inside the Heap's String Constant Pool, which relies on `String` immutability for thread safety, security, and cached `hashCode()` reuse.",
        table: {
          caption: "JVM Runtime Data Areas & Failure Modes",
          headers: ["Region", "Scope", "Stores", "Failure Mode"],
          rows: [
            [
              "JVM Thread Stack",
              "Per-thread",
              "Stack frames, local primitives, object references",
              "`StackOverflowError` (unbounded recursion)",
            ],
            [
              "Heap (Young + Old)",
              "Shared across JVM",
              "All object instances, arrays, String Constant Pool",
              "`OutOfMemoryError: Java heap space`",
            ],
            [
              "Metaspace",
              "Shared (Native RAM)",
              "Class definitions, method metadata, constant pools",
              "`OutOfMemoryError: Metaspace` (dynamic proxy/classloader leak)",
            ],
            [
              "Direct / Off-Heap",
              "Shared (Native RAM)",
              "Netty `ByteBuf`, NIO direct buffers, thread stacks",
              "Linux OOMKill (Exit 137) inside containers",
            ],
          ],
        },
      },
      {
        heading: "2. The equals() / hashCode() Contract & Mutable Key Trap",
        body: "If `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` MUST hold. The reverse is not required—distinct objects may collide in the same bucket and are disambiguated via `equals()`. Never use mutable fields (or JPA `@Id` fields that start `null` before `persist()`) inside `hashCode()`.",
        codeTabs: [
          {
            label: "Anti-Pattern: Mutable Map Key",
            language: "java",
            title: "MutableKeyBug.java",
            variant: "anti-pattern",
            snippet: `// BUG: Mutating a field used in hashCode() strands the entry forever
class MutableAccountKey {
  String tenantId;
  long accountId;

  MutableAccountKey(String tenantId, long accountId) {
    this.tenantId = tenantId;
    this.accountId = accountId;
  }

  @Override public int hashCode() { return Objects.hash(tenantId, accountId); }
  @Override public boolean equals(Object o) {
    return o instanceof MutableAccountKey k
        && accountId == k.accountId && Objects.equals(tenantId, k.tenantId);
  }
}

var balances = new HashMap<MutableAccountKey, BigDecimal>();
var key = new MutableAccountKey("acme", 42L);
balances.put(key, BigDecimal.valueOf(500));

key.tenantId = "beta"; // Hash changes! Entry stays in old bucket.
// Output: balances.get(key) == null (memory leak + missing data!)`,
          },
          {
            label: "Production: Java 21 Record Key & Pre-Sizing",
            language: "java",
            title: "ImmutableAccountKey.java",
            variant: "production",
            snippet: `import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

// Java 21 record: final fields, canonical equals(), hashCode(), toString()
public record AccountKey(String tenantId, long accountId) {
  public AccountKey {
    if (tenantId == null || tenantId.isBlank()) {
      throw new IllegalArgumentException("tenantId required");
    }
  }
}

public class LedgerCache {
  // Pre-size with HashMap.newHashMap(expectedSize) (Java 19+) to avoid resize/rehash
  private final Map<AccountKey, BigDecimal> balances = HashMap.newHashMap(1_000);

  public void put(String tenantId, long accountId, BigDecimal amount) {
    balances.put(new AccountKey(tenantId, accountId), amount);
  }

  // O(n) linear StringBuilder instead of O(n^2) String '+' inside loops
  public String formatCsv(Iterable<AccountKey> keys) {
    var sb = new StringBuilder(256);
    for (AccountKey k : keys) {
      sb.append(k.tenantId()).append(':').append(k.accountId()).append(',');
    }
    return sb.toString();
  }
}`,
          },
        ],
        callout: {
          type: "tip",
          title: "Java 19+ `HashMap.newHashMap(int numMappings)`",
          body: "Passing `new HashMap<>(1000)` still triggers a resize at 750 entries (`1000 * 0.75`). Calling `HashMap.newHashMap(1000)` computes `ceil(1000 / 0.75)` automatically so all 1,000 inserts fit with zero rehash pauses.",
        },
      },
      {
        heading: "3. HashMap Resizing & Java 8+ Treeification Mechanics",
        body: "When `size > capacity * loadFactor` (default `16 * 0.75 = 12`), `HashMap` doubles its bucket array to the next power of two and splits each bucket's entries cleanly into either index `i` (high bit `0`) or `i + oldCap` (high bit `1`)—avoiding full recomputation of `hashCode()`.",
        steps: [
          "Compute spread hash: `h = (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16)`.",
          "Locate bucket: `index = (table.length - 1) & h` (bitwise AND works because capacity is always a power of 2).",
          "Resolve collision: walk bucket linked list comparing `e.hash == hash && (e.key == key || key.equals(e.key))`.",
          "Treeify threshold: if chain length reaches 8 AND `table.length >= 64`, convert bucket to a Red-Black Tree (`TreeNode`); if `< 64`, double the table instead. Shrinks back to list at `UNTREEIFY_THRESHOLD = 6`.",
        ],
      },
    ],
    glossary: [
      {
        term: "Pass-by-Value",
        definition:
          "Java always copies argument values into parameters—for objects, the copied value is the reference pointer, never the caller's variable slot.",
      },
      {
        term: "Treeification",
        definition:
          "Converting an overloaded `HashMap` bucket linked list into a balanced Red-Black Tree (`O(log n)`) when bin count >= 8 and table capacity >= 64.",
      },
      {
        term: "String Constant Pool",
        definition:
          "A deduplicated interned table on the JVM Heap storing String literals so identical literals share one immutable instance.",
      },
      {
        term: "Load Factor (0.75)",
        definition:
          "Ratio of `size / capacity` triggering a 2x table resize; 0.75 balances memory footprint against Poisson collision probability.",
      },
    ],
    interviewScript:
      "\"Java is strictly pass-by-value—object references are copied onto each thread's private stack frame while instances live on the shared Heap. In `HashMap`, keys are hashed with `h ^ (h >>> 16)` and mapped via `(n - 1) & hash`. When collisions reach 8 in a table of capacity at least 64, Java 8+ treeifies the bucket into a Red-Black Tree for `O(log n)` worst-case lookups. That's why keys must be immutable—like Java 21 `record` types—so `hashCode()` never drifts after insertion.\"",
    interviewPitfalls: [
      "Claiming Java passes objects 'by reference'—reassigning a parameter inside a method never changes the caller's variable.",
      "Forgetting that `HashMap` resizes (doubles capacity and redistributes entries) when `size > capacity * 0.75`, and that `new HashMap<>(N)` still resizes before reaching `N`.",
      "Overriding `equals()` using mutable JPA `@Id` fields that start as `null` before `persist()`, breaking `Set`/`Map` membership.",
    ],
    quickCheck: [
      {
        question:
          "What happens in Java 8+ when 9 distinct keys hash to the same `HashMap` bucket and table capacity is 64?",
        options: [
          "HashMap throws a HashCollisionException",
          "The bucket converts from a linked list into a balanced Red-Black Tree",
          "The map immediately drops the oldest entry",
          "Keys are moved into a ConcurrentSkipListMap",
        ],
        correctIndex: 1,
        explanation:
          "Once a bucket reaches `TREEIFY_THRESHOLD` (8) and table size >= `MIN_TREEIFY_CAPACITY` (64), `HashMap` converts the chain into a Red-Black Tree so worst-case lookup improves from `O(n)` to `O(log n)`.",
      },
      {
        question:
          "Why does overriding `equals()` without overriding `hashCode()` break `HashMap.get()`?",
        options: [
          "The JVM refuses to compile the class",
          "Two logically equal keys produce different default identity hash codes and land in different buckets",
          "equals() is never called by HashMap",
          "HashMap locks the bucket permanently",
        ],
        correctIndex: 1,
        explanation:
          "`Object.hashCode()` defaults to an identity-based value, so a lookup key equal to an inserted key computes a different bucket index and returns `null`.",
      },
      {
        question:
          "You insert a mutable key into a `HashMap`, then modify a field used by its `hashCode()`. What happens when you call `map.get(key)`?",
        options: [
          "HashMap automatically rehashes the entry on field mutation",
          "`map.get(key)` computes the new bucket index, misses the stranded entry in the old bucket, and returns `null`",
          "The JVM throws `ConcurrentModificationException`",
          "The key is promoted to Metaspace",
        ],
        correctIndex: 1,
        explanation:
          "`HashMap` does not observe field mutations; the entry remains trapped in the original bucket while lookups probe the new bucket.",
      },
    ],
    linkedQuestionId: "js-basic-hashmap",
    references: [
      {
        label: "OpenJDK — HashMap.java Implementation",
        url: "https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java",
      },
      {
        label: "Oracle — JVM Specification: Run-Time Data Areas",
        url: "https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.5",
      },
    ],
  },

  // ===================== LESSON 2: SPRING IOC, LIFECYCLE & REST APIS =====================
  {
    id: "lesson-js-basic-spring-ioc",
    track: "java-spring",
    level: "basic",
    category: "Spring Core",
    order: 2,
    title: "Spring IoC Container, Bean Lifecycle & Clean REST APIs",
    subtitle:
      "Dependency injection patterns, bean scopes, BeanPostProcessor proxy wrapping, and RFC 9457 ProblemDetail",
    readMinutes: 9,
    summary:
      "The Spring `ApplicationContext` manages object instantiation, dependency wiring, AOP proxy wrapping, and graceful teardown. Understanding bean lifecycle hooks, scope mismatches, and clean DTO/error boundaries separates real Spring engineers from annotation memorizers.",
    learningObjectives: [
      "Trace the exact Spring Bean Lifecycle from `BeanDefinition` scanning through `BeanPostProcessor` AOP proxy wrapping to `@PreDestroy`.",
      "Explain why constructor injection beats `@Autowired` field injection for immutability, circular-dependency detection, and unit testing.",
      "Resolve Singleton-to-Prototype scope mismatches cleanly using `ObjectProvider<T>`.",
      "Design clean REST boundaries separating immutable Java `record` DTOs from JPA entities with centralized RFC 9457 `ProblemDetail` error handling.",
    ],
    intuition: {
      title: "The ApplicationContext Is a Factory Assembly Line With Quality-Control Gates",
      body: "Spring doesn't just call `new MyService()`. It loads blueprints (`BeanDefinition`), assembles dependencies via constructors, runs initialization callbacks (`@PostConstruct`), and—crucially—wraps the bean in an AOP proxy *after* initialization so cross-cutting concerns (`@Transactional`, `@Cacheable`, `@Async`) intercept every external call.",
    },
    keyTakeaways: [
      "Constructor injection enforces required dependencies, allows `final` fields, fails fast on circular dependencies, and lets you unit test with plain `new ReportService(mockRepo)`—zero Spring context needed.",
      "Spring beans default to Singleton scope per `ApplicationContext`—never store per-request mutable state (like `SimpleDateFormat` or user fields) on a Singleton.",
      "Injecting a Prototype bean directly into a Singleton creates only ONE prototype instance at startup; inject `ObjectProvider<T>` (or `@Lookup`) to obtain a fresh instance per call.",
      "Never return JPA entities from `@RestController`: map to immutable `record` DTOs and centralize errors via `@RestControllerAdvice` returning RFC 9457 `ProblemDetail`.",
    ],
    sections: [
      {
        heading: "1. Bean Lifecycle Phases & Where AOP Proxies Appear",
        body: "Understanding the exact lifecycle order explains why `@PostConstruct` cannot rely on `@Transactional` proxies and why `BeanPostProcessor` is the extension point powering Spring Boot.",
        steps: [
          "1. Scan & Register: Spring parses `@Component`, `@Configuration`, and auto-configs into `BeanDefinition` metadata.",
          "2. Instantiate & Inject: Container resolves constructor arguments and invokes the bean constructor.",
          "3. Aware & Before-Init: `BeanNameAware` / `ApplicationContextAware` callbacks run, followed by `BeanPostProcessor.postProcessBeforeInitialization()`.",
          "4. Initialize: `@PostConstruct` and `InitializingBean.afterPropertiesSet()` execute on the raw target bean.",
          "5. After-Init (Proxy Wrapping!): `BeanPostProcessor.postProcessAfterInitialization()` wraps the bean in a CGLIB or JDK Dynamic Proxy for `@Transactional`, `@Async`, `@Cacheable`, and `@Observed`.",
          "6. Serve & Shutdown: Container serves traffic until shutdown invokes `@PreDestroy` and `DisposableBean.destroy()`.",
        ],
        table: {
          caption: "Spring Bean Scopes & Common Production Traps",
          headers: ["Scope", "Lifecycle", "Thread-Safety Rule", "Common Pitfall"],
          rows: [
            [
              "`singleton` (default)",
              "1 instance per `ApplicationContext`",
              "Must be stateless or thread-safe",
              "Storing per-request user/tenant fields on a `@Service` causes cross-user data leaks",
            ],
            [
              "`prototype`",
              "New instance per `getBean()` call",
              "Not destroyed by Spring (`@PreDestroy` is NOT called!)",
              "Direct constructor injection into a Singleton freezes a single prototype forever",
            ],
            [
              "`request` / `session`",
              "1 instance per HTTP request / session",
              "Injected into Singletons via scoped proxy",
              "Overhead of proxy lookup; breaks on async background threads without context transfer",
            ],
          ],
        },
      },
      {
        heading: "2. Constructor Injection & Prototype Scope Resolution",
        body: "Compare the classic field-injection + prototype-freeze anti-pattern against idiomatic Spring Boot 3 constructor injection with `ObjectProvider<T>`.",
        codeTabs: [
          {
            label: "Anti-Pattern: Field Injection & Frozen Prototype",
            language: "java",
            title: "BrokenReportService.java",
            variant: "anti-pattern",
            snippet: `@Service
public class BrokenReportService {
  @Autowired private InvoiceRepository repo;     // Hard to unit test, mutable
  @Autowired private ExportContext prototypeCtx; // BUG: Created ONCE at startup!

  // Concurrent requests mutate the exact same ExportContext instance!
  public byte[] export(Long invoiceId) {
    prototypeCtx.reset(); // Race condition across HTTP threads!
    return prototypeCtx.render(repo.findById(invoiceId).orElseThrow());
  }
}`,
          },
          {
            label: "Production: Constructor DI + ObjectProvider",
            language: "java",
            title: "ReportService.java",
            variant: "production",
            snippet: `import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;

@Service
public class ReportService {
  private final InvoiceRepository repo;
  private final ObjectProvider<ExportContext> contextProvider;

  // Single constructor: @Autowired is optional since Spring 4.3
  public ReportService(
      InvoiceRepository repo,
      ObjectProvider<ExportContext> contextProvider) {
    this.repo = repo;
    this.contextProvider = contextProvider;
  }

  public byte[] export(Long invoiceId) {
    // Requests a brand-new prototype bean per invocation—thread-safe!
    ExportContext fresh = contextProvider.getObject();
    Invoice invoice = repo.findById(invoiceId)
        .orElseThrow(() -> new InvoiceNotFoundException(invoiceId));
    return fresh.render(invoice);
  }
}`,
          },
        ],
      },
      {
        heading: "3. Clean REST API Boundaries with Record DTOs & RFC 9457 ProblemDetail",
        body: "Returning JPA entities directly couples your database schema to public JSON contracts, risks `LazyInitializationException`, and leaks internal columns (like password hashes). Map explicitly to `record` DTOs and return standardized RFC 9457 `ProblemDetail` payloads from `@RestControllerAdvice`.",
        code: {
          language: "java",
          title: "GlobalExceptionHandler.java",
          snippet: `import java.net.URI;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(InvoiceNotFoundException.class)
  public ProblemDetail handleNotFound(InvoiceNotFoundException ex) {
    ProblemDetail pd = ProblemDetail.forStatusAndDetail(
        HttpStatus.NOT_FOUND, ex.getMessage());
    pd.setTitle("Invoice Not Found");
    pd.setType(URI.create("https://api.example.com/errors/invoice-not-found"));
    pd.setProperty("invoiceId", ex.invoiceId());
    return pd;
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
    ProblemDetail pd = ProblemDetail.forStatusAndDetail(
        HttpStatus.BAD_REQUEST, "Request validation failed");
    var fieldErrors = ex.getBindingResult().getFieldErrors().stream()
        .map(fe -> fe.getField() + ": " + fe.getDefaultMessage())
        .toList();
    pd.setProperty("errors", fieldErrors);
    return pd;
  }
}`,
        },
        callout: {
          type: "warning",
          title: "Prototype Beans Do Not Run `@PreDestroy`",
          body: "Once Spring instantiates and hands out a `prototype` bean, it stops tracking that instance to avoid unbounded memory leaks. If a prototype holds I/O streams or buffers, the caller must close them explicitly (e.g., via `try-with-resources`).",
        },
      },
    ],
    glossary: [
      {
        term: "IoC Container (`ApplicationContext`)",
        definition:
          "Spring's central registry that instantiates, wires, proxies, and manages the lifecycle of application beans.",
      },
      {
        term: "`BeanPostProcessor`",
        definition:
          "Lifecycle extension hook executed before and after bean initialization; powers AOP proxying (`@Transactional`, `@Async`).",
      },
      {
        term: "`ObjectProvider<T>`",
        definition:
          "Lazy dependency lookup handle allowing a Singleton bean to request fresh Prototype instances on demand.",
      },
      {
        term: "RFC 9457 `ProblemDetail`",
        definition:
          "Standardized machine-readable HTTP error JSON format (`type`, `title`, `status`, `detail`, custom properties) built into Spring Framework 6+.",
      },
    ],
    interviewScript:
      "\"I always wire Spring collaborators through constructor injection so dependencies are `final`, circular graphs fail fast at startup, and unit tests don't need a Spring context. Because Spring beans default to Singleton scope, I keep services strictly stateless and inject `ObjectProvider<T>` whenever a Singleton needs a fresh Prototype bean per request. At the HTTP boundary, I map JPA entities to immutable Java `record` DTOs and centralize error responses via `@RestControllerAdvice` returning RFC 9457 `ProblemDetail`.\"",
    interviewPitfalls: [
      "Using `@Autowired` on private fields—hides dependencies, breaks immutability, and forces reflection in unit tests.",
      "Returning JPA entities directly from `@RestController`, accidentally triggering lazy-loading serialization failures or leaking sensitive columns.",
      "Expecting `@Transactional` to work inside a `@PostConstruct` method—AOP proxy wrapping happens *after* `@PostConstruct` finishes.",
    ],
    quickCheck: [
      {
        question:
          "If a Singleton service injects a Prototype bean directly via its constructor, how many Prototype instances are created across 100 HTTP requests?",
        options: [
          "100 instances (one per request)",
          "1 instance (created once when the Singleton is wired)",
          "0 instances (Spring throws ScopeMismatchException)",
          "One per thread in Tomcat",
        ],
        correctIndex: 1,
        explanation:
          "Dependency injection happens once when the Singleton is constructed. To get a fresh prototype per call, inject `ObjectProvider<T>` or use scoped proxies.",
      },
      {
        question:
          "Why does a `@Transactional` annotation on a `@PostConstruct` method NOT start a database transaction?",
        options: [
          "`@PostConstruct` runs on a background GC thread",
          "Spring wraps beans in AOP proxies during `BeanPostProcessor.postProcessAfterInitialization()`, which occurs *after* `@PostConstruct` executes",
          "Spring disables JDBC connections during startup",
          "`@PostConstruct` only works on Prototype beans",
        ],
        correctIndex: 1,
        explanation:
          "Because `@PostConstruct` executes on the raw target bean before AOP proxies are created, move startup transactional work to an `ApplicationReadyEvent` listener.",
      },
    ],
    linkedQuestionId: "js-basic-ioc",
    references: [
      {
        label: "Spring Framework Docs — Core IoC Container & Bean Lifecycle",
        url: "https://docs.spring.io/spring-framework/reference/core/beans.html",
      },
      {
        label: "Spring Framework Docs — Error Responses (RFC 9457 ProblemDetail)",
        url: "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html",
      },
    ],
  },

  // ===================== LESSON 3: AOP PROXIES, @TRANSACTIONAL & JPA N+1 =====================
  {
    id: "lesson-js-int-tx-jpa",
    track: "java-spring",
    level: "intermediate",
    category: "Spring Data & AOP",
    order: 3,
    title: "Spring AOP Proxies, @Transactional Pitfalls & JPA N+1 Queries",
    subtitle:
      "Dynamic proxy boundaries, self-invocation bypass, rollback semantics, and 2-step paginated N+1 elimination",
    readMinutes: 10,
    summary:
      "Most production Spring Boot incidents stem from misunderstanding AOP proxy boundaries or Hibernate lazy loading. Master self-invocation bypass, checked-exception rollback semantics, `REQUIRES_NEW` pool deadlocks, and collection fetching with pagination.",
    learningObjectives: [
      "Explain why `this.internalMethod()` bypasses Spring's `@Transactional` CGLIB proxy and fix it cleanly via bean extraction.",
      "Predict rollback behavior for unchecked vs. checked exceptions and inner `REQUIRED` vs. `REQUIRES_NEW` propagation.",
      "Diagnose JPA N+1 query storms and distinguish when to use `JOIN FETCH`, `@EntityGraph`, `@BatchSize`, or DTO projections.",
      "Implement the 2-step ID-first pagination query to avoid Hibernate's catastrophic in-memory pagination (`HHH90003004`).",
    ],
    intuition: {
      title: "A Spring Proxy Is a Security Guard Standing Outside the Door",
      body: "External callers walk through the front door past the guard (Spring's `TransactionInterceptor`), who opens a database transaction and commits or rolls it back on exit. Once execution is inside the building (`this.chargeSingle()`), walking from room to room never passes the front door again—so the guard never sees the call.",
    },
    keyTakeaways: [
      "Spring implements `@Transactional` via AOP proxies (CGLIB subclass by default in Spring Boot). Internal `this.methodB()` calls and `private` methods bypass the proxy completely.",
      "By default, `@Transactional` rolls back ONLY on unchecked exceptions (`RuntimeException` & `Error`), NOT checked exceptions—specify `rollbackFor = PaymentException.class` explicitly.",
      "`Propagation.REQUIRES_NEW` suspends the outer transaction and checks out a SECOND JDBC connection from HikariCP—if `poolSize <= activeOuterTxs`, threads deadlock waiting for a connection.",
      "Fix N+1 with `JOIN FETCH`, `@EntityGraph`, or DTO projections—NEVER combine `@OneToMany` `JOIN FETCH` with `Pageable` (triggers `HHH90003004` full-table memory pagination).",
    ],
    sections: [
      {
        heading: "1. Why Self-Invocation Breaks @Transactional & Propagation Traps",
        body: "When an external caller invokes `billingService.processBatch()`, execution passes through the Spring proxy. Inside `BillingService`, calling `this.chargeSingle()` jumps straight to the raw target method, ignoring `@Transactional(propagation = REQUIRES_NEW)` completely. Extract the isolated unit of work into a dedicated collaborator bean.",
        codeTabs: [
          {
            label: "Anti-Pattern: Self-Invocation Bypass",
            language: "java",
            title: "BrokenBillingService.java",
            variant: "anti-pattern",
            snippet: `@Service
public class BrokenBillingService {
  public void processBatch(List<Invoice> invoices) {
    for (Invoice inv : invoices) {
      // BUG: 'this.' bypasses the Spring CGLIB proxy!
      // No transaction is opened; rollbackFor is silently ignored.
      this.chargeSingle(inv);
    }
  }

  @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = PaymentException.class)
  public void chargeSingle(Invoice inv) throws PaymentException {
    // Runs WITHOUT a Spring-managed transaction when called via this!
  }
}`,
          },
          {
            label: "Production: Collaborator Bean + Explicit Rollback",
            language: "java",
            title: "BillingService.java",
            variant: "production",
            snippet: `@Service
public class BillingService {
  private final SingleChargeProcessor chargeProcessor;

  public BillingService(SingleChargeProcessor chargeProcessor) {
    this.chargeProcessor = chargeProcessor;
  }

  // Note: NO outer @Transactional here, so REQUIRES_NEW never holds 2 DB connections!
  public void processBatch(List<Invoice> invoices) {
    for (Invoice inv : invoices) {
      try {
        chargeProcessor.chargeSingle(inv); // Enters through proxy!
      } catch (PaymentException ex) {
        log.warn("Invoice {} failed isolated tx: {}", inv.getId(), ex.getMessage());
      }
    }
  }
}

@Service
public class SingleChargeProcessor {
  @Transactional(rollbackFor = PaymentException.class)
  public void chargeSingle(Invoice inv) throws PaymentException {
    // Clean, isolated transaction; rolls back on checked PaymentException too
  }
}`,
          },
        ],
        table: {
          caption: "Key `@Transactional` Propagation & Rollback Semantics",
          headers: ["Setting", "Behavior", "Production Watch-Out"],
          rows: [
            [
              "`REQUIRED` (default)",
              "Joins existing transaction or starts a new one",
              "Catching a `RuntimeException` thrown by an inner `REQUIRED` bean still marks the shared tx rollback-only → `UnexpectedRollbackException` on commit",
            ],
            [
              "`REQUIRES_NEW`",
              "Suspends outer tx and borrows a 2nd JDBC connection",
              "Can deadlock HikariCP when `poolSize` is saturated by outer transactions",
            ],
            [
              "`readOnly = true`",
              "Skips Hibernate dirty-check snapshots; routes to read replica if configured",
              "Use on all query-only service methods to cut CPU & heap allocation",
            ],
          ],
        },
      },
      {
        heading: "2. Solving JPA N+1 Without Breaking SQL Pagination",
        body: "Fetching 50 `Order` rows and looping `order.getItems()` fires 1 query for orders + 50 queries for items (51 queries!). Adding `JOIN FETCH o.items` alongside `Pageable` fixes N+1 on paper—but because a 1-to-many join multiplies parent rows, SQL `LIMIT 50` would truncate child items. Hibernate logs warning `HHH90003004` and loads the **entire table into JVM RAM** to paginate in memory.\n\nUse the **2-Step ID-First Query**: fetch the paginated parent IDs with real SQL `LIMIT/OFFSET`, then hydrate parents + children via `JOIN FETCH WHERE o.id IN (:ids)`.",
        diagramId: "section-js-jpa-two-step-pagination",
        codeTabs: [
          {
            label: "Anti-Pattern: JOIN FETCH + Pageable (OOM)",
            language: "java",
            title: "BrokenOrderRepository.java",
            variant: "anti-pattern",
            snippet: `// DANGER: Triggers HHH90003004 — loads ALL orders into JVM heap!
@Query("SELECT o FROM Order o JOIN FETCH o.items WHERE o.tenantId = :tenantId")
Page<Order> findOrdersWithItems(String tenantId, Pageable pageable);`,
          },
          {
            label: "Production: 2-Step Paginated Hydration",
            language: "java",
            title: "OrderRepository.java",
            variant: "production",
            snippet: `public interface OrderRepository extends JpaRepository<Order, Long> {
  // Step 1: Fast indexed SQL LIMIT/OFFSET returning only parent IDs
  @Query("SELECT o.id FROM Order o WHERE o.tenantId = :tenantId ORDER BY o.createdAt DESC")
  Page<Long> findOrderIdsByTenant(String tenantId, Pageable pageable);

  // Step 2: Hydrate the exact 20–50 IDs + children in ONE SQL JOIN query
  @Query("""
      SELECT DISTINCT o FROM Order o
      LEFT JOIN FETCH o.items
      WHERE o.id IN :ids
      ORDER BY o.createdAt DESC
      """)
  List<Order> findAllWithItemsByIdIn(@Param("ids") List<Long> ids);
}

// Service usage (2 SQL queries total instead of N+1 or full-table OOM):
@Transactional(readOnly = true)
public Page<OrderDto> listOrders(String tenantId, Pageable pageable) {
  Page<Long> idPage = orderRepo.findOrderIdsByTenant(tenantId, pageable);
  if (idPage.isEmpty()) return Page.empty(pageable);
  List<OrderDto> content = orderRepo.findAllWithItemsByIdIn(idPage.getContent())
      .stream().map(OrderDto::from).toList();
  return new PageImpl<>(content, pageable, idPage.getTotalElements());
}`,
          },
        ],
        callout: {
          type: "warning",
          title: "Fail Fast on Accidental Collection Pagination",
          body: "Set `spring.jpa.properties.hibernate.query.fail_on_pagination_over_collection_fetch: true` in `application.yml` so Hibernate throws an exception in CI tests instead of silently emitting `HHH90003004` and OOM-crashing production.",
        },
      },
    ],
    glossary: [
      {
        term: "Self-Invocation Bypass",
        definition:
          "Calling `this.method()` inside a Spring bean executes the raw target object directly, skipping the AOP proxy and ignoring `@Transactional` / `@Cacheable`.",
      },
      {
        term: "N+1 Query Problem",
        definition:
          "1 query fetches `N` parent rows, followed by `N` separate lazy-loading SQL queries to fetch each parent's child association.",
      },
      {
        term: "`HHH90003004`",
        definition:
          "Hibernate warning indicating firstResult/maxResults was applied with a collection fetch join, forcing full-table in-memory pagination.",
      },
      {
        term: "`UnexpectedRollbackException`",
        definition:
          "Thrown on outer transaction commit when an inner `REQUIRED` method threw a `RuntimeException` that was caught and swallowed—leaving the shared transaction marked rollback-only.",
      },
    ],
    interviewScript:
      "\"Spring `@Transactional` runs through a CGLIB proxy, so calling `this.otherMethod()` or annotating a `private` method bypasses transaction interception entirely—I extract isolated units of work into a separate bean and set `rollbackFor` explicitly for checked exceptions. For JPA N+1 queries on paginated endpoints, I never combine `@OneToMany` `JOIN FETCH` with `Pageable` because Hibernate loads the full table into memory (`HHH90003004`); instead I run a 2-step query: paginate parent IDs with SQL `LIMIT`, then hydrate children with `JOIN FETCH WHERE id IN (:ids)`.\"",
    interviewPitfalls: [
      "Annotating a `private` or `final` method with `@Transactional` (CGLIB cannot override `private`/`final` methods).",
      "Swallowing a `RuntimeException` inside a `try/catch` block in an inner `REQUIRED` transaction—the shared transaction is already marked rollback-only, causing `UnexpectedRollbackException` on commit.",
      "Running `REQUIRES_NEW` inside an active outer `@Transactional` loop—each call holds 2 simultaneous HikariCP connections and can deadlock the entire pool.",
    ],
    quickCheck: [
      {
        question:
          "Why is combining `Pageable` with a `@OneToMany` `JOIN FETCH` query dangerous in Hibernate?",
        options: [
          "PostgreSQL forbids JOIN and LIMIT in the same query",
          "Hibernate cannot apply SQL LIMIT accurately on multiplied join rows, so it loads the entire result set into JVM memory to paginate",
          "Spring Data JPA ignores the WHERE clause",
          "It disables second-level caching permanently",
        ],
        correctIndex: 1,
        explanation:
          "Because a 1-to-many join duplicates parent rows, SQL `LIMIT` would cut off child rows. Hibernate logs `HHH90003004` and pulls all rows into memory.",
      },
      {
        question:
          "A `@Transactional` outer method catches a `RuntimeException` thrown by an inner `@Transactional(propagation = REQUIRED)` bean method and tries to return normally. What happens?",
        options: [
          "The outer transaction commits cleanly because the exception was caught",
          "Spring throws `UnexpectedRollbackException` on commit because the inner proxy marked the shared transaction rollback-only",
          "Hibernate automatically retries the SQL statement",
          "Only the inner method rolls back while the outer commits",
        ],
        correctIndex: 1,
        explanation:
          "Both methods share one physical transaction. When the inner proxy sees an unchecked exception, it calls `setRollbackOnly()`, so the outer commit fails with `UnexpectedRollbackException`.",
      },
    ],
    linkedQuestionId: "js-int-transactional",
    references: [
      {
        label: "Spring Framework Docs — Declarative Transaction Management",
        url: "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative.html",
      },
      {
        label: "Vlad Mihalcea — Fixing HHH90003004 In-Memory Pagination",
        url: "https://vladmihalcea.com/fix-hibernate-hhh000104-entity-fetch-pagination-warning-message/",
      },
    ],
  },

  // ===================== LESSON 4: CONCURRENCY, THREADPOOLS & AUTO-CONFIG =====================
  {
    id: "lesson-js-int-concurrency-boot",
    track: "java-spring",
    level: "intermediate",
    category: "Concurrency & Boot",
    order: 4,
    title: "Java Concurrency, ThreadPoolExecutor & Spring Boot Auto-Config",
    subtitle:
      "Bounded thread pools, CompletableFuture isolation, MDC propagation, and custom Spring Boot 3 starters",
    readMinutes: 9,
    summary:
      "Mid-to-senior Java interviews probe whether you can keep services responsive under downstream slowness and explain what actually happens beneath `@SpringBootApplication` auto-configuration.",
    learningObjectives: [
      "Size and configure explicit bounded `ThreadPoolExecutor` pools with rejection policies instead of unbounded `Executors` factories.",
      "Isolate blocking I/O in `CompletableFuture` fan-outs with per-call deadlines (`orTimeout` / `completeOnTimeout`) and MDC trace propagation.",
      "Explain how Spring Boot 3 discovers and evaluates `AutoConfiguration.imports` with `@ConditionalOnClass` and `@ConditionalOnMissingBean`.",
      "Design a clean two-module custom Spring Boot starter (`autoconfigure` + `starter` POM).",
    ],
    intuition: {
      title: "Unbounded Queues Turn Slow Dependencies Into OutOfMemory Crashes",
      body: "An unbounded queue (`Executors.newFixedThreadPool`) looks safe during light load, but if a downstream API slows from 20ms to 5s, requests pile up in heap indefinitely until the JVM OOM-crashes. Explicit bounded queues + timeouts + backpressure fail fast and protect the rest of the service.",
    },
    keyTakeaways: [
      "`CompletableFuture.supplyAsync()` without an explicit `Executor` runs on `ForkJoinPool.commonPool()` (sized to `CPU cores - 1`); blocking HTTP/DB calls starve parallel streams and async tasks JVM-wide.",
      "`ThreadPoolExecutor` scales in exact order: `corePoolSize` → fill `workQueue` → grow to `maximumPoolSize` → invoke `RejectedExecutionHandler`.",
      "Always propagate logging/tracing context (MDC / Micrometer `ContextSnapshot`) across worker threads—otherwise logs lose `traceId` and `tenantId`.",
      "Spring Boot 3 loads auto-configurations from `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` and evaluates `@ConditionalOnMissingBean` *after* user-defined beans so apps can always override defaults.",
    ],
    sections: [
      {
        heading: "1. Safe Async Fan-Out with Bounded ThreadPoolExecutor & Deadlines",
        body: "Isolate blocking I/O onto a dedicated bounded executor (or Java 21 Virtual Threads) with explicit per-call timeouts and MDC context propagation so a slow downstream dependency degrades gracefully instead of cascading.",
        codeTabs: [
          {
            label: "Anti-Pattern: commonPool & Unbounded Queue",
            language: "java",
            title: "StarvedFanOut.java",
            variant: "anti-pattern",
            snippet: `// BUG 1: Executors.newFixedThreadPool hides an UNBOUNDED LinkedBlockingQueue (OOM risk)
// BUG 2: No explicit executor uses ForkJoinPool.commonPool() (starves CPU threads)
// BUG 3: No timeout — a hung downstream call blocks threads forever!
CompletableFuture<Profile> p = CompletableFuture.supplyAsync(() -> profileClient.fetch(uid));
CompletableFuture<List<Order>> o = CompletableFuture.supplyAsync(() -> orderClient.fetch(uid));
return new Dashboard(p.join(), o.join());`,
          },
          {
            label: "Production: Bounded Pool + Timeout + MDC",
            language: "java",
            title: "ResilientDashboardService.java",
            variant: "production",
            snippet: `import java.util.Map;
import java.util.concurrent.*;
import org.slf4j.MDC;

public class ResilientDashboardService {
  private final ExecutorService ioPool = new ThreadPoolExecutor(
      16, 64, 60L, TimeUnit.SECONDS,
      new ArrayBlockingQueue<>(200),
      r -> {
        Thread t = new Thread(r, "dashboard-io-" + System.nanoTime());
        t.setDaemon(true);
        return t;
      },
      new ThreadPoolExecutor.AbortPolicy() // Fail fast with 503 instead of OOM
  );

  public Dashboard load(String userId) {
    Map<String, String> mdc = MDC.getCopyOfContextMap();
    CompletableFuture<Profile> profileF = CompletableFuture
        .supplyAsync(() -> withMdc(mdc, () -> profileClient.fetch(userId)), ioPool)
        .completeOnTimeout(Profile.empty(), 400, TimeUnit.MILLISECONDS);

    CompletableFuture<List<Order>> ordersF = CompletableFuture
        .supplyAsync(() -> withMdc(mdc, () -> orderClient.fetch(userId)), ioPool)
        .completeOnTimeout(List.of(), 500, TimeUnit.MILLISECONDS);

    return new Dashboard(profileF.join(), ordersF.join());
  }

  private <T> T withMdc(Map<String, String> ctx, java.util.function.Supplier<T> fn) {
    if (ctx != null) MDC.setContextMap(ctx);
    try { return fn.get(); } finally { MDC.clear(); }
  }
}`,
          },
        ],
        table: {
          caption: "`ThreadPoolExecutor` Rejection Policies Compared",
          headers: ["Policy", "Behavior When Full", "Best Fit"],
          rows: [
            ["`AbortPolicy` (default)", "Throws `RejectedExecutionException`", "API gateways / services returning fast HTTP 429/503"],
            ["`CallerRunsPolicy`", "Executes task synchronously on caller thread", "Natural backpressure for batch/Kafka consumers (watch Tomcat thread blocking!)"],
            ["`DiscardOldestPolicy`", "Drops oldest queued task and retries submit", "Real-time telemetry/metrics where freshest reading matters most"],
            ["`DiscardPolicy`", "Silently drops the submitted task", "Best-effort fire-and-forget audit pings (never for financial writes)"],
          ],
        },
      },
      {
        heading: "2. Spring Boot 3 Auto-Configuration & Custom Starter Architecture",
        body: "Split custom platform libraries into two modules: an `autoconfigure` module containing `@AutoConfiguration`, `@ConfigurationProperties`, and `@ConditionalOnMissingBean`, plus a thin `starter` POM bundling dependencies. Register the auto-configuration class in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.",
        code: {
          language: "java",
          title: "AuditClientAutoConfiguration.java",
          snippet: `import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;

@AutoConfiguration
@ConditionalOnClass(AuditClient.class)
@ConditionalOnProperty(prefix = "platform.audit", name = "enabled", matchIfMissing = true)
@EnableConfigurationProperties(AuditProperties.class)
public class AuditClientAutoConfiguration {

  @Bean
  @ConditionalOnMissingBean // Backs off cleanly if the app defines its own AuditClient
  public AuditClient auditClient(AuditProperties props) {
    return new HttpAuditClient(props.endpoint(), props.timeout());
  }
}`,
        },
        callout: {
          type: "tip",
          title: "Debugging Auto-Config in Seconds",
          body: "Start any Spring Boot app with `--debug` (or `debug: true` in `application.yml`) to print the full `ConditionEvaluationReport` showing exactly which auto-configurations matched and why others backed off.",
        },
      },
    ],
    glossary: [
      {
        term: "`ForkJoinPool.commonPool()`",
        definition:
          "JVM-wide shared work-stealing pool sized to `cores - 1`, designed for non-blocking CPU work; blocking I/O starves it.",
      },
      {
        term: "MDC (Mapped Diagnostic Context)",
        definition:
          "ThreadLocal key-value map (`traceId`, `userId`) used by SLF4J/Logback; must be explicitly copied when hopping across async threads.",
      },
      {
        term: "`@ConditionalOnMissingBean`",
        definition:
          "Spring Boot condition that registers a default bean only when the application hasn't already declared its own implementation.",
      },
      {
        term: "`AutoConfiguration.imports`",
        definition:
          "Spring Boot 3 metadata file under `META-INF/spring/` listing `@AutoConfiguration` classes (replacing legacy `spring.factories`).",
      },
    ],
    interviewScript:
      "\"I never run blocking HTTP or DB calls on `CompletableFuture`'s default `ForkJoinPool.commonPool()` or `Executors.newFixedThreadPool()` because the former starves CPU threads and the latter hides an unbounded queue. I configure explicit bounded `ThreadPoolExecutor` pools with clear rejection policies, per-call `completeOnTimeout` deadlines, and MDC trace propagation. For reusable platform libraries in Spring Boot 3, I register `@AutoConfiguration` classes via `AutoConfiguration.imports` guarded by `@ConditionalOnClass` and `@ConditionalOnMissingBean` so services can cleanly override defaults.\"",
    interviewPitfalls: [
      "Using `Executors.newFixedThreadPool()` or `newCachedThreadPool()` in production—unbounded queues cause OOMs and unbounded threads exhaust OS PID/RAM limits.",
      "Forgetting to clear `MDC.clear()` in a `finally` block on pooled threads, leaking one user's `traceId` into the next request's logs.",
      "Using `CallerRunsPolicy` carelessly on a Tomcat HTTP worker thread without realizing a slow downstream task will now stall the HTTP acceptor pool too.",
    ],
    quickCheck: [
      {
        question:
          "What is the primary risk of calling `CompletableFuture.supplyAsync(blockingHttpCall)` without specifying an `Executor`?",
        options: [
          "It creates a new OS thread for every call",
          "It runs on `ForkJoinPool.commonPool()`, starving CPU-bound tasks and parallel streams across the JVM",
          "It runs synchronously on the calling thread",
          "It cannot handle exceptions",
        ],
        correctIndex: 1,
        explanation:
          "`ForkJoinPool.commonPool()` has only `(#CPU - 1)` threads intended for non-blocking compute; blocking I/O saturates it rapidly.",
      },
      {
        question:
          "In a `ThreadPoolExecutor(core=8, max=32, queue=ArrayBlockingQueue(100))`, when is the 9th thread created?",
        options: [
          "Immediately when the 9th concurrent task arrives",
          "Only AFTER all 8 core threads are busy AND all 100 slots in the work queue are completely full",
          "During JVM startup",
          "Only after `AbortPolicy` fires once",
        ],
        correctIndex: 1,
        explanation:
          "`ThreadPoolExecutor` fills `corePoolSize`, then enqueues up to queue capacity (100), and only scales toward `maximumPoolSize` once the queue is full.",
      },
    ],
    linkedQuestionId: "js-int-concurrency",
    references: [
      {
        label: "Spring Boot 3 Docs — Creating Your Own Auto-Configuration",
        url: "https://docs.spring.io/spring-boot/reference/features/developing-auto-configuration.html",
      },
      {
        label: "Java 21 API — ThreadPoolExecutor Specification",
        url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html",
      },
    ],
  },

  // ===================== LESSON 5: JMM, VIRTUAL THREADS & ZGC =====================
  {
    id: "lesson-js-adv-jmm-loom-gc",
    track: "java-spring",
    level: "advanced",
    category: "JVM Internals",
    order: 5,
    title: "Java Memory Model, Virtual Thread Pinning & ZGC Tuning",
    subtitle:
      "Staff-level JVM internals: happens-before edges, Project Loom carrier scheduling, and sub-ms Generational ZGC",
    readMinutes: 10,
    summary:
      "At Staff and Principal levels, interviews move beneath framework APIs into CPU cache coherence, the Java Memory Model (JMM), Virtual Thread carrier scheduling, and modern low-latency garbage collection.",
    learningObjectives: [
      "Reason about CPU store buffers, instruction reordering, and the JMM `happens-before` guarantees (`volatile`, locks, `final` fields).",
      "Explain why `volatile` guarantees visibility and ordering—never compound atomicity (`count++`)—and choose `AtomicLong` vs. `LongAdder`.",
      "Diagnose and eliminate JDK 21 Virtual Thread carrier pinning (`synchronized` around I/O) using `ReentrantLock` and `-Djdk.tracePinnedThreads=full`.",
      "Select between G1GC and Generational ZGC using Java Flight Recorder (JFR) allocation and tail-latency metrics.",
    ],
    intuition: {
      title: "Virtual Threads Are Like Thousands of Guests Sharing a Few Waiters (Carrier Threads)",
      body: "When a guest is reading the menu (blocked on HTTP or JDBC I/O), the waiter (OS carrier thread) parks that guest's order pad on the Heap and serves another table. In JDK 21, entering a `synchronized` block handcuffs the waiter to that table until the kitchen returns—so 8 slow calls stall all 8 CPU cores.",
    },
    keyTakeaways: [
      "The JMM defines `happens-before` edges (program order, monitor unlock→lock, `volatile` write→read, thread start/join) that prevent unsafe JIT/CPU reordering and guarantee cross-thread visibility.",
      "`volatile` provides visibility + memory barriers, NOT atomicity—use `AtomicLong` for low-contention CAS or `LongAdder` (striped cells) for high-contention counters.",
      "Virtual Threads (Java 21+) unmount from OS carrier threads on blocking I/O—EXCEPT inside `synchronized` blocks or JNI calls in JDK 21 (resolved in JDK 24 via JEP 491). Replace `synchronized` around I/O with `ReentrantLock`.",
      "Profile with Java Flight Recorder (JFR) before tuning GC: G1GC balances throughput with ~10–50ms pauses; Generational ZGC (`-XX:+UseZGC -XX:+ZGenerational`) delivers <1ms pauses via colored pointers and load barriers.",
    ],
    sections: [
      {
        heading: "1. Eliminating JDK 21 Virtual Thread Carrier Pinning",
        body: "Enable Virtual Threads in Spring Boot 3.2+ with `spring.threads.virtual.enabled=true`, and audit libraries/code for `synchronized` monitors wrapping network or disk I/O using `-Djdk.tracePinnedThreads=short` or JFR `jdk.VirtualThreadPinned` events.",
        codeTabs: [
          {
            label: "Anti-Pattern: synchronized Pinning Carrier",
            language: "java",
            title: "PinnedPaymentClient.java",
            variant: "anti-pattern",
            snippet: `// BUG on JDK 21: synchronized pins the OS carrier thread during 300ms HTTP I/O!
// Under 10k virtual threads on an 8-core pod, throughput collapses to ~26 RPS.
public class PinnedPaymentClient {
  public synchronized Receipt charge(PaymentRequest req) {
    return gatewayClient.executeHttp(req); // Carrier thread blocked!
  }
}`,
          },
          {
            label: "Production: ReentrantLock + Virtual Threads",
            language: "java",
            title: "UnpinnedPaymentClient.java",
            variant: "production",
            snippet: `import java.util.concurrent.Executors;
import java.util.concurrent.locks.ReentrantLock;

public class UnpinnedPaymentClient {
  private final ReentrantLock lock = new ReentrantLock();

  public Receipt charge(PaymentRequest req) {
    lock.lock();
    try {
      // Virtual thread cleanly unmounts from its carrier OS thread on I/O!
      return gatewayClient.executeHttp(req);
    } finally {
      lock.unlock();
    }
  }

  // Fan-out using a virtual-thread-per-task executor (never pool virtual threads!)
  public void notifyAllAsync(List<PaymentRequest> batch) {
    try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
      batch.forEach(req -> executor.submit(() -> charge(req)));
    } // Implicitly awaits all virtual threads before exiting try-with-resources
  }
}`,
          },
        ],
        callout: {
          type: "warning",
          title: "Never Pool Virtual Threads — Bound Concurrency With `Semaphore`",
          body: "Virtual threads are cheap (~1 KB stack on Heap) and meant to be created per task, never pooled. To limit concurrent calls to a downstream DB or API, wrap the call in a `Semaphore(maxPermits)` instead of a fixed thread pool.",
        },
      },
      {
        heading: "2. JMM Visibility vs. Atomicity & Choosing G1GC vs. Generational ZGC",
        body: "Never guess GC flags—capture a 60-second JFR profile (`jcmd <pid> JFR.start`) to inspect allocation rate, safepoint time-to-safepoint, and pause distribution.",
        table: {
          caption: "Modern JVM Garbage Collectors (Java 21+)",
          headers: ["Collector", "Typical Pause", "Mechanism", "Best Fit"],
          rows: [
            [
              "G1GC (default)",
              "10–50 ms (tunable via `MaxGCPauseMillis`)",
              "Region-based generational copying + mixed evacuation",
              "General enterprise APIs (2–32 GB heaps) balancing throughput & latency",
            ],
            [
              "Generational ZGC (`-XX:+UseZGC -XX:+ZGenerational`)",
              "< 1 ms (independent of heap size)",
              "Concurrent relocation using colored pointers & load barriers",
              "Strict p99/p999 latency SLAs (FinTech, AdTech, search) on 8 GB–TB heaps",
            ],
            [
              "Parallel GC",
              "100–500+ ms STW",
              "Stop-the-world multi-threaded throughput compaction",
              "Offline batch ETL / Spark workers with zero tail-latency SLA",
            ],
          ],
        },
        code: {
          language: "bash",
          title: "zgc-jfr-diagnostics.sh",
          snippet: `# Run Spring Boot service on Java 21 with Generational ZGC + JFR + Pinning trace
java \\
  -XX:+UseZGC -XX:+ZGenerational \\
  -XX:MaxRAMPercentage=75.0 \\
  -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/var/log/dumps \\
  -Djdk.tracePinnedThreads=short \\
  -XX:StartFlightRecording=name=prod,settings=profile,maxage=15m,maxsize=256m \\
  -jar payment-service.jar`,
        },
      },
    ],
    glossary: [
      {
        term: "Happens-Before Edge",
        definition:
          "JMM partial ordering guaranteeing that memory writes before the edge are visible to reads after the edge without unsafe reordering.",
      },
      {
        term: "Carrier Thread Pinning",
        definition:
          "When a JDK 21 virtual thread blocks inside `synchronized` or JNI and cannot unmount from its underlying OS carrier thread.",
      },
      {
        term: "Generational ZGC",
        definition:
          "Concurrent low-latency collector separating young and old objects while keeping stop-the-world pauses under 1 ms.",
      },
      {
        term: "`LongAdder`",
        definition:
          "Striped atomic counter that spreads increments across per-thread cells to avoid CAS cache-line ping-pong under high contention.",
      },
    ],
    interviewScript:
      "\"At the JVM level, `volatile` establishes happens-before visibility and prevents instruction reordering, but compound updates like `count++` still require `AtomicLong` or `LongAdder`. On Java 21 Virtual Threads, I replace `synchronized` blocks around blocking I/O with `ReentrantLock` to avoid carrier pinning and throttle downstream concurrency with `Semaphore` rather than thread pools. Before tuning GC, I profile with JFR—defaulting to G1GC for balanced throughput and switching to Generational ZGC when p99 tail-latency SLAs require sub-millisecond pauses.\"",
    interviewPitfalls: [
      "Claiming `volatile` makes compound operations like `count++` atomic—`volatile` guarantees visibility and ordering, never atomicity.",
      "Tuning 15 obscure GC flags blindly without measuring allocation rate, promotion rate, or safepoint pauses via JFR.",
      "Pooling Virtual Threads in a fixed `ExecutorService` or storing large per-request caches in `ThreadLocal` across millions of virtual threads (causing Heap OOM; prefer Java 21 `ScopedValue`).",
    ],
    quickCheck: [
      {
        question:
          "In JDK 21, why can a `synchronized` block wrapping a JDBC or HTTP call degrade Virtual Thread scalability?",
        options: [
          "Virtual threads cannot enter synchronized blocks and throw IllegalMonitorStateException",
          "The virtual thread pins its underlying OS carrier thread while blocked on I/O, starving other virtual threads",
          "synchronized disables JIT compilation",
          "synchronized forces a Full GC cycle",
        ],
        correctIndex: 1,
        explanation:
          "In JDK 21, intrinsic monitors (`synchronized`) tie the virtual thread to its carrier OS thread during blocking calls. Using `ReentrantLock` allows clean unmounting.",
      },
      {
        question:
          "Under heavy multi-core contention (64 threads incrementing a request counter), why does `LongAdder` outperform `AtomicLong`?",
        options: [
          "`LongAdder` disables CPU caches completely",
          "`LongAdder` stripes increments across multiple contention cells to avoid CAS cache-line bouncing, summing cells only when `sum()` is read",
          "`LongAdder` uses `synchronized` instead of CAS",
          "`AtomicLong` is not thread-safe for increments",
        ],
        correctIndex: 1,
        explanation:
          "`AtomicLong` forces all cores to contend on a single 64-byte cache line via CAS retries; `LongAdder` distributes writes across striped cells.",
      },
    ],
    linkedQuestionId: "js-adv-jmm-gc",
    references: [
      {
        label: "OpenJDK JEP 444 — Virtual Threads & Pinning Guidelines",
        url: "https://openjdk.org/jeps/444",
      },
      {
        label: "OpenJDK JEP 439 — Generational ZGC",
        url: "https://openjdk.org/jeps/439",
      },
    ],
  },

  // ===================== LESSON 6: DISTRIBUTED SPRING, OUTBOX & SECURITY =====================
  {
    id: "lesson-js-adv-distributed-security",
    track: "java-spring",
    level: "advanced",
    category: "Distributed Spring",
    order: 6,
    title: "Distributed Spring Microservices, Outbox Pattern & Security Chains",
    subtitle:
      "Eliminating dual-write bugs, Debezium CDC + idempotent Kafka consumers, and multi-chain Spring Security 6",
    readMinutes: 10,
    summary:
      "Production Spring architectures must guarantee atomic consistency across databases and message brokers without brittle 2-Phase Commit while securing heterogeneous traffic (JWT users + HMAC webhooks) through isolated filter chains.",
    learningObjectives: [
      "Prove why writing to PostgreSQL and publishing to Kafka in the same method is a fatal dual-write bug.",
      "Implement the Transactional Outbox pattern with Debezium CDC and an idempotent Kafka consumer backed by a unique `event_id` table.",
      "Architect multiple `@Order` `SecurityFilterChain` beans in Spring Security 6 using `securityMatcher()`.",
      "Explain the exact Servlet filter delegation chain (`DelegatingFilterProxy` → `FilterChainProxy` → matched `SecurityFilterChain`).",
    ],
    intuition: {
      title: "Never Promise Two Independent Systems Will Succeed Together",
      body: "PostgreSQL and Kafka live on different machines across an unreliable network. If you commit to Postgres and then `kafkaTemplate.send()`, a pod crash in the 2ms gap loses the event forever. Writing both business state and an `outbox_events` row inside ONE local ACID transaction turns a distributed consensus problem into a single-database guarantee.",
    },
    keyTakeaways: [
      "Writing to PostgreSQL and publishing to Kafka in one method is an unsafe dual-write: a crash between commit and broker ack silently drops events or publishes phantom events on DB rollback.",
      "The Transactional Outbox persists business state + an `outbox_events` row in ONE local `@Transactional` boundary; Debezium CDC tails Postgres WAL to publish reliably to Kafka.",
      "Because Kafka delivers **at-least-once**, every consumer MUST be idempotent via a `PRIMARY KEY (event_id)` deduplication insert inside the consumer's local transaction.",
      "Spring Security 6 routes requests through `DelegatingFilterProxy` → `FilterChainProxy` → ordered `@Order` `SecurityFilterChain` beans matched by `securityMatcher`.",
    ],
    sections: [
      {
        heading: "1. Transactional Outbox + Idempotent Kafka Consumer",
        body: "Replace unsafe dual-writes with an atomic local transaction writing both the domain aggregate and an outbox row. Debezium streams committed WAL entries into Kafka, and the downstream consumer deduplicates redeliveries via a unique constraint on `processed_events(event_id)`.",
        codeTabs: [
          {
            label: "Anti-Pattern: Unsafe Dual-Write",
            language: "java",
            title: "UnsafeOrderPublisher.java",
            variant: "anti-pattern",
            snippet: `@Transactional
public Order createOrder(CreateOrderCmd cmd) {
  Order saved = orderRepo.save(Order.from(cmd));
  // BUG 1: If Kafka succeeds and DB commit fails -> phantom event!
  // BUG 2: If DB commits and pod crashes before Kafka ack -> lost event forever!
  kafkaTemplate.send("orders.created", saved.getId().toString(), toEvent(saved));
  return saved;
}`,
          },
          {
            label: "Production: Outbox + Idempotent Consumer",
            language: "java",
            title: "OutboxOrderFlow.java",
            variant: "production",
            snippet: `// 1) PRODUCER: Single local ACID transaction (Business State + Outbox Row)
@Transactional
public Order createOrder(CreateOrderCmd cmd) {
  Order saved = orderRepo.save(Order.from(cmd));
  outboxRepo.save(OutboxEvent.of(
      "Order", saved.getId().toString(), "OrderCreated", toJson(saved)));
  return saved; // Debezium CDC tails Postgres WAL -> Kafka topic 'orders.created'
}

// 2) CONSUMER: Idempotent handler surviving Kafka at-least-once redeliveries
@KafkaListener(topics = "orders.created", groupId = "billing-service")
@Transactional
public void onOrderCreated(OrderCreatedEvent event) {
  // INSERT ... ON CONFLICT (event_id) DO NOTHING returns 0 if already processed
  int inserted = processedEventRepo.tryMarkProcessed(event.eventId(), Instant.now());
  if (inserted == 0) {
    return; // Safe idempotent no-op on duplicate delivery!
  }
  billingService.issueInvoice(event.orderId(), event.amountCents());
}`,
          },
        ],
        table: {
          caption: "Outbox Relay Mechanisms Compared",
          headers: ["Relay Mechanism", "Latency", "DB Load", "Operational Complexity"],
          rows: [
            [
              "Debezium CDC (Postgres WAL)",
              "Sub-second (~50–200 ms)",
              "Minimal (reads replication slot, no table polling)",
              "Medium (requires Kafka Connect + WAL slot monitoring)",
            ],
            [
              "Polling Worker (`FOR UPDATE SKIP LOCKED`)",
              "1–5 seconds (poll interval)",
              "Moderate (indexed poll query)",
              "Low (pure Spring Boot scheduled worker, zero extra infra)",
            ],
          ],
        },
      },
      {
        heading: "2. Isolated Multi-Chain Spring Security 6 Configuration",
        body: "When one Spring Boot service exposes both public/HMAC webhook endpoints (`/webhooks/**`) and OAuth2 JWT user APIs (`/api/**`), split them into explicit `@Order` `SecurityFilterChain` beans scoped with `securityMatcher()`. The first matching chain wins exclusively.",
        diagramId: "section-js-security-filter-chain",
        code: {
          language: "java",
          title: "SecurityChainsConfig.java",
          snippet: `@Configuration
@EnableWebSecurity
public class SecurityChainsConfig {

  @Bean @Order(1)
  SecurityFilterChain webhookChain(HttpSecurity http, HmacAuthFilter hmacFilter) throws Exception {
    return http
        .securityMatcher("/webhooks/**") // Scopes this chain strictly to webhooks
        .csrf(AbstractHttpConfigurer::disable)
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .addFilterBefore(hmacFilter, UsernamePasswordAuthenticationFilter.class)
        .authorizeHttpRequests(a -> a.anyRequest().authenticated())
        .build();
  }

  @Bean @Order(2)
  SecurityFilterChain apiJwtChain(HttpSecurity http) throws Exception {
    return http
        .securityMatcher("/api/**")
        .csrf(AbstractHttpConfigurer::disable)
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
        .authorizeHttpRequests(a -> a
            .requestMatchers("/api/v1/admin/**").hasAuthority("SCOPE_admin")
            .anyRequest().authenticated())
        .build();
  }
}`,
        },
        callout: {
          type: "warning",
          title: "Don't Register Custom Servlet Filters Twice",
          body: "Annotating `HmacAuthFilter` with `@Component` causes Spring Boot to auto-register it globally in Tomcat's servlet chain *in addition* to your `SecurityFilterChain`. Either instantiate it as a plain object or disable auto-registration via `FilterRegistrationBean.setEnabled(false)`.",
        },
      },
    ],
    glossary: [
      {
        term: "Dual-Write Problem",
        definition:
          "Updating two independent stores (e.g., Postgres + Kafka) without distributed atomicity, causing lost or phantom events on partial failure.",
      },
      {
        term: "Transactional Outbox",
        definition:
          "Persisting domain changes and outbound event records in one local DB transaction, then asynchronously relaying events via CDC or polling.",
      },
      {
        term: "Idempotent Consumer",
        definition:
          "A message handler that produces the exact same state even if Kafka delivers the same `event_id` multiple times.",
      },
      {
        term: "`SecurityFilterChain`",
        definition:
          "Spring Security 6 bean defining an ordered list of security filters matched to specific URL patterns via `securityMatcher()`.",
      },
    ],
    interviewScript:
      "\"I eliminate Postgres-to-Kafka dual-write bugs using the Transactional Outbox pattern: write both business state and an `outbox_events` row inside one local `@Transactional` boundary, stream committed WAL changes via Debezium CDC, and make every Kafka consumer idempotent with a unique `event_id` deduplication table. For API security in Spring Security 6, I separate distinct auth mechanisms—like HMAC webhooks vs. OAuth2 JWT endpoints—into explicit `@Order` `SecurityFilterChain` beans scoped with `securityMatcher()`.\"",
    interviewPitfalls: [
      "Recommending 2-Phase Commit (XA/JTA) across PostgreSQL and Kafka—slow, brittle, and unsupported in modern cloud-native microservices.",
      "Retrying non-idempotent `POST` payment calls without an idempotency key, causing duplicate charges.",
      "Annotating a custom Spring Security `OncePerRequestFilter` with `@Component`, accidentally running it twice on every request (including unauthenticated endpoints).",
    ],
    quickCheck: [
      {
        question:
          "How does the Transactional Outbox pattern solve the dual-write problem between PostgreSQL and Kafka?",
        options: [
          "It runs Kafka inside PostgreSQL",
          "It writes business data and the outbound event into the same local DB transaction, then asynchronously relays committed events via CDC or polling",
          "It disables Kafka acknowledgments",
          "It retries the HTTP request from the client",
        ],
        correctIndex: 1,
        explanation:
          "Atomicity is guaranteed by the local ACID transaction; an external relay (like Debezium CDC) ensures at-least-once publication to Kafka.",
      },
      {
        question:
          "Why does a Spring Security 6 `OncePerRequestFilter` annotated with `@Component` and also added via `.addFilterBefore()` often run on unintended endpoints?",
        options: [
          "Spring Security ignores `securityMatcher()` when `@Order` is present",
          "Spring Boot automatically registers any `@Component` implementing `Filter` into the global Tomcat filter chain outside `FilterChainProxy`",
          "Tomcat duplicates all filters in stateless mode",
          "JWT tokens force two HTTP redirects",
        ],
        correctIndex: 1,
        explanation:
          "Any Spring bean implementing `jakarta.servlet.Filter` is auto-registered globally by Spring Boot unless disabled via `FilterRegistrationBean.setEnabled(false)`.",
      },
    ],
    linkedQuestionId: "js-adv-distributed-spring",
    references: [
      {
        label: "Microservices.io — Transactional Outbox Pattern",
        url: "https://microservices.io/patterns/data/transactional-outbox.html",
      },
      {
        label: "Spring Security 6 Docs — Servlet Security Architecture & FilterChainProxy",
        url: "https://docs.spring.io/spring-security/reference/servlet/architecture.html",
      },
    ],
  },
];
