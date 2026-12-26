import type { Lesson, LessonCodeTab, LessonReference } from "../lessons";
import { DESIGN_PATTERNS_BEHAVIORAL_LESSONS } from "./designPatternsBehavioral";
import { DESIGN_PATTERNS_CREATIONAL_LESSONS } from "./designPatternsCreational";
import { DESIGN_PATTERNS_STRUCTURAL_LESSONS } from "./designPatternsStructural";

const PATTERN_SLUGS: Record<string, { slug: string; filename: string; secondaryRef: LessonReference }> = {
  "lesson-dp-singleton": {
    slug: "singleton",
    filename: "SingletonPatterns.java",
    secondaryRef: { label: "Effective Java — Item 3: Enum Singleton", url: "https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9" },
  },
  "lesson-dp-factory-method": {
    slug: "factory-method",
    filename: "NotificationFactoryMethod.java",
    secondaryRef: { label: "Spring Framework — FactoryBean & BeanFactory", url: "https://docs.spring.io/spring-framework/reference/core/beans/factory-nature.html" },
  },
  "lesson-dp-abstract-factory": {
    slug: "abstract-factory",
    filename: "CloudInfraAbstractFactory.java",
    secondaryRef: { label: "Java SE 21 — DocumentBuilderFactory", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/javax/xml/parsers/DocumentBuilderFactory.html" },
  },
  "lesson-dp-builder": {
    slug: "builder",
    filename: "HttpRequestBuilder.java",
    secondaryRef: { label: "Java SE 21 — HttpRequest.Builder", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.net.http/java/net/http/HttpRequest.Builder.html" },
  },
  "lesson-dp-prototype": {
    slug: "prototype",
    filename: "DeepCopyPrototype.java",
    secondaryRef: { label: "Java SE 21 — Copy Constructors vs. Cloneable", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Cloneable.html" },
  },
  "lesson-dp-adapter": {
    slug: "adapter",
    filename: "LegacyPaymentAdapter.java",
    secondaryRef: { label: "Java SE 21 — InputStreamReader Adapter", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/InputStreamReader.html" },
  },
  "lesson-dp-bridge": {
    slug: "bridge",
    filename: "NotificationChannelBridge.java",
    secondaryRef: { label: "Java SE 21 — JDBC DriverManager Bridge", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/DriverManager.html" },
  },
  "lesson-dp-composite": {
    slug: "composite",
    filename: "PricingCompositeTree.java",
    secondaryRef: { label: "Java SE 21 — Sealed Interfaces (JEP 409)", url: "https://openjdk.org/jeps/409" },
  },
  "lesson-dp-decorator": {
    slug: "decorator",
    filename: "DataSourceDecoratorPipeline.java",
    secondaryRef: { label: "Java SE 21 — BufferedInputStream Decorator", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/BufferedInputStream.html" },
  },
  "lesson-dp-facade": {
    slug: "facade",
    filename: "CheckoutFacade.java",
    secondaryRef: { label: "Spring Framework — JdbcTemplate Facade", url: "https://docs.spring.io/spring-framework/reference/data-access/jdbc/core.html" },
  },
  "lesson-dp-flyweight": {
    slug: "flyweight",
    filename: "GlyphFlyweightFactory.java",
    secondaryRef: { label: "Java SE 21 — Integer.valueOf() Flyweight Cache", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#valueOf(int)" },
  },
  "lesson-dp-proxy": {
    slug: "proxy",
    filename: "ProtectionProxyService.java",
    secondaryRef: { label: "Spring Framework — Understanding AOP Proxies", url: "https://docs.spring.io/spring-framework/reference/core/aop/proxying.html" },
  },
  "lesson-dp-chain-of-responsibility": {
    slug: "chain-of-responsibility",
    filename: "RequestValidationChain.java",
    secondaryRef: { label: "Spring Security — SecurityFilterChain Architecture", url: "https://docs.spring.io/spring-security/reference/servlet/architecture.html" },
  },
  "lesson-dp-command": {
    slug: "command",
    filename: "UndoableCommandManager.java",
    secondaryRef: { label: "Java SE 21 — Runnable & Callable Commands", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Callable.html" },
  },
  "lesson-dp-interpreter": {
    slug: "interpreter",
    filename: "FeatureFlagAstInterpreter.java",
    secondaryRef: { label: "Spring Framework — SpEL Expression Language", url: "https://docs.spring.io/spring-framework/reference/core/expressions.html" },
  },
  "lesson-dp-iterator": {
    slug: "iterator",
    filename: "PaginatedApiIterator.java",
    secondaryRef: { label: "Java SE 21 — Iterator & Spliterator API", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Iterator.html" },
  },
  "lesson-dp-mediator": {
    slug: "mediator",
    filename: "AirTrafficMediator.java",
    secondaryRef: { label: "Spring Framework — ApplicationEventPublisher", url: "https://docs.spring.io/spring-framework/reference/core/beans/context-introduction.html#context-functionality-events" },
  },
  "lesson-dp-memento": {
    slug: "memento",
    filename: "OpaqueEditorMemento.java",
    secondaryRef: { label: "Java SE 21 — Immutable Records (JEP 395)", url: "https://openjdk.org/jeps/395" },
  },
  "lesson-dp-observer": {
    slug: "observer",
    filename: "TypedEventBusObserver.java",
    secondaryRef: { label: "Spring Framework — @TransactionalEventListener", url: "https://docs.spring.io/spring-framework/reference/data-access/transaction/event.html" },
  },
  "lesson-dp-state": {
    slug: "state",
    filename: "OrderStateMachine.java",
    secondaryRef: { label: "Java SE 21 — Pattern Matching for switch (JEP 441)", url: "https://openjdk.org/jeps/441" },
  },
  "lesson-dp-strategy": {
    slug: "strategy",
    filename: "PricingStrategyRegistry.java",
    secondaryRef: { label: "Java SE 21 — Comparator Functional Strategy", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html" },
  },
  "lesson-dp-template-method": {
    slug: "template-method",
    filename: "DataImportTemplate.java",
    secondaryRef: { label: "Spring Framework — TransactionTemplate Callback", url: "https://docs.spring.io/spring-framework/reference/data-access/transaction/programmatic.html" },
  },
  "lesson-dp-visitor": {
    slug: "visitor",
    filename: "TaxDocumentVisitor.java",
    secondaryRef: { label: "Java SE 21 — FileVisitor & Exhaustive Switch", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/FileVisitor.html" },
  },
};

// Concise "Before (Anti-Pattern)" tabs paired with the existing Java 21 Pattern implementations
const BEFORE_ANTI_PATTERNS: Record<string, Omit<LessonCodeTab, "variant">> = {
  "lesson-dp-factory-method": {
    label: "Before: Coupled new() Switch",
    language: "java",
    title: "CoupledNotificationSender.java",
    snippet: `// ANTI-PATTERN: Caller hardcodes every concrete subclass (violates Open/Closed)
public void notifyUser(String channel, String msg) {
  if ("EMAIL".equals(channel)) {
    new SmtpEmailSender(smtpHost, port).send(msg);
  } else if ("SMS".equals(channel)) {
    new TwilioSmsSender(apiKey).send(msg);
  } else if ("SLACK".equals(channel)) {
    new SlackWebhookSender(url).send(msg);
  }
  // Adding Push notifications forces editing & retesting this core caller!
}`,
  },
  "lesson-dp-builder": {
    label: "Before: Telescoping Constructor",
    language: "java",
    title: "TelescopingHttpRequest.java",
    snippet: `// ANTI-PATTERN: Unreadable positional booleans/nulls & half-constructed mutable state
HttpRequest req = new HttpRequest(
    "https://api.acme.com/v1/orders", "POST", null, 3000, 5000, true, false, 3, null);
// Which 'true' is followRedirects vs. compressBody? Easy to swap silently!`,
  },
  "lesson-dp-adapter": {
    label: "Before: Vendor SDK Leaking Everywhere",
    language: "java",
    title: "LeakedVendorCheckout.java",
    snippet: `// ANTI-PATTERN: Legacy XML/third-party types leak across all business services
public void charge(Order order) {
  LegacyBankXmlClient bank = new LegacyBankXmlClient();
  // Every caller must format cents->dollars strings and parse proprietary XML codes!
  String xmlResp = bank.submitWireTx(order.id(), String.valueOf(order.cents() / 100.0));
  if (!xmlResp.contains("<RC>00</RC>")) throw new RuntimeException(xmlResp);
}`,
  },
  "lesson-dp-decorator": {
    label: "Before: Subclass Explosion",
    language: "java",
    title: "SubclassExplosion.java",
    snippet: `// ANTI-PATTERN: Combinatorial inheritance explosion (2^N subclasses!)
class CachedDataSource extends SqlDataSource { ... }
class TimedCachedDataSource extends CachedDataSource { ... }
class RetryingTimedCachedDataSource extends TimedCachedDataSource { ... }
class EncryptedRetryingTimedCachedDataSource extends RetryingTimedCachedDataSource { ... }`,
  },
  "lesson-dp-proxy": {
    label: "Before: Cross-Cutting Auth Mixed In",
    language: "java",
    title: "TangledDocumentService.java",
    snippet: `// ANTI-PATTERN: Security, audit logging, and caching tangled into domain logic
public byte[] readDocument(User caller, String docId) {
  if (!caller.hasRole("ADMIN")) throw new AccessDeniedException();
  auditLog.record(caller.id(), docId);
  return cache.computeIfAbsent(docId, id -> s3.download(id)); // Violates SRP!
}`,
  },
  "lesson-dp-facade": {
    label: "Before: Controller Orchestrating 6 Subsystems",
    language: "java",
    title: "ChattyCheckoutController.java",
    snippet: `// ANTI-PATTERN: Every caller duplicates 6-step orchestration & error cleanup
inventoryClient.reserve(req.sku(), req.qty());
fraudEngine.score(req.userId(), req.ip());
taxCalculator.compute(req.address(), req.subtotal());
paymentGateway.authorize(req.cardToken(), total);
ledgerService.recordHold(req.orderId(), total);
emailService.sendReceipt(req.email());`,
  },
  "lesson-dp-chain-of-responsibility": {
    label: "Before: Monolithic Validation Method",
    language: "java",
    title: "GiantFilterMethod.java",
    snippet: `// ANTI-PATTERN: Rigid nested if/else pipeline impossible to reorder or test per rule
public Response handle(Request req) {
  if (!rateLimiter.allow(req.ip())) return Response.status(429);
  if (!jwtValidator.valid(req.token())) return Response.status(401);
  if (!schemaValidator.valid(req.body())) return Response.status(400);
  if (fraudDetector.isSuspicious(req)) return Response.status(403);
  return controller.execute(req);
}`,
  },
  "lesson-dp-command": {
    label: "Before: Direct Mutation (No Undo / Queue)",
    language: "java",
    title: "UnrecoverableEditor.java",
    snippet: `// ANTI-PATTERN: UI directly mutates document — impossible to undo, audit, or queue
editor.deleteRange(10, 45);
editor.insertText(10, "new copy");
// User hits Ctrl+Z -> previous deleted text is gone forever!`,
  },
  "lesson-dp-observer": {
    label: "Before: Tightly Coupled Post-Order Calls",
    language: "java",
    title: "CoupledOrderService.java",
    snippet: `// ANTI-PATTERN: Core OrderService imports every downstream analytics/email team
public Order complete(Order order) {
  orderRepo.save(order);
  emailService.sendConfirmation(order);     // Email outage breaks checkout!
  loyaltyService.addPoints(order);          // Tight coupling to 4+ teams
  warehouseClient.notifyPick(order);
  return order;
}`,
  },
  "lesson-dp-state": {
    label: "Before: Fragile Status Flag Conditionals",
    language: "java",
    title: "StatusSwitchOrder.java",
    snippet: `// ANTI-PATTERN: Every method repeats switch(status); easy to allow illegal transitions
public void ship() {
  if (status.equals("PAID")) { status = "SHIPPED"; }
  else if (status.equals("CANCELLED")) { throw new IllegalStateException(); }
  // Forgot "REFUNDED" or "DRAFT" -> silently ships unpaid or refunded orders!
}`,
  },
  "lesson-dp-strategy": {
    label: "Before: Growing Discount if/else Tree",
    language: "java",
    title: "ConditionalPricing.java",
    snippet: `// ANTI-PATTERN: Adding Black Friday or VIP tier forces editing core checkout math
public Money price(Cart cart, String promoType) {
  if ("VIP".equals(promoType)) return cart.total().multiply(0.80);
  else if ("COUPON_10".equals(promoType)) return cart.total().minus(Money.usd(10));
  else if ("BULK".equals(promoType) && cart.qty() >= 5) return cart.total().multiply(0.85);
  return cart.total();
}`,
  },
  "lesson-dp-visitor": {
    label: "Before: instanceof Cast Cascade",
    language: "java",
    title: "InstanceofTaxExporter.java",
    snippet: `// ANTI-PATTERN: Pollutes domain nodes or relies on fragile instanceof chains
public BigDecimal computeTax(Object item) {
  if (item instanceof DigitalGood d) return d.price().multiply(BigDecimal.ZERO);
  else if (item instanceof PhysicalGood p) return p.price().multiply(new BigDecimal("0.08"));
  // Adding a new GiftCard item compiles silently and crashes at runtime!
  throw new IllegalArgumentException("Unknown item: " + item);
}`,
  },
};

function enrichPatternLesson(lesson: Lesson): Lesson {
  const meta = PATTERN_SLUGS[lesson.id];
  if (!meta) return lesson;

  const beforeTab = BEFORE_ANTI_PATTERNS[lesson.id];
  const sections = lesson.sections.map((sec) => {
    if (!sec.code) return sec;
    const titledCode = {
      ...sec.code,
      title: sec.code.title || meta.filename,
    };
    if (beforeTab && !sec.codeTabs) {
      return {
        ...sec,
        code: undefined,
        codeTabs: [
          {
            label: "After: Java 21 Pattern",
            language: titledCode.language,
            title: titledCode.title,
            variant: "production" as const,
            snippet: titledCode.snippet,
          },
          {
            ...beforeTab,
            variant: "anti-pattern" as const,
          },
        ],
      };
    }
    return { ...sec, code: titledCode };
  });

  const references: LessonReference[] =
    lesson.references && lesson.references.length > 0
      ? lesson.references
      : [
          {
            label: `Refactoring.Guru — ${lesson.title}`,
            url: `https://refactoring.guru/design-patterns/${meta.slug}`,
          },
          meta.secondaryRef,
        ];

  return {
    ...lesson,
    sections,
    references,
  };
}

export const DESIGN_PATTERNS_LESSONS: Lesson[] = [
  ...DESIGN_PATTERNS_CREATIONAL_LESSONS,
  ...DESIGN_PATTERNS_STRUCTURAL_LESSONS,
  ...DESIGN_PATTERNS_BEHAVIORAL_LESSONS,
].map(enrichPatternLesson);
