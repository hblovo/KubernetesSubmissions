# Todo app

[GitOps configuration](https://github.com/hblovo/KubernetesConfig) lives in a separate private repository. Set CONFIG_REPO_TOKEN to a credential with Contents read/write on that repository only. Main publishes staging. Tags promote the tagged source to production using GHCR digests. Re-run the workflow on the original ref to retry a failed configuration push.

## Exercise 3.9: DBaaS vs. DIY (Self-Hosted PostgreSQL on Kubernetes)

Below is a pros/cons comparison between using a managed **Database-as-a-Service (DBaaS)** (such as Google Cloud SQL) versus running a **Do-It-Yourself (DIY)** PostgreSQL `StatefulSet` inside Google Kubernetes Engine (GKE).

### 1. Initialization & Costs

| Aspect | DBaaS (Google Cloud SQL) | DIY (PostgreSQL StatefulSet on GKE) |
| :--- | :--- | :--- |
| **Initialization work** | Low — provisioned in minutes via Cloud Console, `gcloud`, or Terraform. Requires configuring networking (Private Service Access or Cloud SQL Auth Proxy). | Medium–High — requires writing and maintaining `StatefulSet`, Headless `Service`, `PVC`, `Secret`s, and connection retry logic, though cluster DNS (`postgres-svc:5432`) works natively inside the Namespace. |
| **Direct financial cost** | Higher baseline monthly cost (dedicated managed VM + storage + optional HA standby). | Lower direct cloud cost for small/dev workloads because Postgres shares existing GKE node compute and only bills for the `1Gi` Persistent Disk. |

### 2. Maintenance & Operations

| Aspect | DBaaS (Google Cloud SQL) | DIY (PostgreSQL StatefulSet on GKE) |
| :--- | :--- | :--- |
| **Upgrades & patching** | Automated minor updates and security patches with configurable maintenance windows. | Manual — you must bump container image tags, test compatibility, and perform major version migrations (`pg_upgrade`) yourself. |
| **High Availability (HA)** | Built-in regional multi-zone primary + standby with automatic failover. | Complex — requires running a Postgres Operator (e.g., CloudNativePG / Patroni) and managing failover, PodDisruptionBudgets, and anti-affinity. |
| **Scaling** | Vertical CPU/RAM scaling and automatic storage increase in a few clicks. | Requires careful StatefulSet/PVC edits and planned restarts. |
| **Portability / Lock-in** | Ties operational tooling (IAM, Auth Proxy) to one cloud provider, though SQL wire protocol stays standard PostgreSQL. | Fully portable across any Kubernetes cluster (k3d, GKE, EKS, AKS). |

### 3. Backups & Ease of Usage

| Aspect | DBaaS (Google Cloud SQL) | DIY (PostgreSQL StatefulSet on GKE) |
| :--- | :--- | :--- |
| **Backup setup** | Built-in automated daily backups + continuous WAL archiving enabled with a single toggle. | Must build, containerize, authenticate (Workload Identity or Service Account key Secret), and maintain a custom `CronJob` (`pg_dump` → Google Cloud Storage). |
| **Point-in-Time Recovery (PITR)** | Out-of-the-box — restore to any exact second before an accidental `DROP TABLE`. | Hard to implement reliably without dedicated WAL archiving tools (e.g., WAL-G / pgBackRest). |
| **Ease of restore** | One-click restore or clone directly in Google Cloud Console. | Manual download from GCS and `psql` / `pg_restore` into a fresh database instance. |

### Summary Recommendation

- **DIY (`StatefulSet`)** is great for learning, low-budget side projects, and ephemeral branch preview environments (where deleting the Namespace cleanly tears down the temporary database).
- **DBaaS (Cloud SQL / RDS)** is strongly preferred for production workloads with business-critical data, because the engineering time saved on HA, patching, backups, and PITR far outweighs the extra cloud fee.

---

## Exercise 3.12: GKE Cloud Logging (Todo Creation Logs)

![GKE Cloud Logging screenshot showing todo creation](./gke-logs-3.12.jpg)

## Notifications
Set WEBHOOK_URL in the broadcaster-secret Secret in the target namespace to enable generic HTTP notifications. Without it, subscribers print messages locally. Deploy via the GitHub workflow to build and select matching images.
