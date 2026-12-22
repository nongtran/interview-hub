import {
  PillNote,
  UmlArrow,
  UmlBox,
  type PatternDiagramSpec,
} from "./diagramPrimitives";

export const STRUCTURAL_DIAGRAMS: PatternDiagramSpec[] = [
  {
    id: "lesson-dp-adapter",
    title: "Adapter — Translating Incompatible Interfaces (A → B)",
    family: "Structural",
    caption:
      "LegacyBankAdapter implements our clean domain PaymentPort and translates cents/receipts to the legacy vendor SDK.",
    render: () => (
      <>
        <UmlBox
          x={20}
          y={94}
          w={140}
          h={78}
          stereotype="«domain client»"
          title="OrderService"
          lines={["port.charge(..)"]}
          tone="slate"
        />
        <UmlBox
          x={216}
          y={22}
          w={196}
          h={78}
          stereotype="«target interface»"
          title="PaymentPort"
          lines={["+ charge(id, cents)"]}
          tone="violet"
          dashed
        />
        <UmlBox
          x={216}
          y={156}
          w={196}
          h={92}
          stereotype="«object adapter»"
          title="LegacyBankAdapter"
          lines={[
            "- sdk: LegacyBankSdk",
            "+ charge(id, cents)",
            "  cents / 100.0 -> XML",
          ]}
          tone="emerald"
        />
        <UmlBox
          x={504}
          y={156}
          w={230}
          h={92}
          stereotype="«adaptee / 3rd-party»"
          title="LegacyBankSdk"
          lines={[
            "+ submitXmlTransfer(",
            "    ref, double dollars)",
          ]}
          tone="rose"
        />
        <UmlArrow d="M 160 116 L 214 70" label="calls" lx={182} ly={82} />
        <UmlArrow d="M 314 156 L 314 102" kind="implements" label="implements" lx={358} ly={130} />
        <UmlArrow
          d="M 412 202 L 502 202"
          kind="compose"
          label="adapts"
          lx={458}
          ly={188}
        />
      </>
    ),
  },
  {
    id: "lesson-dp-bridge",
    title: "Bridge — Decoupling Two Independent Hierarchies (N + M)",
    family: "Structural",
    caption:
      "Alert policies (Axis 1) hold a Bridge reference to MessageSender transports (Axis 2), avoiding N × M subclasses.",
    render: () => (
      <>
        <UmlBox
          x={36}
          y={22}
          w={230}
          h={88}
          stereotype="«abstraction (Axis 1)»"
          title="Alert"
          lines={["# sender: MessageSender", "+ trigger(target, msg)"]}
          tone="violet"
          dashed
        />
        <UmlBox
          x={468}
          y={22}
          w={250}
          h={82}
          stereotype="«implementation (Axis 2)»"
          title="MessageSender"
          lines={["+ deliver(to, subj, body)"]}
          tone="sky"
          dashed
        />
        <UmlBox
          x={20}
          y={172}
          w={128}
          h={72}
          title="CriticalAlert"
          lines={["SEV-1 prefix"]}
          tone="emerald"
        />
        <UmlBox
          x={164}
          y={172}
          w={128}
          h={72}
          title="DigestAlert"
          lines={["Daily summary"]}
          tone="emerald"
        />
        <UmlBox
          x={452}
          y={172}
          w={134}
          h={72}
          title="EmailSender"
          lines={["SMTP deliver"]}
          tone="amber"
        />
        <UmlBox
          x={602}
          y={172}
          w={134}
          h={72}
          title="PagerDutySender"
          lines={["Incident API"]}
          tone="amber"
        />
        <UmlArrow
          d="M 266 64 L 466 64"
          kind="compose"
          label="«Bridge» has-a"
          lx={366}
          ly={50}
        />
        <UmlArrow d="M 84 172 L 122 112" kind="extends" />
        <UmlArrow d="M 228 172 L 188 112" kind="extends" />
        <UmlArrow d="M 518 172 L 560 106" kind="implements" />
        <UmlArrow d="M 668 172 L 626 106" kind="implements" />
      </>
    ),
  },
  {
    id: "lesson-dp-composite",
    title: "Composite — Uniform Tree Traversal (Part-Whole)",
    family: "Structural",
    caption:
      "Both LineItem (Leaf) and Bundle (Composite) implement PriceNode so callers compute nested totals recursively without instanceof.",
    render: () => (
      <>
        <UmlBox
          x={20}
          y={32}
          w={140}
          h={74}
          stereotype="«client»"
          title="CartService"
          lines={["root.totalCents()"]}
          tone="slate"
        />
        <UmlBox
          x={248}
          y={22}
          w={230}
          h={82}
          stereotype="«sealed interface»"
          title="PriceNode"
          lines={["+ label(): String", "+ totalCents(): long"]}
          tone="violet"
          dashed
        />
        <UmlBox
          x={140}
          y={168}
          w={194}
          h={82}
          stereotype="«leaf record»"
          title="LineItem"
          lines={["unitPriceCents * qty", "returns leaf total"]}
          tone="emerald"
        />
        <UmlBox
          x={426}
          y={168}
          w={252}
          h={82}
          stereotype="«composite record»"
          title="Bundle"
          lines={["children: List<PriceNode>", "sums children.totalCents()"]}
          tone="sky"
        />
        <UmlArrow d="M 160 64 L 246 64" label="uses" lx={203} ly={52} />
        <UmlArrow d="M 237 168 L 320 106" kind="implements" />
        <UmlArrow d="M 508 168 L 418 106" kind="implements" />
        <UmlArrow
          d="M 678 208 L 724 208 L 724 64 L 480 64"
          kind="compose"
          label="0..* children"
          lx={622}
          ly={50}
        />
      </>
    ),
  },
  {
    id: "lesson-dp-decorator",
    title: "Decorator — Dynamic Behavior Layering (IS-A + HAS-A)",
    family: "Structural",
    caption:
      "Wrappers share the exact same PriceLookup interface and stack responsibilities cleanly at runtime (Timed → Caching → Remote).",
    render: () => (
      <>
        <UmlBox
          x={20}
          y={94}
          w={120}
          h={76}
          stereotype="«caller»"
          title="Client"
          lines={["fetchPrice()"]}
          tone="slate"
        />
        <rect
          x={186}
          y={28}
          width={546}
          height={212}
          rx={16}
          fill="#17112b"
          stroke="#8b5cf6"
          strokeWidth={1.8}
        />
        <text
          x={204}
          y={52}
          fill="#c4b5fd"
          fontSize={11}
          fontWeight={700}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          Decorator 2: TimedPriceLookup (logs latency)
        </text>
        <rect
          x={216}
          y={68}
          width={486}
          height={152}
          rx={13}
          fill="#081c2b"
          stroke="#38bdf8"
          strokeWidth={1.6}
        />
        <text
          x={234}
          y={92}
          fill="#7dd3fc"
          fontSize={11}
          fontWeight={700}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          Decorator 1: CachingPriceLookup (ConcurrentHashMap)
        </text>
        <UmlBox
          x={256}
          y={112}
          w={406}
          h={86}
          stereotype="«concrete component»"
          title="RemoteCatalogClient implements PriceLookup"
          lines={["+ fetchPriceCents(sku): remote HTTP lookup"]}
          tone="emerald"
        />
        <UmlArrow d="M 140 132 L 184 132" label="calls" lx={162} ly={118} />
        <PillNote x={459} y={260} text="All 3 layers implement the exact same PriceLookup interface" tone="amber" />
      </>
    ),
  },
  {
    id: "lesson-dp-facade",
    title: "Facade — Simplified Entry Point Over Subsystems",
    family: "Structural",
    caption:
      "Callers invoke a single placeOrder() method on CheckoutFacade instead of orchestrating 4 separate subsystem services.",
    render: () => (
      <>
        <UmlBox
          x={22}
          y={96}
          w={140}
          h={78}
          stereotype="«caller»"
          title="REST Controller"
          lines={["placeOrder(req)"]}
          tone="slate"
        />
        <UmlBox
          x={228}
          y={76}
          w={210}
          h={118}
          stereotype="«facade»"
          title="CheckoutFacade"
          lines={[
            "+ placeOrder(req):",
            "  1. reserve stock",
            "  2. compute tax",
            "  3. charge & email",
          ]}
          tone="violet"
        />
        <UmlBox x={524} y={18} w={210} h={48} title="InventoryService" lines={["reserve(sku, qty)"]} tone="emerald" />
        <UmlBox x={524} y={80} w={210} h={48} title="TaxCalculator" lines={["computeTaxCents()"]} tone="sky" />
        <UmlBox x={524} y={142} w={210} h={48} title="BillingService" lines={["charge(email, total)"]} tone="amber" />
        <UmlBox x={524} y={204} w={210} h={48} title="ReceiptMailer" lines={["sendConfirmation()"]} tone="rose" />
        <UmlArrow d="M 162 135 L 226 135" label="1 call" lx={194} ly={121} />
        <UmlArrow d="M 438 106 L 522 42" />
        <UmlArrow d="M 438 126 L 522 104" />
        <UmlArrow d="M 438 148 L 522 166" />
        <UmlArrow d="M 438 168 L 522 228" />
      </>
    ),
  },
  {
    id: "lesson-dp-flyweight",
    title: "Flyweight — Shared Immutable Intrinsic State Pool",
    family: "Structural",
    caption:
      "Millions of lightweight PlacedGlyph objects store only extrinsic (char, x, y) and share a few immutable GlyphStyle flyweights.",
    render: () => (
      <>
        <UmlBox
          x={20}
          y={24}
          w={196}
          h={64}
          stereotype="«extrinsic context #1»"
          title="PlacedGlyph('A', 10, 20)"
          lines={["style -> shared ref"]}
          tone="slate"
        />
        <UmlBox
          x={20}
          y={106}
          w={196}
          h={64}
          stereotype="«extrinsic context #2»"
          title="PlacedGlyph('B', 24, 20)"
          lines={["style -> shared ref"]}
          tone="slate"
        />
        <UmlBox
          x={20}
          y={188}
          w={196}
          h={64}
          stereotype="«extrinsic context #N»"
          title="PlacedGlyph('Z', 80, 40)"
          lines={["style -> shared ref"]}
          tone="slate"
        />
        <UmlBox
          x={300}
          y={76}
          w={226}
          h={118}
          stereotype="«shared immutable flyweight»"
          title="GlyphStyle (record)"
          lines={[
            "font: 'Inter' (intrinsic)",
            "size: 14pt    (intrinsic)",
            "color: '#fff' (intrinsic)",
            "+ render(ch, x, y)",
          ]}
          tone="emerald"
        />
        <UmlBox
          x={566}
          y={88}
          w={172}
          h={94}
          stereotype="«pool factory»"
          title="GlyphStyleFactory"
          lines={["ConcurrentHashMap", "computeIfAbsent()"]}
          tone="violet"
        />
        <UmlArrow d="M 216 56 L 298 112" kind="compose" />
        <UmlArrow d="M 216 138 L 298 138" kind="compose" label="shares 1x" lx={258} ly={124} />
        <UmlArrow d="M 216 220 L 298 164" kind="compose" />
        <UmlArrow d="M 566 135 L 528 135" kind="create" label="interns" lx={547} ly={121} />
        <PillNote x={413} y={248} text="Intrinsic = immutable & shared | Extrinsic = passed per call" tone="amber" />
      </>
    ),
  },
  {
    id: "lesson-dp-proxy",
    title: "Proxy — Controlled Access & Spring AOP Interception",
    family: "Structural",
    caption:
      "The Proxy implements the same DocumentVault interface, intercepting calls for RBAC/logging/@Transactional before delegating to the real target.",
    render: () => (
      <>
        <UmlBox
          x={18}
          y={114}
          w={130}
          h={76}
          stereotype="«caller»"
          title="Client"
          lines={["readSecret(..)"]}
          tone="slate"
        />
        <UmlBox
          x={280}
          y={18}
          w={230}
          h={72}
          stereotype="«subject interface»"
          title="DocumentVault"
          lines={["+ readSecret(docId, role)"]}
          tone="violet"
          dashed
        />
        <UmlBox
          x={208}
          y={144}
          w={216}
          h={102}
          stereotype="«proxy / AOP interceptor»"
          title="RbacDocumentProxy"
          lines={[
            "1. verify role == ADMIN",
            "2. audit / start TX",
            "3. delegate -> realVault",
          ]}
          tone="amber"
        />
        <UmlBox
          x={510}
          y={144}
          w={226}
          h={102}
          stereotype="«real subject»"
          title="RealDocumentVault"
          lines={[
            "+ readSecret(docId, role)",
            "fetches encrypted payload",
          ]}
          tone="emerald"
        />
        <UmlArrow d="M 148 156 L 206 184" label="calls" lx={174} ly={156} />
        <UmlArrow d="M 316 144 L 368 92" kind="implements" />
        <UmlArrow d="M 600 144 L 448 92" kind="implements" />
        <UmlArrow
          d="M 424 195 L 508 195"
          kind="compose"
          label="if allowed"
          lx={466}
          ly={181}
        />
      </>
    ),
  },
];
