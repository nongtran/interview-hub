import type { LessonDiagramSpec } from "../LessonDiagram";

export const JAVA_SPRING_DIAGRAMS: LessonDiagramSpec[] = [
  // 1. JVM Memory Model, String Pool & HashMap Internals
  {
    id: "lesson-js-basic-jvm-hashmap",
    badge: "JVM • Stack / Heap / HashMap",
    accent: "emerald",
    eyebrowPrefix: "Java Blueprint",
    title: "JVM Thread Stack vs. Shared Heap, String Pool & HashMap Treeification",
    caption:
      "References live on private thread stacks while objects and the String Pool live on the shared Heap. HashMap spreads bits via h ^ (h >>> 16) and treeifies colliding buckets into Red-Black Trees at bin >= 8 & capacity >= 64.",
    viewBox: "0 0 760 310",
    render: (m) => (
      <g>
        {/* Thread Stack */}
        <rect x="16" y="18" width="170" height="142" rx="10" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="101" y="38" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          THREAD STACK (PRIVATE)
        </text>
        <rect x="28" y="48" width="146" height="30" rx="6" fill="#172554" stroke="#38bdf8" strokeWidth="1" />
        <text x="101" y="67" textAnchor="middle" fill="#e0f2fe" fontSize="9.5" fontFamily="monospace">
          int count = 42 (primitive)
        </text>
        <rect x="28" y="84" width="146" height="30" rx="6" fill="#172554" stroke="#34d399" strokeWidth="1" />
        <text x="101" y="103" textAnchor="middle" fill="#d1fae5" fontSize="9.5" fontFamily="monospace">
          keyRef → 0x7F10 (copy)
        </text>
        <rect x="28" y="120" width="146" height="30" rx="6" fill="#172554" stroke="#fbbf24" strokeWidth="1" />
        <text x="101" y="139" textAnchor="middle" fill="#fef3c7" fontSize="9.5" fontFamily="monospace">
          strRef → 0x4A02 (intern)
        </text>

        {/* Arrows to Heap */}
        <line x1="186" y1="99" x2="226" y2="68" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />
        <line x1="186" y1="135" x2="226" y2="128" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />

        {/* Shared Heap */}
        <rect x="230" y="18" width="330" height="142" rx="10" fill="#0c241d" stroke="#34d399" strokeWidth="1.6" />
        <text x="395" y="38" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          SHARED JVM HEAP (GC MANAGED)
        </text>
        <rect x="244" y="48" width="302" height="44" rx="7" fill="#064e3b" stroke="#34d399" strokeWidth="1.2" />
        <text x="395" y="66" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontWeight="700">
          AccountKey(&quot;acme&quot;, 42L) — Immutable Record
        </text>
        <text x="395" y="82" textAnchor="middle" fill="#a7f3d0" fontSize="8.8" fontFamily="monospace">
          final fields → stable hashCode() → safe in HashMap
        </text>
        <rect x="244" y="102" width="302" height="46" rx="7" fill="#231707" stroke="#fbbf24" strokeWidth="1.2" />
        <text x="395" y="121" textAnchor="middle" fill="#fef3c7" fontSize="10" fontWeight="700">
          String Constant Pool (Deduplicated Literals)
        </text>
        <text x="395" y="137" textAnchor="middle" fill="#fcd34d" fontSize="8.8" fontFamily="monospace">
          &quot;acme&quot; == &quot;acme&quot; (true) • immutable &amp; hash cached
        </text>

        {/* Metaspace */}
        <rect x="576" y="18" width="168" height="142" rx="10" fill="#1e1338" stroke="#a78bfa" strokeWidth="1.6" />
        <text x="660" y="38" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="800" fontFamily="monospace">
          METASPACE (NATIVE)
        </text>
        <text x="660" y="68" textAnchor="middle" fill="#ede9fe" fontSize="9.8" fontWeight="700">
          Class Metadata
        </text>
        <text x="660" y="86" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Bytecode &amp; vtables
        </text>
        <text x="660" y="106" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Runtime Constant Pool
        </text>
        <text x="660" y="134" textAnchor="middle" fill="#f9a8d4" fontSize="8.5" fontFamily="monospace">
          Outside -Xmx Heap!
        </text>

        {/* Bottom Panel: HashMap Internals */}
        <rect x="16" y="176" width="728" height="118" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
        <text x="32" y="196" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          JAVA 8+ HASHMAP: h = key.hashCode() ^ (h &gt;&gt;&gt; 16) → bucket = (n - 1) &amp; h
        </text>

        {[0, 1, 2, 3].map((idx) => (
          <g key={idx}>
            <rect x={32 + idx * 54} y="210" width="46" height="34" rx="6" fill={idx === 2 ? "#1e1b4b" : "#1e293b"} stroke={idx === 2 ? "#a78bfa" : "#475569"} strokeWidth="1.3" />
            <text x={55 + idx * 54} y="231" textAnchor="middle" fill="#f8fafc" fontSize="10" fontFamily="monospace">
              [{idx}]
            </text>
          </g>
        ))}

        <line x1="186" y1="227" x2="262" y2="227" stroke="#a78bfa" strokeWidth="1.7" markerEnd={m.violet} />

        {/* Linked List -> Treeify */}
        <rect x="266" y="207" width="196" height="44" rx="8" fill="#171d38" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="364" y="225" textAnchor="middle" fill="#7dd3fc" fontSize="9.8" fontWeight="800">
          Collision Chain (&lt; 8 nodes)
        </text>
        <text x="364" y="241" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
          Node → Node → Node • O(n)
        </text>

        <line x1="462" y1="229" x2="510" y2="229" stroke="#34d399" strokeWidth="1.8" markerEnd={m.green} />
        <text x="486" y="220" textAnchor="middle" fill="#6ee7b7" fontSize="8" fontFamily="monospace">
          &gt;=8
        </text>

        <rect x="514" y="207" width="214" height="44" rx="8" fill="#0d2320" stroke="#34d399" strokeWidth="1.5" />
        <text x="621" y="225" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          Red-Black Tree (cap &gt;= 64)
        </text>
        <text x="621" y="241" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
          TreeNode balanced • O(log n)
        </text>

        <text x="380" y="278" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="700" fontFamily="monospace">
          Resize triggers at size &gt; capacity × 0.75 • Pre-size via HashMap.newHashMap(expectedSize)
        </text>
      </g>
    ),
  },

  // 2. Spring IoC & Bean Lifecycle
  {
    id: "lesson-js-basic-spring-ioc",
    badge: "Spring Core • Bean Lifecycle",
    accent: "emerald",
    eyebrowPrefix: "Spring Blueprint",
    title: "Spring ApplicationContext Bean Lifecycle & AOP Proxy Wrapping",
    caption:
      "AOP proxies (@Transactional, @Async, @Cacheable) are wrapped during BeanPostProcessor.postProcessAfterInitialization()—AFTER @PostConstruct runs. Inject ObjectProvider<T> to obtain fresh Prototype beans inside Singletons.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Top Row: Lifecycle Pipeline */}
        {[
          { x: 16, w: 112, t: "1. Scan", s: "BeanDefinition", c: "#38bdf8", bg: "#0e2238" },
          { x: 146, w: 122, t: "2. Instantiate", s: "Constructor DI", c: "#34d399", bg: "#0c2620" },
          { x: 286, w: 126, t: "3. Before-Init", s: "Aware + BPP", c: "#fbbf24", bg: "#211a0c" },
          { x: 430, w: 126, t: "4. @PostConstruct", s: "Raw Target Bean", c: "#f472b6", bg: "#261224" },
          { x: 574, w: 170, t: "5. After-Init (AOP)", s: "CGLIB Proxy Wrap!", c: "#a78bfa", bg: "#1c1338" },
        ].map((b, i) => (
          <g key={i}>
            <rect x={b.x} y="24" width={b.w} height="68" rx="9" fill={b.bg} stroke={b.c} strokeWidth="1.6" />
            <text x={b.x + b.w / 2} y="49" textAnchor="middle" fill={b.c} fontSize="10" fontWeight="800">
              {b.t}
            </text>
            <text x={b.x + b.w / 2} y="69" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace">
              {b.s}
            </text>
          </g>
        ))}

        <line x1="128" y1="58" x2="144" y2="58" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />
        <line x1="268" y1="58" x2="284" y2="58" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />
        <line x1="412" y1="58" x2="428" y2="58" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />
        <line x1="556" y1="58" x2="572" y2="58" stroke="#a78bfa" strokeWidth="1.6" markerEnd={m.violet} />

        {/* Note under step 4 -> 5 */}
        <text x="493" y="109" textAnchor="middle" fill="#fda4af" fontSize="8.8" fontWeight="700" fontFamily="monospace">
          ⚠ @Transactional does NOT intercept @PostConstruct!
        </text>

        {/* Bottom Left: Singleton + ObjectProvider<Prototype> */}
        <rect x="16" y="132" width="356" height="154" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
        <text x="32" y="153" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          SCOPE BRIDGE: SINGLETON → PROTOTYPE
        </text>
        <rect x="32" y="168" width="136" height="58" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.3" />
        <text x="100" y="191" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontWeight="700">
          ReportService
        </text>
        <text x="100" y="209" textAnchor="middle" fill="#a7f3d0" fontSize="8.5" fontFamily="monospace">
          @Service (Singleton)
        </text>

        <line x1="168" y1="197" x2="206" y2="197" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="210" y="164" width="148" height="66" rx="8" fill="#171d38" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="284" y="185" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          ObjectProvider&lt;T&gt;
        </text>
        <text x="284" y="202" textAnchor="middle" fill="#e2e8f0" fontSize="8.8">
          .getObject() per call
        </text>
        <text x="284" y="218" textAnchor="middle" fill="#94a3b8" fontSize="8.4">
          → Fresh ExportContext
        </text>

        <text x="194" y="264" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">
          Direct Prototype injection freezes 1 shared instance forever!
        </text>

        {/* Bottom Right: Clean REST Boundary */}
        <rect x="388" y="132" width="356" height="154" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="404" y="153" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          CLEAN REST BOUNDARY &amp; RFC 9457 ERRORS
        </text>
        <rect x="404" y="170" width="96" height="54" rx="7" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="452" y="193" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontWeight="700">
          Controller
        </text>
        <text x="452" y="209" textAnchor="middle" fill="#7dd3fc" fontSize="8.4" fontFamily="monospace">
          Record DTO
        </text>

        <line x1="500" y1="197" x2="526" y2="197" stroke="#38bdf8" strokeWidth="1.5" markerEnd={m.sky} />

        <rect x="530" y="170" width="92" height="54" rx="7" fill="#1e293b" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="576" y="193" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontWeight="700">
          @Service
        </text>
        <text x="576" y="209" textAnchor="middle" fill="#c4b5fd" fontSize="8.4" fontFamily="monospace">
          Mapper
        </text>

        <line x1="622" y1="197" x2="646" y2="197" stroke="#a78bfa" strokeWidth="1.5" markerEnd={m.violet} />

        <rect x="650" y="170" width="80" height="54" rx="7" fill="#211226" stroke="#f472b6" strokeWidth="1.2" />
        <text x="690" y="193" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontWeight="700">
          JPA Entity
        </text>
        <text x="690" y="209" textAnchor="middle" fill="#f9a8d4" fontSize="8.4" fontFamily="monospace">
          DB Only
        </text>

        <rect x="404" y="238" width="326" height="34" rx="7" fill="#260b14" stroke="#f472b6" strokeWidth="1.2" />
        <text x="567" y="259" textAnchor="middle" fill="#fda4af" fontSize="9" fontWeight="700" fontFamily="monospace">
          @RestControllerAdvice → RFC 9457 ProblemDetail JSON
        </text>
      </g>
    ),
  },

  // 3. Spring AOP Proxy vs Self-Invocation
  {
    id: "lesson-js-int-tx-jpa",
    badge: "Spring AOP • @Transactional",
    accent: "violet",
    eyebrowPrefix: "Spring Blueprint",
    title: "Spring CGLIB Proxy Interception vs. Self-Invocation Bypass",
    caption:
      "External callers enter through the Spring CGLIB proxy so TransactionInterceptor opens/commits transactions. Calling this.chargeSingle() inside the same bean bypasses the proxy completely.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top Track: BROKEN SELF-INVOCATION */}
        <rect x="16" y="18" width="728" height="120" rx="10" fill="#1e0c14" stroke="#fb7185" strokeWidth="1.5" />
        <text x="32" y="38" fill="#fda4af" fontSize="10" fontWeight="800" fontFamily="monospace">
          ❌ ANTI-PATTERN: INTERNAL this.chargeSingle() BYPASSES PROXY
        </text>

        <rect x="32" y="54" width="110" height="62" rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
        <text x="87" y="81" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          Caller
        </text>
        <text x="87" y="97" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
          Controller
        </text>

        <line x1="142" y1="85" x2="184" y2="85" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        <rect x="188" y="54" width="146" height="62" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="261" y="79" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="800">
          CGLIB Proxy
        </text>
        <text x="261" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
          processBatch() (no tx)
        </text>

        <line x1="334" y1="85" x2="378" y2="85" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        <rect x="382" y="50" width="344" height="72" rx="8" fill="#260b14" stroke="#fb7185" strokeWidth="1.4" />
        <text x="454" y="78" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          processBatch()
        </text>
        <line x1="510" y1="75" x2="564" y2="75" stroke="#fb7185" strokeWidth="1.8" markerEnd={m.pink} />
        <text x="537" y="67" textAnchor="middle" fill="#fda4af" fontSize="8" fontFamily="monospace">
          this.
        </text>
        <text x="644" y="78" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="700">
          chargeSingle()
        </text>
        <text x="554" y="106" textAnchor="middle" fill="#fecdd3" fontSize="8.6" fontFamily="monospace">
          Raw Target Bean — @Transactional IGNORED!
        </text>

        {/* Bottom Track: PRODUCTION FIX */}
        <rect x="16" y="154" width="728" height="124" rx="10" fill="#091f1a" stroke="#34d399" strokeWidth="1.5" />
        <text x="32" y="174" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          ✅ PRODUCTION FIX: EXTRACT COLLABORATOR BEAN SO CALL ENTERS PROXY
        </text>

        <rect x="32" y="192" width="150" height="64" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.3" />
        <text x="107" y="218" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontWeight="700">
          BillingService
        </text>
        <text x="107" y="236" textAnchor="middle" fill="#a7f3d0" fontSize="8.5" fontFamily="monospace">
          processBatch() loop
        </text>

        <line x1="182" y1="224" x2="232" y2="224" stroke="#34d399" strokeWidth="1.8" markerEnd={m.green} />

        <rect x="236" y="192" width="218" height="64" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.6" />
        <text x="345" y="214" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="800">
          SingleChargeProcessor Proxy
        </text>
        <text x="345" y="231" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontFamily="monospace">
          BEGIN TX → invoke → COMMIT/ROLLBACK
        </text>
        <text x="345" y="246" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          rollbackFor = PaymentException.class
        </text>

        <line x1="454" y1="224" x2="500" y2="224" stroke="#a78bfa" strokeWidth="1.8" markerEnd={m.violet} />

        <rect x="504" y="192" width="222" height="64" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="615" y="218" textAnchor="middle" fill="#e0f2fe" fontSize="10" fontWeight="700">
          SingleChargeProcessor Target
        </text>
        <text x="615" y="236" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace">
          Isolated DB TX per Invoice
        </text>
      </g>
    ),
  },

  // 3b. Inline Section Diagram: JPA 2-Step Pagination
  {
    id: "section-js-jpa-two-step-pagination",
    badge: "JPA / Hibernate • N+1 + Pageable",
    accent: "amber",
    eyebrowPrefix: "Persistence Blueprint",
    title: "2-Step ID-First Pagination vs. HHH90003004 In-Memory OOM",
    caption:
      "Combining @OneToMany JOIN FETCH with Pageable forces Hibernate to load the entire table into JVM RAM. Splitting into (1) SQL LIMIT on parent IDs and (2) JOIN FETCH WHERE id IN (:ids) executes exactly 2 fast queries.",
    viewBox: "0 0 760 220",
    render: (m) => (
      <g>
        {/* Left: Anti-pattern */}
        <rect x="16" y="16" width="280" height="186" rx="10" fill="#1e0c14" stroke="#fb7185" strokeWidth="1.5" />
        <text x="156" y="38" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="800" fontFamily="monospace">
          ❌ JOIN FETCH + Pageable
        </text>
        <rect x="34" y="54" width="244" height="44" rx="7" fill="#260b14" stroke="#fb7185" strokeWidth="1.2" />
        <text x="156" y="73" textAnchor="middle" fill="#fecdd3" fontSize="9.5" fontWeight="700">
          SQL drops LIMIT clause!
        </text>
        <text x="156" y="89" textAnchor="middle" fill="#fda4af" fontSize="8.5" fontFamily="monospace">
          WARN HHH90003004
        </text>
        <line x1="156" y1="98" x2="156" y2="126" stroke="#fb7185" strokeWidth="1.6" markerEnd={m.pink} />
        <rect x="34" y="130" width="244" height="54" rx="7" fill="#260b14" stroke="#fb7185" strokeWidth="1.2" />
        <text x="156" y="152" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          1,000,000 rows → JVM Heap
        </text>
        <text x="156" y="170" textAnchor="middle" fill="#fda4af" fontSize="8.8" fontFamily="monospace">
          In-Memory Slice → OOM Crash
        </text>

        {/* Right: 2-Step Fix */}
        <rect x="316" y="16" width="428" height="186" rx="10" fill="#091f1a" stroke="#34d399" strokeWidth="1.5" />
        <text x="530" y="38" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          ✅ 2-STEP ID-FIRST PAGINATION (2 QUERIES TOTAL)
        </text>
        <rect x="334" y="54" width="392" height="48" rx="7" fill="#0c2620" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="530" y="74" textAnchor="middle" fill="#7dd3fc" fontSize="9.8" fontWeight="800">
          Query 1: SELECT o.id FROM orders ... LIMIT 25 OFFSET 0
        </text>
        <text x="530" y="92" textAnchor="middle" fill="#cbd5e1" fontSize="8.6" fontFamily="monospace">
          Index-only scan → returns 25 IDs + total count
        </text>

        <line x1="530" y1="102" x2="530" y2="128" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="334" y="132" width="392" height="52" rx="7" fill="#0c2620" stroke="#34d399" strokeWidth="1.3" />
        <text x="530" y="153" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          Query 2: SELECT o FROM Order o JOIN FETCH o.items WHERE o.id IN (:25_ids)
        </text>
        <text x="530" y="172" textAnchor="middle" fill="#a7f3d0" fontSize="8.6" fontFamily="monospace">
          Hydrates exact page + children in 1 bounded SQL JOIN!
        </text>
      </g>
    ),
  },

  // 4. Concurrency, ThreadPoolExecutor & Auto-Config
  {
    id: "lesson-js-int-concurrency-boot",
    badge: "Concurrency • ThreadPool + Boot",
    accent: "sky",
    eyebrowPrefix: "Java Blueprint",
    title: "Bounded ThreadPoolExecutor Scaling Order & Spring Boot 3 Auto-Config",
    caption:
      "ThreadPoolExecutor fills core threads first, then fills the bounded workQueue, then scales to maxPoolSize, and finally triggers the RejectedExecutionHandler—preventing OOM crashes under slow downstream APIs.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Top: ThreadPoolExecutor flow */}
        <rect x="16" y="16" width="728" height="148" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="36" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          BOUNDED THREADPOOLEXECUTOR EXECUTION &amp; BACKPRESSURE PIPELINE
        </text>

        <rect x="30" y="54" width="112" height="62" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="86" y="79" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          Submit Task
        </text>
        <text x="86" y="97" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace">
          + MDC copy
        </text>

        <line x1="142" y1="85" x2="168" y2="85" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        <rect x="172" y="54" width="128" height="62" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.4" />
        <text x="236" y="78" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800">
          1. Core Pool
        </text>
        <text x="236" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
          core = 16 threads
        </text>

        <line x1="300" y1="85" x2="326" y2="85" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="330" y="54" width="136" height="62" rx="8" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="398" y="78" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="800">
          2. Bounded Queue
        </text>
        <text x="398" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="8.6" fontFamily="monospace">
          ArrayBlocking(200)
        </text>

        <line x1="466" y1="85" x2="492" y2="85" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />

        <rect x="496" y="54" width="116" height="62" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="554" y="78" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="800">
          3. Max Pool
        </text>
        <text x="554" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="8.6" fontFamily="monospace">
          scale → 64
        </text>

        <line x1="612" y1="85" x2="634" y2="85" stroke="#fb7185" strokeWidth="1.6" markerEnd={m.pink} />

        <rect x="638" y="54" width="92" height="62" rx="8" fill="#260b14" stroke="#fb7185" strokeWidth="1.4" />
        <text x="684" y="78" textAnchor="middle" fill="#fda4af" fontSize="9.5" fontWeight="800">
          4. Reject
        </text>
        <text x="684" y="96" textAnchor="middle" fill="#fecdd3" fontSize="8.2" fontFamily="monospace">
          Abort / 503
        </text>

        <text x="380" y="146" textAnchor="middle" fill="#94a3b8" fontSize="8.8" fontFamily="monospace">
          Always pair with .completeOnTimeout(fallback, 400ms) • Never block ForkJoinPool.commonPool()!
        </text>

        {/* Bottom: Spring Boot 3 Auto-Configuration Flow */}
        <rect x="16" y="178" width="728" height="112" rx="10" fill="#0f172a" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="32" y="198" fill="#c4b5fd" fontSize="10" fontWeight="800" fontFamily="monospace">
          SPRING BOOT 3 AUTO-CONFIGURATION RESOLUTION ORDER
        </text>
        {[
          { x: 32, w: 162, t: "AutoConfiguration.imports", s: "META-INF/spring/ scan", c: "#38bdf8" },
          { x: 214, w: 158, t: "@ConditionalOnClass", s: "Classpath check", c: "#fbbf24" },
          { x: 392, w: 158, t: "User @Bean First", s: "App beans registered", c: "#34d399" },
          { x: 570, w: 158, t: "@ConditionalOnMissingBean", s: "Default backs off cleanly", c: "#a78bfa" },
        ].map((b, i) => (
          <g key={i}>
            <rect x={b.x} y="212" width={b.w} height="58" rx="8" fill="#11192d" stroke={b.c} strokeWidth="1.3" />
            <text x={b.x + b.w / 2} y="236" textAnchor="middle" fill={b.c} fontSize="9.4" fontWeight="800">
              {b.t}
            </text>
            <text x={b.x + b.w / 2} y="254" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
              {b.s}
            </text>
          </g>
        ))}
        <line x1="194" y1="241" x2="212" y2="241" stroke="#38bdf8" strokeWidth="1.5" markerEnd={m.sky} />
        <line x1="372" y1="241" x2="390" y2="241" stroke="#fbbf24" strokeWidth="1.5" markerEnd={m.amber} />
        <line x1="550" y1="241" x2="568" y2="241" stroke="#34d399" strokeWidth="1.5" markerEnd={m.green} />
      </g>
    ),
  },

  // 5. JMM, Virtual Thread Pinning & ZGC
  {
    id: "lesson-js-adv-jmm-loom-gc",
    badge: "JVM • Loom + JMM + ZGC",
    accent: "indigo",
    eyebrowPrefix: "JVM Blueprint",
    title: "Java 21 Virtual Thread Unmount (ReentrantLock) vs. Carrier Pinning (synchronized)",
    caption:
      "Virtual threads park their stack on the Heap during blocking I/O so OS carrier threads keep running other tasks. In JDK 21, synchronized pins the carrier thread—replace with ReentrantLock for clean unmounting.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Left: Pinned */}
        <rect x="16" y="18" width="356" height="176" rx="10" fill="#1e0c14" stroke="#fb7185" strokeWidth="1.5" />
        <text x="194" y="38" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="800" fontFamily="monospace">
          ❌ JDK 21 CARRIER PINNING (synchronized)
        </text>
        <rect x="34" y="54" width="144" height="50" rx="8" fill="#260b14" stroke="#fb7185" strokeWidth="1.4" />
        <text x="106" y="75" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          Virtual Thread #1
        </text>
        <text x="106" y="92" textAnchor="middle" fill="#fda4af" fontSize="8.5" fontFamily="monospace">
          inside synchronized
        </text>

        <line x1="178" y1="79" x2="214" y2="79" stroke="#fb7185" strokeWidth="1.8" markerEnd={m.pink} />

        <rect x="218" y="54" width="136" height="50" rx="8" fill="#260b14" stroke="#fb7185" strokeWidth="1.4" />
        <text x="286" y="75" textAnchor="middle" fill="#fecdd3" fontSize="10" fontWeight="800">
          OS Carrier #1
        </text>
        <text x="286" y="92" textAnchor="middle" fill="#fda4af" fontSize="8.5" fontFamily="monospace">
          BLOCKED 300ms I/O!
        </text>

        <rect x="34" y="122" width="320" height="54" rx="8" fill="#11192d" stroke="#475569" strokeWidth="1.2" />
        <text x="194" y="144" textAnchor="middle" fill="#fda4af" fontSize="9.5" fontWeight="700">
          VT #2, #3 ... #10,000 STARVED IN QUEUE
        </text>
        <text x="194" y="162" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
          Detect via -Djdk.tracePinnedThreads=short / JFR
        </text>

        {/* Right: Unmounted cleanly */}
        <rect x="388" y="18" width="356" height="176" rx="10" fill="#091f1a" stroke="#34d399" strokeWidth="1.5" />
        <text x="566" y="38" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          ✅ CLEAN UNMOUNT (ReentrantLock)
        </text>
        <rect x="406" y="54" width="144" height="50" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.4" />
        <text x="478" y="75" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontWeight="700">
          Virtual Thread #1
        </text>
        <text x="478" y="92" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontFamily="monospace">
          Parked on Heap (~1KB)
        </text>

        <line x1="550" y1="79" x2="586" y2="79" stroke="#34d399" strokeWidth="1.6" strokeDasharray="4 3" markerEnd={m.green} />

        <rect x="590" y="54" width="136" height="50" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="658" y="75" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800">
          OS Carrier #1
        </text>
        <text x="658" y="92" textAnchor="middle" fill="#a7f3d0" fontSize="8.5" fontFamily="monospace">
          Runs VT #2 → VT #3!
        </text>

        <rect x="406" y="122" width="320" height="54" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.2" />
        <text x="566" y="144" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="700">
          100k+ Concurrent I/O Tasks on 8 CPU Cores
        </text>
        <text x="566" y="162" textAnchor="middle" fill="#a7f3d0" fontSize="8.5" fontFamily="monospace">
          Bound DB/API concurrency with Semaphore(N)
        </text>

        {/* Bottom: JMM + GC Comparison */}
        <rect x="16" y="210" width="728" height="78" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <text x="32" y="230" fill="#7dd3fc" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          JMM HAPPENS-BEFORE &amp; MODERN GC SELECTION
        </text>
        <rect x="32" y="240" width="224" height="36" rx="6" fill="#171d38" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="144" y="262" textAnchor="middle" fill="#ede9fe" fontSize="9" fontFamily="monospace">
          volatile = Visibility (NOT atomic)
        </text>
        <rect x="268" y="240" width="224" height="36" rx="6" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="380" y="262" textAnchor="middle" fill="#e0f2fe" fontSize="9" fontFamily="monospace">
          G1GC: 10–50ms balanced default
        </text>
        <rect x="504" y="240" width="224" height="36" rx="6" fill="#0c2620" stroke="#34d399" strokeWidth="1.2" />
        <text x="616" y="262" textAnchor="middle" fill="#d1fae5" fontSize="9" fontFamily="monospace">
          Gen ZGC: &lt;1ms sub-ms p99 pauses
        </text>
      </g>
    ),
  },

  // 6. Distributed Spring: Transactional Outbox + Idempotent Consumer
  {
    id: "lesson-js-adv-distributed-security",
    badge: "Distributed Spring • Outbox CDC",
    accent: "emerald",
    eyebrowPrefix: "Spring Blueprint",
    title: "Transactional Outbox + Debezium CDC → Kafka → Idempotent Consumer",
    caption:
      "Writing domain state and an outbox row in ONE local Postgres transaction eliminates dual-write bugs. Debezium streams WAL commits to Kafka, and consumers deduplicate redeliveries via PRIMARY KEY (event_id).",
    viewBox: "0 0 760 285",
    render: (m) => (
      <g>
        <rect x="16" y="28" width="136" height="90" rx="9" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="84" y="54" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          ORDER SERVICE
        </text>
        <text x="84" y="74" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
          @Transactional
        </text>
        <text x="84" y="94" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          1 Local ACID TX
        </text>

        <line x1="152" y1="73" x2="186" y2="73" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        {/* Postgres with 2 tables */}
        <rect x="190" y="18" width="174" height="114" rx="10" fill="#171d38" stroke="#a78bfa" strokeWidth="1.6" />
        <text x="277" y="38" textAnchor="middle" fill="#c4b5fd" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          POSTGRESQL (ACID)
        </text>
        <rect x="204" y="48" width="146" height="30" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="277" y="67" textAnchor="middle" fill="#e0f2fe" fontSize="9.2" fontFamily="monospace">
          orders (business)
        </text>
        <rect x="204" y="86" width="146" height="32" rx="6" fill="#0c2620" stroke="#34d399" strokeWidth="1.2" />
        <text x="277" y="106" textAnchor="middle" fill="#6ee7b7" fontSize="9.2" fontFamily="monospace">
          outbox_events
        </text>

        <line x1="364" y1="102" x2="404" y2="102" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />
        <text x="384" y="92" textAnchor="middle" fill="#6ee7b7" fontSize="8" fontFamily="monospace">
          WAL
        </text>

        {/* Debezium */}
        <rect x="408" y="68" width="114" height="64" rx="9" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.6" />
        <text x="465" y="94" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="800">
          Debezium CDC
        </text>
        <text x="465" y="112" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
          Tail WAL Log
        </text>

        <line x1="522" y1="100" x2="554" y2="100" stroke="#fbbf24" strokeWidth="1.7" markerEnd={m.amber} />

        {/* Kafka */}
        <rect x="558" y="68" width="184" height="64" rx="9" fill="#211226" stroke="#f472b6" strokeWidth="1.6" />
        <text x="650" y="94" textAnchor="middle" fill="#f9a8d4" fontSize="10" fontWeight="800">
          Kafka: orders.created
        </text>
        <text x="650" y="112" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
          At-Least-Once Delivery
        </text>

        {/* Arrow down to Idempotent Consumer */}
        <path d="M 650 132 V 168 H 450 V 184" fill="none" stroke="#f472b6" strokeWidth="1.7" markerEnd={m.pink} />

        {/* Consumer Box */}
        <rect x="16" y="188" width="728" height="80" rx="10" fill="#0c2620" stroke="#34d399" strokeWidth="1.5" />
        <text x="380" y="210" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          BILLING CONSUMER — IDEMPOTENT DEDUPLICATION IN 1 LOCAL TX
        </text>
        <text x="380" y="232" textAnchor="middle" fill="#ecfdf5" fontSize="9.8" fontFamily="monospace">
          INSERT INTO processed_events(event_id) ON CONFLICT DO NOTHING → 0 rows? Skip duplicate!
        </text>
        <text x="380" y="252" textAnchor="middle" fill="#a7f3d0" fontSize="8.8">
          Guarantees exactly-once business effect without brittle 2-Phase Commit (XA/JTA)
        </text>
      </g>
    ),
  },

  // 6b. Inline Section Diagram: Spring Security 6 Multi-Chain
  {
    id: "section-js-security-filter-chain",
    badge: "Spring Security 6 • FilterChainProxy",
    accent: "rose",
    eyebrowPrefix: "Security Blueprint",
    title: "Multi-Chain Spring Security 6 Routing via @Order & securityMatcher()",
    caption:
      "DelegatingFilterProxy delegates to FilterChainProxy, which evaluates @Order SecurityFilterChain beans top-to-bottom and executes ONLY the first chain whose securityMatcher() matches.",
    viewBox: "0 0 760 215",
    render: (m) => (
      <g>
        <rect x="16" y="64" width="128" height="82" rx="9" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="80" y="96" textAnchor="middle" fill="#7dd3fc" fontSize="9.8" fontWeight="800">
          HTTP Request
        </text>
        <text x="80" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
          /webhooks/* or /api/*
        </text>

        <line x1="144" y1="105" x2="178" y2="105" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        <rect x="182" y="54" width="166" height="102" rx="9" fill="#171d38" stroke="#a78bfa" strokeWidth="1.6" />
        <text x="265" y="84" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="800">
          FilterChainProxy
        </text>
        <text x="265" y="104" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
          via DelegatingFilterProxy
        </text>
        <text x="265" y="124" textAnchor="middle" fill="#fbbf24" fontSize="8.4" fontFamily="monospace">
          First match wins!
        </text>

        <line x1="348" y1="80" x2="396" y2="56" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />
        <line x1="348" y1="130" x2="396" y2="152" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="400" y="20" width="344" height="74" rx="9" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="572" y="43" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="800" fontFamily="monospace">
          @Order(1) securityMatcher(&quot;/webhooks/**&quot;)
        </text>
        <text x="572" y="63" textAnchor="middle" fill="#fef3c7" fontSize="9">
          Stateless • CSRF off • HmacAuthFilter → Authenticated
        </text>
        <text x="572" y="80" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          (Do NOT annotate HmacAuthFilter with @Component!)
        </text>

        <rect x="400" y="116" width="344" height="74" rx="9" fill="#0c2620" stroke="#34d399" strokeWidth="1.5" />
        <text x="572" y="139" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          @Order(2) securityMatcher(&quot;/api/**&quot;)
        </text>
        <text x="572" y="159" textAnchor="middle" fill="#d1fae5" fontSize="9">
          Stateless • OAuth2 JWT Resource Server • SCOPE_admin
        </text>
        <text x="572" y="176" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          Isolated from webhook auth &amp; browser cookies
        </text>
      </g>
    ),
  },

  // 7. Staff JPA, HikariCP & Database Locking
  {
    id: "lesson-js-staff-jpa-hikari-locking",
    badge: "Staff Persistence • HikariCP + Locks",
    accent: "amber",
    eyebrowPrefix: "Persistence Blueprint",
    title: "HikariCP Connection Lifetime (OSIV=true vs. OSIV=false) & Locking Matrix",
    caption:
      "With OSIV enabled, a JDBC connection stays pinned during slow JSON rendering or external HTTP calls. Disabling OSIV releases the connection immediately when @Transactional ends, multiplying pool throughput.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Top: OSIV Comparison */}
        <rect x="16" y="16" width="728" height="142" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
        <text x="32" y="36" fill="#fda4af" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          ❌ OSIV=true (Default): Connection Held Across Entire HTTP Request (~450ms)
        </text>
        <rect x="32" y="46" width="140" height="28" rx="6" fill="#260b14" stroke="#fb7185" strokeWidth="1.2" />
        <text x="102" y="64" textAnchor="middle" fill="#fecdd3" fontSize="8.8">Controller Entry</text>
        <rect x="176" y="46" width="180" height="28" rx="6" fill="#260b14" stroke="#fb7185" strokeWidth="1.2" />
        <text x="266" y="64" textAnchor="middle" fill="#fecdd3" fontSize="8.8">@Transactional SQL (12ms)</text>
        <rect x="360" y="46" width="368" height="28" rx="6" fill="#4c0519" stroke="#fb7185" strokeWidth="1.5" />
        <text x="544" y="64" textAnchor="middle" fill="#fda4af" fontSize="8.8" fontWeight="700">
          External HTTP + JSON Render (438ms) — DB CONN PINNED!
        </text>

        <text x="32" y="102" fill="#6ee7b7" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          ✅ OSIV=false (Production): Connection Checked Out ONLY for 12ms SQL!
        </text>
        <rect x="32" y="112" width="140" height="28" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />
        <text x="102" y="130" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">Controller Entry</text>
        <rect x="176" y="112" width="180" height="28" rx="6" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
        <text x="266" y="130" textAnchor="middle" fill="#d1fae5" fontSize="8.8" fontWeight="700">
          HikariCP Borrowed (12ms)
        </text>
        <rect x="360" y="112" width="368" height="28" rx="6" fill="#1e293b" stroke="#34d399" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x="544" y="130" textAnchor="middle" fill="#6ee7b7" fontSize="8.8">
          Conn Returned to Pool! External HTTP + DTO JSON
        </text>

        {/* Bottom: Locking Spectrum */}
        <rect x="16" y="174" width="728" height="116" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="32" y="194" fill="#fcd34d" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          DATABASE LOCKING SPECTRUM (POOL SIZE ≈ (DB_CORES × 2) + SPINDLES)
        </text>
        {[
          { x: 32, t: "@Version", s: "Optimistic CAS", d: "Low contention", c: "#38bdf8" },
          { x: 208, t: "FOR UPDATE", s: "Pessimistic Lock", d: "Wallet/Inventory", c: "#fbbf24" },
          { x: 384, t: "Atomic SQL", s: "WHERE bal >= amt", d: "Hot counters", c: "#34d399" },
          { x: 560, t: "SKIP LOCKED", s: "Disjoint Batches", d: "Outbox Workers", c: "#a78bfa" },
        ].map((b, i) => (
          <g key={i}>
            <rect x={b.x} y="208" width="166" height="66" rx="8" fill="#11192d" stroke={b.c} strokeWidth="1.3" />
            <text x={b.x + 83} y="229" textAnchor="middle" fill={b.c} fontSize="10" fontWeight="800" fontFamily="monospace">
              {b.t}
            </text>
            <text x={b.x + 83} y="246" textAnchor="middle" fill="#f8fafc" fontSize="8.8">
              {b.s}
            </text>
            <text x={b.x + 83} y="263" textAnchor="middle" fill="#94a3b8" fontSize="8.4">
              {b.d}
            </text>
          </g>
        ))}
        <line x1="198" y1="241" x2="206" y2="241" stroke="#38bdf8" strokeWidth="1.2" markerEnd={m.sky} />
      </g>
    ),
  },

  // 8. Staff Observability, Spring Modulith & Spring AI
  {
    id: "lesson-js-staff-observability-modulith-springai",
    badge: "Staff Spring • Modulith + OTel + AI",
    accent: "indigo",
    eyebrowPrefix: "Spring Blueprint",
    title: "Spring Modulith Boundaries, Resilience4j Nesting & Micrometer/OTel + Spring AI",
    caption:
      "Enforce logical module isolation with Spring Modulith before splitting services. Layer Resilience4j (TimeLimiter → Bulkhead → CircuitBreaker → Retry) and instrument once via Micrometer Observation API.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Left: Spring Modulith */}
        <rect x="16" y="18" width="350" height="162" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
        <text x="191" y="38" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          SPRING MODULITH (VERIFIED BOUNDARIES)
        </text>
        <rect x="32" y="52" width="136" height="58" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.3" />
        <text x="100" y="76" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontWeight="700">
          orders module
        </text>
        <text x="100" y="94" textAnchor="middle" fill="#a7f3d0" fontSize="8.4" fontFamily="monospace">
          publishes event
        </text>

        <line x1="168" y1="81" x2="210" y2="81" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />

        <rect x="214" y="52" width="136" height="58" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="282" y="76" textAnchor="middle" fill="#e0f2fe" fontSize="10" fontWeight="700">
          billing module
        </text>
        <text x="282" y="94" textAnchor="middle" fill="#7dd3fc" fontSize="8.4" fontFamily="monospace">
          @ModuleListener
        </text>

        <rect x="32" y="124" width="318" height="42" rx="7" fill="#171d38" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="191" y="143" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="700" fontFamily="monospace">
          Event Publication Registry (Transactional Outbox)
        </text>
        <text x="191" y="158" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          ApplicationModules.of(App.class).verify() in CI
        </text>

        {/* Right: Spring AI + Advisors */}
        <rect x="382" y="18" width="362" height="162" rx="10" fill="#0f172a" stroke="#a78bfa" strokeWidth="1.6" />
        <text x="563" y="38" textAnchor="middle" fill="#c4b5fd" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          SPRING AI CHATCLIENT + ADVISORS + OTEL
        </text>
        <rect x="398" y="54" width="96" height="54" rx="7" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="446" y="78" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="700">
          @Observed
        </text>
        <text x="446" y="94" textAnchor="middle" fill="#7dd3fc" fontSize="8.2" fontFamily="monospace">
          Service Call
        </text>

        <line x1="494" y1="81" x2="516" y2="81" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        <rect x="520" y="54" width="106" height="54" rx="7" fill="#1c1338" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="573" y="76" textAnchor="middle" fill="#ede9fe" fontSize="9.5" fontWeight="700">
          Advisors
        </text>
        <text x="573" y="94" textAnchor="middle" fill="#c4b5fd" fontSize="8.2" fontFamily="monospace">
          RAG + Guard
        </text>

        <line x1="626" y1="81" x2="646" y2="81" stroke="#a78bfa" strokeWidth="1.6" markerEnd={m.violet} />

        <rect x="650" y="54" width="78" height="54" rx="7" fill="#0c2620" stroke="#34d399" strokeWidth="1.3" />
        <text x="689" y="78" textAnchor="middle" fill="#d1fae5" fontSize="9.2" fontWeight="700">
          Record
        </text>
        <text x="689" y="94" textAnchor="middle" fill="#6ee7b7" fontSize="8.2" fontFamily="monospace">
          .entity()
        </text>

        <rect x="398" y="124" width="330" height="42" rx="7" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="563" y="143" textAnchor="middle" fill="#7dd3fc" fontSize="9" fontWeight="700" fontFamily="monospace">
          Micrometer Observation → Prometheus + OTLP Traces
        </text>
        <text x="563" y="158" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          Low-cardinality tags on metrics • userId/traceId on spans
        </text>

        {/* Bottom: Resilience4j Layering */}
        <rect x="16" y="196" width="728" height="92" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="32" y="216" fill="#fcd34d" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          RESILIENCE4J EXECUTION ORDER (OUTER → INNER)
        </text>
        {[
          { x: 32, t: "1. TimeLimiter", s: "1.5s hard cap", c: "#38bdf8" },
          { x: 210, t: "2. Bulkhead", s: "20 permits max", c: "#fbbf24" },
          { x: 388, t: "3. CircuitBreaker", s: ">50% fail → OPEN", c: "#f472b6" },
          { x: 566, t: "4. Retry (Idemp.)", s: "2x jitter backoff", c: "#34d399" },
        ].map((b, i) => (
          <g key={i}>
            <rect x={b.x} y="228" width="160" height="48" rx="7" fill="#11192d" stroke={b.c} strokeWidth="1.3" />
            <text x={b.x + 80} y="248" textAnchor="middle" fill={b.c} fontSize="9.5" fontWeight="800">
              {b.t}
            </text>
            <text x={b.x + 80} y="265" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
              {b.s}
            </text>
          </g>
        ))}
        <line x1="192" y1="252" x2="208" y2="252" stroke="#38bdf8" strokeWidth="1.5" markerEnd={m.sky} />
        <line x1="370" y1="252" x2="386" y2="252" stroke="#fbbf24" strokeWidth="1.5" markerEnd={m.amber} />
        <line x1="548" y1="252" x2="564" y2="252" stroke="#f472b6" strokeWidth="1.5" markerEnd={m.pink} />
      </g>
    ),
  },
];
