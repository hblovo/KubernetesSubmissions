# Todo app

Create the k3d cluster with port mappings:

```bash
k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2
```

Deploy all manifests:

```bash
kubectl apply -f manifests
```

Access via NodePort at `http://localhost:8082`.
