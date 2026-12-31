# DevOps with Kubernetes (2026) — Submissions

Course submissions for the University of Helsinki MOOC [DevOps with Kubernetes 2026](https://courses.mooc.fi/org/uh-cs/courses/devops-with-kubernetes-2026) (`TKT21027`).

## AI use disclosure

I used ChatGPT and Codex to translate exercise instructions, explain Kubernetes concepts, review my work and troubleshoot errors. Codex also wrote and edited code, Kubernetes manifests, deployment scripts and GitHub Actions workflows, ran local tests and published commits and releases to GitHub.

For exercise 5.5, AI drafted a platform comparison and helped revise my English. For 5.6 and 5.7, Codex set up the local Knative cluster and tested scaling, traffic splitting and Ping-pong. For [5.8](landscape/README.md), AI helped classify the tools, marked the CNCF diagram and drafted the usage descriptions.

## Structure

Each application lives in its own directory alongside its `Dockerfile`, source code, and Kubernetes `manifests/`:

- `log_output/` — Log output application
- `ping_pong/` — Ping-pong application
- `todo_app/` — The project (Todo application)
- `dummysite/` — DummySite CRD & custom controller (Exercise 5.1)
- `istio_sample/` — Istio Ambient Mode Bookinfo, Waypoint, Prometheus & Kiali setup (Exercise 5.2)
- `greeter/` — Greeter service v1 & v2 for Istio Service Mesh (Exercise 5.3)
- `wikipedia_sidecar/` — Wikipedia Nginx app with Init & Sidecar containers (Exercise 5.4)

## Exercises

### Chapter 2: Kubernetes basics
- [Exercise 1.1](https://github.com/hblovo/KubernetesSubmissions/tree/1.1/log_output) — Getting started (Log output)
- [Exercise 1.2](https://github.com/hblovo/KubernetesSubmissions/tree/1.2/todo_app) — The project, step 1 (Todo app)
- [Exercise 1.3](https://github.com/hblovo/KubernetesSubmissions/tree/1.3/log_output) — Declarative approach (Log output)
- [Exercise 1.4](https://github.com/hblovo/KubernetesSubmissions/tree/1.4/todo_app) — The project, step 2 (Todo app)
- [Exercise 1.5](https://github.com/hblovo/KubernetesSubmissions/tree/1.5/todo_app) — The project, step 3 (HTML response & port-forward)
- [Exercise 1.6](https://github.com/hblovo/KubernetesSubmissions/tree/1.6/todo_app) — Services (NodePort for Todo app)
- [Exercise 1.7](https://github.com/hblovo/KubernetesSubmissions/tree/1.7/log_output) — External access with Ingress (Log output)
- [Exercise 1.8](https://github.com/hblovo/KubernetesSubmissions/tree/1.8/todo_app) — Project v0.5 (Ingress for Todo app)
- [Exercise 1.9](https://github.com/hblovo/KubernetesSubmissions/tree/1.9/ping_pong) — More services (Ping-pong + shared Ingress)
- [Exercise 1.10](https://github.com/hblovo/KubernetesSubmissions/tree/1.10/log_output) — Even more services (Multi-container Pod + `emptyDir`)
- [Exercise 1.11](https://github.com/hblovo/KubernetesSubmissions/tree/1.11/log_output) — Persisting data (PV + PVC shared by Log output & Ping-pong)
- [Exercise 1.12](https://github.com/hblovo/KubernetesSubmissions/tree/1.12/todo_app) — The project, step 6 (Cached Picsum image with PV + PVC)
- [Exercise 1.13](https://github.com/hblovo/KubernetesSubmissions/tree/1.13/todo_app) — The project, step 7 (Todo UI with 140-char limit & hardcoded list)

### Chapter 3: More building blocks
- [Exercise 2.1](https://github.com/hblovo/KubernetesSubmissions/tree/2.1/log_output) — Connecting pods (HTTP communication via ClusterIP & CoreDNS)
- [Exercise 2.2](https://github.com/hblovo/KubernetesSubmissions/tree/2.2/todo_app) — The project, step 8 (`todo-backend` REST API + Ingress routing)
- [Exercise 2.3](https://github.com/hblovo/KubernetesSubmissions/tree/2.3/log_output) — Keep them separated (`exercises` namespace for Log output & Ping-pong)
- [Exercise 2.4](https://github.com/hblovo/KubernetesSubmissions/tree/2.4/todo_app) — The project, step 9 (`project` namespace for Todo app & backend)
- [Exercise 2.5](https://github.com/hblovo/KubernetesSubmissions/tree/2.5/log_output) — Documentation and ConfigMaps (ConfigMap env + file mount)
- [Exercise 2.6](https://github.com/hblovo/KubernetesSubmissions/tree/2.6/todo_app) — The project, step 10 (Externalize all configs to ConfigMap & env)
- [Exercise 2.7](https://github.com/hblovo/KubernetesSubmissions/tree/2.7/ping_pong) — Stateful applications (PostgreSQL StatefulSet + Headless Service + Secret)
- [Exercise 2.8](https://github.com/hblovo/KubernetesSubmissions/tree/2.8/todo_app) — The project, step 11 (PostgreSQL StatefulSet for `todo-backend`)
- [Exercise 2.9](https://github.com/hblovo/KubernetesSubmissions/tree/2.9/todo_app) — The project, step 12 (Hourly Wikipedia Todo CronJob)
- [Exercise 2.10](https://github.com/hblovo/KubernetesSubmissions/tree/2.10/todo_app) — The project, step 13 (Backend request logging + 140-char guard + Grafana/Loki)

### Chapter 4: To the cloud
- [Exercise 3.1](https://github.com/hblovo/KubernetesSubmissions/tree/3.1/ping_pong) — Pingpong GKE (`LoadBalancer` Service + multi-arch image on GKE)
- [Exercise 3.2](https://github.com/hblovo/KubernetesSubmissions/tree/3.2/log_output) — Back to Ingress (GKE L7 Ingress + `NodePort` Services + `/` health check)
- [Exercise 3.3](https://github.com/hblovo/KubernetesSubmissions/tree/3.3/log_output) — Gateway API (`Gateway` + `HTTPRoute` replacing Ingress)
- [Exercise 3.4](https://github.com/hblovo/KubernetesSubmissions/tree/3.4/log_output) — Gateway API URLRewrite (`ReplacePrefixMatch` path rewriting)
- [Exercise 3.5](https://github.com/hblovo/KubernetesSubmissions/tree/3.5/todo_app) — The project, step 14 (Deploy Todo project with Kustomize)
- [Exercise 3.6](https://github.com/hblovo/KubernetesSubmissions/tree/3.6/todo_app) — The project, step 15 (GitHub Actions CI/CD + Artifact Registry + Kustomize to GKE)
- [Exercise 3.7](https://github.com/hblovo/KubernetesSubmissions/tree/3.7/.github/workflows) — The project, step 16 (Branch-specific preview namespaces, `main` → `project`)
- [Exercise 3.8](https://github.com/hblovo/KubernetesSubmissions/tree/3.8/.github/workflows) — The project, step 17 (Delete preview namespace on branch deletion)
- [Exercise 3.9](https://github.com/hblovo/KubernetesSubmissions/tree/3.9/todo_app) — DBaaS vs DIY comparison (`DBaaS_vs_DIY.md`)
- [Exercise 3.10](https://github.com/hblovo/KubernetesSubmissions/tree/3.10/todo_app) — The project, step 18 (Daily PostgreSQL backup CronJob to Google Cloud Storage)
- [Exercise 3.11](https://github.com/hblovo/KubernetesSubmissions/tree/3.11/todo_app) — Resource `requests`/`limits` and `HorizontalPodAutoscaler` (HPA)
- [Exercise 3.12](https://github.com/hblovo/KubernetesSubmissions/tree/3.12/todo_app) — The project, step 20 (GKE Cloud Logging screenshot)

### Chapter 5: GitOps and friends
- [Exercise 4.1](https://github.com/hblovo/KubernetesSubmissions/tree/4.1/log_output) — Readiness Probe (`/healthz` for Log output & Ping-pong)
- [Exercise 4.2](https://github.com/hblovo/KubernetesSubmissions/tree/4.2/todo_app) — The project, step 21 (Readiness & Liveness Probes for Todo app & backend)
- [Exercise 4.3](https://github.com/hblovo/KubernetesSubmissions/tree/4.3)

  `count(kube_pod_info{namespace="prometheus", created_by_kind="StatefulSet"})`

- [Exercise 4.4](https://github.com/hblovo/KubernetesSubmissions/tree/4.4/todo_app) — Your canary (Argo Rollouts `Rollout` + Prometheus `AnalysisTemplate`)
- [Exercise 4.5](https://github.com/hblovo/KubernetesSubmissions/tree/4.5/todo_app) — Mark todos as done
- [Exercise 4.6](https://github.com/hblovo/KubernetesSubmissions/tree/4.6/todo_app) — NATS notifications with six queue subscribers
- [Exercise 4.7](https://github.com/hblovo/KubernetesSubmissions/tree/4.7/log_output) — Baby steps to GitOps (ArgoCD + Kustomize + Pull-based sync for Log output)
- [Exercise 4.8](https://github.com/hblovo/KubernetesSubmissions/tree/4.8/argocd) — Todo GitOps
- [Exercise 4.9](https://github.com/hblovo/KubernetesSubmissions/tree/4.9/todo_app) — Staging and production
- [Exercise 4.10](https://github.com/hblovo/KubernetesSubmissions/tree/4.10/todo_app) — [Separate configuration repository](https://github.com/hblovo/KubernetesConfig)

### Chapter 6: Under the hood
- [Exercise 5.1](https://github.com/hblovo/KubernetesSubmissions/tree/5.1/dummysite) — DIY CRD & Controller (`DummySite` mirroring `website_url` via `nginx:alpine`)
- [Exercise 5.2](https://github.com/hblovo/KubernetesSubmissions/tree/5.2/istio_sample) — Getting started with Istio service mesh (Ambient Mode, Bookinfo, Waypoint, Prometheus & Kiali)
- [Exercise 5.3](https://github.com/hblovo/KubernetesSubmissions/tree/5.3/greeter) — Log app, the Service Mesh Edition (Istio Ambient Mode 75/25 `greeter` split)
- [Exercise 5.4](https://github.com/hblovo/KubernetesSubmissions/tree/5.4/wikipedia_sidecar) — Wikipedia with init and sidecar containers (`emptyDir` + `nginx:alpine`)
- [Exercise 5.5](https://github.com/hblovo/KubernetesSubmissions/tree/5.5/platform) — Compare Rancher and OpenShift
- [Exercise 5.6](https://github.com/hblovo/KubernetesSubmissions/tree/5.6/knative/hello) — Test Knative autoscaling and traffic splitting
- [Exercise 5.7](https://github.com/hblovo/KubernetesSubmissions/tree/5.7/knative/pingpong) — Run Ping-pong on Knative Serving
- [Exercise 5.8](landscape/README.md) — Map direct and indirect CNCF dependencies
