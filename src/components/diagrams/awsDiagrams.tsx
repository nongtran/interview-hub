import type { LessonDiagramSpec } from "../LessonDiagram";

export const AWS_DIAGRAMS: LessonDiagramSpec[] = [
  // 1. Multi-AZ 3-Tier VPC & Endpoints
  {
    id: "lesson-aws-basic-vpc",
    badge: "AWS VPC • Multi-AZ + Endpoints",
    accent: "amber",
    eyebrowPrefix: "AWS Blueprint",
    title: "Production 3-Tier Multi-AZ VPC, SG-to-SG Chaining & Free S3/DDB Gateway Endpoints",
    caption:
      "Deploy 1 NAT Gateway per AZ for AZ-fault isolation, chain Security Groups without hardcoded IPs (ALB SG → App SG → RDS SG), and attach free Gateway VPC Endpoints for S3 and DynamoDB to eliminate NAT per-GB fees.",
    viewBox: "0 0 760 310",
    render: (m) => (
      <g>
        {/* Outer VPC Frame */}
        <rect x="14" y="14" width="732" height="282" rx="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="30" y="34" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
          PRODUCTION VPC (10.0.0.0/16) — AZ-a / AZ-b / AZ-c
        </text>

        {/* Tier 1: Public Subnets */}
        <rect x="28" y="46" width="194" height="176" rx="9" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="125" y="66" textAnchor="middle" fill="#7dd3fc" fontSize="9.6" fontWeight="800" fontFamily="monospace">
          PUBLIC SUBNETS
        </text>
        <text x="125" y="81" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          0.0.0.0/0 → IGW
        </text>
        <rect x="42" y="92" width="166" height="46" rx="7" fill="#172554" stroke="#38bdf8" strokeWidth="1.2" />
        <text x="125" y="112" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontWeight="700">
          ALB (HTTPS :443)
        </text>
        <text x="125" y="128" textAnchor="middle" fill="#7dd3fc" fontSize="8.3" fontFamily="monospace">
          alb-sg
        </text>
        <rect x="42" y="150" width="166" height="56" rx="7" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.2" />
        <text x="125" y="172" textAnchor="middle" fill="#fcd34d" fontSize="9.6" fontWeight="800">
          NAT Gateway (1/AZ)
        </text>
        <text x="125" y="190" textAnchor="middle" fill="#cbd5e1" fontSize="8.2">
          External API egress only
        </text>

        <line x1="208" y1="115" x2="246" y2="115" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        {/* Tier 2: Private App Subnets */}
        <rect x="250" y="46" width="218" height="176" rx="9" fill="#0c2620" stroke="#34d399" strokeWidth="1.4" />
        <text x="359" y="66" textAnchor="middle" fill="#6ee7b7" fontSize="9.6" fontWeight="800" fontFamily="monospace">
          PRIVATE APP SUBNETS
        </text>
        <text x="359" y="81" textAnchor="middle" fill="#94a3b8" fontSize="8.2">
          No Public IPs • Local-AZ NAT
        </text>
        <rect x="264" y="92" width="190" height="62" rx="7" fill="#064e3b" stroke="#34d399" strokeWidth="1.3" />
        <text x="359" y="114" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontWeight="700">
          ECS / EKS Spring Pods
        </text>
        <text x="359" y="131" textAnchor="middle" fill="#a7f3d0" fontSize="8.4" fontFamily="monospace">
          app-sg: :8080 from alb-sg
        </text>
        <text x="359" y="146" textAnchor="middle" fill="#6ee7b7" fontSize="8">
          Stateful SG-to-SG Chaining
        </text>

        <rect x="264" y="164" width="190" height="44" rx="7" fill="#171d38" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="359" y="183" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="800">
          Interface PrivateLink ENI
        </text>
        <text x="359" y="198" textAnchor="middle" fill="#cbd5e1" fontSize="8">
          ECR • Secrets Mgr • STS
        </text>

        <line x1="454" y1="123" x2="492" y2="123" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />

        {/* Tier 3: Isolated Data Subnets */}
        <rect x="496" y="46" width="234" height="176" rx="9" fill="#211226" stroke="#f472b6" strokeWidth="1.4" />
        <text x="613" y="66" textAnchor="middle" fill="#f9a8d4" fontSize="9.6" fontWeight="800" fontFamily="monospace">
          ISOLATED DATA SUBNETS
        </text>
        <text x="613" y="81" textAnchor="middle" fill="#fda4af" fontSize="8.2">
          ZERO Route to IGW or NAT!
        </text>
        <rect x="510" y="94" width="206" height="58" rx="7" fill="#3b0764" stroke="#f472b6" strokeWidth="1.2" />
        <text x="613" y="117" textAnchor="middle" fill="#fdf4ff" fontSize="10" fontWeight="700">
          RDS / Aurora Multi-AZ
        </text>
        <text x="613" y="135" textAnchor="middle" fill="#f9a8d4" fontSize="8.4" fontFamily="monospace">
          rds-sg: :5432 from app-sg
        </text>
        <rect x="510" y="162" width="206" height="46" rx="7" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.1" />
        <text x="613" y="182" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontWeight="700">
          ElastiCache Redis Cluster
        </text>
        <text x="613" y="198" textAnchor="middle" fill="#cbd5e1" fontSize="8.2" fontFamily="monospace">
          :6379 from app-sg only
        </text>

        {/* Bottom Banner: Free Gateway VPC Endpoint */}
        <rect x="28" y="236" width="702" height="46" rx="8" fill="#064e3b" stroke="#34d399" strokeWidth="1.4" />
        <text x="379" y="256" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800" fontFamily="monospace">
          FREE GATEWAY VPC ENDPOINTS → AMAZON S3 &amp; DYNAMODB ($0/HR, $0/GB)
        </text>
        <text x="379" y="273" textAnchor="middle" fill="#d1fae5" fontSize="8.6">
          Private App route tables bypass NAT Gateways completely for S3/DDB traffic over AWS private backbone
        </text>
      </g>
    ),
  },

  // 2. IAM Policy Evaluation & Cross-Account STS + Compute
  {
    id: "lesson-aws-int-iam-compute",
    badge: "AWS IAM • Evaluation & Compute",
    accent: "violet",
    eyebrowPrefix: "AWS Blueprint",
    title: "IAM Policy Evaluation Funnel, Cross-Account STS & Java Compute Trade-Offs",
    caption:
      "Every AWS request starts at Implicit Deny; any Explicit Deny anywhere immediately wins. Cross-account STS AssumeRole requires mutual consent from both the caller's Identity Policy and the target Role's Trust Policy.",
    viewBox: "0 0 760 305",
    render: (m) => (
      <g>
        {/* Top: IAM Evaluation Chain */}
        <rect x="16" y="16" width="728" height="122" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.5" />
        <text x="32" y="36" fill="#fda4af" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          IAM POLICY EVALUATION ORDER (DEFAULT = IMPLICIT DENY)
        </text>
        {[
          { x: 28, w: 126, t: "1. Explicit Deny", s: "Always WINS!", c: "#fb7185", bg: "#260b14" },
          { x: 170, w: 124, t: "2. Org SCP / RCP", s: "Account guardrail", c: "#fbbf24", bg: "#211a0c" },
          { x: 310, w: 132, t: "3. Resource Policy", s: "S3/KMS/Trust", c: "#a78bfa", bg: "#1c1338" },
          { x: 458, w: 128, t: "4. Perm Boundary", s: "Max ceiling", c: "#38bdf8", bg: "#0e2238" },
          { x: 602, w: 128, t: "5. Identity Policy", s: "Role/Pod allow", c: "#34d399", bg: "#0c2620" },
        ].map((p, i) => (
          <g key={i}>
            <rect x={p.x} y="50" width={p.w} height="68" rx="8" fill={p.bg} stroke={p.c} strokeWidth="1.4" />
            <text x={p.x + p.w / 2} y="76" textAnchor="middle" fill={p.c} fontSize="9.5" fontWeight="800">
              {p.t}
            </text>
            <text x={p.x + p.w / 2} y="97" textAnchor="middle" fill="#e2e8f0" fontSize="8.4">
              {p.s}
            </text>
          </g>
        ))}
        <line x1="154" y1="84" x2="168" y2="84" stroke="#fb7185" strokeWidth="1.4" markerEnd={m.pink} />
        <line x1="294" y1="84" x2="308" y2="84" stroke="#fbbf24" strokeWidth="1.4" markerEnd={m.amber} />
        <line x1="442" y1="84" x2="456" y2="84" stroke="#a78bfa" strokeWidth="1.4" markerEnd={m.violet} />
        <line x1="586" y1="84" x2="600" y2="84" stroke="#38bdf8" strokeWidth="1.4" markerEnd={m.sky} />

        {/* Bottom Left: Cross-Account STS */}
        <rect x="16" y="154" width="356" height="134" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="174" fill="#7dd3fc" fontSize="9.6" fontWeight="800" fontFamily="monospace">
          ZERO-TRUST CROSS-ACCOUNT STS ASSUMEROLE
        </text>
        <rect x="30" y="190" width="134" height="58" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="97" y="213" textAnchor="middle" fill="#f8fafc" fontSize="9.6" fontWeight="700">
          Account A Role
        </text>
        <text x="97" y="231" textAnchor="middle" fill="#7dd3fc" fontSize="8.2" fontFamily="monospace">
          Allow sts:AssumeRole
        </text>

        <line x1="164" y1="219" x2="210" y2="219" stroke="#34d399" strokeWidth="1.7" markerEnd={m.green} />
        <text x="187" y="210" textAnchor="middle" fill="#6ee7b7" fontSize="7.8" fontFamily="monospace">
          ExtId
        </text>

        <rect x="214" y="190" width="142" height="58" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.3" />
        <text x="285" y="213" textAnchor="middle" fill="#ecfdf5" fontSize="9.6" fontWeight="700">
          Account B Role
        </text>
        <text x="285" y="231" textAnchor="middle" fill="#6ee7b7" fontSize="8.2" fontFamily="monospace">
          Trust Policy Allows A
        </text>
        <text x="194" y="271" textAnchor="middle" fill="#94a3b8" fontSize="8.4">
          Use EKS Pod Identity / ECS Task Roles — Zero Static Keys!
        </text>

        {/* Bottom Right: Compute Selector */}
        <rect x="388" y="154" width="356" height="134" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
        <text x="404" y="174" fill="#6ee7b7" fontSize="9.6" fontWeight="800" fontFamily="monospace">
          JAVA COMPUTE SELECTION ON AWS
        </text>
        <rect x="402" y="188" width="104" height="82" rx="7" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.2" />
        <text x="454" y="209" textAnchor="middle" fill="#fcd34d" fontSize="9.4" fontWeight="800">Lambda</text>
        <text x="454" y="226" textAnchor="middle" fill="#fef3c7" fontSize="8.2">+ SnapStart</text>
        <text x="454" y="242" textAnchor="middle" fill="#cbd5e1" fontSize="7.8">Spiky events</text>
        <text x="454" y="258" textAnchor="middle" fill="#6ee7b7" fontSize="7.8">~250ms start</text>

        <rect x="514" y="188" width="104" height="82" rx="7" fill="#0c2620" stroke="#34d399" strokeWidth="1.2" />
        <text x="566" y="209" textAnchor="middle" fill="#6ee7b7" fontSize="9.4" fontWeight="800">ECS Fargate</text>
        <text x="566" y="226" textAnchor="middle" fill="#d1fae5" fontSize="8.2">Serverless</text>
        <text x="566" y="242" textAnchor="middle" fill="#cbd5e1" fontSize="7.8">Steady APIs</text>
        <text x="566" y="258" textAnchor="middle" fill="#6ee7b7" fontSize="7.8">Low ops</text>

        <rect x="626" y="188" width="104" height="82" rx="7" fill="#171d38" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="678" y="209" textAnchor="middle" fill="#c4b5fd" fontSize="9.4" fontWeight="800">EKS + Karp.</text>
        <text x="678" y="226" textAnchor="middle" fill="#ede9fe" fontSize="8.2">Full K8s</text>
        <text x="678" y="242" textAnchor="middle" fill="#cbd5e1" fontSize="7.8">30+ services</text>
        <text x="678" y="258" textAnchor="middle" fill="#c4b5fd" fontSize="7.8">CRDs / Mesh</text>
      </g>
    ),
  },

  // 3. DynamoDB Sharding, CQRS Streams & Aurora Global DB DR
  {
    id: "lesson-aws-adv-data-dr",
    badge: "AWS Data & DR • RPO < 1m / RTO < 5m",
    accent: "rose",
    eyebrowPrefix: "AWS Blueprint",
    title: "DynamoDB Write Sharding + CQRS Streams & Aurora Global DB Multi-Region DR",
    caption:
      "Spread hot DynamoDB keys across N write shards and stream mutations to S3/Athena for analytics. Pair Aurora Global Database (<1s storage replication) with Warm Standby compute and Route 53 ARC for deterministic RPO < 1m / RTO < 5m.",
    viewBox: "0 0 760 310",
    render: (m) => (
      <g>
        {/* Top: DynamoDB Sharding + CQRS */}
        <rect x="16" y="16" width="728" height="122" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="32" y="36" fill="#7dd3fc" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          DYNAMODB WRITE SHARDING (1K WCU/PARTITION) + STREAMS CQRS ANALYTICS
        </text>
        <rect x="32" y="50" width="166" height="68" rx="8" fill="#0e2238" stroke="#38bdf8" strokeWidth="1.3" />
        <text x="115" y="74" textAnchor="middle" fill="#f8fafc" fontSize="9.6" fontWeight="700">
          PK: DATE#2026#0..31
        </text>
        <text x="115" y="92" textAnchor="middle" fill="#7dd3fc" fontSize="8.4" fontFamily="monospace">
          32 Shards = 32k WCU/s
        </text>
        <text x="115" y="108" textAnchor="middle" fill="#94a3b8" fontSize="8">
          Zero hot-partition throttle
        </text>

        <line x1="198" y1="84" x2="234" y2="84" stroke="#38bdf8" strokeWidth="1.7" markerEnd={m.sky} />

        <rect x="238" y="50" width="152" height="68" rx="8" fill="#171d38" stroke="#a78bfa" strokeWidth="1.3" />
        <text x="314" y="75" textAnchor="middle" fill="#c4b5fd" fontSize="9.8" fontWeight="800">
          DynamoDB Streams
        </text>
        <text x="314" y="94" textAnchor="middle" fill="#cbd5e1" fontSize="8.4" fontFamily="monospace">
          CDC Mutations
        </text>

        <line x1="390" y1="84" x2="426" y2="84" stroke="#a78bfa" strokeWidth="1.7" markerEnd={m.violet} />

        <rect x="430" y="50" width="134" height="68" rx="8" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.3" />
        <text x="497" y="75" textAnchor="middle" fill="#fcd34d" fontSize="9.8" fontWeight="800">
          Firehose / Pipes
        </text>
        <text x="497" y="94" textAnchor="middle" fill="#fef3c7" fontSize="8.4" fontFamily="monospace">
          Parquet Buffer
        </text>

        <line x1="564" y1="84" x2="598" y2="84" stroke="#fbbf24" strokeWidth="1.7" markerEnd={m.amber} />

        <rect x="602" y="50" width="126" height="68" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.3" />
        <text x="665" y="75" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          S3 + Athena
        </text>
        <text x="665" y="94" textAnchor="middle" fill="#d1fae5" fontSize="8.4">
          Ad-Hoc OLAP SQL
        </text>

        {/* Bottom: Multi-Region Aurora Global DB + Route 53 ARC */}
        <rect x="16" y="154" width="728" height="140" rx="10" fill="#0f172a" stroke="#f472b6" strokeWidth="1.5" />
        <text x="32" y="174" fill="#f9a8d4" fontSize="9.8" fontWeight="800" fontFamily="monospace">
          MULTI-REGION WARM STANDBY DR (RPO &lt; 1 MIN • RTO &lt; 5 MIN)
        </text>

        <rect x="276" y="184" width="208" height="32" rx="7" fill="#211a0c" stroke="#fbbf24" strokeWidth="1.4" />
        <text x="380" y="204" textAnchor="middle" fill="#fcd34d" fontSize="9.4" fontWeight="800" fontFamily="monospace">
          Route 53 ARC Routing Control
        </text>

        <line x1="316" y1="216" x2="216" y2="232" stroke="#34d399" strokeWidth="1.6" markerEnd={m.green} />
        <line x1="444" y1="216" x2="544" y2="232" stroke="#fbbf24" strokeWidth="1.6" strokeDasharray="4 3" markerEnd={m.amber} />

        {/* Region 1 */}
        <rect x="32" y="234" width="302" height="48" rx="8" fill="#0c2620" stroke="#34d399" strokeWidth="1.4" />
        <text x="183" y="255" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="800">
          Primary: us-east-1 (Active Writer + ECS)
        </text>
        <text x="183" y="272" textAnchor="middle" fill="#a7f3d0" fontSize="8.4" fontFamily="monospace">
          Aurora Primary Cluster • 100% Live Traffic
        </text>

        <line x1="334" y1="258" x2="424" y2="258" stroke="#f472b6" strokeWidth="1.8" markerEnd={m.pink} />
        <text x="379" y="250" textAnchor="middle" fill="#f9a8d4" fontSize="8.2" fontWeight="700" fontFamily="monospace">
          &lt;1s Storage Repl
        </text>

        {/* Region 2 */}
        <rect x="428" y="234" width="300" height="48" rx="8" fill="#211226" stroke="#f472b6" strokeWidth="1.4" />
        <text x="578" y="255" textAnchor="middle" fill="#f9a8d4" fontSize="9.8" fontWeight="800">
          Secondary: us-west-2 (Warm Standby)
        </text>
        <text x="578" y="272" textAnchor="middle" fill="#cbd5e1" fontSize="8.4" fontFamily="monospace">
          ~1m Aurora Failover + Auto-Scale Compute
        </text>
      </g>
    ),
  },
];
