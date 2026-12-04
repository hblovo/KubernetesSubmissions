# Log output app

## Exercise 1.1

Build and push the image, then deploy with:

```bash
kubectl create deployment log-output --image=<your-dockerhub-user>/log-output:1.1
```

Or with local `k3d` image import:

```bash
docker build -t log-output:1.1 .
k3d image import log-output:1.1
kubectl create deployment log-output --image=log-output:1.1 --dry-run=client -o yaml | sed 's/imagePullPolicy: Always/imagePullPolicy: IfNotPresent/' | kubectl apply -f -
```
