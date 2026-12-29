# Exercise 5.2: Getting started with Istio Service Mesh (Ambient Mode)

This directory documents the Istio Ambient Mode setup, Bookinfo sample deployment, L7 Waypoint authorization policy, 90/10 traffic splitting, and Prometheus + Kiali observability verification performed on a local `k3d` cluster.

## 1. Prerequisites & k3d Cluster Setup

Create a `k3d` cluster with Traefik disabled so Istio's Gateway API controller can manage port 80/443 cleanly:

```bash
k3d cluster create istio-mesh \
  --api-port 6550 \
  -p '9080:80@loadbalancer' \
  -p '9443:443@loadbalancer' \
  --agents 2 \
  --k3s-arg '--disable=traefik@server:*'
```

Install Kubernetes Gateway API CRDs and Istio Ambient Mode (`istio-1.32.2`):

```bash
kubectl apply --server-side -f https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.7.1/experimental-install.yaml

istioctl install --set profile=ambient \
  --set values.global.platform=k3d \
  --set values.cni.cniBinDir=/var/lib/rancher/k3s/data/cni \
  --skip-confirmation
```

> **Note for k3s v1.35+ on k3d**: k3s searches `/var/lib/rancher/k3s/data/cni` for CNI plugins rather than `/bin`, so `values.cni.cniBinDir` must be set explicitly to avoid `failed to find plugin "istio-cni"` sandbox errors when starting `ztunnel`.

## 2. Deploy Bookinfo, Prometheus, and Kiali

```bash
kubectl apply -f samples/bookinfo/platform/kube/bookinfo.yaml
kubectl apply -f samples/bookinfo/platform/kube/bookinfo-versions.yaml
kubectl apply -f samples/bookinfo/gateway-api/bookinfo-gateway.yaml

kubectl apply -f samples/addons/prometheus.yaml
kubectl apply -f samples/addons/kiali.yaml
```

- When using Istio's bundled `samples/addons/prometheus.yaml` in `istio-system`, `kiali.yaml` connects to `http://prometheus.istio-system:9090` by default.
- If using an external Prometheus in the `monitoring` namespace, update `external_services.prometheus.url` in `kiali.yaml` to `http://prom-prometheus-server.monitoring:80` (see [`manifests/kiali-prometheus-note.yaml`](manifests/kiali-prometheus-note.yaml)).

## 3. Enroll Namespace in Ambient Mesh & Deploy Waypoint Proxy

Add the `default` namespace to the ambient mesh (zero pod restarts required; node-level `ztunnel` intercepts traffic over HBONE port `15008` with automatic SPIFFE mTLS):

```bash
kubectl label namespace default istio.io/dataplane-mode=ambient
```

Deploy a namespace-scoped L7 Waypoint proxy and enable ingress-to-waypoint routing for `productpage`:

```bash
istioctl waypoint apply -n default --enroll-namespace --wait
kubectl label service productpage istio.io/ingress-use-waypoint=true
```

## 4. L7 Authorization Policy & 90/10 Traffic Splitting

Apply the manifests in [`manifests/`](manifests/):

```bash
kubectl apply -f manifests/productpage-authz.yaml
kubectl apply -f manifests/reviews-httproute.yaml
```

### Verification Results

1. **L7 AuthorizationPolicy (`productpage-viewer`)**:
   - `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:9080/productpage` → `200`
   - `curl -s -X DELETE -w " [HTTP %{http_code}]\n" http://localhost:9080/productpage` → `RBAC: access denied [HTTP 403]`
2. **90/10 `HTTPRoute` traffic split on `reviews`** (verified via Prometheus `istio_requests_total` after 100 requests):
   - `productpage-v1 -> reviews-v1`: `93` (~91%)
   - `productpage-v1 -> reviews-v2`: `9` (~9%, forwarding `9` calls to `ratings-v1`)
   - `productpage-v1 -> reviews-v3`: `0` (0%)
3. **Kiali Traffic Graph**:
   - Opened via `istioctl dashboard kiali` (`http://localhost:20001/kiali`).
   - Verified full `default` namespace graph (`bookinfo-gateway-istio` → `productpage` → `details` / `reviews` v1 & v2 → `ratings`, routed through `waypoint` with mTLS security badges and ~90/10 split).

![Kiali Bookinfo Ambient Mesh Traffic Graph](kiali-bookinfo.png)
