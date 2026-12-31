# 5.6 · Knative Serving on k3d

Run from the repository root in Bash. Use a fresh cluster so Kourier can own port 80.

```bash
k3d cluster create dwk56 --agents 2 --port 127.0.0.1:18081:80@loadbalancer --k3s-arg '--disable=traefik@server:0' --image rancher/k3s:v1.34.1-k3s1 --kubeconfig-update-default=false --kubeconfig-switch-context=false
export KUBECONFIG="$(k3d kubeconfig write dwk56)"
for item in serving/serving-crds serving/serving-core net-kourier/kourier; do
  kubectl apply -f "https://github.com/knative/${item%/*}/releases/download/knative-v1.21.0/${item#*/}.yaml"
done
kubectl patch cm config-network -n knative-serving --type merge -p '{"data":{"ingress-class":"kourier.ingress.networking.knative.dev"}}'
kubectl apply -f https://github.com/knative/serving/releases/download/knative-v1.21.0/serving-default-domain.yaml
kubectl wait -n knative-serving --for=condition=complete job/default-domain --timeout=180s
kubectl apply -f knative/hello/v1.yaml
kubectl wait --for=condition=Ready ksvc/hello --timeout=180s
url=$(kubectl get ksvc hello -o jsonpath='{.status.url}')
curl -fsS -H "Host: ${url#http://}" http://localhost:18081
kubectl get deploy -w
# After scale-down, stop watching with Ctrl-C.
kubectl apply -f knative/hello/split.yaml
kubectl wait --for=condition=Ready revision/hello-v2 --timeout=180s
for i in {1..20}; do curl -fsS -H "Host: ${url#http://}" http://localhost:18081; done | sort | uniq -c
```

Observed locally on 2026-12-31: v1 returned Hello v1! and scaled to 0/0. With 50% per revision, 9 responses came from v1 and 11 from v2. Both deployments later reached 0/0. Weights describe probabilities, so counts vary.
