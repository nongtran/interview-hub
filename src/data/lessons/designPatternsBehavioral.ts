import type { Lesson } from "../lessons";

export const DESIGN_PATTERNS_BEHAVIORAL_LESSONS: Lesson[] = [
  // ===================== 13. CHAIN OF RESPONSIBILITY =====================
  {
    id: "lesson-dp-chain-of-responsibility",
    track: "design-patterns",
    level: "intermediate",
    category: "Behavioral",
    order: 13,
    title: "Chain of Responsibility Pattern",
    subtitle: "Composing ordered request pipelines with short-circuiting filters and interceptors",
    readMinutes: 8,
    summary:
      "Chain of Responsibility passes a request along a chain of handlers. Each handler decides either to process/enrich the request, short-circuit with an early response, or pass it to the next handler in the chain.",
    learningObjectives: [
      "Build composable middleware pipelines (auth -> rate-limit -> validation -> business handler).",
      "Contrast classic GoF single-handler chains with Servlet/Spring FilterChain interceptors.",
      "Prevent silent request drops with an explicit terminal handler.",
    ],
    intuition: {
      title: "Airport Security Checkpoints",
      body: "A passenger passes sequentially through Boarding Pass Check -> Baggage X-Ray -> Passport Control -> Gate Boarding. Any station can reject you early (short-circuit), or stamp your pass and wave you to the next station.",
    },
    keyTakeaways: [
      "Decouples the request sender from knowing which specific handlers run or in what order they are wired.",
      "Servlet `FilterChain` and Spring Security's `SecurityFilterChain` are production Interceptor-style Chains of Responsibility (running logic both before AND after `next.handle()`).",
      "Always include a terminal/fallback handler so unhandled requests fail loudly rather than vanishing silently.",
    ],
    sections: [
      {
        heading: "1. Intent & Short-Circuit Semantics",
        body: "Whenever an incoming request must pass through multiple conditional checks (authentication, rate limiting, quota checks, schema validation), dumping all checks into one monolithic method violates Single Responsibility. Splitting each check into a linkable handler lets you reorder or toggle steps cleanly.",
      },
      {
        heading: "2. Java 21 Pipeline Implementation",
        body: "Each `RequestFilter` validates or enriches an `ApiRequest` and delegates to `next`—or short-circuits immediately with an error response.",
        code: {
          language: "java",
          snippet: `public record ApiRequest(String apiKey, String payload, int recentCalls) {}
public record ApiResponse(int status, String body) {}

@FunctionalInterface
public interface FilterChain {
  ApiResponse next(ApiRequest req);
}

public interface RequestFilter {
  ApiResponse doFilter(ApiRequest req, FilterChain chain);
}

public final class AuthFilter implements RequestFilter {
  @Override
  public ApiResponse doFilter(ApiRequest req, FilterChain chain) {
    if (req.apiKey() == null || !req.apiKey().startsWith("sk_")) {
      return new ApiResponse(401, "Unauthorized");
    }
    return chain.next(req);
  }
}

public final class RateLimitFilter implements RequestFilter {
  private final int maxCalls;
  public RateLimitFilter(int maxCalls) { this.maxCalls = maxCalls; }

  @Override
  public ApiResponse doFilter(ApiRequest req, FilterChain chain) {
    if (req.recentCalls() >= maxCalls) {
      return new ApiResponse(429, "Rate limit exceeded");
    }
    return chain.next(req);
  }
}

// Assemble chain with terminal handler
public final class Pipeline {
  public static FilterChain build(java.util.List<RequestFilter> filters, FilterChain terminal) {
    FilterChain current = terminal;
    for (int i = filters.size() - 1; i >= 0; i--) {
      RequestFilter filter = filters.get(i);
      FilterChain next = current;
      current = req -> filter.doFilter(req, next);
    }
    return current;
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Trade-Offs",
        body: "Jakarta Servlet `jakarta.servlet.Filter` + `FilterChain`, Spring Security `FilterChainProxy`, Netty `ChannelPipeline`, and `java.util.logging.Logger` parent delegation all rely on Chain of Responsibility.",
        table: {
          caption: "Chain of Responsibility vs Decorator",
          headers: ["Aspect", "Chain of Responsibility", "Decorator"],
          rows: [
            ["Flow Control", "Any handler may short-circuit and stop propagation", "Wrappers normally forward to the inner component"],
            ["Primary Goal", "Decouple request routing/filtering across independent handlers", "Enhance a single component's behavior while keeping its API"],
            ["Example", "Spring SecurityFilterChain, Servlet Filters", "BufferedInputStream(GZIPInputStream(...))"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Short-Circuit", definition: "Stopping chain traversal early (e.g., returning HTTP 401/429) without invoking downstream handlers." },
    ],
    interviewScript:
      "\"I use Chain of Responsibility for cross-cutting request pipelines like auth, rate limiting, and validation—just like Spring Security's `FilterChainProxy`. Each filter stays focused on one rule, can short-circuit early, and is easy to unit test in isolation, with an explicit terminal handler so nothing drops silently.\"",
    interviewPitfalls: [
      "Creating subtle order-dependent bugs (e.g., running Authorization before Authentication) without integration tests asserting filter order.",
      "Forgetting a terminal handler in a pure GoF chain, causing requests to fall off the end silently.",
    ],
    quickCheck: [
      {
        question: "What distinguishes an Interceptor/Filter Chain (like Servlet FilterChain) from a pure GoF single-handler chain?",
        options: [
          "Servlet filters cannot short-circuit",
          "Each filter can run logic both before and after calling chain.doFilter(), wrapping downstream execution",
          "Servlet filters must use inheritance instead of interfaces",
          "Pure GoF chains always run in parallel threads",
        ],
        correctIndex: 1,
        explanation:
          "Filter chains execute around downstream handlers—enabling timing, logging, and response header mutation on the way back out.",
      },
      {
        question: "Which Spring Security mechanism is a textbook implementation of Chain of Responsibility?",
        options: [
          "BeanFactoryPostProcessor",
          "FilterChainProxy / SecurityFilterChain",
          "RestTemplate",
          "JdbcTemplate",
        ],
        correctIndex: 1,
        explanation:
          "Spring Security routes every HTTP request through an ordered chain of security filters (CSRF, auth, authorization) that can authenticate, enrich, or reject requests.",
      },
    ],
    linkedQuestionId: "dp-behavioral-pipeline-command",
  },

  // ===================== 14. COMMAND =====================
  {
    id: "lesson-dp-command",
    track: "design-patterns",
    level: "intermediate",
    category: "Behavioral",
    order: 14,
    title: "Command Pattern",
    subtitle: "Encapsulating actions as first-class objects for undo/redo, queuing, and audit logs",
    readMinutes: 8,
    summary:
      "Command turns a request or action into a standalone object containing all information needed to execute it—decoupling the invoker from the receiver and enabling undo/redo stacks, macro batches, deferred job queues, and audit trails.",
    learningObjectives: [
      "Decouple Invoker, Command, and Receiver with clean undo/redo support.",
      "Contrast in-memory `undo()` with distributed Saga compensating commands.",
      "Recognize Command in `Runnable`, `Callable`, and CQRS command buses.",
    ],
    intuition: {
      title: "A Restaurant Order Ticket",
      body: "The waiter (Invoker) writes your dish on a paper ticket (Command) and clips it onto the kitchen rail (Queue). The waiter doesn't cook, and the chef (Receiver) executes tickets asynchronously in order—while the ticket also serves as an audit receipt.",
    },
    keyTakeaways: [
      "Once an operation is an object, you can store it in a history stack (`Deque<Command>`), schedule it on a thread pool, serialize it to Kafka, or compose MacroCommands.",
      "Always bound undo history (e.g., max 100 entries) so long-lived sessions do not leak heap memory.",
      "For external side effects (charging a card, sending an email), true `undo()` is impossible—use a compensating command (e.g., `RefundCommand`).",
    ],
    sections: [
      {
        heading: "1. Intent & Four Participants",
        body: "Command separates four roles: the **Client** builds a **Command** bound to a **Receiver** and hands it to an **Invoker** (button, scheduler, command bus) that calls `execute()` without knowing the Receiver's API.",
      },
      {
        heading: "2. Java 21 Undoable Command & Bounded Invoker",
        body: "A text-buffer command executor with clean `execute()`, `undo()`, and `redo()` stacks.",
        code: {
          language: "java",
          snippet: `import java.util.ArrayDeque;
import java.util.Deque;

// Command interface
public interface Command {
  void execute();
  void undo();
}

// Receiver
public final class TextBuffer {
  private final StringBuilder sb = new StringBuilder();
  public void append(String text) { sb.append(text); }
  public void deleteLast(int count) { sb.delete(sb.length() - count, sb.length()); }
  public String content() { return sb.toString(); }
}

// Concrete Command
public final class AppendTextCommand implements Command {
  private final TextBuffer buffer;
  private final String text;

  public AppendTextCommand(TextBuffer buffer, String text) {
    this.buffer = buffer;
    this.text = text;
  }

  @Override public void execute() { buffer.append(text); }
  @Override public void undo() { buffer.deleteLast(text.length()); }
}

// Invoker with bounded undo/redo history
public final class CommandHistory {
  private final Deque<Command> undoStack = new ArrayDeque<>();
  private final Deque<Command> redoStack = new ArrayDeque<>();
  private final int maxHistory;

  public CommandHistory(int maxHistory) { this.maxHistory = maxHistory; }

  public void run(Command cmd) {
    cmd.execute();
    if (undoStack.size() == maxHistory) undoStack.removeLast();
    undoStack.push(cmd);
    redoStack.clear();
  }

  public void undo() {
    if (!undoStack.isEmpty()) {
      Command cmd = undoStack.pop();
      cmd.undo();
      redoStack.push(cmd);
    }
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Trade-Offs",
        body: "In Java, `Runnable` and `Callable<V>` submitted to `ExecutorService` are minimalist Commands. In enterprise Java, CQRS command handlers (`CreateOrderCommand` -> `CommandBus`) and Spring Batch `Tasklet` follow the exact same pattern.",
        table: {
          caption: "Command vs Strategy",
          headers: ["Dimension", "Command", "Strategy"],
          rows: [
            ["Focus", "WHAT action to perform (plus its parameters & receiver)", "HOW to perform a specific algorithm"],
            ["State", "Usually stateful (captures arguments & undo snapshot)", "Usually stateless & reusable across calls"],
            ["Typical Uses", "Undo/redo, job queues, CQRS, audit logs", "Sorting comparators, pricing/discount policies"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Macro Command", definition: "A Composite Command that executes (and undoes in reverse) a list of child commands atomically." },
    ],
    interviewScript:
      "\"I use Command whenever actions need to be queued, logged, retried, or undone—like an editor undo stack or a CQRS command bus. By turning the action and its parameters into a self-contained object, the invoker stays completely decoupled from the receiver.\"",
    interviewPitfalls: [
      "Leaving the undo stack unbounded, causing slow memory leaks in long-running applications.",
      "Forgetting to clear the redo stack whenever a brand-new command executes after an undo.",
    ],
    quickCheck: [
      {
        question: "What should a CommandHistory invoker do with the redo stack when a new command is executed after an undo?",
        options: [
          "Execute everything on the redo stack automatically",
          "Clear the redo stack so the timeline stays consistent",
          "Move the redo stack into the undo stack",
          "Throw IllegalStateException",
        ],
        correctIndex: 1,
        explanation:
          "Executing a new command creates a new branch of history, invalidating previously undone commands.",
      },
      {
        question: "Which JDK interface is a minimal form of the Command pattern for deferred execution?",
        options: [
          "java.lang.Runnable",
          "java.lang.Comparable",
          "java.io.Serializable",
          "java.lang.AutoCloseable",
        ],
        correctIndex: 0,
        explanation:
          "Runnable encapsulates an action and its captured state as an object that an ExecutorService (Invoker) can queue and run later.",
      },
    ],
    linkedQuestionId: "dp-behavioral-pipeline-command",
  },

  // ===================== 15. INTERPRETER =====================
  {
    id: "lesson-dp-interpreter",
    track: "design-patterns",
    level: "advanced",
    category: "Behavioral",
    order: 15,
    title: "Interpreter Pattern",
    subtitle: "Evaluating compact domain-specific languages (DSLs) with Java 21 sealed ASTs",
    readMinutes: 8,
    summary:
      "Interpreter defines a grammatical representation for a small domain language (like feature-flag rules, search filters, or pricing formulas) as an Abstract Syntax Tree (AST) and provides an interpreter that evaluates sentences against a context.",
    learningObjectives: [
      "Model terminal and non-terminal AST nodes cleanly using Java 21 `sealed interface` and `record`.",
      "Know when Interpreter is appropriate (compact rule engines) vs when to reach for ANTLR or SpEL.",
      "Recognize Interpreter in `java.util.regex.Pattern` and Spring Expression Language (SpEL).",
    ],
    intuition: {
      title: "Evaluating a Feature-Flag Targeting Rule",
      body: "Product managers write rules like `(plan == 'PRO' AND region == 'EU') OR betaUser == true`. Rather than hardcoding every combination in Java, you represent the rule as a small tree of `And`, `Or`, and `Equals` nodes and call `rule.evaluate(userContext)`.",
    },
    keyTakeaways: [
      "Interpreter pairs naturally with Composite: terminal expressions are leaves, and non-terminal expressions (`And`, `Or`, `Not`) are composites.",
      "Java 21 `sealed interface` + `record` makes AST definitions concise, immutable, and easy to optimize or pretty-print.",
      "Keep Interpreter strictly for small, stable grammars—if your grammar grows complex (precedence, loops, functions), use ANTLR or an embedded engine like Spring SpEL / CEL.",
    ],
    sections: [
      {
        heading: "1. Intent & Grammar Boundaries",
        body: "Use Interpreter when you have a simple, recurring domain language whose rules need to be stored as data (JSON/DB) and evaluated dynamically at runtime without redeploying code.",
      },
      {
        heading: "2. Java 21 Sealed AST Feature-Flag Interpreter",
        body: "Here a tiny boolean rule DSL evaluates user attributes cleanly with zero mutable state.",
        code: {
          language: "java",
          snippet: `import java.util.Map;

public sealed interface RuleExpr permits EqualsExpr, AndExpr, OrExpr, NotExpr {
  boolean interpret(Map<String, String> context);
}

// Terminal Expression
public record EqualsExpr(String key, String expected) implements RuleExpr {
  @Override
  public boolean interpret(Map<String, String> context) {
    return expected.equals(context.get(key));
  }
}

// Non-Terminal Expressions
public record AndExpr(RuleExpr left, RuleExpr right) implements RuleExpr {
  @Override
  public boolean interpret(Map<String, String> context) {
    return left.interpret(context) && right.interpret(context);
  }
}

public record OrExpr(RuleExpr left, RuleExpr right) implements RuleExpr {
  @Override
  public boolean interpret(Map<String, String> context) {
    return left.interpret(context) || right.interpret(context);
  }
}

public record NotExpr(RuleExpr inner) implements RuleExpr {
  @Override
  public boolean interpret(Map<String, String> context) {
    return !inner.interpret(context);
  }
}

// Example: (plan == "PRO" AND region == "EU") OR tier == "STAFF"
// RuleExpr rule = new OrExpr(
//     new AndExpr(new EqualsExpr("plan", "PRO"), new EqualsExpr("region", "EU")),
//     new EqualsExpr("tier", "STAFF"));
// boolean allowed = rule.interpret(Map.of("plan", "PRO", "region", "EU"));`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Trade-Offs",
        body: "In the JDK, `java.util.regex.Pattern` compiles regex syntax into an internal AST of `Node` objects and interprets it against strings. In Spring, **SpEL** (`SpelExpressionParser`) and Spring Data JPA `Specification<T>` predicates apply Interpreter.",
        table: {
          caption: "When to Use Hand-Rolled Interpreter vs. Parser/Expression Engines",
          headers: ["Approach", "Best Fit", "Trade-Off"],
          rows: [
            ["Sealed-AST Interpreter", "Small boolean/filter DSLs (< 15 rules), feature flags", "Zero external deps; poor scaling on large grammars"],
            ["Spring SpEL / Google CEL", "Dynamic user-safe business rules & policy evaluation", "Rich built-in operators; must sandbox reflection/method calls"],
            ["ANTLR4 Parser Generator", "Full query languages, SQL dialects, config DSLs", "Clean grammar maintenance; adds build-time code generation"],
          ],
        },
        callout: {
          type: "warning",
          title: "Avoid Hand-Rolling Full Programming Languages",
          body: "Interpreter creates one class per grammar rule. Beyond ~10–15 rules, maintenance and performance degrade—switch to ANTLR, Google CEL, or Spring SpEL instead.",
        },
      },
    ],
    glossary: [
      { term: "AST (Abstract Syntax Tree)", definition: "Tree representation of the syntactic structure of an expression in a language." },
      { term: "Terminal vs Non-Terminal", definition: "Terminal nodes evaluate directly against context (leaves); non-terminal nodes combine child expressions." },
    ],
    interviewScript:
      "\"I use Interpreter for compact, business-facing rule trees—like feature-flag targeting or search filters—modeled cleanly with Java 21 sealed interfaces and records. Once a grammar needs complex parsing, operator precedence, or untrusted user scripts, I explicitly switch to a real parser/evaluator like ANTLR or Google CEL.\"",
    interviewPitfalls: [
      "Using Interpreter for a complex general-purpose grammar instead of a parser generator.",
      "Forgetting to guard against deeply nested untrusted ASTs causing `StackOverflowError`.",
    ],
    quickCheck: [
      {
        question: "Which structural pattern is closely combined with Interpreter to represent nested grammar rules?",
        options: [
          "Flyweight",
          "Composite",
          "Facade",
          "Adapter",
        ],
        correctIndex: 1,
        explanation:
          "Interpreter's AST is a Composite tree where terminal expressions are leaves and non-terminal expressions (And/Or/Not) are composites.",
      },
      {
        question: "When should you stop using the hand-rolled Interpreter pattern and adopt a tool like ANTLR or CEL?",
        options: [
          "As soon as you have more than 2 boolean operators",
          "When the grammar becomes complex with many rules, precedence levels, or untrusted user input",
          "Whenever you use Java 21",
          "Whenever you need to evaluate expressions more than once",
        ],
        correctIndex: 1,
        explanation:
          "Interpreter scales poorly for large grammars because every grammar rule requires its own class and manual parser wiring.",
      },
    ],
    linkedQuestionId: "dp-behavioral-visitor-interpreter",
  },

  // ===================== 16. ITERATOR =====================
  {
    id: "lesson-dp-iterator",
    track: "design-patterns",
    level: "basic",
    category: "Behavioral",
    order: 16,
    title: "Iterator Pattern",
    subtitle: "Lazy sequential traversal over custom structures & paginated APIs without exposing internals",
    readMinutes: 7,
    summary:
      "Iterator provides a standard way to traverse elements of an aggregate collection sequentially without exposing its underlying representation (array, tree, graph, or paginated remote API).",
    learningObjectives: [
      "Implement a custom lazy `Iterator<T>` + `Iterable<T>` over paginated remote/DB cursors in O(pageSize) memory.",
      "Explain how Java's fail-fast `modCount` check throws `ConcurrentModificationException`.",
      "Contrast external iteration (`Iterator`) vs internal iteration (`Stream.forEach`).",
    ],
    intuition: {
      title: "A Bookmark in a Multi-Volume Encyclopedia",
      body: "You don't load all 30 volumes onto your desk at once. A bookmark (Iterator) tracks your current page and fetches the next volume lazily only when you finish the current one.",
    },
    keyTakeaways: [
      "Implementing `Iterable<T>` immediately unlocks Java's enhanced `for (var item : source)` loop and `Spliterators` for Stream pipelines.",
      "Never eagerly load all pages inside an Iterator constructor—fetch the next batch lazily inside `hasNext()`.",
      "Fail-fast iterators (`ArrayList`, `HashMap`) compare an expected `modCount` on each step; concurrent collections (`ConcurrentHashMap`, `CopyOnWriteArrayList`) use weakly consistent or snapshot iterators instead.",
    ],
    sections: [
      {
        heading: "1. Intent & Lazy Cursor Streaming",
        body: "Iterator decouples traversal state from the collection itself—allowing multiple independent cursors over the same data and enabling O(1) or O(pageSize) memory streaming over millions of database or REST API records.",
      },
      {
        heading: "2. Java 21 Lazy Paginated API Iterator",
        body: "This `PaginatedIterable<T>` fetches one page at a time only as the caller consumes elements.",
        code: {
          language: "java",
          snippet: `import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.function.Function;

public record Page<T>(List<T> items, String nextCursor) {}

public final class PaginatedIterable<T> implements Iterable<T> {
  private final Function<String, Page<T>> pageFetcher;

  public PaginatedIterable(Function<String, Page<T>> pageFetcher) {
    this.pageFetcher = pageFetcher;
  }

  @Override
  public Iterator<T> iterator() {
    return new Iterator<>() {
      private String cursor = null;
      private boolean exhausted = false;
      private Iterator<T> currentBatch = List.<T>of().iterator();

      @Override
      public boolean hasNext() {
        while (!currentBatch.hasNext() && !exhausted) {
          Page<T> page = pageFetcher.apply(cursor);
          currentBatch = page.items().iterator();
          cursor = page.nextCursor();
          if (cursor == null) exhausted = true;
        }
        return currentBatch.hasNext();
      }

      @Override
      public T next() {
        if (!hasNext()) throw new NoSuchElementException();
        return currentBatch.next();
      }
    };
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK Usage & Fail-Fast vs Weakly Consistent",
        body: "Every `java.util.Collection`, `java.util.Scanner`, and `DirectoryStream` implements Iterator/Iterable.",
        table: {
          caption: "Java Iterator Concurrency Semantics",
          headers: ["Collection", "Iterator Type", "Behavior on Concurrent Modification"],
          rows: [
            ["ArrayList / HashMap", "Fail-Fast", "Checks modCount and throws ConcurrentModificationException (best-effort)"],
            ["ConcurrentHashMap", "Weakly Consistent", "Never throws CME; reflects state at or after creation"],
            ["CopyOnWriteArrayList", "Snapshot", "Iterates over immutable array snapshot taken when iterator() was called"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Fail-Fast Iterator", definition: "An iterator that detects structural modification via a modification counter (modCount) and throws ConcurrentModificationException." },
    ],
    interviewScript:
      "\"Beyond standard collections, I use custom `Iterable`/`Iterator` implementations to stream paginated REST APIs or database cursors lazily in O(pageSize) memory. It hides cursor management completely so callers can use a clean for-each loop or wrap it in a `Stream` without blowing up heap memory.\"",
    interviewPitfalls: [
      "Throwing `IndexOutOfBoundsException` instead of `NoSuchElementException` when `next()` is called past the end.",
      "Assuming `hasNext()` is called exactly once before every `next()` (callers may call `hasNext()` multiple times or skip straight to `next()`).",
    ],
    quickCheck: [
      {
        question: "What exception must `Iterator.next()` throw when there are no more elements to return?",
        options: [
          "NullPointerException",
          "NoSuchElementException",
          "IndexOutOfBoundsException",
          "IllegalStateException",
        ],
        correctIndex: 1,
        explanation:
          "Per the java.util.Iterator contract, calling next() when exhausted must throw java.util.NoSuchElementException.",
      },
      {
        question: "How does `ConcurrentHashMap`'s iterator behave if another thread inserts a key during iteration?",
        options: [
          "It always throws ConcurrentModificationException",
          "It is weakly consistent—it never throws ConcurrentModificationException and may or may not see the newly inserted key",
          "It locks the entire map until iteration completes",
          "It restarts iteration from index 0",
        ],
        correctIndex: 1,
        explanation:
          "ConcurrentHashMap provides weakly consistent iterators designed for high-concurrency traversal without global locking.",
      },
    ],
    linkedQuestionId: "dp-behavioral-observer-iterator",
  },

  // ===================== 17. MEDIATOR =====================
  {
    id: "lesson-dp-mediator",
    track: "design-patterns",
    level: "intermediate",
    category: "Behavioral",
    order: 17,
    title: "Mediator Pattern",
    subtitle: "Replacing N × (N - 1) spaghetti peer dependencies with a central coordinator",
    readMinutes: 7,
    summary:
      "Mediator defines an object that encapsulates how a set of peer objects (Colleagues) interact—eliminating direct references between colleagues so they communicate exclusively through the mediator.",
    learningObjectives: [
      "Collapse O(N²) many-to-many peer coupling into an O(N) star topology.",
      "Keep the Mediator focused on routing/coordination so it does not become a God Object.",
      "Contrast Mediator, Observer, and Facade cleanly.",
    ],
    intuition: {
      title: "Air Traffic Control (ATC) at a Busy Runway",
      body: "Pilots never radio every other airplane in the sky to negotiate landing order—that would be chaotic O(N²) chatter. Every aircraft talks only to the ATC tower (Mediator), which grants or holds runway clearance.",
    },
    keyTakeaways: [
      "Mediator breaks circular references between peer components, making each colleague reusable and testable in isolation.",
      "Colleagues know the Mediator interface, NOT each other.",
      "Watch out for Mediator bloat: keep domain rules inside colleagues and restrict the mediator to coordination logic.",
    ],
    sections: [
      {
        heading: "1. Intent & Breaking Mesh Coupling",
        body: "When 5 interacting components (e.g., an Air-Traffic runway, or a Checkout form's Shipping, Coupon, Tax, and Payment widgets) each hold references to the other 4, changing one component ripples everywhere. Routing events through a Mediator collapses 20 links down to 5.",
      },
      {
        heading: "2. Java 21 Air-Traffic Mediator Implementation",
        body: "Each `Aircraft` only references `ControlTower` (Mediator), never other aircraft instances.",
        code: {
          language: "java",
          snippet: `import java.util.ArrayDeque;
import java.util.Queue;

// Mediator interface
public interface ControlTower {
  void requestLanding(Aircraft aircraft);
  void notifyRunwayCleared(Aircraft aircraft);
}

// Colleague
public final class Aircraft {
  private final String callSign;
  private final ControlTower tower;

  public Aircraft(String callSign, ControlTower tower) {
    this.callSign = callSign;
    this.tower = tower;
  }

  public String callSign() { return callSign; }
  public void requestLanding() { tower.requestLanding(this); }
  public void landNow() { System.out.println(callSign + " landing on Runway 1."); }
  public void holdPattern() { System.out.println(callSign + " holding in pattern."); }
  public void vacateRunway() { tower.notifyRunwayCleared(this); }
}

// Concrete Mediator
public final class RunwayControlTower implements ControlTower {
  private boolean runwayFree = true;
  private final Queue<Aircraft> waitingQueue = new ArrayDeque<>();

  @Override
  public synchronized void requestLanding(Aircraft aircraft) {
    if (runwayFree) {
      runwayFree = false;
      aircraft.landNow();
    } else {
      waitingQueue.offer(aircraft);
      aircraft.holdPattern();
    }
  }

  @Override
  public synchronized void notifyRunwayCleared(Aircraft aircraft) {
    Aircraft next = waitingQueue.poll();
    if (next != null) {
      next.landNow();
    } else {
      runwayFree = true;
    }
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Trade-Offs",
        body: "In Java, `java.util.concurrent.ExecutorService` mediates between task producers and worker threads, and `java.util.Timer` mediates scheduled tasks. In Spring MVC, `DispatcherServlet` acts as a Mediator between `HandlerMapping`, `HandlerAdapter`, `ViewResolver`, and interceptors.",
        table: {
          caption: "Mediator vs Observer",
          headers: ["Aspect", "Mediator", "Observer"],
          rows: [
            ["Communication Style", "Centralized coordination & workflow rules", "Broadcast one-to-many event notification"],
            ["Coupling", "Colleagues depend on Mediator; Mediator knows colleagues", "Publisher has zero knowledge of concrete subscribers"],
            ["Risk", "Mediator can grow into a God Object", "Harder to trace cascading event chains"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Colleague", definition: "A peer component that communicates with other peers exclusively through a shared Mediator." },
    ],
    interviewScript:
      "\"When multiple peer components start forming cyclic many-to-many references, I introduce a Mediator to centralize coordination—just like `DispatcherServlet` coordinates Spring MVC components. To prevent the Mediator from becoming a God Object, I keep domain logic inside each colleague and limit the mediator strictly to orchestration.\"",
    interviewPitfalls: [
      "Turning the Mediator into a giant procedural service that reaches into every colleague's internal state.",
      "Using Mediator when simple one-way pub/sub (Observer) would keep components even looser.",
    ],
    quickCheck: [
      {
        question: "How many direct communication links are needed for N components with a Mediator vs full peer-to-peer mesh?",
        options: [
          "O(N²) with Mediator vs O(N) peer-to-peer",
          "O(N) with Mediator vs O(N²) peer-to-peer",
          "O(1) for both",
          "O(log N) with Mediator",
        ],
        correctIndex: 1,
        explanation:
          "Each of the N colleagues connects only to the central Mediator (N links) instead of every other peer (N*(N-1)/2 links).",
      },
      {
        question: "Which Spring MVC class acts as a central Mediator coordinating HandlerMappings, HandlerAdapters, and ViewResolvers?",
        options: [
          "RestClient",
          "DispatcherServlet",
          "JdbcTemplate",
          "BeanUtils",
        ],
        correctIndex: 1,
        explanation:
          "DispatcherServlet coordinates the entire request lifecycle without HandlerMappings, Controllers, and ViewResolvers referencing each other directly.",
      },
    ],
    linkedQuestionId: "dp-behavioral-mediator-memento",
  },

  // ===================== 18. MEMENTO =====================
  {
    id: "lesson-dp-memento",
    track: "design-patterns",
    level: "intermediate",
    category: "Behavioral",
    order: 18,
    title: "Memento Pattern",
    subtitle: "Capturing and restoring internal state snapshots without breaking encapsulation",
    readMinutes: 7,
    summary:
      "Memento captures and externalizes an object's internal state so the object can be restored to that state later—without violating encapsulation by exposing its private fields to the history manager (Caretaker).",
    learningObjectives: [
      "Separate Originator, opaque immutable Memento, and Caretaker cleanly.",
      "Hide Memento internals from the Caretaker in Java using nested/private-record patterns.",
      "Manage memory bounds when snapshotting large object graphs.",
    ],
    intuition: {
      title: "Video Game Save-State Checkpoints",
      body: "Before entering a boss room, the game engine (Originator) writes an encrypted save file (Memento) and hands it to the Save Slot Manager (Caretaker). The manager can list and reload slots—but cannot peek inside or cheat by editing your HP.",
    },
    keyTakeaways: [
      "Three roles: **Originator** (owns private state, creates/restores mementos), **Memento** (immutable snapshot), and **Caretaker** (stores history without inspecting internals).",
      "In Java, return a narrow marker interface `Memento` backed by a `private record` inside the Originator so the Caretaker cannot read or mutate snapshot fields.",
      "Snapshots must deep-copy mutable collections; bound history size or store diffs for huge documents.",
    ],
    sections: [
      {
        heading: "1. Intent & Protecting Encapsulation",
        body: "If an undo manager directly reads and copies all private fields of an editor or workflow engine, any refactor to the Originator's internals breaks the undo manager. Memento keeps state-serialization knowledge strictly inside the Originator.",
      },
      {
        heading: "2. Java 21 Opaque Memento Implementation",
        body: "Using a sealed/marker `Snapshot` interface with a `private record` inside `WorkflowDraft` guarantees total encapsulation from `DraftHistory` (Caretaker).",
        code: {
          language: "java",
          snippet: `import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;

// Narrow opaque token visible to Caretaker
public interface DraftSnapshot {}

// Originator
public final class WorkflowDraft {
  private String title;
  private List<String> steps;

  // Private immutable Memento — only WorkflowDraft can inspect it
  private record InternalMemento(String title, List<String> steps) implements DraftSnapshot {}

  public WorkflowDraft(String title, List<String> steps) {
    this.title = title;
    this.steps = List.copyOf(steps);
  }

  public void update(String newTitle, List<String> newSteps) {
    this.title = newTitle;
    this.steps = List.copyOf(newSteps);
  }

  public DraftSnapshot save() {
    return new InternalMemento(title, List.copyOf(steps));
  }

  public void restore(DraftSnapshot snapshot) {
    if (snapshot instanceof InternalMemento m) {
      this.title = m.title();
      this.steps = m.steps();
    } else {
      throw new IllegalArgumentException("Foreign snapshot");
    }
  }

  public String summary() { return title + " " + steps; }
}

// Caretaker — manages checkpoints without knowing WorkflowDraft's internals
public final class DraftHistory {
  private final Deque<DraftSnapshot> stack = new ArrayDeque<>();

  public void checkpoint(WorkflowDraft draft) { stack.push(draft.save()); }

  public void rollback(WorkflowDraft draft) {
    if (!stack.isEmpty()) draft.restore(stack.pop());
  }
}`,
        },
      },
      {
        heading: "3. Real-World Usage & Memory Trade-Offs",
        body: "Memento appears in IDE undo/redo buffers, database transaction savepoints (`Connection.setSavepoint()`), and Spring Web Flow / form wizard state restoration.",
        table: {
          caption: "Undo/Rollback Strategies Compared",
          headers: ["Strategy", "Memory Footprint", "Best Fit"],
          rows: [
            ["Full Memento Snapshot", "Higher (O(state size) per checkpoint)", "Small immutable drafts, wizard steps, bounded undo stacks"],
            ["Incremental Diff / Command Undo", "Low (stores only delta)", "Large text editors, high-frequency canvas edits"],
            ["Event Sourcing", "Append-only log + periodic snapshots", "Auditable financial ledgers and time-travel debugging"],
          ],
        },
        callout: {
          type: "tip",
          title: "Memento + Command Together",
          body: "When an operation is hard to invert mathematically (e.g., 'Format Entire Document'), pair Command with Memento: the Command saves a Memento snapshot before `execute()` and calls `restore()` on `undo()`.",
        },
      },
    ],
    glossary: [
      { term: "Originator", definition: "The object whose internal state needs to be checkpointed and restored." },
      { term: "Caretaker", definition: "The history manager that holds Mementos without inspecting or mutating their contents." },
    ],
    interviewScript:
      "\"When implementing rollback or undo checkpoints, I use Memento so the Caretaker manages history without coupling to the Originator's private fields. In Java 21, I expose a narrow marker interface backed by a `private record` inside the Originator, defensively copying collections and bounding stack depth to protect heap memory.\"",
    interviewPitfalls: [
      "Storing a reference to a mutable `List` inside a Memento without `List.copyOf()`, silently corrupting past snapshots.",
      "Snapshotting multi-megabyte object graphs on every keystroke without bounding history or switching to incremental diffs.",
    ],
    quickCheck: [
      {
        question: "How can you prevent a Caretaker from inspecting or mutating a Memento's fields in Java?",
        options: [
          "Make all fields public volatile",
          "Expose a narrow opaque interface to the Caretaker and implement it as a private immutable record inside the Originator",
          "Store snapshots in System.properties",
          "Use ThreadLocal variables",
        ],
        correctIndex: 1,
        explanation:
          "A private nested record implementing a public marker interface lets the Caretaker hold and pass snapshots without accessing any private data.",
      },
      {
        question: "Which role in the Memento pattern is responsible for storing checkpoints and deciding when to restore them?",
        options: [
          "Originator",
          "Caretaker",
          "Observer",
          "Mediator",
        ],
        correctIndex: 1,
        explanation:
          "The Caretaker manages the lifecycle and stack of Memento tokens while delegating creation and restoration to the Originator.",
      },
    ],
    linkedQuestionId: "dp-behavioral-mediator-memento",
  },

  // ===================== 19. OBSERVER =====================
  {
    id: "lesson-dp-observer",
    track: "design-patterns",
    level: "basic",
    category: "Behavioral",
    order: 19,
    title: "Observer Pattern",
    subtitle: "Decoupled one-to-many event notifications, Spring Events & avoiding lapsed-listener leaks",
    readMinutes: 8,
    summary:
      "Observer defines a one-to-many subscription dependency between objects so that when a Subject emits an event or changes state, all registered Observers are notified automatically without tight coupling.",
    learningObjectives: [
      "Build a thread-safe, typed Event Bus with listener exception isolation.",
      "Explain why `java.util.Observer` was deprecated in Java 9.",
      "Prevent lapsed-listener memory leaks and transactional phantom events in Spring Boot.",
    ],
    intuition: {
      title: "Subscribing to a Newsletter or Stock Price Ticker",
      body: "Instead of 10,000 readers polling a writer every minute ('Did you publish yet?'), readers subscribe once—and whenever a new issue drops, the publisher pushes it to every subscriber automatically.",
    },
    keyTakeaways: [
      "Never use deprecated `java.util.Observer`/`Observable` (removed-track since Java 9: not generic, `Observable` is a class rather than an interface, and lacks fine-grained event types).",
      "Always isolate exceptions inside the notification loop so one failing observer never prevents remaining observers from running.",
      "In Spring Boot, pair `ApplicationEventPublisher` with `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` so emails/Kafka events only fire after the DB transaction actually commits.",
    ],
    sections: [
      {
        heading: "1. Intent & Production Hazards",
        body: "Observer keeps publishers open to new side effects (analytics, webhooks, audit logging, cache invalidation) without modifying publisher code. However, naive implementations suffer from three classic bugs: **lapsed listener leaks** (forgetting to unsubscribe), **blocking slow listeners** on the caller thread, and **cascading failures** when one listener throws.",
      },
      {
        heading: "2. Java 21 Thread-Safe Typed Event Bus",
        body: "Using `CopyOnWriteArrayList` (read-heavy fan-out) and returning an `AutoCloseable` subscription handle prevents memory leaks and isolates errors.",
        code: {
          language: "java",
          snippet: `import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Consumer;

public record OrderPlacedEvent(String orderId, String customerEmail, long totalCents) {}

public final class EventTopic<E> {
  private final List<Consumer<E>> listeners = new CopyOnWriteArrayList<>();

  // Returning AutoCloseable makes unsubscribing explicit and leak-safe
  public AutoCloseable subscribe(Consumer<E> listener) {
    listeners.add(listener);
    return () -> listeners.remove(listener);
  }

  public void publish(E event) {
    for (Consumer<E> listener : listeners) {
      try {
        listener.accept(event);
      } catch (RuntimeException ex) {
        // Isolate failures so one broken observer never blocks others
        System.err.println("Listener failed for " + event + ": " + ex.getMessage());
      }
    }
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage & Trade-Offs",
        body: "Spring's `ApplicationEventPublisher` + `@EventListener` / `@TransactionalEventListener`, `java.beans.PropertyChangeListener`, `java.util.concurrent.Flow` (Reactive Streams), and Project Reactor `Flux` are modern Java Observers.",
        table: {
          caption: "Synchronous vs Asynchronous Observer Delivery",
          headers: ["Mode", "Pros", "Cons", "Best Fit"],
          rows: [
            ["Synchronous", "Simple, deterministic order, shares transaction", "Slow listener spikes publisher latency", "Fast in-memory state updates, same-TX projections"],
            ["Asynchronous (@Async / Queue)", "Isolates publisher latency & retries", "Eventual consistency; needs idempotency", "Emails, webhooks, analytics, cross-service events"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Lapsed Listener Problem", definition: "A memory leak caused when an observer is no longer needed but remains strongly referenced by a long-lived subject." },
    ],
    interviewScript:
      "\"I use Observer via typed event listeners or Spring's `ApplicationEventPublisher` to decouple core domain writes from side effects like emails and analytics. In production, I always isolate listener exceptions, return an unsubscribe handle to avoid lapsed-listener leaks, and use `@TransactionalEventListener(AFTER_COMMIT)` so downstream listeners never react to rolled-back transactions.\"",
    interviewPitfalls: [
      "Publishing an email/Kafka event inside a `@Transactional` method before commit—if the DB rolls back, the user still receives a confirmation email.",
      "Letting an unchecked exception in Listener #1 abort notification of Listeners #2..N.",
    ],
    quickCheck: [
      {
        question: "Why should side-effect listeners (like sending an order confirmation email) use `@TransactionalEventListener(phase = AFTER_COMMIT)` in Spring?",
        options: [
          "To make the database transaction run twice",
          "To ensure the listener only fires if the database transaction actually commits rather than rolls back",
          "Because @EventListener cannot accept Java records",
          "To force synchronous execution inside the DB lock",
        ],
        correctIndex: 1,
        explanation:
          "Firing external notifications before commit causes phantom notifications if the transaction rolls back.",
      },
      {
        question: "What causes the 'Lapsed Listener' memory leak in the Observer pattern?",
        options: [
          "Using too many Java records",
          "Short-lived observers registering with a long-lived subject and never unsubscribing, preventing GC",
          "Calling publish() with an empty listener list",
          "Using CopyOnWriteArrayList",
        ],
        correctIndex: 1,
        explanation:
          "The subject holds strong references to every registered observer; forgetting to unsubscribe pins them on the heap indefinitely.",
      },
    ],
    linkedQuestionId: "dp-behavioral-observer-iterator",
  },

  // ===================== 20. STATE =====================
  {
    id: "lesson-dp-state",
    track: "design-patterns",
    level: "intermediate",
    category: "Behavioral",
    order: 20,
    title: "State Pattern",
    subtitle: "Modeling finite state machines cleanly so illegal transitions become impossible",
    readMinutes: 8,
    summary:
      "State allows an object to alter its behavior when its internal state changes, delegating state-specific logic and valid transitions to dedicated State objects—eliminating sprawling `if (status == ...)` conditionals.",
    learningObjectives: [
      "Refactor brittle multi-branch status enums into explicit State objects or Java 21 sealed states.",
      "Articulate the key difference between State and Strategy.",
      "Enforce valid finite state machine (FSM) transitions cleanly.",
    ],
    intuition: {
      title: "A Vending Machine or Order Lifecycle",
      body: "Pressing 'Cancel' on a `DRAFT` order cancels it immediately; pressing 'Cancel' on a `PAID` order triggers a refund; pressing 'Cancel' on a `DELIVERED` order is rejected. Instead of repeating a 5-way `switch(status)` in every method, each state object defines exactly what is legal in that state.",
    },
    keyTakeaways: [
      "State localizes all behavior for a given lifecycle phase into one cohesive class/record and makes state transitions explicit.",
      "Unlike Strategy (where the caller picks an independent algorithm), State objects represent a lifecycle where states often transition directly to their valid successor states.",
      "In Java 21, `sealed interface` + `record` states let you store state-specific data (e.g., `Shipped` holds `trackingNumber`, while `Draft` does not!) so invalid states are unrepresentable.",
    ],
    sections: [
      {
        heading: "1. Intent & Making Illegal States Unrepresentable",
        body: "When an `Order` class has 6 status values and 5 lifecycle methods (`pay()`, `ship()`, `deliver()`, `cancel()`, `refund()`), scattered `if/switch` checks quickly drift out of sync. State turns each phase into a type with its own valid data and transitions.",
      },
      {
        heading: "2. Java 21 Sealed State Machine Implementation",
        body: "Notice how `Shipped` carries a `trackingCode` that literally cannot exist on `Draft` or `Paid`—combining classic GoF State with modern Java 21 type safety.",
        code: {
          language: "java",
          snippet: `public sealed interface OrderState permits Draft, Paid, Shipped, Cancelled {
  default OrderState pay(String paymentId) {
    throw new IllegalStateException("Cannot pay in state: " + getClass().getSimpleName());
  }
  default OrderState ship(String trackingCode) {
    throw new IllegalStateException("Cannot ship in state: " + getClass().getSimpleName());
  }
  default OrderState cancel() {
    throw new IllegalStateException("Cannot cancel in state: " + getClass().getSimpleName());
  }
}

public record Draft() implements OrderState {
  @Override public OrderState pay(String paymentId) { return new Paid(paymentId); }
  @Override public OrderState cancel() { return new Cancelled("Cancelled before payment"); }
}

public record Paid(String paymentId) implements OrderState {
  @Override public OrderState ship(String trackingCode) { return new Shipped(paymentId, trackingCode); }
  @Override public OrderState cancel() { return new Cancelled("Refund queued for " + paymentId); }
}

public record Shipped(String paymentId, String trackingCode) implements OrderState {}
public record Cancelled(String reason) implements OrderState {}

// Context delegates behavior and updates current state
public final class Order {
  private OrderState state = new Draft();

  public void pay(String paymentId) { this.state = state.pay(paymentId); }
  public void ship(String trackingCode) { this.state = state.ship(trackingCode); }
  public void cancel() { this.state = state.cancel(); }
  public OrderState state() { return state; }
}`,
        },
      },
      {
        heading: "3. Real-World Usage & Comparison",
        body: "Spring Statemachine, TCP connection lifecycles, payment/order workflows, and Resilience4j CircuitBreaker (`CLOSED` -> `OPEN` -> `HALF_OPEN`) are classic production State machines.",
        table: {
          caption: "State vs Strategy",
          headers: ["Dimension", "State", "Strategy"],
          rows: [
            ["Who Switches It?", "Transitions internally as lifecycle events occur", "Chosen externally by the client/configuration"],
            ["Awareness of Peers", "States often instantiate/transition to next States", "Strategies are completely independent of one another"],
            ["Example", "Order (Draft -> Paid -> Shipped), CircuitBreaker", "DiscountStrategy, CompressionStrategy"],
          ],
        },
      },
    ],
    glossary: [
      { term: "FSM (Finite State Machine)", definition: "A model with a finite set of states, events, and deterministic legal transitions between them." },
    ],
    interviewScript:
      "\"Whenever an entity has a real lifecycle—like an Order or CircuitBreaker—I replace scattered `switch(status)` blocks with the State pattern using Java 21 `sealed interface` and `record` states. Each state only carries the fields valid for that phase (like `trackingCode` on `Shipped`) and explicitly defines legal transitions.\"",
    interviewPitfalls: [
      "Over-engineering a simple boolean flag (`active = true/false`) into a 4-class State hierarchy.",
      "Confusing State with Strategy in an interview just because their UML diagrams look similar.",
    ],
    quickCheck: [
      {
        question: "What is the key conceptual difference between State and Strategy?",
        options: [
          "State uses inheritance while Strategy uses interfaces",
          "In Strategy the caller chooses an independent algorithm; in State the object transitions itself through lifecycle states that know valid successors",
          "Strategy can only be used once per JVM",
          "State cannot hold fields",
        ],
        correctIndex: 1,
        explanation:
          "Strategy models interchangeable algorithms; State models an object's internal lifecycle and legal transitions.",
      },
      {
        question: "What extra type-safety benefit do Java 21 sealed records bring to the State pattern?",
        options: [
          "They automatically persist states to PostgreSQL",
          "State-specific fields (like trackingCode on Shipped) only exist on states where they are valid, making illegal states unrepresentable",
          "They eliminate the need for constructors",
          "They make all transitions asynchronous",
        ],
        correctIndex: 1,
        explanation:
          "Instead of nullable fields on one monolithic Order class, each record state holds strictly the invariants valid for that state.",
      },
    ],
    linkedQuestionId: "dp-behavioral-strategy-state",
  },

  // ===================== 21. STRATEGY =====================
  {
    id: "lesson-dp-strategy",
    track: "design-patterns",
    level: "basic",
    category: "Behavioral",
    order: 21,
    title: "Strategy Pattern",
    subtitle: "Pluggable algorithms via composition, Java lambdas & Spring strategy registries",
    readMinutes: 7,
    summary:
      "Strategy defines a family of interchangeable algorithms, encapsulates each one behind a common interface, and lets the algorithm vary independently from the clients that use it.",
    learningObjectives: [
      "Replace growing `if/else` or `switch` algorithm branches with polymorphic Strategies.",
      "Use `@FunctionalInterface` lambdas and Spring `Map<String, Strategy>` injection cleanly.",
      "Choose between Strategy (composition) and Template Method (inheritance).",
    ],
    intuition: {
      title: "Choosing a Route in Google Maps",
      body: "Your destination stays the same, but you can switch routing algorithms on the fly—Fastest Car, Walking, Cycling, or Public Transit—without changing the map display itself.",
    },
    keyTakeaways: [
      "Strategy favors composition over inheritance and keeps the Context closed for modification when new algorithms are added.",
      "In Java 8–21, single-method Strategies are `@FunctionalInterface`s—letting simple strategies be passed inline as lambdas (`Comparator.comparing(...)`).",
      "In Spring Boot, inject `List<PricingStrategy>` or `Map<String, PricingStrategy>` so new `@Component` strategies register automatically with zero `switch` edits.",
    ],
    sections: [
      {
        heading: "1. Intent & Eliminating Conditional Branches",
        body: "Whenever you see a method branching on `if (type.equals(\"VIP\")) ... else if (type.equals(\"SEASONAL\")) ...`, extract a `Strategy` interface so each rule lives in its own focused unit-testable implementation.",
      },
      {
        heading: "2. Java 21 Functional Strategy & Registry",
        body: "Combine a `@FunctionalInterface` with a strategy map so both named policies and ad-hoc lambdas work seamlessly.",
        code: {
          language: "java",
          snippet: `import java.util.Map;

@FunctionalInterface
public interface ShippingCostStrategy {
  long calculateCents(double weightKg, double distanceKm);
}

public final class ShippingCalculator {
  private final Map<String, ShippingCostStrategy> strategies = Map.of(
      "STANDARD", (w, d) -> Math.round(500 + w * 120 + d * 5),
      "EXPRESS",  (w, d) -> Math.round(1500 + w * 250 + d * 15),
      "PRIME",    (w, d) -> 0L
  );

  public long quote(String tier, double weightKg, double distanceKm) {
    ShippingCostStrategy strategy = strategies.get(tier);
    if (strategy == null) {
      throw new IllegalArgumentException("Unsupported shipping tier: " + tier);
    }
    return strategy.calculateCents(weightKg, distanceKm);
  }

  // Also supports custom ad-hoc strategy lambdas directly
  public long quoteWith(ShippingCostStrategy custom, double weightKg, double distanceKm) {
    return custom.calculateCents(weightKg, distanceKm);
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage",
        body: "JDK: `java.util.Comparator<T>` passed to `List.sort()`, `ThreadPoolExecutor` `RejectedExecutionHandler`, and `java.util.function.Predicate<T>`. Spring: `Resource` loaders, `PasswordEncoder`, and `InstantiationStrategy`.",
        table: {
          caption: "Strategy vs Template Method",
          headers: ["Aspect", "Strategy", "Template Method"],
          rows: [
            ["Mechanism", "Composition (delegate to interface)", "Inheritance (override abstract/hook methods)"],
            ["Runtime Swapping", "Yes — swap strategy dynamically per call", "No — fixed at subclass instantiation"],
            ["Granularity", "Replaces an entire algorithm or callback step", "Fixes outer skeleton; subclasses fill in specific steps"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Strategy Registry", definition: "A Map<Key, Strategy> (often auto-wired by Spring) that resolves the right algorithm by key without switch statements." },
    ],
    interviewScript:
      "\"Strategy is my go-to pattern for eliminating growing `if/else` algorithm branches—like pricing, shipping, or auth providers. In modern Java, I model single-method strategies as `@FunctionalInterface`s and in Spring Boot I auto-wire a `Map<String, MyStrategy>` so adding a new policy is just adding one new `@Component` bean.\"",
    interviewPitfalls: [
      "Forgetting that callers must still understand how to pick the right strategy (solve via a clean registry or factory).",
      "Creating verbose boilerplate classes for trivial 1-line strategies that could be clean lambdas or enum constants.",
    ],
    quickCheck: [
      {
        question: "Which JDK interface passed to `List.sort()` is a classic example of the Strategy pattern?",
        options: [
          "java.util.Comparator",
          "java.lang.Cloneable",
          "java.io.Closeable",
          "java.util.RandomAccess",
        ],
        correctIndex: 0,
        explanation:
          "Comparator encapsulates the comparison algorithm independently from the sorting routine, allowing callers to swap ordering at runtime.",
      },
      {
        question: "How does Spring Boot let you add a new Strategy implementation without editing any existing `switch` statement?",
        options: [
          "By using static synchronized fields",
          "By injecting a `Map<String, Strategy>` or `List<Strategy>` of `@Component` beans and looking up by key",
          "By extending Object.clone()",
          "By disabling component scanning",
        ],
        correctIndex: 1,
        explanation:
          "Spring automatically collects all beans implementing the strategy interface into a Map or List, adhering cleanly to the Open/Closed Principle.",
      },
    ],
    linkedQuestionId: "dp-behavioral-strategy-state",
  },

  // ===================== 22. TEMPLATE METHOD =====================
  {
    id: "lesson-dp-template-method",
    track: "design-patterns",
    level: "basic",
    category: "Behavioral",
    order: 22,
    title: "Template Method Pattern",
    subtitle: "Locking down invariant algorithm skeletons while exposing safe subclass hooks",
    readMinutes: 7,
    summary:
      "Template Method defines the invariant skeleton of an algorithm in a base class (`final` method) and defers specific variable steps to subclasses via abstract methods or optional hooks—enforcing the Hollywood Principle ('Don't call us, we'll call you').",
    learningObjectives: [
      "Enforce strict multi-step invariants (open -> parse -> validate -> audit -> close) with a `final` template method.",
      "Distinguish required abstract steps from optional hook methods.",
      "Know when Spring modernized Template Method into Strategy + Callbacks (`JdbcTemplate`).",
    ],
    intuition: {
      title: "A Standardized Data-Import Pipeline",
      body: "Every file importer (CSV, JSON, Parquet) must open the file, parse records, validate schema, persist in a transaction, and emit metrics. Template Method locks down that exact sequence so no subclass can accidentally skip validation or metrics.",
    },
    keyTakeaways: [
      "Always declare the template method `final` so subclasses cannot reorder or bypass mandatory lifecycle steps.",
      "Provide optional hook methods (empty or default implementations) when only some subclasses need to customize a step.",
      "Prefer Strategy/callbacks over Template Method when you want runtime flexibility or want to avoid rigid class inheritance hierarchies.",
    ],
    sections: [
      {
        heading: "1. Intent & The Hollywood Principle",
        body: "Template Method inverts control: the parent class drives execution and invokes subclass methods at well-defined extension points. This eliminates duplicated boilerplate across sibling implementations.",
      },
      {
        heading: "2. Java 21 Template Method Implementation",
        body: "The `final run()` method guarantees metrics and validation always execute regardless of which concrete importer runs.",
        code: {
          language: "java",
          snippet: `import java.util.List;

public abstract class DataImportPipeline<T> {

  // Template Method — final so subclasses cannot alter the invariant sequence
  public final int executeImport(String rawPayload) {
    List<T> records = parse(rawPayload);
    List<T> valid = records.stream().filter(this::isValid).toList();
    onBeforePersist(valid); // Optional hook
    persist(valid);
    return valid.size();
  }

  // Required steps supplied by subclasses
  protected abstract List<T> parse(String rawPayload);
  protected abstract boolean isValid(T item);
  protected abstract void persist(List<T> validItems);

  // Optional hook with sensible default
  protected void onBeforePersist(List<T> validItems) {}
}

public final class CsvUserImporter extends DataImportPipeline<String> {
  @Override
  protected List<String> parse(String rawPayload) {
    return List.of(rawPayload.split(","));
  }

  @Override
  protected boolean isValid(String email) {
    return email != null && email.contains("@");
  }

  @Override
  protected void persist(List<String> validItems) {
    System.out.println("Saved " + validItems.size() + " users.");
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK / Spring Usage",
        body: "JDK: `AbstractList`, `AbstractMap`, `HttpServlet.service()` (calling `doGet()`, `doPost()`), and `InputStream.read(byte[], int, int)`. Spring: `AbstractApplicationContext.refresh()` is a classic Template Method, while `JdbcTemplate` / `TransactionTemplate` evolved the idea into **Template + Strategy Callbacks** to avoid forcing subclassing.",
        table: {
          caption: "Template Method (Inheritance) vs. Strategy Callbacks (Composition)",
          headers: ["Dimension", "Template Method (`abstract class`)", "Callback Template (`JdbcTemplate`)"],
          rows: [
            ["Coupling", "Compile-time inheritance hierarchy", "Runtime functional lambda / composition"],
            ["Invariant Control", "`final` template method locks step order", "Helper method locks resource open/close around lambda"],
            ["Best Fit", "Framework base classes (`HttpServlet`, `AbstractList`)", "Modern Java 21 / Spring services avoiding subclass bloat"],
          ],
        },
        callout: {
          type: "tip",
          title: "Modern Java Alternative: Callback Templates",
          body: "Instead of forcing every caller to create a subclass, you can pass functional callbacks (`Supplier<T>`, `Consumer<T>`) into a `final` template helper—just like Spring's `TransactionTemplate.execute(status -> ...)`.",
        },
      },
    ],
    glossary: [
      { term: "Hollywood Principle", definition: "Inversion of control where the framework/superclass calls subclass hooks ('Don't call us, we'll call you')." },
      { term: "Hook Method", definition: "A non-abstract method with a default/empty body in a template class that subclasses may optionally override." },
    ],
    interviewScript:
      "\"I use Template Method when several implementations share an invariant lifecycle—like parse, validate, persist, and audit—and I mark the template method `final` so subclasses can't accidentally skip critical steps. When callers need to vary steps without inheritance coupling, I modernize it into a callback-based template like Spring's `JdbcTemplate`.\"",
    interviewPitfalls: [
      "Forgetting `final` on the template method, allowing subclasses to break core lifecycle invariants.",
      "Creating deep 4-level Template Method inheritance hierarchies that violate the Liskov Substitution Principle.",
    ],
    quickCheck: [
      {
        question: "Why should the template method in the base class normally be declared `final`?",
        options: [
          "To make it accessible from other packages",
          "To guarantee subclasses cannot override and break the invariant step sequence",
          "Because abstract classes require all methods to be final",
          "To enable reflection",
        ],
        correctIndex: 1,
        explanation:
          "Marking the template method final preserves the fixed algorithm skeleton while restricting customization strictly to the intended abstract/hook methods.",
      },
      {
        question: "How did Spring's `JdbcTemplate` and `TransactionTemplate` modernize the classic GoF Template Method?",
        options: [
          "By making every query a new subclass of JdbcTemplate",
          "By replacing subclass overrides with functional callback parameters (Strategy), avoiding inheritance boilerplate",
          "By removing exception handling",
          "By using Object.clone()",
        ],
        correctIndex: 1,
        explanation:
          "Passing callbacks/lambdas like RowMapper or TransactionCallback gives the same invariant resource lifecycle without forcing inheritance.",
      },
    ],
    linkedQuestionId: "dp-behavioral-strategy-state",
  },

  // ===================== 23. VISITOR =====================
  {
    id: "lesson-dp-visitor",
    track: "design-patterns",
    level: "advanced",
    category: "Behavioral",
    order: 23,
    title: "Visitor Pattern",
    subtitle: "Double dispatch for adding operations over stable hierarchies — & Java 21 sealed pattern matching",
    readMinutes: 9,
    summary:
      "Visitor separates algorithms (export, type-check, pricing, lint) from the object structures they operate on using Double Dispatch—making it easy to add new operations without modifying element classes. In Java 21, sealed interfaces + exhaustive switch pattern matching offer a modern, zero-boilerplate alternative.",
    learningObjectives: [
      "Explain single dispatch vs double dispatch (`element.accept(visitor)` -> `visitor.visit(this)`).",
      "Articulate the Expression Problem trade-off (adding new types vs adding new operations).",
      "Compare classic GoF Visitor against Java 21 `sealed interface` + exhaustive `switch` pattern matching.",
    ],
    intuition: {
      title: "Different Inspectors Visiting the Same Building",
      body: "A city block has stable building types (Residential, Factory, Hospital). Rather than forcing every building class to implement `calculateFireInsurance()`, `runSafetyAudit()`, and `estimateSolarOutput()`, you send specialized Inspectors (Visitors) who know how to inspect each building type.",
    },
    keyTakeaways: [
      "Java method overloading is resolved at compile time (static dispatch), while method overriding is resolved at runtime (single dispatch)—classic Visitor uses `accept(v)` + `v.visit(this)` to achieve **Double Dispatch**.",
      "The Expression Problem: standard OOP makes adding new element types easy; Visitor makes adding new operations easy (at the cost of updating all Visitors whenever a new element type is added).",
      "In Java 21, when the element hierarchy is closed (`sealed interface` + `record`), exhaustive `switch` pattern matching gives the exact same compile-time safety as Visitor with half the boilerplate.",
    ],
    sections: [
      {
        heading: "1. Intent, Double Dispatch & The Expression Problem",
        body: "Use Visitor when your element hierarchy is stable (e.g., AST nodes, document blocks, financial instruments) and you frequently add new cross-cutting operations (JSON export, XML export, tax calculation, validation).",
      },
      {
        heading: "2. Classic Double-Dispatch Visitor vs Java 21 Pattern Matching",
        body: "Below are both the classic GoF Double-Dispatch Visitor and the modern Java 21 `sealed` exhaustive `switch` equivalent side by side.",
        code: {
          language: "java",
          snippet: `// Closed hierarchy of elements
public sealed interface Shape permits Circle, Rectangle {
  <R> R accept(ShapeVisitor<R> visitor);
}

public record Circle(double radius) implements Shape {
  @Override public <R> R accept(ShapeVisitor<R> v) { return v.visitCircle(this); }
}

public record Rectangle(double width, double height) implements Shape {
  @Override public <R> R accept(ShapeVisitor<R> v) { return v.visitRectangle(this); }
}

// 1) Classic GoF Visitor (Double Dispatch)
public interface ShapeVisitor<R> {
  R visitCircle(Circle c);
  R visitRectangle(Rectangle r);
}

public final class AreaVisitor implements ShapeVisitor<Double> {
  @Override public Double visitCircle(Circle c) { return Math.PI * c.radius() * c.radius(); }
  @Override public Double visitRectangle(Rectangle r) { return r.width() * r.height(); }
}

// 2) Modern Java 21 Alternative: Exhaustive Sealed Pattern Matching (zero accept() boilerplate!)
public final class ShapeOperations {
  public static String toSvg(Shape shape) {
    return switch (shape) {
      case Circle(double r) -> "<circle r=\\"" + r + "\\"/>";
      case Rectangle(double w, double h) -> "<rect width=\\"" + w + "\\" height=\\"" + h + "\\"/>";
      // Compiler verifies exhaustiveness — adding Triangle fails compilation until handled!
    };
  }
}`,
        },
      },
      {
        heading: "3. Real-World JDK Usage & Trade-Offs",
        body: "In the JDK, `java.nio.file.FileVisitor` (`Files.walkFileTree`), `javax.lang.model.element.ElementVisitor` (annotation processors), and ASM bytecode `ClassVisitor` are major real-world Visitors.",
        table: {
          caption: "Classic Visitor vs Java 21 Sealed Pattern Matching",
          headers: ["Criterion", "Classic GoF Visitor", "Java 21 Sealed + Switch"],
          rows: [
            ["Boilerplate", "High (accept() on every element + Visitor interface)", "Minimal (no accept() methods needed)"],
            ["Compile-Time Exhaustiveness", "Yes (every Visitor must implement all visitX methods)", "Yes (switch over sealed type fails build if a case is missing)"],
            ["Adding New Element Type", "Hard (breaks every existing Visitor)", "Hard (breaks every exhaustive switch)"],
            ["Best Fit", "Pre-Java 21 codebases, stateful/plugin visitors (ASM)", "Modern Java 21+ closed domain models & ASTs"],
          ],
        },
      },
    ],
    glossary: [
      { term: "Double Dispatch", definition: "Dispatching a call based on the runtime types of TWO objects (both the element and the visitor)." },
      { term: "Expression Problem", definition: "The fundamental trade-off between easily adding new data types (OOP) vs easily adding new operations (Visitor/FP)." },
    ],
    interviewScript:
      "\"Visitor solves the operation-extensibility side of the Expression Problem via double dispatch—`element.accept(visitor)` invokes `visitor.visit(this)` so new operations don't bloat stable element classes. In Java 21, when the hierarchy is closed, I point out that `sealed interface` + records + exhaustive `switch` pattern matching achieves the exact same compile-time safety without `accept()` boilerplate.\"",
    interviewPitfalls: [
      "Using Visitor on a volatile hierarchy where new element subclasses are added frequently (forces editing every Visitor class).",
      "Forgetting to mention Java 21 sealed interfaces and exhaustive pattern matching in a modern Java interview.",
    ],
    quickCheck: [
      {
        question: "Why does classic Visitor require `element.accept(visitor)` calling `visitor.visit(this)` in Java?",
        options: [
          "To make the call thread-safe",
          "Because Java resolves overloaded method parameters statically at compile time; calling accept() first resolves the element's runtime type (Double Dispatch)",
          "Because interfaces cannot accept parameters",
          "To trigger Garbage Collection",
        ],
        correctIndex: 1,
        explanation:
          "Java only has single dynamic dispatch on the receiver. Invoking accept() resolves the element's runtime type, and inside accept(), `this` has the exact concrete compile-time type for calling visit(this).",
      },
      {
        question: "What modern Java 21 feature combination often replaces classic Visitor for closed hierarchies?",
        options: [
          "Object.clone() and Serializable",
          "sealed interfaces + records + exhaustive switch pattern matching",
          "Vector and Hashtable",
          "java.util.Observer and Observable",
        ],
        correctIndex: 1,
        explanation:
          "Exhaustive switch expressions over sealed hierarchies give compile-time coverage checks without needing accept()/visit() double-dispatch boilerplate.",
      },
    ],
    linkedQuestionId: "dp-behavioral-visitor-interpreter",
  },
];
