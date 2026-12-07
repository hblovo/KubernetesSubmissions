# DBaaS vs. DIY (Self-Hosted PostgreSQL on Kubernetes)

This document compares running a managed **Database-as-a-Service (DBaaS)** (such as Google Cloud SQL) against a **Do-It-Yourself (DIY)** PostgreSQL `StatefulSet` inside Google Kubernetes Engine (GKE).

## 1. Initialization & Setup

| Aspect | DBaaS (Google Cloud SQL) | DIY (PostgreSQL StatefulSet on GKE) |
| :--- | :--- | :--- |
| **Setup complexity** | Low — provisioned in minutes via Console, `gcloud`, or Terraform. | Medium–High — requires configuring `StatefulSet`, Headless `Service`, `PVC`/StorageClass, `Secret`s, and startup retry logic. |
| **Network integration** | Requires Private Service Access / Cloud SQL Auth Proxy or authorized networks. | Native cluster DNS (`postgres-svc:5432`) inside the same Namespace. |

## 2. Maintenance & Operations

| Aspect | DBaaS (Google Cloud SQL) | DIY (PostgreSQL StatefulSet on GKE) |
| :--- | :--- | :--- |
| **OS & DB patching** | Automated minor version upgrades and security patches with configurable maintenance windows. | Manual — you must update container image tags, test compatibility, and handle major version migrations (`pg_upgrade`). |
| **High Availability (HA)** | Built-in regional multi-zone primary + standby with automatic failover. | Complex — requires running an Operator (e.g., CloudNativePG / Zalando Postgres Operator) and managing Raft/Patroni consensus, PodDisruptionBudgets, and anti-affinity. |
| **Scaling** | Vertical scaling (CPU/RAM/disk auto-increase) in a few clicks. | Disk expansion and memory/CPU resizing require careful StatefulSet & PVC edits and restarts. |

## 3. Backups & Disaster Recovery

| Aspect | DBaaS (Google Cloud SQL) | DIY (PostgreSQL StatefulSet on GKE) |
| :--- | :--- | :--- |
| **Backup mechanism** | Automated daily snapshots + continuous WAL archiving. | Must build and maintain custom `CronJob` (`pg_dump`) exporting to external Object Storage (GCS/S3). |
| **Point-in-Time Recovery (PITR)** | Built-in — restore to any exact second before an accidental `DROP TABLE`. | Difficult to implement reliably without dedicated WAL archiving tools (e.g., WAL-G / pgBackRest). |
| **Ease of restore** | One-click clone or restore in Cloud Console / CLI. | Manual download from GCS and `psql` / `pg_restore` into a fresh instance. |

## 4. Cost & Portability

- **Cost**: DIY is significantly cheaper for small/dev workloads because Postgres shares existing GKE node compute and only pays for Persistent Disk (`1Gi` costs pennies/month). DBaaS has a higher baseline monthly cost (dedicated VM + HA replica + storage), though it saves substantial engineering/SRE labor in production.
- **Vendor lock-in**: DIY manifests are portable across any Kubernetes cluster (k3d, GKE, EKS, AKS). DBaaS ties operational tooling (IAM, Auth Proxy, Terraform) to one cloud provider, though the SQL wire protocol remains standard PostgreSQL.

## 5. Recommendation

- **For learning, side projects, and ephemeral branch preview environments**: **DIY (`StatefulSet`)** is ideal — cheap, fast to spin up/tear down with `kubectl delete namespace`, and fully self-contained.
- **For production workloads with business-critical data**: **DBaaS (Cloud SQL / RDS)** is strongly recommended unless the team has dedicated SRE/DBA expertise (or adopts a mature Kubernetes Operator like CloudNativePG).
