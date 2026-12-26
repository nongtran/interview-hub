import type { Lesson } from "../lessons";

export const AWS_LESSONS: Lesson[] = [
  // ===================== LESSON 1: MULTI-AZ VPC & ENDPOINTS =====================
  {
    id: "lesson-aws-basic-vpc",
    track: "aws",
    level: "basic",
    category: "Networking",
    order: 1,
    title: "Production Multi-AZ VPC Networking, Subnets & VPC Endpoints",
    subtitle:
      "3-tier public/private/isolated subnets, per-AZ NAT Gateways, stateful Security Group chaining, and free S3/DDB Gateway Endpoints",
    readMinutes: 9,
    summary:
      "Every AWS systems interview starts with network isolation: placing load balancers, compute tiers, and databases in the right Multi-AZ subnets while enforcing least-privilege Security Group chaining and eliminating surprise NAT Gateway data-processing bills.",
    learningObjectives: [
      "Design a 3-tier Multi-AZ VPC (`Public` → `Private App` → `Isolated Data`) with clean CIDR planning and per-AZ NAT Gateways.",
      "Distinguish stateful Security Groups (SG-to-SG chaining) from stateless Network ACLs (ephemeral return ports).",
      "Eliminate NAT Gateway per-GB charges and keep traffic on the private AWS backbone using free Gateway VPC Endpoints (S3, DynamoDB) and PrivateLink Interface Endpoints.",
      "Express VPC subnet, endpoint, and Security Group chaining cleanly in Terraform HCL.",
    ],
    intuition: {
      title: "Think of a 3-Tier VPC Like an Airport: Curbside (Public), Gate Concourse (Private), and Vault (Isolated)",
      body: "Only the ALB and NAT Gateways sit curbside (Public subnets with an Internet Gateway route). Your application containers operate inside the secure concourse (Private subnets—no public IPs, outbound-only via local-AZ NAT or VPC Endpoints). Databases live in the Vault (Isolated subnets with zero route to the internet at all).",
    },
    keyTakeaways: [
      "Public subnets route `0.0.0.0/0 → IGW` (ALB, NAT GW); Private App subnets route `0.0.0.0/0 → local-AZ NAT GW` (ECS/EKS); Isolated Data subnets have NO internet route.",
      "Deploy **one NAT Gateway per AZ** so a single AZ outage never breaks outbound connectivity—and to avoid cross-AZ data transfer charges (`$0.01/GB` each way).",
      "Security Groups are **stateful** (return traffic auto-allowed) and support **SG-to-SG chaining** (zero hardcoded private IPs); NACLs are **stateless** subnet firewalls requiring explicit ephemeral port rules (`1024–65535`).",
      "Attach free **Gateway VPC Endpoints** for S3 and DynamoDB (and Interface PrivateLink Endpoints for ECR, Secrets Manager, STS) to keep traffic private and slash NAT Gateway per-GB costs (`$0.045/GB`).",
    ],
    sections: [
      {
        heading: "1. Security Groups vs. NACLs & VPC Endpoint Selection",
        body: "Chain Security Groups tightly: `Internet (0.0.0.0/0:443)` → `ALB SG` → `App SG (8080 from ALB SG only)` → `RDS SG (5432 from App SG only)`. Reserve NACLs for coarse emergency IP/CIDR blocks because NACLs are stateless and evaluated in rule-number order.",
        table: {
          caption: "AWS VPC Security & Private Connectivity Primitives",
          headers: ["Primitive", "Scope & State", "Cost Model", "Primary Use Case"],
          rows: [
            ["Security Group (SG)", "ENI / Instance level • **Stateful** (allow-only)", "Free", "Least-privilege SG-to-SG tier chaining"],
            ["Network ACL (NACL)", "Subnet level • **Stateless** (allow + explicit deny)", "Free", "Emergency CIDR denylists & compliance guardrails"],
            ["Gateway VPC Endpoint", "Route-table entry (S3 & DynamoDB only)", "**$0/hr, $0/GB (Free!)**", "High-volume S3/DynamoDB access bypassing NAT GW"],
            ["Interface Endpoint (PrivateLink)", "ENI with private IP in subnet (ECR, KMS, Secrets)", "~$0.01/hr/AZ + $0.01/GB", "Air-gapped private access to AWS APIs & SaaS"],
          ],
        },
      },
      {
        heading: "2. Terraform HCL: S3 Gateway Endpoint & SG-to-SG Chaining",
        body: "Below is the exact production Terraform pattern for free private S3 routing and zero-IP Security Group chaining between ALB, App, and RDS tiers.",
        codeTabs: [
          {
            label: "Terraform HCL: SG Chaining + S3 Endpoint",
            language: "hcl",
            title: "vpc-security-endpoints.tf",
            variant: "production",
            snippet: `# 1) Free Gateway VPC Endpoint for S3 (eliminates NAT GW $0.045/GB fees!)
resource "aws_vpc_endpoint" "s3_gateway" {
  vpc_id            = aws_vpc.main.id
  service_name      = "com.amazonaws.us-east-1.s3"
  vpc_endpoint_type = "Gateway"
  route_table_ids   = aws_route_table.private_app[*].id
}

# 2) App Security Group: accepts ONLY port 8080 from the ALB Security Group
resource "aws_vpc_security_group_ingress_rule" "app_from_alb" {
  security_group_id            = aws_security_group.app.id
  referenced_security_group_id = aws_security_group.alb.id
  from_port                    = 8080
  to_port                      = 8080
  ip_protocol                  = "tcp"
}

# 3) RDS Security Group: accepts ONLY Postgres 5432 from the App Security Group
resource "aws_vpc_security_group_ingress_rule" "rds_from_app" {
  security_group_id            = aws_security_group.rds.id
  referenced_security_group_id = aws_security_group.app.id
  from_port                    = 5432
  to_port                      = 5432
  ip_protocol                  = "tcp"
}`,
          },
          {
            label: "3-Tier Subnet Topology",
            language: "architecture",
            title: "vpc-3tier-layout",
            variant: "default",
            snippet: `VPC (10.0.0.0/16 across AZ-a, AZ-b, AZ-c)
  |-- Public Subnets (10.0.0..2.0/24):    ALB + 1 NAT GW per AZ -> IGW
  |-- Private App   (10.0.10..12.0/24):   ECS/EKS Pods -> Local NAT GW + S3/DDB Endpoint
  |-- Isolated Data (10.0.20..22.0/24):   RDS Multi-AZ Primary/Standby (NO IGW / NO NAT)`,
          },
        ],
        callout: {
          type: "tip",
          title: "FinOps Win Interviewers Love",
          body: "Processing 50 TB/month of S3 data through a NAT Gateway costs ~$2,250/month in data-processing fees alone (`$0.045/GB`). Attaching a free S3 Gateway VPC Endpoint drops that bill to **$0** immediately with zero application code changes.",
        },
      },
    ],
    glossary: [
      {
        term: "SG-to-SG Chaining",
        definition:
          "Referencing an upstream Security Group ID as the ingress source of a downstream Security Group instead of brittle IP CIDRs.",
      },
      {
        term: "Gateway VPC Endpoint",
        definition:
          "Free route-table-level private gateway for Amazon S3 and DynamoDB that bypasses NAT Gateways completely.",
      },
      {
        term: "AWS PrivateLink (Interface Endpoint)",
        definition:
          "Elastic Network Interface (ENI) exposing AWS or partner services via private VPC IPs without traversing the public internet.",
      },
      {
        term: "Stateless NACL",
        definition:
          "Subnet-level packet filter that inspects inbound and outbound traffic independently, requiring explicit ephemeral return port rules.",
      },
    ],
    interviewScript:
      "\"I architect production AWS VPCs with three tiers across three AZs: Public subnets strictly for ALBs and per-AZ NAT Gateways, Private App subnets for compute with SG-to-SG chaining (`ALB SG → App SG → RDS SG`), and Isolated Data subnets with zero internet route. To eliminate single-AZ blast radius and NAT per-GB bills, I deploy one NAT Gateway per AZ and attach free Gateway VPC Endpoints for S3 and DynamoDB plus Interface Endpoints for ECR and Secrets Manager.\"",
    interviewPitfalls: [
      "Putting a single NAT Gateway in AZ-a for all three AZs—creates a single point of failure AND incurs cross-AZ data transfer fees.",
      "Forgetting that S3 and DynamoDB Gateway Endpoints are completely free and eliminate massive NAT Gateway bills.",
      "Hardcoding private IP addresses in Security Group rules instead of chaining Security Group IDs (breaks immediately under autoscaling).",
    ],
    quickCheck: [
      {
        question:
          "How should private-subnet containers access Amazon S3 without incurring NAT Gateway data-processing charges?",
        options: [
          "Move the containers into public subnets",
          "Attach a Gateway VPC Endpoint for S3 to the private subnet route tables",
          "Open port 443 on the Database NACL",
          "Use an Elastic IP on each container",
        ],
        correctIndex: 1,
        explanation:
          "Gateway VPC Endpoints for S3 and DynamoDB route traffic privately over the AWS backbone at zero hourly or per-GB cost.",
      },
      {
        question:
          "Why deploy one NAT Gateway per Availability Zone rather than sharing a single NAT Gateway across 3 AZs?",
        options: [
          "AWS limits each NAT Gateway to 10 connections",
          "A single NAT Gateway creates an AZ-level single point of failure AND adds cross-AZ data transfer fees for pods in the other two AZs",
          "Security Groups cannot span multiple AZs",
          "NAT Gateways do not support HTTPS traffic across AZs",
        ],
        correctIndex: 1,
        explanation:
          "Per-AZ NAT Gateways keep outbound traffic AZ-local for resilience and eliminate cross-AZ egress charges.",
      },
    ],
    linkedQuestionId: "aws-basic-vpc",
    references: [
      {
        label: "AWS Docs — VPC Endpoints (Gateway vs. Interface / PrivateLink)",
        url: "https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints.html",
      },
      {
        label: "AWS Well-Architected — Security & Network Isolation",
        url: "https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/protecting-networks.html",
      },
    ],
  },

  // ===================== LESSON 2: IAM LEAST PRIVILEGE & COMPUTE =====================
  {
    id: "lesson-aws-int-iam-compute",
    track: "aws",
    level: "intermediate",
    category: "Security & Compute",
    order: 2,
    title: "IAM Least Privilege (IRSA / Pod Identity) & AWS Compute Trade-Offs",
    subtitle:
      "Eliminating static keys with STS AssumeRole, IAM evaluation order, and choosing Lambda SnapStart vs. ECS Fargate vs. EKS",
    readMinutes: 9,
    summary:
      "Senior AWS interviews probe both zero-trust IAM evaluation logic (especially cross-account trust and Explicit Deny precedence) and pragmatic compute architecture—including Java cold-start mitigation on AWS Lambda.",
    learningObjectives: [
      "Trace the exact AWS IAM Policy Evaluation Order (`Explicit Deny` → SCP → Resource Policy → Permission Boundary → Session Policy → Identity Policy).",
      "Implement cross-account zero-trust access using STS `AssumeRole` (Identity Policy + Target Trust Policy + `ExternalId`) and EKS Pod Identity / ECS Task Roles.",
      "Select cleanly between AWS Lambda (+ SnapStart), ECS Fargate, and EKS (+ Karpenter) based on traffic shape, latency SLA, and team scale.",
      "Eliminate Java Lambda cold starts using Firecracker SnapStart snapshots or GraalVM Native Image.",
    ],
    intuition: {
      title: "AWS IAM Starts With 'No' and Any Explicit 'Never' Beats Every 'Yes'",
      body: "By default, every API call in AWS is implicitly denied. An Explicit Deny in an Organization SCP, Permission Boundary, or Resource Policy immediately overrides any Allow anywhere else—and for cross-account access, both accounts must shake hands (caller's Identity Policy allows `sts:AssumeRole` AND target Role's Trust Policy trusts the caller).",
    },
    keyTakeaways: [
      "NEVER store long-lived IAM Access Keys in `.env` files or Secrets Manager—bind short-lived STS credentials via **EKS Pod Identity / IRSA** or **ECS Task Roles**.",
      "Cross-account `AssumeRole` requires BOTH an Allow in the caller's Identity Policy AND an Allow in the target Role's Trust Policy (plus `sts:ExternalId` against confused-deputy attacks).",
      "AWS Lambda shines for spiky, event-driven workloads (`< 15 min`); mitigate Java cold starts (2–5s → ~200ms) with **AWS Lambda SnapStart** (Firecracker microVM snapshot) or GraalVM Native Image.",
      "Choose **ECS Fargate** for low-ops containerized APIs with steady traffic; choose **EKS + Karpenter** when multi-team Kubernetes standardization, CRDs, or service meshes justify control-plane complexity.",
    ],
    sections: [
      {
        heading: "1. IAM Policy Evaluation Order & Cross-Account STS Handshake",
        body: "Always verify both sides of a cross-account role assumption and scope `Resource` ARNs tightly (never `\"Resource\": \"*\"` for sensitive data stores).",
        codeTabs: [
          {
            label: "Target Role Trust Policy (Account B)",
            language: "json",
            title: "target-role-trust-policy.json",
            variant: "production",
            snippet: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowAccountAOrderServiceAssume",
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::111122223333:role/orders-ecs-task-role"
      },
      "Action": "sts:AssumeRole",
      "Condition": {
        "StringEquals": {
          "sts:ExternalId": "acme-billing-sync-v2"
        }
      }
    }
  ]
}`,
          },
          {
            label: "Terraform: Lambda Java 21 + SnapStart",
            language: "hcl",
            title: "invoice-lambda-snapstart.tf",
            variant: "default",
            snippet: `resource "aws_lambda_function" "invoice_pdf" {
  function_name = "invoice-pdf-generator"
  role          = aws_iam_role.invoice_lambda_exec.arn
  runtime       = "java21"
  handler       = "com.acme.InvoiceHandler::handleRequest"
  memory_size   = 1024
  timeout       = 30
  publish       = true # Required for SnapStart versioned snapshot

  snap_start {
    apply_on = "PublishedVersions" # Cuts Java cold start from ~3.5s -> ~250ms
  }

  environment {
    variables = {
      JAVA_TOOL_OPTIONS = "-XX:+TieredCompilation -XX:TieredStopAtLevel=1"
    }
  }
}`,
          },
        ],
      },
      {
        heading: "2. Choosing AWS Compute for Java Workloads",
        body: "Match the compute runtime to workload burstiness, cold-start tolerance, and platform team maturity.",
        table: {
          caption: "AWS Compute Trade-Off Matrix for Production Java Services",
          headers: ["Option", "Scaling & Cost Model", "Java Cold Start", "Best Fit"],
          rows: [
            [
              "Lambda + SnapStart",
              "Scale-to-zero, pay per ms invoked",
              "~200–400 ms (vs. 3–5s without SnapStart)",
              "Spiky event consumers (SQS/S3), PDF/email jobs, low-QPS webhooks",
            ],
            [
              "ECS Fargate",
              "Serverless containers; Compute Savings Plans",
              "Always warm (0ms per request)",
              "Steady <50ms p99 Spring Boot APIs with minimal K8s ops overhead",
            ],
            [
              "EKS + Karpenter",
              "Full Kubernetes control plane + just-in-time Spot/On-Demand nodes",
              "Always warm; fast Karpenter node provisioning (~45s)",
              "Large orgs (30+ services) needing ArgoCD, Istio, custom CRDs, or multi-cloud portability",
            ],
          ],
        },
        callout: {
          type: "warning",
          title: "SnapStart Uniqueness & Stale Connection Caveat",
          body: "Because Lambda SnapStart restores multiple execution environments from the exact same memory snapshot, never cache random seeds, temporary STS tokens, or open JDBC sockets during static init—use CRaC `beforeCheckpoint` / `afterRestore` hooks to refresh connections cleanly.",
        },
      },
    ],
    glossary: [
      {
        term: "EKS Pod Identity / IRSA",
        definition:
          "Mechanisms binding an IAM Role directly to a Kubernetes ServiceAccount so pods receive auto-rotated STS credentials with zero static keys.",
      },
      {
        term: "Explicit Deny",
        definition:
          "An IAM statement with `Effect: Deny` (e.g., in an SCP or Permission Boundary) that unconditionally overrides any `Allow`.",
      },
      {
        term: "AWS Lambda SnapStart",
        definition:
          "Firecracker microVM snapshot/restore feature for Java/Python/.NET Lambdas that slashes JVM cold-start latency by up to 90%.",
      },
      {
        term: "Confused Deputy (`ExternalId`)",
        definition:
          "Security vulnerability where a third party tricks a privileged role into accessing another tenant's resources; mitigated via `sts:ExternalId`.",
      },
    ],
    interviewScript:
      "\"I eliminate static IAM access keys completely by binding scoped IAM roles via ECS Task Roles or EKS Pod Identity for short-lived STS credentials. For cross-account access, I configure both the caller's Identity Policy and the target Role's Trust Policy with `sts:ExternalId`, remembering that an Explicit Deny in an SCP or Permission Boundary always wins. For hosting Java, I use Lambda with SnapStart for spiky event-driven jobs, ECS Fargate for steady low-ops APIs, and EKS with Karpenter when multi-team Kubernetes standardization is needed.\"",
    interviewPitfalls: [
      "Granting cross-account S3/SQS permissions only in the caller's IAM role while forgetting the target account's trust/resource policy.",
      "Dismissing Java on AWS Lambda without mentioning AWS Lambda SnapStart or GraalVM Native Image.",
      "Using `Action: \"*\"` or `Resource: \"*\"` in ECS/Lambda execution roles instead of scoping to specific table/bucket ARNs.",
    ],
    quickCheck: [
      {
        question:
          "For Role A in Account 1 to assume Role B in Account 2 via STS, which policies must grant permission?",
        options: [
          "Only Role A's identity policy",
          "Only Role B's trust policy",
          "Both Role A's identity policy (`sts:AssumeRole`) AND Role B's trust policy trusting Account 1 / Role A",
          "Only an AWS Organizations SCP",
        ],
        correctIndex: 2,
        explanation:
          "Cross-account access requires explicit mutual consent: Account 1 must allow assuming Role B, and Account 2's Role B trust policy must allow Account 1.",
      },
      {
        question:
          "An IAM Identity Policy explicitly allows `s3:GetObject`, but an AWS Organizations SCP explicitly denies `s3:GetObject` outside `us-east-1`. What is the result in `eu-west-1`?",
        options: [
          "Allowed, because Identity Policies override SCPs",
          "Denied, because an Explicit Deny in any applicable policy unconditionally overrides all Allows",
          "Allowed if the user uses STS temporary credentials",
          "Prompted for MFA confirmation",
        ],
        correctIndex: 1,
        explanation:
          "In AWS IAM evaluation logic, an Explicit Deny anywhere (SCP, Resource Policy, Permission Boundary, or Identity Policy) always wins.",
      },
    ],
    linkedQuestionId: "aws-int-iam-security",
    references: [
      {
        label: "AWS Docs — IAM Policy Evaluation Logic",
        url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html",
      },
      {
        label: "AWS Docs — Improving Startup Performance with Lambda SnapStart",
        url: "https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html",
      },
    ],
  },

  // ===================== LESSON 3: DYNAMODB, AURORA GLOBAL DB & DR =====================
  {
    id: "lesson-aws-adv-data-dr",
    track: "aws",
    level: "advanced",
    category: "Data & Multi-Region DR",
    order: 3,
    title: "DynamoDB Partition Design, Aurora Global DB & Multi-Region DR",
    subtitle:
      "Hot-partition prevention, write sharding, Streams CQRS analytics, and deterministic RPO < 1m / RTO < 5m failover",
    readMinutes: 10,
    summary:
      "Staff cloud architecture balances ultra-low-latency operational throughput, complex analytical queries, and deterministic disaster recovery targets (RPO & RTO) across AWS regions.",
    learningObjectives: [
      "Design high-cardinality DynamoDB Partition Keys and write-sharding suffixes to avoid 1,000 WCU / 3,000 RCU hot-partition throttling.",
      "Decouple OLTP operational writes from ad-hoc analytics using DynamoDB Streams → Kinesis Firehose → S3/Athena or OpenSearch (CQRS).",
      "Compare DynamoDB Global Tables (active-active LWW) vs. Aurora Global Database (single-writer strong consistency, <1s storage replication).",
      "Architect a concrete Multi-Region DR topology meeting `RPO < 1 min` and `RTO < 5 min` using Aurora Global DB, Warm Standby compute, and Route 53 ARC.",
    ],
    intuition: {
      title: "DynamoDB Is a Row of Highway Toll Booths — Never Send Every Car to Lane #1",
      body: "DynamoDB hashes your Partition Key to pick a physical storage partition capped at 1,000 WCU and 3,000 RCU. Using `today_date` or `status='PENDING'` sends 100% of traffic into a single lane, causing instant throttling regardless of how much table capacity you buy. High-cardinality keys (or appending a shard suffix `#0..#15`) spread traffic evenly across all lanes.",
    },
    keyTakeaways: [
      "DynamoDB scales horizontally by Partition Key hash: pick high-cardinality keys (`package_id`, `tenant_id#order_id`) or add a write-sharding suffix (`2026-12-26#0..15`) for time-series hot keys.",
      "Never run ad-hoc `Scan` queries for reporting—stream mutations via **DynamoDB Streams → EventBridge Pipes / Firehose → S3 Parquet (Athena)** or OpenSearch.",
      "Choose **DynamoDB Global Tables** for active-active multi-region low-latency writes (eventual consistency, last-writer-wins) and **Aurora Global Database** for relational strong consistency with `<1s` cross-region storage replication.",
      "Match DR tier to business SLA: Backup & Restore (hours) → Pilot Light (tens of mins) → **Warm Standby (minutes, `RPO < 1m / RTO < 5m`)** → Multi-Site Active-Active (near-zero).",
    ],
    sections: [
      {
        heading: "1. Preventing DynamoDB Hot Partitions with Write Sharding & CQRS",
        body: "When an access pattern requires querying by date or hot tenant (e.g., 100k writes/sec for a flash sale), append a deterministic shard suffix (`0..N-1`) to the Partition Key on writes and scatter-gather read across the `N` shards—or stream to S3/Athena for analytics.",
        codeTabs: [
          {
            label: "Anti-Pattern: Date Partition Key",
            language: "json",
            title: "hot-partition-item.json",
            variant: "anti-pattern",
            snippet: `{
  "PK": "DATE#2026-12-26",
  "SK": "EVENT#01J8K9X2A...",
  "status": "PENDING",
  "note": "ALL 100k writes/sec hash to ONE 1,000-WCU partition -> Throttling!"
}`,
          },
          {
            label: "Production: Write-Sharded Java PutItem",
            language: "java",
            title: "ShardedEventWriter.java",
            variant: "production",
            snippet: `import java.time.LocalDate;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;
import software.amazon.awssdk.services.dynamodb.DynamoDbClient;
import software.amazon.awssdk.services.dynamodb.model.AttributeValue;
import software.amazon.awssdk.services.dynamodb.model.PutItemRequest;

public class ShardedEventWriter {
  private static final int WRITE_SHARDS = 32; // Scales to ~32,000 WCU/sec per day!
  private final DynamoDbClient ddb;

  public ShardedEventWriter(DynamoDbClient ddb) { this.ddb = ddb; }

  public void recordEvent(String eventId, String tenantId, String payload) {
    int shard = ThreadLocalRandom.current().nextInt(WRITE_SHARDS);
    String shardedPk = "DATE#" + LocalDate.now() + "#SHARD#" + shard;

    ddb.putItem(PutItemRequest.builder()
        .tableName("order_events")
        .item(Map.of(
            "PK", AttributeValue.fromS(shardedPk),
            "SK", AttributeValue.fromS("EVT#" + eventId),
            "tenantId", AttributeValue.fromS(tenantId),
            "payload", AttributeValue.fromS(payload)))
        // Idempotent guard prevents duplicate event overwrites
        .conditionExpression("attribute_not_exists(PK)")
        .build());
  }
}`,
          },
        ],
      },
      {
        heading: "2. Meeting RPO < 1 Min & RTO < 5 Min with Aurora Global DB",
        body: "Aurora Global Database replicates at the **storage layer** (not SQL binlog replay) in under 1 second—comfortably beating `RPO < 1 min`—and supports managed cross-region failover in ~1 minute. Pair it with Warm Standby compute in the secondary region and **Amazon Route 53 Application Recovery Controller (ARC)** routing controls.",
        table: {
          caption: "AWS Multi-Region Disaster Recovery Strategies",
          headers: ["DR Strategy", "Typical RPO", "Typical RTO", "Cost Overhead", "AWS Architecture"],
          rows: [
            ["Backup & Restore", "Hours", "Hours", "~1.1x", "Cross-region S3 / RDS snapshots + Terraform rebuild"],
            ["Pilot Light", "Minutes", "10–30 min", "~1.25x", "Replicated DB running; compute scaled to 0 until failover"],
            ["Warm Standby", "< 1 min", "2–5 min", "~1.5x", "Aurora Global DB + minimal running ECS/EKS scaled up on failover"],
            ["Multi-Site Active-Active", "Near-zero / 0", "< 30 sec", "~2.0x+", "DynamoDB Global Tables + active compute in both regions"],
          ],
        },
        code: {
          language: "hcl",
          title: "aurora-global-db-dr.tf",
          snippet: `resource "aws_rds_global_cluster" "ledger" {
  global_cluster_identifier = "prod-ledger-global"
  engine                    = "aurora-postgresql"
  engine_version            = "16.4"
  storage_encrypted         = true
}

# Primary Region (us-east-1) — Active Writer + Multi-AZ Reader
resource "aws_rds_cluster" "primary" {
  cluster_identifier        = "ledger-us-east-1"
  global_cluster_identifier = aws_rds_global_cluster.ledger.id
  engine                    = aws_rds_global_cluster.ledger.engine
  db_subnet_group_name      = aws_db_subnet_group.isolated_east.name
}

# Secondary Region (us-west-2) — <1s storage replication, ~1m managed failover
resource "aws_rds_cluster" "secondary" {
  provider                  = aws.us_west_2
  cluster_identifier        = "ledger-us-west-2"
  global_cluster_identifier = aws_rds_global_cluster.ledger.id
  engine                    = aws_rds_global_cluster.ledger.engine
  db_subnet_group_name      = aws_db_subnet_group.isolated_west.name
  depends_on                = [aws_rds_cluster.primary]
}`,
        },
        callout: {
          type: "warning",
          title: "Never Rely on Control-Plane APIs During a Regional Outage",
          body: "During a major `us-east-1` outage, AWS control-plane APIs (like editing Route 53 hosted zones) may be degraded. Route 53 **ARC Routing Controls** operate on an ultra-resilient 5-region data-plane cluster specifically engineered to flip traffic reliably even when a primary region is dark.",
        },
      },
    ],
    glossary: [
      {
        term: "RPO (Recovery Point Objective)",
        definition:
          "Maximum acceptable window of data loss measured in time (e.g., `RPO < 1 min` = at most 1 minute of committed writes lost).",
      },
      {
        term: "RTO (Recovery Time Objective)",
        definition:
          "Maximum acceptable downtime from disaster onset until the service is restored and serving traffic.",
      },
      {
        term: "Write Sharding",
        definition:
          "Appending a random or hashed suffix (`#0..#31`) to a low-cardinality DynamoDB Partition Key to spread writes across physical partitions.",
      },
      {
        term: "Route 53 ARC",
        definition:
          "Application Recovery Controller—data-plane readiness checks and routing switches engineered to execute regional failovers cleanly.",
      },
    ],
    interviewScript:
      "\"For high-throughput operational workloads in DynamoDB, I pick high-cardinality Partition Keys—or apply write-sharding suffixes—to stay well under the 1,000 WCU/partition ceiling, and stream mutations via DynamoDB Streams and Firehose to S3/Athena for analytics instead of running table scans. When a relational workload demands `RPO < 1 min` and `RTO < 5 min`, I pair Aurora Global Database (sub-second storage-layer replication and ~1-minute managed failover) with Warm Standby compute and Route 53 ARC data-plane routing controls.\"",
    interviewPitfalls: [
      "Using a low-cardinality field like `region` or `order_status` as a DynamoDB Partition Key, causing immediate `ProvisionedThroughputExceededException`.",
      "Confusing RPO (maximum acceptable data loss window) with RTO (maximum acceptable downtime to restore service).",
      "Forgetting to run quarterly DR game days—an untested failover runbook almost always fails on IAM, DNS TTL, or capacity-quota limits.",
    ],
    quickCheck: [
      {
        question:
          "Why is using today's date (e.g., `'2026-12-26'`) as a DynamoDB Partition Key an anti-pattern for 100k writes/sec?",
        options: [
          "DynamoDB does not allow hyphens in keys",
          "All writes for the current day hash to a single physical partition, causing severe hot-partition throttling",
          "Dates cannot be indexed in GSIs",
          "It doubles storage encryption fees",
        ],
        correctIndex: 1,
        explanation:
          "All concurrent writes hit one partition capped at ~1,000 WCU/sec. Use a high-cardinality key or append a write-sharding suffix.",
      },
      {
        question:
          "Why does Aurora Global Database meet `RPO < 1 min` more reliably than traditional logical binlog replication under heavy write load?",
        options: [
          "Aurora disables ACID transactions across regions",
          "Aurora replicates physical storage blocks directly at the storage layer (typically <1s lag) without SQL replay lag on the secondary instance",
          "Aurora writes synchronously to all AWS regions on every commit",
          "Aurora stores all data inside Route 53",
        ],
        correctIndex: 1,
        explanation:
          "Dedicated storage-layer replication avoids single-threaded SQL replay bottlenecks, keeping cross-region replication lag under 1 second.",
      },
    ],
    linkedQuestionId: "aws-adv-dynamodb-aurora",
    references: [
      {
        label: "AWS Docs — Best Practices for Designing and Using Partition Keys in DynamoDB",
        url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html",
      },
      {
        label: "AWS Whitepaper — Disaster Recovery of Workloads on AWS (RPO/RTO)",
        url: "https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html",
      },
    ],
  },
];
