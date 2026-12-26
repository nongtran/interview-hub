import type { Lesson } from "../lessons";

export const DEVOPS_LESSONS: Lesson[] = [
  // ===================== LESSON 1: DOCKER & CONTAINERS =====================
  {
    id: "lesson-devops-basic-docker",
    track: "devops",
    level: "basic",
    category: "Containers",
    order: 1,
    title: "Container Internals & Production Java Dockerfiles",
    subtitle:
      "Linux namespaces, cgroups v2, multi-stage Spring Boot layered builds, non-root Distroless, and JVM memory sizing",
    readMinutes: 9,
    summary:
      "Containers are not lightweight VMs—they are ordinary Linux processes isolated by kernel namespaces and constrained by cgroups. Mastering how container memory limits interact with JVM heap/native memory and Docker layer caching lets you ship lean, fast, secure production images.",
    learningObjectives: [
      "Distinguish Linux namespaces (visibility isolation) from cgroups v2 (CPU/memory resource ceilings) and OverlayFS copy-on-write layers.",
      "Architect a multi-stage, non-root, layered-JAR Spring Boot `Dockerfile` that cuts image size by >60% and maximizes CI layer cache hits.",
      "Size JVM heap safely inside containers (`-XX:MaxRAMPercentage=75.0`) to prevent Linux OOMKill (Exit Code 137).",
      "Harden container runtime posture with read-only root filesystems, dropped Linux capabilities, and pinned base image digests.",
    ],
    intuition: {
      title: "A Container Is a Regular Linux Process Wearing Blindfolds (Namespaces) and a Leash (cgroups)",
      body: "Unlike a VM with its own guest kernel, every container shares the host Linux kernel. Namespaces put blindfolds on the process so it sees only its own PIDs, network interface, and mount tree; cgroups put a hard leash on its RAM and CPU. If your JVM allocates 1 MB past the cgroup RAM leash, the host kernel's OOM killer terminates it instantly with Exit 137.",
    },
    keyTakeaways: [
      "Linux namespaces isolate what a process can SEE (`PID`, `NET`, `MNT`, `UTS`, `IPC`, `USER`); cgroups limit what a process can USE (CPU quota, memory max).",
      "Multi-stage builds compile in a full JDK/Maven image and copy only extracted Spring Boot layers into a minimal JRE or Distroless runtime image.",
      "Order `Dockerfile` instructions from least-frequently changed (`pom.xml` + `dependencies/`) to most-frequently changed (`application/` classes) so CI rebuilds take seconds.",
      "Set `-XX:MaxRAMPercentage=75.0` (never 100%) so Metaspace, thread stacks, code cache, and off-heap direct buffers fit comfortably inside the container's cgroup memory limit.",
    ],
    sections: [
      {
        heading: "1. Linux Isolation Primitives & JVM Container Memory Budget",
        body: "Total container Resident Set Size (RSS) equals **Heap + Metaspace + Thread Stacks (`#threads × ~1 MB`) + JIT Code Cache + Direct/Off-Heap Buffers**. Sizing `-Xmx` to 100% of the Kubernetes memory limit guarantees sporadic `OOMKilled` (Exit 137) crashes under traffic spikes.",
        table: {
          caption: "Container Kernel Primitives & Production Hardening",
          headers: ["Primitive / Layer", "What It Controls", "Production Failure If Misconfigured"],
          rows: [
            ["Namespaces (`PID`, `NET`, `MNT`)", "Process visibility & isolated rootfs/network", "Sharing host PID/NET namespaces breaks isolation"],
            ["cgroups v2 (`memory.max`, `cpu.max`)", "Hard RAM limit & CFS CPU throttling quota", "Exit 137 (`OOMKilled`) or severe p99 tail-latency CFS CPU throttling"],
            ["OverlayFS Image Layers", "Content-addressed read-only layers + thin writable layer", "Copying `src/` before `pom.xml` busts cache on every single commit"],
            ["Non-Root `USER` + Read-Only FS", "Unprivileged UID (e.g., 1001) & immutable `/app`", "Root container breakout grants host root privileges"],
          ],
        },
      },
      {
        heading: "2. Anti-Pattern Fat Image vs. Multi-Stage Layered Spring Boot Dockerfile",
        body: "Use Spring Boot's `layertools` (or `jarmode=tools`) to extract immutable third-party dependencies into an earlier Docker layer than your fast-changing application classes, then run as a non-root user on a minimal runtime image.",
        codeTabs: [
          {
            label: "Anti-Pattern: Fat Root JDK Image",
            language: "dockerfile",
            title: "Dockerfile.bad",
            variant: "anti-pattern",
            snippet: `# BAD: Full JDK + Maven (~700MB), runs as root, busts cache on every edit!
FROM maven:3.9-eclipse-temurin-21
WORKDIR /app
COPY . .
RUN mvn package -DskipTests
# BUG: -Xmx1024m on a 1024MiB pod leaves 0MB for Metaspace/stacks -> OOMKill 137!
ENTRYPOINT ["java", "-Xmx1024m", "-jar", "target/app.jar"]`,
          },
          {
            label: "Production: Multi-Stage Layered & Non-Root",
            language: "dockerfile",
            title: "Dockerfile",
            variant: "production",
            snippet: `# Stage 1: Build & extract Spring Boot layers
FROM maven:3.9.9-eclipse-temurin-21 AS builder
WORKDIR /build
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B package -DskipTests && \\
    java -Djarmode=tools -jar target/*.jar extract --layers --destination extracted

# Stage 2: Minimal hardened runtime (~190MB JRE, non-root UID 1001)
FROM eclipse-temurin:21-jre-jammy
RUN useradd -r -u 1001 -s /sbin/nologin appuser
WORKDIR /app

# Ordered from least-changed (dependencies) to most-changed (application)
COPY --from=builder --chown=1001:1001 /build/extracted/dependencies/ ./
COPY --from=builder --chown=1001:1001 /build/extracted/spring-boot-loader/ ./
COPY --from=builder --chown=1001:1001 /build/extracted/snapshot-dependencies/ ./
COPY --from=builder --chown=1001:1001 /build/extracted/application/ ./

USER 1001
EXPOSE 8080
ENTRYPOINT ["java", \\
  "-XX:MaxRAMPercentage=75.0", \\
  "-XX:+ExitOnOutOfMemoryError", \\
  "-jar", "app.jar"]`,
          },
        ],
        callout: {
          type: "warning",
          title: "Watch Out for Kubernetes CPU Limits Throttling JVM Threads",
          body: "Setting overly tight `resources.limits.cpu` (e.g., `500m`) on a multi-threaded JVM triggers Linux CFS period throttling (`nr_throttled`), spiking p99 latency even when average CPU looks low. Always set CPU `requests` accurately and benchmark before imposing strict CPU `limits`.",
        },
      },
    ],
    glossary: [
      {
        term: "Linux Namespaces",
        definition:
          "Kernel feature isolating a process's view of PIDs, network interfaces, mounts, hostnames, IPC, and user IDs.",
      },
      {
        term: "cgroups v2",
        definition:
          "Kernel control groups enforcing hard CPU, memory, and I/O ceilings on container processes.",
      },
      {
        term: "Exit Code 137 (`OOMKilled`)",
        definition:
          "`128 + 9 (SIGKILL)`: the Linux kernel forcibly terminated the container because total RSS exceeded its cgroup memory limit.",
      },
      {
        term: "Multi-Stage Build",
        definition:
          "Using a heavy build stage (`maven` + JDK) and copying only compiled artifacts into a lean runtime image.",
      },
    ],
    interviewScript:
      "\"Containers are standard Linux processes isolated by namespaces and bounded by cgroups. For production Java services, I build multi-stage Dockerfiles that extract Spring Boot layers from least-changed dependencies to most-changed app classes, run as a non-root UID on a minimal JRE or Distroless base, and cap heap with `-XX:MaxRAMPercentage=75.0` plus `-XX:+ExitOnOutOfMemoryError` so native memory fits inside the cgroup limit without Exit 137 OOMKills.\"",
    interviewPitfalls: [
      "Setting JVM `-Xmx` equal to 100% of the container memory limit—native memory (Metaspace + stacks + off-heap) pushes RSS over limit and triggers Linux OOMKill (Exit 137).",
      "Running containers as `root` (UID 0), expanding blast radius if a container breakout occurs.",
      "Copying the entire repo (`COPY . .`) before `mvn dependency:go-offline`, invalidating the dependency cache on every single code edit.",
    ],
    quickCheck: [
      {
        question:
          "Why should a Java container set `MaxRAMPercentage` around 70–75% rather than 100% of the Kubernetes memory limit?",
        options: [
          "Java refuses to start above 75%",
          "The JVM requires additional non-heap native memory (Metaspace, thread stacks, code cache, direct buffers) inside the same cgroup limit",
          "Docker reserves 25% for image layers",
          "GC stops working above 75%",
        ],
        correctIndex: 1,
        explanation:
          "The cgroup memory limit counts total process RSS (heap + native memory). Giving 100% to heap causes frequent OOMKills (Exit 137).",
      },
      {
        question:
          "Which Linux kernel mechanism enforces a container's hard memory ceiling vs. isolating its process ID tree?",
        options: [
          "Namespaces enforce memory limits; cgroups isolate PIDs",
          "cgroups enforce memory/CPU limits; namespaces isolate PIDs, network, and mounts",
          "Docker Engine emulates a separate Linux kernel per container",
          "iptables enforces memory limits",
        ],
        correctIndex: 1,
        explanation:
          "Namespaces control visibility (what a process can see); cgroups control resource accounting and hard limits (what a process can consume).",
      },
    ],
    linkedQuestionId: "devops-basic-docker",
    references: [
      {
        label: "Spring Boot Docs — Efficient Container Images & Layered JARs",
        url: "https://docs.spring.io/spring-boot/reference/packaging/container-images/efficient-images.html",
      },
      {
        label: "Docker Docs — Multi-Stage Builds Best Practices",
        url: "https://docs.docker.com/build/building/multi-stage/",
      },
    ],
  },

  // ===================== LESSON 2: KUBERNETES ZERO-DOWNTIME & EXPAND-CONTRACT =====================
  {
    id: "lesson-devops-int-k8s-cicd",
    track: "devops",
    level: "intermediate",
    category: "Kubernetes & CI/CD",
    order: 2,
    title: "Kubernetes Zero-Downtime Lifecycle, Probes & Canary Rollouts",
    subtitle:
      "Graceful SIGTERM draining, startup/readiness/liveness probes, PDBs, and expand-and-contract DB migrations",
    readMinutes: 10,
    summary:
      "Brief HTTP 502 errors during Kubernetes rolling deployments happen because pod `SIGTERM` and kube-proxy/Ingress endpoint removal execute asynchronously. Closing that race condition—and keeping database schemas backward-compatible across rolling pods—is a staple SRE interview topic.",
    learningObjectives: [
      "Trace the exact asynchronous Kubernetes pod termination race and eliminate 502s with a `preStop` sleep + Spring `server.shutdown=graceful`.",
      "Configure `startupProbe`, `readinessProbe`, and `livenessProbe` cleanly without creating cascading DB-induced crash loops.",
      "Protect availability during voluntary node drains with `PodDisruptionBudget` and `topologySpreadConstraints`.",
      "Execute zero-downtime database schema changes using the 4-step Expand-and-Contract migration pattern.",
    ],
    intuition: {
      title: "Stop Letting New Customers Walk In Before Locking the Front Door",
      body: "When Kubernetes deletes a pod, it yells 'shut down!' (`SIGTERM`) to the pod *at the exact same moment* it tells every load balancer and kube-proxy node 'stop sending traffic here.' Because load balancers take 2–5 seconds to update routing tables, a pod that closes port 8080 immediately drops live requests with 502s. A 10-second `preStop` hook keeps the door open for in-flight routed packets while the routing tables finish draining.",
    },
    keyTakeaways: [
      "`startupProbe` protects slow-starting JVM pods from being killed prematurely; `readinessProbe` gates Service/Ingress traffic; `livenessProbe` restarts genuinely wedged processes.",
      "Pair a `preStop: sleep 10` hook with Spring Boot's `server.shutdown=graceful` and `terminationGracePeriodSeconds: 45` so zero requests hit a closed socket.",
      "NEVER include external DB/Redis health checks inside `livenessProbe`—a 10-second DB blip will restart every pod simultaneously in a self-inflicted crash storm.",
      "Use Expand-and-Contract migrations (add nullable column → dual-write → backfill → switch reads → drop old column) because old and new pods run side-by-side during rolling/canary deploys.",
    ],
    sections: [
      {
        heading: "1. Closing the Kubernetes Pod Termination Race Condition",
        body: "Combine `startupProbe`, `readinessProbe`, `livenessProbe`, a `preStop` sleep, `PodDisruptionBudget`, and Spring Boot graceful shutdown (`application.yml`) so rolling deploys and node drains drop zero requests.",
        codeTabs: [
          {
            label: "Kubernetes Deployment + PDB",
            language: "yaml",
            title: "order-service-deployment.yaml",
            variant: "production",
            snippet: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: order-service
spec:
  replicas: 4
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  template:
    spec:
      terminationGracePeriodSeconds: 45
      containers:
        - name: app
          image: ghcr.io/org/order-service:1.18.2
          ports: [{ containerPort: 8080 }]
          lifecycle:
            preStop:
              exec:
                # Wait for kube-proxy / ALB Ingress to finish removing Pod IP
                command: ["sh", "-c", "sleep 10"]
          startupProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }
            failureThreshold: 24
            periodSeconds: 5   # Up to 120s JVM cold-start runway
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8080 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }
            periodSeconds: 15
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: order-service-pdb
spec:
  minAvailable: 3
  selector:
    matchLabels: { app: order-service }`,
          },
          {
            label: "Spring Boot Graceful Shutdown",
            language: "yaml",
            title: "application.yml",
            variant: "default",
            snippet: `server:
  shutdown: graceful # Stop accepting new requests on SIGTERM, finish in-flight

spring:
  lifecycle:
    timeout-per-shutdown-phase: 25s # Must fit inside (45s grace - 10s preStop)

management:
  endpoint:
    health:
      probes:
        enabled: true # Exposes /actuator/health/liveness & /readiness
  health:
    livenessstate:
      enabled: true
    readinessstate:
      enabled: true`,
          },
        ],
        table: {
          caption: "Kubernetes Health Probes — Exact Responsibility Boundaries",
          headers: ["Probe", "Action on Failure", "What to Check", "Never Put Here"],
          rows: [
            ["`startupProbe`", "Delays liveness/readiness; kills if budget exceeded", "JVM/Spring app booted", "Heavy DB migrations"],
            ["`readinessProbe`", "Removes Pod IP from Service Endpoints", "App ready + critical local pools warm", "Unrelated optional downstream APIs"],
            ["`livenessProbe`", "Restarts container (`SIGKILL`)", "Process alive & not deadlocked (local only)", "External DB, Redis, or Kafka checks!"],
          ],
        },
      },
      {
        heading: "2. Expand-and-Contract Zero-Downtime Database Migrations",
        body: "During a rolling update or canary deploy, v1 pods and v2 pods run concurrently against the **same** database. Renaming or dropping a column in one release immediately crashes v1 pods. Split breaking schema changes across 3 backward-compatible deploys.",
        diagramId: "section-devops-expand-contract",
        code: {
          language: "sql",
          title: "expand-and-contract-migration.sql",
          snippet: `-- PHASE 1 (Deploy v1.1 - EXPAND): Additive nullable column + online index
ALTER TABLE customers ADD COLUMN full_name VARCHAR(255);
CREATE INDEX CONCURRENTLY idx_customers_full_name ON customers (full_name);

-- PHASE 2 (Deploy v1.2 - DUAL-WRITE + THROTTLED BACKFILL):
-- App writes BOTH legacy 'name' and new 'full_name'; background job backfills in batches:
UPDATE customers
SET full_name = name
WHERE id BETWEEN 100001 AND 105000 AND full_name IS NULL;

-- PHASE 3 (Deploy v1.3 - SWITCH READS + CONTRACT):
-- Once 100% backfilled & all v1.1 pods drained, validate constraint WITHOUT table lock:
ALTER TABLE customers ADD CONSTRAINT chk_full_name_nn CHECK (full_name IS NOT NULL) NOT VALID;
ALTER TABLE customers VALIDATE CONSTRAINT chk_full_name_nn;
ALTER TABLE customers DROP COLUMN name;`,
        },
        callout: {
          type: "tip",
          title: "Avoid PostgreSQL Table Locks with `NOT VALID` Constraints",
          body: "Adding `NOT NULL` directly on a 500M-row Postgres table acquires an `ACCESS EXCLUSIVE` lock blocking all reads and writes. Adding a `CHECK (... IS NOT NULL) NOT VALID` followed by `VALIDATE CONSTRAINT` validates rows with only a `SHARE UPDATE EXCLUSIVE` lock—zero downtime!",
        },
      },
    ],
    glossary: [
      {
        term: "`preStop` Lifecycle Hook",
        definition:
          "Command executed synchronously before kubelet sends `SIGTERM`, giving load balancers time to remove the pod from EndpointSlices.",
      },
      {
        term: "`PodDisruptionBudget` (PDB)",
        definition:
          "Kubernetes policy guaranteeing a minimum number of healthy replicas stay online during voluntary node drains/upgrades.",
      },
      {
        term: "Expand-and-Contract",
        definition:
          "Multi-release database migration pattern that adds backward-compatible columns, dual-writes/backfills, switches reads, and drops legacy columns only after old pods retire.",
      },
      {
        term: "Canary Rollout",
        definition:
          "Progressive deployment shifting 1% → 10% → 50% → 100% of live traffic while automatically rolling back on SLO error-rate or p99 regressions.",
      },
    ],
    interviewScript:
      "\"To achieve zero-downtime Kubernetes rollouts, I close the async termination race with a 10-second `preStop` sleep paired with Spring Boot `server.shutdown=graceful` and a 45-second termination grace period. I isolate `livenessProbe` strictly to local process health—never external DB checks—so downstream blips don't trigger pod restart storms, protect replicas with a `PodDisruptionBudget`, and run all breaking schema changes via Expand-and-Contract with `CREATE INDEX CONCURRENTLY`.\"",
    interviewPitfalls: [
      "Using the same `/health` endpoint that checks downstream databases for both `readinessProbe` AND `livenessProbe`.",
      "Renaming or dropping a database column in the same deployment as the code change, breaking old pods during a rolling update.",
      "Setting `timeout-per-shutdown-phase` larger than `terminationGracePeriodSeconds - preStopSleep`, causing kubelet to `SIGKILL` in-flight transactions.",
    ],
    quickCheck: [
      {
        question:
          "Why does adding a short `preStop` sleep hook prevent 502 errors during Kubernetes rolling updates?",
        options: [
          "It gives Maven time to recompile",
          "It delays `SIGTERM` while kube-proxy and Ingress controllers asynchronously remove the terminating pod IP from routing tables",
          "It forces HPA to double replicas",
          "It pauses database transactions globally",
        ],
        correctIndex: 1,
        explanation:
          "Endpoint removal and `SIGTERM` occur concurrently; sleeping 5–10s before shutting down the HTTP server ensures no new traffic arrives after the socket closes.",
      },
      {
        question:
          "Why is checking PostgreSQL connectivity inside a Kubernetes `livenessProbe` a dangerous anti-pattern?",
        options: [
          "Kubernetes forbids TCP calls from liveness probes",
          "A brief database failover or blip causes kubelet to restart every healthy application pod simultaneously, creating a thundering-herd outage",
          "It disables Spring Actuator metrics",
          "It increases container image size",
        ],
        correctIndex: 1,
        explanation:
          "Restarting app pods cannot fix an external DB blip—it only compounds the incident with cold starts and connection storms.",
      },
    ],
    linkedQuestionId: "devops-int-k8s-resilience",
    references: [
      {
        label: "Kubernetes Docs — Pod Lifecycle & Graceful Termination",
        url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#pod-termination",
      },
      {
        label: "Martin Fowler — Parallel Change (Expand and Contract)",
        url: "https://martinfowler.com/bliki/ParallelChange.html",
      },
    ],
  },

  // ===================== LESSON 3: TERRAFORM STATE & SLO BURN-RATE ALERTING =====================
  {
    id: "lesson-devops-adv-terraform-sre",
    track: "devops",
    level: "advanced",
    category: "IaC & SRE",
    order: 3,
    title: "Terraform State Governance & Multi-Window SLO Burn-Rate Alerting",
    subtitle:
      "Blast-radius state isolation, drift detection, error-budget math, and symptom-based Prometheus burn-rate alerts",
    readMinutes: 10,
    summary:
      "At scale, monolithic Terraform state files and noisy 85% CPU pages paralyze engineering organizations. Senior DevOps/SRE roles focus on blast-radius state partitioning and Google SRE multi-window, multi-burn-rate alerting tied to customer-facing SLIs.",
    learningObjectives: [
      "Partition Terraform state by environment, AWS account, and blast radius (network vs. data vs. app) with remote locking and drift detection.",
      "Compute monthly Error Budgets and multi-window burn rates (e.g., 14.4x over 1h/5m) from a 99.9% availability SLO.",
      "Write production Prometheus multi-window burn-rate alert rules (`PromQL`) that page rapidly on outages while suppressing transient blips.",
      "Correlate the Three Pillars of Observability (Metrics, Traces, Structured Logs) via W3C `trace_id` for fast on-call MTTR.",
    ],
    intuition: {
      title: "Page on Burning the Error Budget, Never on Noisy Server Symptoms",
      body: "Customers don't care if CPU is 88% on a Tuesday afternoon if checkout latency is 60ms and 99.99% of requests succeed. Conversely, a broken deploy returning HTTP 500s at 2% CPU is a Sev-1 outage. Multi-window SLO burn-rate alerts wake engineers strictly when user-facing reliability budget is evaporating fast.",
    },
    keyTakeaways: [
      "Decompose Terraform state by environment (`dev`/`stage`/`prod`) and lifecycle blast radius (`networking`, `data-stores`, `app-services`)—never put 40 services in one monolithic state file.",
      "Enforce encrypted remote S3 backends with state locking (`use_lockfile = true` / DynamoDB), plan-on-PR CI checks, pinned module versions, and scheduled drift detection.",
      "A 99.9% 30-day SLO yields 43.2 minutes of error budget (0.1% error ratio). A 14.4x burn rate consumes 2% of the entire monthly budget in just 1 hour—triggering an immediate page.",
      "Pair both a **long window** (1h) AND a **short window** (5m) in every alert rule so alerts fire quickly on real outages and auto-resolve within minutes once fixed.",
    ],
    sections: [
      {
        heading: "1. Blast-Radius Terraform State Governance",
        body: "Isolate production infrastructure in separate AWS accounts and separate backend state keys per blast-radius layer so an app deploy can never accidentally plan or destroy core VPC routing or RDS clusters.",
        code: {
          language: "hcl",
          title: "environments/prod/orders-service/backend.tf",
          snippet: `terraform {
  required_version = "~> 1.10.0"

  # Blast-radius isolated state: per-env, per-account, per-service
  backend "s3" {
    bucket       = "acme-tfstate-prod-us-east-1"
    key          = "apps/orders-service/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true # Native S3 state locking (Terraform 1.10+)
  }
}

# Pin module versions to immutable Git tags or registry semver
module "orders_ecs" {
  source  = "app.terraform.io/acme/ecs-service/aws"
  version = "3.4.1"

  service_name   = "orders-service"
  vpc_id         = data.terraform_remote_state.network.outputs.vpc_id
  private_subnets = data.terraform_remote_state.network.outputs.private_app_subnets
}`,
        },
        table: {
          caption: "Terraform State Partitioning Layers",
          headers: ["Layer", "Change Cadence", "Blast Radius", "IAM Approval Gate"],
          rows: [
            ["`01-network` (VPC, Transit GW)", "Quarterly", "Critical (entire account)", "Platform SRE + Security"],
            ["`02-data` (RDS, MSK, DynamoDB)", "Monthly", "Critical (stateful data loss)", "Platform SRE + DBA"],
            ["`03-apps/<service>` (ECS/EKS/SQS)", "Daily", "Isolated to 1 service", "Service Team PR + CI Plan"],
          ],
        },
      },
      {
        heading: "2. Multi-Window SLO Burn-Rate Alerting (Google SRE Standard)",
        body: "For a 99.9% SLO (`error_budget = 0.001`), a 14.4x burn rate equals `1.44%` error rate—exhausting 2% of the 30-day budget in 1 hour. Requiring **both** the 1h and 5m windows to exceed `14.4 * 0.001` catches acute outages in ~2 minutes while avoiding pager fatigue from brief 30-second blips.",
        codeTabs: [
          {
            label: "Prometheus Multi-Window Burn Alert",
            language: "yaml",
            title: "slo-burn-rate-alerts.yaml",
            variant: "production",
            snippet: `groups:
  - name: orders-api-slo-alerts
    rules:
      # Fast Burn (Page): 14.4x burn consumes 2% of 30d budget in 1h
      - alert: OrdersApiErrorBudgetFastBurn
        expr: |
          (
            sum(rate(http_server_requests_seconds_count{service="orders",status=~"5.."}[1h]))
            / sum(rate(http_server_requests_seconds_count{service="orders"}[1h]))
          ) > (14.4 * 0.001)
          and
          (
            sum(rate(http_server_requests_seconds_count{service="orders",status=~"5.."}[5m]))
            / sum(rate(http_server_requests_seconds_count{service="orders"}[5m]))
          ) > (14.4 * 0.001)
        for: 2m
        labels:
          severity: page
        annotations:
          summary: "Orders API burning 30d error budget at >14.4x rate"

      # Slow Burn (Ticket): 3x burn consumes 5% of 30d budget in 12h
      - alert: OrdersApiErrorBudgetSlowBurn
        expr: |
          (
            sum(rate(http_server_requests_seconds_count{service="orders",status=~"5.."}[12h]))
            / sum(rate(http_server_requests_seconds_count{service="orders"}[12h]))
          ) > (3 * 0.001)
        for: 15m
        labels:
          severity: ticket`,
          },
          {
            label: "PromQL p99 Latency SLI",
            language: "promql",
            title: "latency-sli.promql",
            variant: "default",
            snippet: `# Ratio of requests meeting the 250ms latency SLO over a rolling 5m window
sum(rate(http_server_requests_seconds_bucket{service="orders",le="0.25"}[5m]))
/
sum(rate(http_server_requests_seconds_count{service="orders"}[5m]))`,
          },
        ],
        callout: {
          type: "tip",
          title: "Connecting the Three Pillars via W3C `trace_id`",
          body: "Start from a Prometheus SLO burn-rate alert (Metrics) → click an exemplar link directly into the slow OpenTelemetry waterfall (Traces) → filter structured JSON logs by `trace_id` (Logs) to pinpoint the exact failing SQL query or downstream span in under 2 minutes.",
        },
      },
    ],
    glossary: [
      {
        term: "SLI / SLO / Error Budget",
        definition:
          "SLI is the measured metric (e.g., % non-5xx requests); SLO is the target (99.9%); Error Budget is the allowable unreliability (`100% - SLO = 0.1%`).",
      },
      {
        term: "Burn Rate",
        definition:
          "Speed at which error budget is consumed relative to the SLO window—a burn rate of 1.0 exhausts the 30-day budget in exactly 30 days; 14.4x exhausts 2% in 1 hour.",
      },
      {
        term: "Infrastructure Drift",
        definition:
          "Divergence between live cloud resources (e.g., manual AWS console clicks) and the desired state declared in Terraform.",
      },
      {
        term: "Trace Exemplar",
        definition:
          "A specific `trace_id` attached to a Prometheus histogram bucket enabling one-click jumps from a p99 spike to an exact distributed trace.",
      },
    ],
    interviewScript:
      "\"I partition Terraform state by environment, cloud account, and blast radius—separating networking, stateful data stores, and individual services—with remote state locking, pinned modules, and automated PR plans plus scheduled drift checks. For SRE observability, I replace noisy CPU alerts with Google SRE multi-window SLO burn-rate alerts (such as 14.4x over 1h AND 5m for immediate pages, and 3x over 12h for tickets), linking Prometheus exemplars directly to OpenTelemetry traces and `trace_id`-stamped JSON logs.\"",
    interviewPitfalls: [
      "Using Terraform workspaces alone to isolate prod and dev without separate IAM boundaries and backend buckets.",
      "Paging on-call engineers for high CPU when request latency and error rates are completely healthy.",
      "Using a single long-window burn alert (e.g., 6h only) without a short window—alerts stay firing for hours even after the outage is resolved.",
    ],
    quickCheck: [
      {
        question:
          "Why is symptom-based SLO burn-rate alerting preferred over static CPU utilization alerts for paging on-call engineers?",
        options: [
          "CPU metrics cannot be collected in Kubernetes",
          "High CPU does not necessarily hurt users, whereas SLO burn alerts fire specifically when user-facing availability or latency error budgets are being consumed",
          "SLO alerts require zero instrumentation",
          "Burn-rate alerts automatically restart servers",
        ],
        correctIndex: 1,
        explanation:
          "Paging should correlate strictly with user impact. CPU saturation is valuable on a diagnostic dashboard, not as a primary wake-up page.",
      },
      {
        question:
          "In Google SRE multi-window burn-rate alerting, why combine BOTH a 1-hour window AND a 5-minute window with `and`?",
        options: [
          "Prometheus requires two queries per alert",
          "It fires quickly during an active outage while automatically clearing within minutes once the issue is mitigated (instead of staying stuck open for an hour)",
          "It halves Prometheus storage costs",
          "It disables error budgets during deployments",
        ],
        correctIndex: 1,
        explanation:
          "The short 5-minute window ensures the incident is *still actively burning budget right now*, preventing stale pages after recovery.",
      },
    ],
    linkedQuestionId: "devops-adv-terraform-sre",
    references: [
      {
        label: "Google SRE Workbook — Alerting on SLOs (Multi-Window Burn Rates)",
        url: "https://sre.google/workbook/alerting-on-slos/",
      },
      {
        label: "HashiCorp — Terraform State & Best Practices",
        url: "https://developer.hashicorp.com/terraform/language/state",
      },
    ],
  },
];
