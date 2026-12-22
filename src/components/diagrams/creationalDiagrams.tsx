import {
  PillNote,
  UmlArrow,
  UmlBox,
  type PatternDiagramSpec,
} from "./diagramPrimitives";

export const CREATIONAL_DIAGRAMS: PatternDiagramSpec[] = [
  {
    id: "lesson-dp-singleton",
    title: "Singleton — Thread-Safe Single Instance",
    family: "Creational",
    caption:
      "Multiple callers resolve the exact same JVM-initialized instance through a single controlled access point.",
    render: () => (
      <>
        <UmlBox
          x={28}
          y={42}
          w={150}
          h={62}
          stereotype="«caller»"
          title="Thread A"
          lines={["getInstance()"]}
          tone="slate"
        />
        <UmlBox
          x={28}
          y={162}
          w={150}
          h={62}
          stereotype="«caller»"
          title="Thread B"
          lines={["getInstance()"]}
          tone="slate"
        />
        <UmlBox
          x={280}
          y={48}
          w={230}
          h={168}
          stereotype="«enum / holder»"
          title="FeatureFlagRegistry"
          lines={[
            "- INSTANCE (1x in JVM)",
            "- private constructor()",
            "──────────────────────",
            "+ getInstance(): Self",
            "+ isEnabled(key): bool",
            "+ setFlag(k, v): void",
          ]}
          tone="violet"
        />
        <UmlBox
          x={570}
          y={94}
          w={162}
          h={80}
          stereotype="«shared heap»"
          title="Single Object"
          lines={["refA == refB : true", "ConcurrentHashMap"]}
          tone="emerald"
        />
        <UmlArrow d="M 178 74 L 278 106" label="calls" lx={226} ly={78} />
        <UmlArrow d="M 178 192 L 278 158" label="calls" lx={226} ly={188} />
        <UmlArrow
          d="M 510 134 L 568 134"
          kind="create"
          label="1x"
          lx={539}
          ly={120}
        />
        <PillNote x={395} y={248} text="JVM <clinit> guarantees lock-free safety" tone="amber" />
      </>
    ),
  },
  {
    id: "lesson-dp-factory-method",
    title: "Factory Method — Polymorphic Object Creation",
    family: "Creational",
    caption:
      "The abstract Creator runs the core workflow and delegates concrete Product instantiation to subclasses.",
    render: () => (
      <>
        <UmlBox
          x={32}
          y={24}
          w={235}
          h={92}
          stereotype="«abstract creator»"
          title="NotificationDispatcher"
          lines={[
            "+ dispatch(to, msg)",
            "# createChannel(): Channel",
          ]}
          tone="violet"
          dashed
        />
        <UmlBox
          x={468}
          y={24}
          w={248}
          h={78}
          stereotype="«interface»"
          title="NotificationChannel"
          lines={["+ send(to, msg): String"]}
          tone="sky"
          dashed
        />
        <UmlBox
          x={24}
          y={178}
          w={124}
          h={72}
          title="EmailDispatcher"
          lines={["createChannel()"]}
          tone="emerald"
        />
        <UmlBox
          x={164}
          y={178}
          w={124}
          h={72}
          title="SlackDispatcher"
          lines={["createChannel()"]}
          tone="emerald"
        />
        <UmlBox
          x={452}
          y={178}
          w={130}
          h={72}
          title="EmailChannel"
          lines={["send(...)"]}
          tone="emerald"
        />
        <UmlBox
          x={598}
          y={178}
          w={130}
          h={72}
          title="SlackChannel"
          lines={["send(...)"]}
          tone="emerald"
        />
        <UmlArrow
          d="M 267 62 L 466 62"
          kind="call"
          label="uses interface"
          lx={366}
          ly={50}
        />
        <UmlArrow d="M 86 178 L 126 118" kind="extends" />
        <UmlArrow d="M 226 178 L 186 118" kind="extends" />
        <UmlArrow d="M 517 178 L 560 104" kind="implements" />
        <UmlArrow d="M 663 178 L 624 104" kind="implements" />
        <UmlArrow
          d="M 288 214 L 450 214"
          kind="create"
          label="«creates»"
          lx={368}
          ly={202}
        />
      </>
    ),
  },
  {
    id: "lesson-dp-abstract-factory",
    title: "Abstract Factory — Coherent Product Families",
    family: "Creational",
    caption:
      "Clients depend on one CloudFactory so Compute and Storage always belong to the same compatible provider family.",
    render: () => (
      <>
        <UmlBox
          x={20}
          y={94}
          w={150}
          h={82}
          stereotype="«client»"
          title="Provisioner"
          lines={["- factory", "+ provision()"]}
          tone="slate"
        />
        <UmlBox
          x={224}
          y={20}
          w={216}
          h={84}
          stereotype="«interface»"
          title="CloudFactory"
          lines={["+ createCompute()", "+ createStorage()"]}
          tone="violet"
          dashed
        />
        <UmlBox
          x={216}
          y={166}
          w={110}
          h={74}
          title="AwsFactory"
          lines={["EC2 + S3"]}
          tone="amber"
        />
        <UmlBox
          x={338}
          y={166}
          w={110}
          h={74}
          title="GcpFactory"
          lines={["GCE + GCS"]}
          tone="sky"
        />
        <UmlBox
          x={520}
          y={24}
          w={216}
          h={88}
          stereotype="«AWS family»"
          title="EC2 + S3 Bucket"
          lines={["ComputeInstance", "ObjectStorage"]}
          tone="amber"
        />
        <UmlBox
          x={520}
          y={156}
          w={216}
          h={88}
          stereotype="«GCP family»"
          title="GCE + GCS Bucket"
          lines={["ComputeInstance", "ObjectStorage"]}
          tone="sky"
        />
        <UmlArrow d="M 170 120 L 222 72" label="uses" lx={192} ly={84} />
        <UmlArrow d="M 270 166 L 306 106" kind="implements" />
        <UmlArrow d="M 392 166 L 358 106" kind="implements" />
        <UmlArrow
          d="M 326 184 L 518 76"
          kind="create"
          label="creates AWS"
          lx={450}
          ly={116}
        />
        <UmlArrow
          d="M 448 202 L 518 202"
          kind="create"
          label="creates GCP"
          lx={482}
          ly={226}
        />
      </>
    ),
  },
  {
    id: "lesson-dp-builder",
    title: "Builder — Fluent Step-by-Step Immutable Construction",
    family: "Creational",
    caption:
      "Required fields enter builder(baseUrl); optional settings chain fluently; build() validates and emits an immutable record.",
    render: () => (
      <>
        <UmlBox
          x={20}
          y={84}
          w={150}
          h={94}
          stereotype="«caller»"
          title="Client"
          lines={[
            "builder(url)",
            ".readTimeout(..)",
            ".maxRetries(3)",
            ".build()",
          ]}
          tone="slate"
        />
        <UmlBox
          x={236}
          y={38}
          w={230}
          h={186}
          stereotype="«fluent builder»"
          title="HttpClientConfig.Builder"
          lines={[
            "- final baseUrl (req)",
            "- connectTimeout = 3s",
            "- readTimeout = 10s",
            "- maxRetries = 2",
            "──────────────────────",
            "+ readTimeout(d): this",
            "+ maxRetries(n): this",
            "+ build(): Config",
          ]}
          tone="violet"
        />
        <UmlBox
          x={536}
          y={66}
          w={202}
          h={130}
          stereotype="«immutable record»"
          title="HttpClientConfig"
          lines={[
            "+ baseUrl()",
            "+ readTimeout()",
            "+ defaultHeaders()",
            "Map.copyOf() safe",
          ]}
          tone="emerald"
        />
        <UmlArrow d="M 170 130 L 234 130" label="fluent chain" lx={202} ly={116} />
        <UmlArrow
          d="M 466 130 L 534 130"
          kind="create"
          label="build()"
          lx={500}
          ly={116}
        />
        <PillNote x={351} y={250} text="Validates cross-field invariants atomically in build()" tone="amber" />
      </>
    ),
  },
  {
    id: "lesson-dp-prototype",
    title: "Prototype — Deep-Copy Registry Without Object.clone()",
    family: "Creational",
    caption:
      "TemplateRegistry stores golden prototypes and returns isolated deep copies via a copy constructor so clones never share mutable lists.",
    render: () => (
      <>
        <UmlBox
          x={24}
          y={82}
          w={176}
          h={98}
          stereotype="«registry»"
          title="TemplateRegistry"
          lines={[
            "- Map<K, Template>",
            "+ register(k, proto)",
            "+ createFrom(k)",
          ]}
          tone="violet"
        />
        <UmlBox
          x={274}
          y={34}
          w={200}
          h={86}
          stereotype="«prototype»"
          title="Baseline Template"
          lines={[
            "steps: [lint, test]",
            "+ deepCopy(): Self",
          ]}
          tone="sky"
        />
        <UmlBox
          x={534}
          y={34}
          w={200}
          h={86}
          stereotype="«isolated clone»"
          title="Clone A (Staging)"
          lines={[
            "new ArrayList<>(src)",
            "+ addStep('canary')",
          ]}
          tone="emerald"
        />
        <UmlBox
          x={534}
          y={156}
          w={200}
          h={86}
          stereotype="«isolated clone»"
          title="Clone B (Prod)"
          lines={[
            "new ArrayList<>(src)",
            "+ addStep('smoke')",
          ]}
          tone="emerald"
        />
        <UmlArrow d="M 200 116 L 272 82" label="lookup" lx={236} ly={84} />
        <UmlArrow
          d="M 474 76 L 532 76"
          kind="create"
          label="deepCopy()"
          lx={503}
          ly={62}
        />
        <UmlArrow
          d="M 474 96 L 532 192"
          kind="create"
          label="deepCopy()"
          lx={480}
          ly={164}
        />
        <PillNote x={260} y={228} text="Mutating Clone A never corrupts Prototype or Clone B" tone="amber" />
      </>
    ),
  },
];
