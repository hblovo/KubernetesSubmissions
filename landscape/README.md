# 5.8 · My CNCF Landscape

Selected logos from the [interactive CNCF Landscape](https://landscape.cncf.io/), regrouped for readability. Blue circles mark direct use and orange circles mark dependencies.

![Circled project logos](usage.png)

| Direct use | Where |
|---|---|
| Kubernetes | Deployments, Services and namespaces in the course labs |
| Helm | Installed monitoring components |
| Knative | Hello revisions and serverless Ping-pong in 5.6–5.7 |
| Istio | Ambient mesh and weighted Greeter routing in 5.2–5.3 |
| Kiali | Bookinfo traffic graph in 5.2 |
| Prometheus | Counted StatefulSet pods with PromQL in 4.3 |
| Grafana | Viewed monitoring dashboards and logs |
| PostgreSQL | Stored the Ping-pong counter and Todo records |
| NATS | Delivered Todo events to the broadcaster |
| NGINX | Served the Wikipedia page in 5.4 |
| GitHub Actions | Built Todo images and updated the GitOps repository |
| Docker Hub | Hosted course images referenced by manifests |
| GKE | Google Cloud deployments in Chapter 4 |
| Argo | Configured Rollouts analysis in 4.4 and Argo CD applications in 4.7–4.10 |
| Docker | Built the local images and ran k3d nodes |
| Grafana Loki | Todo backend log queries in 2.10 |

| Indirect use | Dependency |
|---|---|
| containerd | K3s runs workload containers through this runtime |
| Flannel | K3s default pod networking in the Knative lab |
| CoreDNS | K3s resolves service names such as postgres-svc |
| Envoy | Kourier uses Envoy to route requests to Knative revisions |
