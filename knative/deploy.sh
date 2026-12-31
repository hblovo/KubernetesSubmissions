#!/usr/bin/env bash
set -euo pipefail
[[ $(kubectl config current-context) == k3d-dwk56 ]] || { echo "Select k3d-dwk56 first" >&2; exit 1; }
cd "$(dirname "$0")/.."
for app in ping_pong log_output/reader log_output/writer greeter; do
  docker build -t "dwk.local/${app##*/}:5.7" "$app"
done
k3d image import -c dwk56 dwk.local/{ping_pong,reader,writer,greeter}:5.7
kubectl patch cm config-deployment -n knative-serving --type merge -p '{"data":{"registries-skipping-tag-resolving":"dwk.local"}}'
kubectl apply -f ping_pong/manifests/namespace.yaml
kubectl get secret postgres-secret -n exercises >/dev/null || openssl rand -hex 24 | tr -d '\n' | kubectl create secret generic postgres-secret -n exercises --from-file=POSTGRES_PASSWORD=/dev/stdin
kubectl apply -f ping_pong/manifests/postgres.yaml -f knative/pingpong/service.yaml
kubectl apply -f greeter/manifests/service.yaml -f log_output/manifests/configmap.yaml -f log_output/manifests/service.yaml
sed 's|hblovo66/greeter:5.3|dwk.local/greeter:5.7|' greeter/manifests/deployment.yaml | kubectl apply -f -
sed -e 's|LOG_OUTPUT_WRITER_IMAGE|dwk.local/writer:5.7|' \
    -e 's|LOG_OUTPUT_READER_IMAGE|dwk.local/reader:5.7|' \
    -e 's|http://ping-pong-svc:2345/pings|http://pingpong.exercises.svc.cluster.local/pings|' \
    log_output/manifests/deployment.yaml | kubectl apply -f -
