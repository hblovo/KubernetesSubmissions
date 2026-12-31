# Exercise 4.4 · Ping-pong canary

Use a fresh k3d lab with Argo Rollouts and a Prometheus server scraping kubelet cAdvisor every 15 seconds or faster. The template uses the course Helm service in monitoring. Change its address if your release differs. Run from the repository root with kubectl targeting the same cluster as K3D_CLUSTER.

```bash
docker build -t dwk.local/ping-pong:4.4 ping_pong
k3d image import -c "${K3D_CLUSTER:?set your lab cluster name}" dwk.local/ping-pong:4.4
kubectl apply -f ping_pong/manifests/namespace.yaml
# Create postgres-secret with POSTGRES_PASSWORD first (see manifests/secret.yaml.example).
kubectl apply -k ping_pong
kubectl -n exercises get rollout,rs,pods
```

The overlay selects the Rollout instead of the legacy Deployment. Do not apply both. The service selects both replicas. After the first healthy revision, each update puts one replica on the candidate. Every minute for five minutes, Prometheus sums CPU cores across all workload containers in exercises. A single reading at or above 0.5 cores blocks promotion. Empty data cannot pass.

## Reproduce the rejection

Wait until both original replicas are available. In a disposable lab, set the threshold to zero and change the pod template.

```bash
kubectl -n exercises patch analysistemplate ping-pong-cpu --type=json -p '[{"op":"replace","path":"/spec/args/0/value","value":"0"}]'
kubectl -n exercises patch rollout ping-pong --type=merge -p '{"spec":{"template":{"metadata":{"annotations":{"test":"reject"}}}}}'
kubectl -n exercises get analysisrun -w
```

Check for a failed analysis and two stable replicas. Restore the original pod template and threshold with:

```bash
kubectl -n exercises patch rollout ping-pong --type=json -p '[{"op":"remove","path":"/spec/template/metadata/annotations/test"}]'
kubectl apply -k ping_pong
```

In the isolated k3d test, the zero threshold rejected the first sample (0.00417 cores). The original ReplicaSet returned to 2/2 ready and the candidate scaled to zero. This test used the local 5.7 build of the same Ping-pong source. The 4.4 image was rebuilt locally and the final manifests passed server-side dry run.
