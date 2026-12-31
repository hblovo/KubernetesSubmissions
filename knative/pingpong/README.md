# 5.7 · Serverless Ping-pong

Use the isolated cluster from [5.6](../hello). From the repository root:

```bash
export KUBECONFIG="$(k3d kubeconfig write dwk56)"
bash knative/deploy.sh
kubectl -n exercises wait --for=condition=Ready ksvc/pingpong --timeout=180s
kubectl -n exercises rollout status deploy/log-output-dep
url=$(kubectl -n exercises get ksvc pingpong -o jsonpath='{.status.url}')
curl -fsS -H "Host: ${url#http://}" http://localhost:18081/pingpong
kubectl -n exercises port-forward svc/log-output-svc 8083:2345
```

Open http://localhost:8083 to read the counter. The Knative Service replaces the old Ping-pong Deployment and NodePort. Kourier routes by Host. The reader calls http://pingpong.exercises.svc.cluster.local/pings and PostgreSQL keeps state across cold starts. Reader readiness checks also call /pings, so they can keep the revision active.

Local test: /pingpong returned pong 1, Log Output returned HTTP 200 with Ping / Pongs: 1 and a greeting, then /pingpong returned pong 2.
