# 5.5 · Rancher or OpenShift?

For a teaching team managing existing local K3s labs and GKE clusters, I would choose Rancher.

- Rancher can register existing clusters. We can keep the labs and manage access centrally without rebuilding them on a new distribution.
- Our exercises already use GitHub Actions, Helm and standard Kubernetes resources. Keeping those tools makes it easier to reproduce a lab across the two environments.
- OpenShift combines Kubernetes with developer tools, Routes and an integrated image registry. I would favor it for a team wanting a standardized application platform. For this class, adopting those extra conventions would add work with little benefit.
- The trade-off is that our team still owns the integration and upgrades of its chosen tools.

[Registering clusters in Rancher](https://ranchermanager.docs.rancher.com/v2.14/how-to-guides/new-user-guides/kubernetes-clusters-in-rancher-setup/register-existing-clusters) · [OpenShift](https://www.redhat.com/en/technologies/cloud-computing/openshift)
