import {
  PillNote,
  UmlArrow,
  UmlBox,
  type PatternDiagramSpec,
} from "./diagramPrimitives";

export const BEHAVIORAL_DIAGRAMS: PatternDiagramSpec[] = [
  {
    id: "lesson-dp-chain-of-responsibility",
    title: "Chain of Responsibility — Ordered Short-Circuit Pipeline",
    family: "Behavioral",
    caption:
      "Requests flow sequentially through filters; any link can short-circuit early (401/429) or delegate to chain.next(req).",
    render: () => (
      <>
        <UmlBox x={16} y={78} w={110} h={76} stereotype="«input»" title="ApiRequest" lines={["apiKey", "payload"]} tone="slate" />
        <UmlBox x={166} y={72} w={146} h={88} stereotype="«filter 1»" title="AuthFilter" lines={["check 'sk_'", "chain.next()"]} tone="violet" />
        <UmlBox x={352} y={72} w={154} h={88} stereotype="«filter 2»" title="RateLimitFilter" lines={["calls < max", "chain.next()"]} tone="sky" />
        <UmlBox x={546} y={72} w={194} h={88} stereotype="«terminal handler»" title="BusinessHandler" lines={["process payload", "-> 200 OK"]} tone="emerald" />
        <UmlArrow d="M 126 116 L 164 116" />
        <UmlArrow d="M 312 116 L 350 116" label="pass" lx={331} ly={102} />
        <UmlArrow d="M 506 116 L 544 116" label="pass" lx={525} ly={102} />
        <UmlArrow d="M 239 160 L 239 214" color="#fb7185" label="401 Reject" lx={239} ly={192} />
        <UmlArrow d="M 429 160 L 429 214" color="#fb7185" label="429 Reject" lx={429} ly={192} />
        <PillNote x={334} y={244} text="Early short-circuit skips all downstream filters" tone="rose" />
      </>
    ),
  },
  {
    id: "lesson-dp-command",
    title: "Command — Action as Object With Undo/Redo History",
    family: "Behavioral",
    caption:
      "Invoker executes Command objects and records them in undo/redo Deques without knowing the Receiver's concrete API.",
    render: () => (
      <>
        <UmlBox
          x={20}
          y={70}
          w={176}
          h={118}
          stereotype="«invoker»"
          title="CommandHistory"
          lines={[
            "- undoStack: Deque",
            "- redoStack: Deque",
            "+ run(cmd)",
            "+ undo() / redo()",
          ]}
          tone="slate"
        />
        <UmlBox
          x={268}
          y={22}
          w={196}
          h={78}
          stereotype="«interface»"
          title="Command"
          lines={["+ execute(): void", "+ undo(): void"]}
          tone="violet"
          dashed
        />
        <UmlBox
          x={268}
          y={152}
          w={196}
          h={92}
          stereotype="«concrete command»"
          title="AppendTextCommand"
          lines={[
            "- buffer, text",
            "+ execute() -> append",
            "+ undo() -> deleteLast",
          ]}
          tone="sky"
        />
        <UmlBox
          x={534}
          y={152}
          w={204}
          h={92}
          stereotype="«receiver»"
          title="TextBuffer"
          lines={[
            "- StringBuilder sb",
            "+ append(text)",
            "+ deleteLast(count)",
          ]}
          tone="emerald"
        />
        <UmlArrow d="M 196 106 L 266 64" label="invokes" lx={228} ly={74} />
        <UmlArrow d="M 366 152 L 366 102" kind="implements" />
        <UmlArrow d="M 464 198 L 532 198" kind="compose" label="mutates" lx={498} ly={184} />
      </>
    ),
  },
  {
    id: "lesson-dp-interpreter",
    title: "Interpreter — Sealed AST Evaluation Over Context",
    family: "Behavioral",
    caption:
      "Compact domain rules parse into a tree of Non-Terminal (And/Or/Not) and Terminal (Equals) nodes evaluated via interpret(ctx).",
    render: () => (
      <>
        <UmlBox
          x={276}
          y={18}
          w={208}
          h={62}
          stereotype="«non-terminal root»"
          title="OrExpr"
          lines={["left.interpret || right"]}
          tone="violet"
        />
        <UmlBox
          x={116}
          y={114}
          w={188}
          h={62}
          stereotype="«non-terminal»"
          title="AndExpr"
          lines={["left && right"]}
          tone="sky"
        />
        <UmlBox
          x={472}
          y={114}
          w={218}
          h={62}
          stereotype="«terminal leaf»"
          title="EqualsExpr"
          lines={["tier == 'STAFF'"]}
          tone="emerald"
        />
        <UmlBox
          x={24}
          y={204}
          w={170}
          h={58}
          stereotype="«terminal leaf»"
          title="EqualsExpr"
          lines={["plan == 'PRO'"]}
          tone="emerald"
        />
        <UmlBox
          x={214}
          y={204}
          w={170}
          h={58}
          stereotype="«terminal leaf»"
          title="EqualsExpr"
          lines={["region == 'EU'"]}
          tone="emerald"
        />
        <UmlBox
          x={504}
          y={204}
          w={222}
          h={58}
          stereotype="«runtime input»"
          title="Context Map"
          lines={["{plan:'PRO', region:'EU'}"]}
          tone="amber"
        />
        <UmlArrow d="M 332 80 L 220 112" />
        <UmlArrow d="M 428 80 L 550 112" />
        <UmlArrow d="M 176 176 L 116 202" />
        <UmlArrow d="M 244 176 L 296 202" />
        <PillNote x={614} y={50} text="interpret(ctx) => true" tone="emerald" />
      </>
    ),
  },
  {
    id: "lesson-dp-iterator",
    title: "Iterator — Lazy O(pageSize) Cursor Traversal",
    family: "Behavioral",
    caption:
      "Callers consume items with a plain for-each loop while the Iterator fetches the next remote page lazily only when exhausted.",
    render: () => (
      <>
        <UmlBox
          x={20}
          y={80}
          w={164}
          h={94}
          stereotype="«caller»"
          title="for (T x : src)"
          lines={["hasNext()", "next()", "O(pageSize) RAM"]}
          tone="slate"
        />
        <UmlBox
          x={248}
          y={54}
          w={230}
          h={146}
          stereotype="«lazy iterator»"
          title="PaginatedIterable<T>"
          lines={[
            "- cursor: String",
            "- currentBatch: Iterator",
            "──────────────────────",
            "+ hasNext(): fetch if empty",
            "+ next(): yield or throw",
          ]}
          tone="violet"
        />
        <UmlBox
          x={548}
          y={40}
          w={190}
          h={72}
          stereotype="«remote / DB»"
          title="Page 1 (cursor=null)"
          lines={["items[0..99] -> c2"]}
          tone="sky"
        />
        <UmlBox
          x={548}
          y={144}
          w={190}
          h={72}
          stereotype="«fetched lazily»"
          title="Page 2 (cursor=c2)"
          lines={["items[100..199] -> null"]}
          tone="emerald"
        />
        <UmlArrow d="M 184 127 L 246 127" label="pulls" lx={215} ly={113} />
        <UmlArrow d="M 478 106 L 546 78" label="batch 1" lx={512} ly={78} />
        <UmlArrow d="M 478 152 L 546 178" kind="create" label="on empty" lx={512} ly={180} />
      </>
    ),
  },
  {
    id: "lesson-dp-mediator",
    title: "Mediator — Star Topology Replacing O(N²) Mesh",
    family: "Behavioral",
    caption:
      "Aircraft colleagues never reference each other directly; all runway coordination flows through RunwayControlTower.",
    render: () => (
      <>
        <UmlBox x={30} y={24} w={156} h={64} stereotype="«colleague»" title="Aircraft FL-101" lines={["tower.request()"]} tone="sky" />
        <UmlBox x={30} y={182} w={156} h={64} stereotype="«colleague»" title="Aircraft FL-204" lines={["tower.request()"]} tone="sky" />
        <UmlBox x={574} y={24} w={156} h={64} stereotype="«colleague»" title="Aircraft FL-309" lines={["tower.vacate()"]} tone="sky" />
        <UmlBox x={574} y={182} w={156} h={64} stereotype="«colleague»" title="Aircraft FL-512" lines={["holdPattern()"]} tone="sky" />
        <UmlBox
          x={268}
          y={76}
          w={224}
          h={118}
          stereotype="«central mediator»"
          title="RunwayControlTower"
          lines={[
            "- runwayFree: boolean",
            "- waitingQueue: Queue",
            "+ requestLanding(a)",
            "+ notifyRunwayCleared(a)",
          ]}
          tone="violet"
        />
        <UmlArrow d="M 186 58 L 266 112" />
        <UmlArrow d="M 186 212 L 266 158" />
        <UmlArrow d="M 574 58 L 494 112" />
        <UmlArrow d="M 492 158 L 572 212" kind="compose" label="notifies" lx={536} ly={172} />
        <PillNote x={380} y={248} text="O(N) links to hub instead of O(N²) peer spaghetti" tone="amber" />
      </>
    ),
  },
  {
    id: "lesson-dp-memento",
    title: "Memento — Encapsulated Snapshots & Rollback",
    family: "Behavioral",
    caption:
      "WorkflowDraft creates private immutable snapshots exposed only as opaque DraftSnapshot tokens to DraftHistory (Caretaker).",
    render: () => (
      <>
        <UmlBox
          x={20}
          y={66}
          w={216}
          h={136}
          stereotype="«originator»"
          title="WorkflowDraft"
          lines={[
            "- title, steps (private)",
            "+ save(): DraftSnapshot",
            "+ restore(snapshot)",
            "private record Memento",
          ]}
          tone="emerald"
        />
        <UmlBox
          x={300}
          y={90}
          w={168}
          h={86}
          stereotype="«opaque memento»"
          title="DraftSnapshot"
          lines={["immutable record", "(no public fields)"]}
          tone="amber"
          dashed
        />
        <UmlBox
          x={530}
          y={66}
          w={210}
          h={136}
          stereotype="«caretaker»"
          title="DraftHistory"
          lines={[
            "- stack: Deque<Snapshot>",
            "+ checkpoint(draft)",
            "+ rollback(draft)",
            "never reads internals",
          ]}
          tone="violet"
        />
        <UmlArrow d="M 236 112 L 298 112" kind="create" label="save()" lx={267} ly={98} />
        <UmlArrow d="M 298 156 L 238 156" label="restore()" lx={268} ly={174} />
        <UmlArrow d="M 530 134 L 470 134" kind="compose" label="stores" lx={500} ly={120} />
        <PillNote x={384} y={244} text="Strict encapsulation: Caretaker cannot mutate snapshot" tone="sky" />
      </>
    ),
  },
  {
    id: "lesson-dp-observer",
    title: "Observer — Decoupled One-to-Many Event Fan-Out",
    family: "Behavioral",
    caption:
      "EventTopic broadcasts immutable domain events to independent subscribers with per-listener error isolation and unsubscribe handles.",
    render: () => (
      <>
        <UmlBox
          x={20}
          y={92}
          w={164}
          h={86}
          stereotype="«publisher»"
          title="OrderService"
          lines={["publish(", "  OrderPlacedEvent)"]}
          tone="slate"
        />
        <UmlBox
          x={244}
          y={72}
          w={210}
          h={126}
          stereotype="«subject / event bus»"
          title="EventTopic<E>"
          lines={[
            "CopyOnWriteArrayList",
            "+ subscribe(): Closeable",
            "+ publish(event)",
            "try/catch per listener",
          ]}
          tone="violet"
        />
        <UmlBox x={534} y={20} w={204} h={62} stereotype="«observer 1»" title="EmailListener" lines={["send receipt (AFTER_COMMIT)"]} tone="emerald" />
        <UmlBox x={534} y={102} w={204} h={62} stereotype="«observer 2»" title="AnalyticsListener" lines={["increment revenue metric"]} tone="sky" />
        <UmlBox x={534} y={184} w={204} h={62} stereotype="«observer 3»" title="SearchIndexListener" lines={["update Elasticsearch"]} tone="amber" />
        <UmlArrow d="M 184 135 L 242 135" label="emits" lx={213} ly={121} />
        <UmlArrow d="M 454 106 L 532 52" label="notify" lx={492} ly={66} />
        <UmlArrow d="M 454 135 L 532 135" />
        <UmlArrow d="M 454 164 L 532 214" />
      </>
    ),
  },
  {
    id: "lesson-dp-state",
    title: "State — Explicit Finite State Machine (Sealed Records)",
    family: "Behavioral",
    caption:
      "Each OrderState record holds only the data legal in that phase and explicitly guards valid transitions (Draft → Paid → Shipped).",
    render: () => (
      <>
        <UmlBox x={24} y={92} w={132} h={76} stereotype="«state 1»" title="Draft" lines={["pay() -> Paid", "cancel()"]} tone="slate" />
        <UmlBox x={218} y={92} w={160} h={76} stereotype="«state 2»" title="Paid(paymentId)" lines={["ship() -> Shipped", "cancel()"]} tone="sky" />
        <UmlBox x={442} y={32} w={286} h={76} stereotype="«terminal state»" title="Shipped(paymentId, tracking)" lines={["cannot cancel or re-pay"]} tone="emerald" />
        <UmlBox x={442} y={162} w={286} h={76} stereotype="«terminal state»" title="Cancelled(reason)" lines={["terminal — throws on ship()"]} tone="rose" />
        <UmlArrow d="M 156 130 L 216 130" label="pay()" lx={186} ly={116} />
        <UmlArrow d="M 378 112 L 440 72" label="ship()" lx={406} ly={78} />
        <UmlArrow d="M 378 148 L 440 198" color="#fb7185" label="cancel()" lx={406} ly={188} />
        <UmlArrow d="M 90 168 L 90 218 L 440 218" color="#fb7185" label="cancel() from Draft" lx={240} ly={206} />
      </>
    ),
  },
  {
    id: "lesson-dp-strategy",
    title: "Strategy — Pluggable Algorithms & Registry Dispatch",
    family: "Behavioral",
    caption:
      "ShippingCalculator delegates pricing to interchangeable @FunctionalInterface strategies selected dynamically at runtime.",
    render: () => (
      <>
        <UmlBox
          x={22}
          y={84}
          w={202}
          h={102}
          stereotype="«context»"
          title="ShippingCalculator"
          lines={[
            "- Map<Key, Strategy>",
            "+ quote(tier, w, d)",
            "delegates to strategy",
          ]}
          tone="slate"
        />
        <UmlBox
          x={292}
          y={20}
          w={236}
          h={76}
          stereotype="«@FunctionalInterface»"
          title="ShippingCostStrategy"
          lines={["+ calculateCents(w, d): long"]}
          tone="violet"
          dashed
        />
        <UmlBox x={264} y={166} w={138} h={74} title="Standard" lines={["base + w*120"]} tone="emerald" />
        <UmlBox x={416} y={166} w={138} h={74} title="Express" lines={["fast + w*250"]} tone="sky" />
        <UmlBox x={568} y={166} w={164} h={74} title="Prime / Lambda" lines={["(w, d) -> 0L"]} tone="amber" />
        <UmlArrow d="M 224 114 L 290 66" kind="compose" label="uses" lx={254} ly={78} />
        <UmlArrow d="M 333 166 L 376 98" kind="implements" />
        <UmlArrow d="M 485 166 L 424 98" kind="implements" />
        <UmlArrow d="M 650 166 L 472 98" kind="implements" />
      </>
    ),
  },
  {
    id: "lesson-dp-template-method",
    title: "Template Method — Final Skeleton With Subclass Hooks",
    family: "Behavioral",
    caption:
      "The parent class locks down executeImport() as final so subclasses customize parse/validate/persist without breaking execution order.",
    render: () => (
      <>
        <UmlBox
          x={24}
          y={26}
          w={316}
          h={214}
          stereotype="«abstract template class»"
          title="DataImportPipeline<T>"
          lines={[
            "+ final executeImport(raw):",
            "    1. items = parse(raw)     [abstract]",
            "    2. filter(this::isValid)  [abstract]",
            "    3. onBeforePersist(valid) [hook]",
            "    4. persist(valid)         [abstract]",
            "────────────────────────────────────",
            "Invariant sequence cannot be bypassed",
          ]}
          tone="violet"
          dashed
        />
        <UmlBox
          x={436}
          y={36}
          w={300}
          h={86}
          stereotype="«concrete subclass 1»"
          title="CsvUserImporter"
          lines={["parse(): split CSV lines", "isValid(): email.contains('@')"]}
          tone="emerald"
        />
        <UmlBox
          x={436}
          y={148}
          w={300}
          h={86}
          stereotype="«concrete subclass 2»"
          title="JsonUserImporter"
          lines={["parse(): ObjectMapper", "onBeforePersist(): audit log"]}
          tone="sky"
        />
        <UmlArrow d="M 436 78 L 342 104" kind="extends" label="extends" lx={388} ly={76} />
        <UmlArrow d="M 436 190 L 342 162" kind="extends" label="extends" lx={388} ly={192} />
      </>
    ),
  },
  {
    id: "lesson-dp-visitor",
    title: "Visitor — Double Dispatch vs Java 21 Sealed Switch",
    family: "Behavioral",
    caption:
      "Step 1: shape.accept(visitor) resolves the runtime element; Step 2: visitor.visitCircle(this) resolves the exact overloaded operation.",
    render: () => (
      <>
        <UmlBox
          x={20}
          y={24}
          w={216}
          h={78}
          stereotype="«sealed element»"
          title="Shape"
          lines={["+ accept(ShapeVisitor<R>)"]}
          tone="violet"
          dashed
        />
        <UmlBox
          x={20}
          y={158}
          w={216}
          h={88}
          stereotype="«concrete element»"
          title="Circle(radius)"
          lines={[
            "accept(v):",
            "  return v.visitCircle(this)",
          ]}
          tone="emerald"
        />
        <UmlBox
          x={460}
          y={24}
          w={276}
          h={84}
          stereotype="«visitor interface»"
          title="ShapeVisitor<R>"
          lines={["+ visitCircle(Circle): R", "+ visitRectangle(Rect): R"]}
          tone="sky"
          dashed
        />
        <UmlBox
          x={460}
          y={158}
          w={276}
          h={88}
          stereotype="«concrete visitor»"
          title="AreaVisitor / SvgVisitor"
          lines={["adds new operations without", "editing Circle or Rectangle"]}
          tone="amber"
        />
        <UmlArrow d="M 128 158 L 128 104" kind="implements" />
        <UmlArrow d="M 598 158 L 598 110" kind="implements" />
        <UmlArrow
          d="M 236 62 L 458 62"
          label="1) accept(visitor)"
          lx={347}
          ly={48}
        />
        <UmlArrow
          d="M 236 202 L 458 202"
          kind="create"
          label="2) v.visitCircle(this)"
          lx={347}
          ly={188}
        />
        <PillNote x={378} y={262} text="Java 21 alt: exhaustive switch (shape) { case Circle(r) -> ... }" tone="violet" />
      </>
    ),
  },
];
