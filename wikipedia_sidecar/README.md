# Wikipedia with Init and Sidecar (Exercise 5.4)

A single-Pod Kubernetes application serving Wikipedia HTML via `nginx:alpine`:

1. **`wiki-init` (`initContainer`)**: Fetches `https://en.wikipedia.org/wiki/Kubernetes` into a shared `emptyDir` volume (`/www/index.html`) before `nginx` starts.
2. **`wiki-sidecar` (native Kubernetes sidecar container, `restartPolicy: Always`)**: Loops forever, sleeps a random 5–15 minutes (`300–900` seconds), fetches `https://en.wikipedia.org/wiki/Special:Random`, and atomically replaces `/www/index.html`.
3. **`nginx` (main container)**: Serves `/usr/share/nginx/html` on port `80`.

## Deploy

```bash
kubectl apply -f manifests
```

Access via Ingress at `http://localhost:8081` or port-forward:

```bash
kubectl port-forward svc/wikipedia-sidecar-svc 8080:80
```
