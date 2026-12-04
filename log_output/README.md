# Log output app

Two-container Pod (`writer` + `reader`) sharing an `emptyDir` volume at `/usr/src/app/files`.

Deploy all manifests:

```bash
kubectl apply -f manifests
```

Access via Ingress at `http://localhost:8081`.
