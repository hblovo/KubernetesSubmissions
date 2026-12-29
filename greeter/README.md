# Greeter Service (Istio Ambient Mode — Exercise 5.3)

Two versions (`v1` and `v2`) of the `greeter` service with 75% / 25% L7 traffic splitting via Istio Ambient Mode + Gateway API `HTTPRoute` attached to `greeter-svc`.

## Deploy

```bash
# Enroll the exercises namespace in Istio Ambient Mode and deploy a waypoint proxy for L7 routing
kubectl label namespace exercises istio.io/dataplane-mode=ambient --overwrite
istioctl waypoint apply -n exercises --enroll-namespace

# Deploy greeter v1, v2, Services, and 75/25 HTTPRoute
kubectl apply -f manifests
```
