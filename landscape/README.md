# 5.8 · My CNCF Landscape

Annotated [full CNCF Landscape](https://landscape.cncf.io/docs/landscape.png). Blue circles mark direct use and orange circles mark dependencies.

![Circled project logos](usage.png)

## Direct use (blue)

1. I used Docker to build application images and run k3d nodes.
2. I used Docker Hub to store and distribute course images.
3. I used Kubernetes to deploy applications and manage services throughout the course.
4. I used Google Kubernetes Engine (GKE) to deploy applications on Google Cloud in part 3.
5. I used Helm to install Prometheus.
6. I used Prometheus to count pods created by StatefulSets in exercise 4.3.
7. I used Grafana to view monitoring dashboards.
8. I used Grafana Loki to query Todo backend logs in exercise 2.10.
9. I used PostgreSQL to store the Ping-pong counter and Todo records.
10. I used NATS to send events from the Todo backend to the broadcaster.
11. I used NGINX to serve Wikipedia content in exercise 5.4.
12. I used GitHub Actions to build images and update the GitOps configuration repository.
13. I configured Argo Rollouts for canary deployments and wrote Argo CD application manifests for GitOps.
14. I used Istio to split traffic between two Greeter versions in exercise 5.3.
15. I used Kiali to visualize traffic between Bookinfo services in exercise 5.2.
16. I used Knative for autoscaling, traffic splitting and serverless Ping-pong in exercises 5.6 and 5.7.

## Indirect use (orange)

17. I indirectly used containerd through the K3s container runtime.
18. I indirectly used Flannel for pod networking in the K3s lab.
19. I indirectly used CoreDNS when Log Output resolved the Ping-pong service name.
20. I indirectly used Envoy through Kourier, which routed requests to Knative revisions.

## AI use

ChatGPT and Codex helped identify and classify these tools, annotate the full CNCF image and draft this list. See the [course-wide disclosure](../README.md#ai-use-disclosure).
