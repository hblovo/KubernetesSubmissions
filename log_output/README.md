# Exercise 4.7 · Log Output GitOps

Changes under reader or writer trigger the [workflow](../.github/workflows/gitops-log-output.yaml). It builds both images for amd64 and arm64, pushes them to GHCR using the repository token, checks the rendered manifests and commits the image tags to main. The image update alone does not retrigger the build.

With Argo CD installed, apply the Application from the repository root:

```bash
kubectl kustomize log_output
kubectl apply -f log_output/argocd-application.yaml
kubectl -n argocd get application log-output
```

The Application watches main and synchronizes this directory. The current lab also requires the Gateway API with the GKE Gateway class, Ping-pong and the Greeter service from 5.3. The reader checks Ping-pong before becoming ready.
