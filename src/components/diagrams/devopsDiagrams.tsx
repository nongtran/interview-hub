import type { LessonDiagramSpec } from "../LessonDiagram";

export const DEVOPS_DIAGRAMS: LessonDiagramSpec[] = [
  // 1. Containers & Multi-Stage Java Dockerfiles
  {
    id: "lesson-devops-basic-docker",
    badge: "Containers • Linux + Multi-Stage",
    accent: "sky",
    eyebrowPrefix: "DevOps Blueprint",
    title: "Linux Kernel Isolation (Namespaces + cgroups v2) & Multi-Stage Layered JVM Build",
    caption:
      "Containers share the host Linux kernel while namespaces isolate visibility and cgroups enforce memory/CPU ceilings. Multi-stage builds keep JDK/Maven out of production and cap JVM heap at 75% to avoid Exit 137 OOMKills.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Left: Multi-Stage Build */}
        <rect x="16" y="18" width="368" height="176" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="38" fill="#7dd3fc" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          MULTI-STAGE LAYERED DOCKERFILE
        </text>

        <rect x="30" y="52" width="144" height="126" rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
        <text x="102" y="72" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontWeight="800">
          Stage 1: Builder
        </text>
        <text x="102" y="90" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
          JDK 21 + Maven
        </text>
        <text x="102" y="110" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          1. COPY pom.xml
        </text>
        <text x="102" y="128" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          2. dependency:go-offline
        </text>
        <text x="102" y="146" textAnchor="middle" fill="#cbd5e1" fontSize="8.4">
          3. extract --layers
        </text>
        <text x="102" y="166" textAnchor="middle" fill="#fda4af" fontSize="8.2" fontFamily="monospace">
          (~700 MB discarded)
        </text>

        <line x1="174" y1="115" x2="210" y2="115" stroke="#34d399" strokeWidth="1.8" markerEnd={m.green} />

        <rect x="214" y="52" width="156" height="126" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.5" />
        <text x="292" y="72" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          Stage 2: Runtime
        </text>
        <text x="292" y="90" textAnchor="middle" fill="#a7f3d0" fontSize="8.5" fontFamily="monospace">
          JRE 21 • UID 1001
        </text>
        <rect x="226" y="100" width="132" height="18" rx="4" fill="#064e3b" />
        <text x="292" y="112" textAnchor="middle" fill="#d1fae5" fontSize="8" fontFamily="monospace">
          dependencies/ (cached)
        </text>
        <rect x="226" y="122" width="132" height="18" rx="4" fill="#064e3b" />
        <text x="292" y="134" textAnchor="middle" fill="#d1fae5" fontSize="8" fontFamily="monospace">
          spring-boot-loader/
        </text>
        <rect x="226" y="144" width="132" height="18" rx="4" fill="#172554" stroke="#38bdf8" strokeWidth="0.8" />
        <text x="292" y="156" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace">
          application/ (fast!)
        </text>

        {/* Right: cgroup Memory Budget */}
        <rect x="400" y="18" width="344" height="176" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="416" y="38" fill="#fcd34d" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          CGROUP V2 MEMORY LIMIT (1024 MiB)
        </text>
        <rect x="418" y="56" width="218" height="82" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.4" />
        <text x="527" y="90" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="800">
          JVM Heap (~75%)
        </text>
        <text x="527" y="108" textAnchor="middle" fill="#a7f3d0" fontSize="8.5" fontFamily="monospace">
          -XX:MaxRAMPercentage=75.0
        </text>

        <rect x="642" y="56" width="88" height="82" rx="8" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="686" y="84" textAnchor="middle" fill="#fcd34d" fontSize="9.5" fontWeight="800">
          Native
        </text>
        <text x="686" y="100" textAnchor="middle" fill="#fef3c7" fontSize="8">
          Metaspace
        </text>
        <text x="686" y="114" textAnchor="middle" fill="#fef3c7" fontSize="8">
          Stacks/Off
        </text>

        <text x="572" y="162" textAnchor="middle" fill="#fda4af" fontSize="8.8" fontWeight="700" fontFamily="monospace">
          Total RSS &gt; 1024 MiB → Kernel SIGKILL (Exit 137)
        </text>

        {/* Bottom: Host Kernel Isolation */}
        <rect x="16" y="210" width="728" height="78" rx="10" fill="#11192d" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="380" y="232" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="800" fontFamily="monospace">
          SHARED HOST LINUX KERNEL: NAMESPACES (SEE) + CGROUPS V2 (USE)
        </text>
        <text x="380" y="254" textAnchor="middle" fill="#e2e8f0" fontSize="9.2">
          PID • NET • MNT • UTS • IPC • USER Namespaces isolate processes | cgroups cap CPU &amp; RAM
        </text>
        <text x="380" y="272" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
          Zero Guest OS Overhead • Fast Sub-Second Start • Non-Root + Read-Only RootFS Hardening
        </text>
      </g>
    ),
  },

  // 2. Kubernetes Zero-Downtime Termination Timeline
  {
    id: "lesson-devops-int-k8s-cicd",
    badge: "Kubernetes • Zero-Downtime Drain",
    accent: "emerald",
    eyebrowPrefix: "DevOps Blueprint",
    title: "Kubernetes Pod Termination Race Condition & preStop Graceful Drain",
    caption:
      "EndpointSlice removal and container shutdown happen in parallel. A 10-second preStop sleep lets kube-proxy and Ingress finish draining routes BEFORE Spring Boot receives SIGTERM and gracefully finishes in-flight requests.",
    viewBox: "0 0 760 295",
    render: (m) => (
      <g>
        {/* Top Track: Control Plane / Network */}
        <rect x="16" y="18" width="728" height="114" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="38" fill="#7dd3fc" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          NETWORK PLANE (ASYNC ENDPOINT REMOVAL — TAKES ~2–6 SECONDS)
        </text>
        <rect x="32" y="54" width="150" height="58" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="107" y="78" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontWeight="700">
          t=0s: Pod Terminating
        </text>
        <text x="107" y="96" textAnchor="middle" fill="#7dd3fc" fontSize="8.4" fontFamily="monospace">
          API Server marks pod
        </text>

        <line x1="182" y1="83" x2="220" y2="83" stroke="#38bdf8" strokeWidth="1.6" markerEnd={m.sky} />

        <rect x="224" y="54" width="236" height="58" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="342" y="78" textAnchor="middle" fill="#c4b5fd" fontSize="9.8" fontWeight="700">
          t=1–6s: kube-proxy &amp; ALB Drain
        </text>
        <text x="342" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="8.4" fontFamily="monospace">
          Removes Pod IP from iptables/TG
        </text>

        <line x1="460" y1="83" x2="498" y2="83" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="502" y="54" width="226" height="58" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.4" />
        <text x="615" y="78" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          t=6s+: Zero New Traffic
        </text>
        <text x="615" y="96" textAnchor="middle" fill="#a7f3d0" fontSize="8.4" fontFamily="monospace">
          All LBs route to new pods only
        </text>

        {/* Bottom Track: Pod Lifecycle */}
        <rect x="16" y="150" width="728" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
        <text x="32" y="170" fill="#6ee7b7" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          POD LIFECYCLE (WITH preStop: sleep 10 + server.shutdown=graceful)
        </text>

        <rect x="32" y="186" width="212" height="62" rx="8" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="138" y="210" textAnchor="middle" fill="#fcd34d" fontSize="9.8" fontWeight="800">
          t=0–10s: preStop sleep 10
        </text>
        <text x="138" y="228" textAnchor="middle" fill="#fef3c7" fontSize="8.5" fontFamily="monospace">
          Port 8080 stays OPEN → 0 502s!
        </text>

        <line x1="244" y1="217" x2="274" y2="217" stroke="#fbbf24" strokeWidth="1.6" markerEnd={m.amber} />

        <rect x="278" y="186" width="240" height="62" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.5" />
        <text x="398" y="210" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          t=10–35s: SIGTERM → Graceful
        </text>
        <text x="398" y="228" textAnchor="middle" fill="#a7f3d0" fontSize="8.5" fontFamily="monospace">
          Finishes in-flight HTTP/DB work
        </text>

        <line x1="518" y1="217" x2="548" y2="217" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />

        <rect x="552" y="186" width="176" height="62" rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
        <text x="640" y="210" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontWeight="800">
          Clean Exit (0)
        </text>
        <text x="640" y="228" textAnchor="middle" fill="#cbd5e1" fontSize="8.4" fontFamily="monospace">
          Before t=45s SIGKILL
        </text>

        <text x="380" y="268" textAnchor="middle" fill="#94a3b8" fontSize="8.6" fontFamily="monospace">
          Probes: startupProbe (boot) • readinessProbe (traffic) • livenessProbe (local process only, NEVER DB!)
        </text>
      </g>
    ),
  },

  // 2b. Inline Section Diagram: Expand-and-Contract DB Migration
  {
    id: "section-devops-expand-contract",
    badge: "Zero-Downtime DB • Expand-Contract",
    accent: "violet",
    eyebrowPrefix: "Migration Blueprint",
    title: "Expand-and-Contract Zero-Downtime Schema Evolution Across Rolling Deploys",
    caption:
      "Because v1 and v2 pods share one database during rolling or canary updates, split breaking column renames into 3 backward-compatible phases so zero pods crash.",
    viewBox: "0 0 760 190",
    render: (m) => (
      <g>
        {[
          { x: 16, w: 226, t: "Phase 1: EXPAND (v1.1)", s1: "ADD COLUMN full_name (nullable)", s2: "CREATE INDEX CONCURRENTLY", c: "#38bdf8", bg: "#0e2238" },
          { x: 268, w: 224, t: "Phase 2: DUAL-WRITE (v1.2)", s1: "App writes old + new column", s2: "Throttled batch backfill", c: "#fbbf24", bg: "#211a0c" },
          { x: 518, w: 226, t: "Phase 3: CONTRACT (v1.3)", s1: "Switch reads → full_name", s2: "NOT VALID check + DROP old", c: "#34d399", bg: "#0c2620" },
        ].map((p, i) => (
          <g key={i}>
            <rect x={p.x} y="24" width={p.w} height="142" rx="10" fill={p.bg} stroke={p.c} strokeWidth="1.5" />
            <text x={p.x + p.w / 2} y="52" textAnchor="middle" fill={p.c} fontSize="10" fontWeight="800" fontFamily="monospace">
              {p.t}
            </text>
            <text x={p.x + p.w / 2} y="88" textAnchor="middle" fill="#f8fafc" fontSize="9.4" fontWeight="700">
              {p.s1}
            </text>
            <text x={p.x + p.w / 2} y="114" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
              {p.s2}
            </text>
            <text x={p.x + p.w / 2} y="146" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
              {i === 0 ? "Safe for v1.0 & v1.1 pods" : i === 1 ? "Instant rollback preserved" : "Zero ACCESS EXCLUSIVE lock"}
            </text>
          </g>
        ))}
        <line x1="242" y1="95" x2="266" y2="95" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />
        <line x1="492" y1="95" x2="516" y2="95" stroke="#fbbf24" strokeWidth="1.7" markerEnd={m.amber} />
      </g>
    ),
  },

  // 3. Terraform State Isolation & Multi-Window SLO Burn-Rate Alerting
  {
    id: "lesson-devops-adv-terraform-sre",
    badge: "IaC + SRE • State & Burn-Rate",
    accent: "amber",
    eyebrowPrefix: "SRE Blueprint",
    title: "Blast-Radius Terraform State Layers & Multi-Window SLO Burn-Rate Observability",
    caption:
      "Isolate Terraform state by account and blast radius so app deploys cannot touch VPCs or databases. Page on-call engineers via multi-window SLO burn-rate alerts linked by trace_id across metrics, traces, and logs.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Top: Terraform State Partitioning */}
        <rect x="16" y="16" width="728" height="120" rx="10" fill="#0f172a" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="32" y="36" fill="#c4b5fd" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          TERRAFORM BLAST-RADIUS STATE ISOLATION (ENCRYPTED S3 + LOCKFILE)
        </text>
        {[
          { x: 32, w: 214, t: "01-network.tfstate", s: "VPC, Subnets, TGW (Quarterly)", c: "#f472b6" },
          { x: 272, w: 214, t: "02-data.tfstate", s: "RDS, MSK, DynamoDB (Monthly)", c: "#fbbf24" },
          { x: 512, w: 214, t: "03-apps/<svc>.tfstate", s: "ECS/EKS Service (Daily PRs)", c: "#34d399" },
        ].map((s, i) => (
          <g key={i}>
            <rect x={s.x} y="50" width={s.w} height="68" rx="8" fill="#11192d" stroke={s.c} strokeWidth="1.4" />
            <text x={s.x + s.w / 2} y="75" textAnchor="middle" fill={s.c} fontSize="10" fontWeight="800" fontFamily="monospace">
              {s.t}
            </text>
            <text x={s.x + s.w / 2} y="96" textAnchor="middle" fill="#cbd5e1" fontSize="8.6">
              {s.s}
            </text>
          </g>
        ))}
        <line x1="246" y1="84" x2="270" y2="84" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" markerEnd={m.sky} />
        <line x1="486" y1="84" x2="510" y2="84" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" markerEnd={m.green} />

        {/* Bottom: Multi-Window Burn Rate & Three Pillars */}
        <rect x="16" y="152" width="728" height="136" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
        <text x="32" y="172" fill="#6ee7b7" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          MULTI-WINDOW SLO BURN-RATE ALERTING → 3 PILLARS CORRELATED BY trace_id
        </text>

        <rect x="32" y="188" width="214" height="82" rx="8" fill="#260b14" stroke="#fb7185" strokeWidth="1.4" />
        <text x="139" y="209" textAnchor="middle" fill="#fda4af" fontSize="9.8" fontWeight="800">
          1. Metrics (Prometheus)
        </text>
        <text x="139" y="227" textAnchor="middle" fill="#fecdd3" fontSize="8.6" fontFamily="monospace">
          14.4x burn (1h AND 5m) → PAGE
        </text>
        <text x="139" y="245" textAnchor="middle" fill="#fcd34d" fontSize="8.4" fontFamily="monospace">
          3.0x burn (12h) → TICKET
        </text>
        <text x="139" y="261" textAnchor="middle" fill="#94a3b8" fontSize="8">
          Exemplar carries trace_id
        </text>

        <line x1="246" y1="229" x2="274" y2="229" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        <rect x="278" y="188" width="206" height="82" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="381" y="209" textAnchor="middle" fill="#7dd3fc" fontSize="9.8" fontWeight="800">
          2. Traces (OpenTelemetry)
        </text>
        <text x="381" y="229" textAnchor="middle" fill="#e0f2fe" fontSize="8.6">
          Pinpoint exact slow/failing
        </text>
        <text x="381" y="246" textAnchor="middle" fill="#e0f2fe" fontSize="8.6">
          microservice or SQL span
        </text>
        <text x="381" y="262" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace">
          W3C traceparent header
        </text>

        <line x1="484" y1="229" x2="512" y2="229" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />

        <rect x="516" y="188" width="212" height="82" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.4" />
        <text x="622" y="209" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          3. Structured JSON Logs
        </text>
        <text x="622" y="229" textAnchor="middle" fill="#d1fae5" fontSize="8.6">
          Filter by trace_id + orderId
        </text>
        <text x="622" y="246" textAnchor="middle" fill="#d1fae5" fontSize="8.6">
          Root cause in &lt; 2 min MTTR
        </text>
        <text x="622" y="262" textAnchor="middle" fill="#6ee7b7" fontSize="8" fontFamily="monospace">
          Symptom → Cause workflow
        </text>
      </g>
    ),
  },
];
