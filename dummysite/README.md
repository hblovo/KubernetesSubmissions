# DummySite CRD & Controller

Custom Kubernetes Resource (`DummySite`, `apiVersion: stable.dwk/v1`) and controller that watches for new `DummySite` objects, fetches the HTML from `spec.website_url`, and automatically creates a `ConfigMap`, `Deployment` (`nginx:alpine`), `Service`, and `Ingress` to serve it.

## Deploy

```bash
kubectl apply -f manifests/crd.yaml
kubectl apply -f manifests/rbac.yaml
kubectl apply -f manifests/deployment.yaml
kubectl apply -f manifests/dummysite.yaml
```

Check the created resources:

```bash
kubectl get dummysites
kubectl get configmaps,deployments,services,ingresses -l managed-by=dummysite-controller
```

Access the mirrored page via Ingress at `http://localhost:8081` (or `kubectl port-forward svc/example-site-svc 8080:80`).
