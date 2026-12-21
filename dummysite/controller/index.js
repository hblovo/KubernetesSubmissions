const fs = require('fs');
const https = require('https');

const K8S_HOST = process.env.KUBERNETES_SERVICE_HOST || 'kubernetes.default.svc';
const K8S_PORT = process.env.KUBERNETES_SERVICE_PORT || '443';
const SA_DIR = '/var/run/secrets/kubernetes.io/serviceaccount';
const TOKEN = fs.readFileSync(`${SA_DIR}/token`, 'utf8').trim();
const CA = fs.readFileSync(`${SA_DIR}/ca.crt`);

const k8sRequest = (method, apiPath, body = null) =>
  new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = https.request(
      {
        hostname: K8S_HOST,
        port: K8S_PORT,
        path: apiPath,
        method,
        ca: CA,
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          Accept: 'application/json',
          ...(payload
            ? {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
              }
            : {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          resolve({ status: res.statusCode, body: data });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });

const ensureResource = async (label, methodPath, payload) => {
  const res = await k8sRequest('POST', methodPath, payload);
  if (res.status === 201) {
    console.log(`Created ${label}`);
  } else if (res.status === 409) {
    console.log(`${label} already exists`);
  } else {
    console.error(`Failed to create ${label}: HTTP ${res.status} ${res.body}`);
  }
};

const deleteResource = async (label, apiPath) => {
  const res = await k8sRequest('DELETE', apiPath);
  if (res.status === 200 || res.status === 202) {
    console.log(`Deleted ${label}`);
  } else if (res.status === 404) {
    console.log(`${label} already deleted`);
  } else {
    console.error(`Failed to delete ${label}: HTTP ${res.status} ${res.body}`);
  }
};

const handleAdded = async (site) => {
  const name = site.metadata.name;
  const ns = site.metadata.namespace || 'default';
  const url = site.spec && site.spec.website_url;
  if (!url) {
    console.error(`DummySite ${ns}/${name} missing spec.website_url`);
    return;
  }

  console.log(`Reconciling DummySite ${ns}/${name} from ${url}`);
  let html;
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'DummySiteController/1.0' },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    html = await response.text();
  } catch (err) {
    console.error(`Failed to fetch ${url}:`, err.message);
    return;
  }

  const labels = { app: `dummysite-${name}`, 'managed-by': 'dummysite-controller' };

  await ensureResource(
    `ConfigMap ${ns}/${name}-html`,
    `/api/v1/namespaces/${ns}/configmaps`,
    {
      apiVersion: 'v1',
      kind: 'ConfigMap',
      metadata: { name: `${name}-html`, namespace: ns, labels },
      data: { 'index.html': html },
    }
  );

  await ensureResource(
    `Deployment ${ns}/${name}-dep`,
    `/apis/apps/v1/namespaces/${ns}/deployments`,
    {
      apiVersion: 'apps/v1',
      kind: 'Deployment',
      metadata: { name: `${name}-dep`, namespace: ns, labels },
      spec: {
        replicas: 1,
        selector: { matchLabels: labels },
        template: {
          metadata: { labels },
          spec: {
            volumes: [
              {
                name: 'html-volume',
                configMap: { name: `${name}-html` },
              },
            ],
            containers: [
              {
                name: 'nginx',
                image: 'nginx:alpine',
                ports: [{ containerPort: 80 }],
                volumeMounts: [
                  {
                    name: 'html-volume',
                    mountPath: '/usr/share/nginx/html',
                  },
                ],
              },
            ],
          },
        },
      },
    }
  );

  await ensureResource(
    `Service ${ns}/${name}-svc`,
    `/api/v1/namespaces/${ns}/services`,
    {
      apiVersion: 'v1',
      kind: 'Service',
      metadata: { name: `${name}-svc`, namespace: ns, labels },
      spec: {
        type: 'ClusterIP',
        selector: labels,
        ports: [{ port: 80, targetPort: 80, protocol: 'TCP' }],
      },
    }
  );

  await ensureResource(
    `Ingress ${ns}/${name}-ingress`,
    `/apis/networking.k8s.io/v1/namespaces/${ns}/ingresses`,
    {
      apiVersion: 'networking.k8s.io/v1',
      kind: 'Ingress',
      metadata: { name: `${name}-ingress`, namespace: ns, labels },
      spec: {
        rules: [
          {
            http: {
              paths: [
                {
                  path: '/',
                  pathType: 'Prefix',
                  backend: {
                    service: {
                      name: `${name}-svc`,
                      port: { number: 80 },
                    },
                  },
                },
              ],
            },
          },
        ],
      },
    }
  );
};

const handleDeleted = async (site) => {
  const name = site.metadata.name;
  const ns = site.metadata.namespace || 'default';
  console.log(`Cleaning up resources for deleted DummySite ${ns}/${name}`);

  await deleteResource(
    `Ingress ${ns}/${name}-ingress`,
    `/apis/networking.k8s.io/v1/namespaces/${ns}/ingresses/${name}-ingress`
  );
  await deleteResource(
    `Service ${ns}/${name}-svc`,
    `/api/v1/namespaces/${ns}/services/${name}-svc`
  );
  await deleteResource(
    `Deployment ${ns}/${name}-dep`,
    `/apis/apps/v1/namespaces/${ns}/deployments/${name}-dep`
  );
  await deleteResource(
    `ConfigMap ${ns}/${name}-html`,
    `/api/v1/namespaces/${ns}/configmaps/${name}-html`
  );
};

const watchDummySites = () => {
  console.log('Watching DummySite resources at /apis/stable.dwk/v1/dummysites?watch=true ...');
  const req = https.request(
    {
      hostname: K8S_HOST,
      port: K8S_PORT,
      path: '/apis/stable.dwk/v1/dummysites?watch=true',
      method: 'GET',
      ca: CA,
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        Accept: 'application/json',
      },
    },
    (res) => {
      if (res.statusCode !== 200) {
        console.error(`Watch failed with HTTP ${res.statusCode}`);
        res.resume();
        setTimeout(watchDummySites, 5000);
        return;
      }

      let buffer = '';
      res.on('data', (chunk) => {
        buffer += chunk.toString('utf8');
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const event = JSON.parse(line);
            if (event.type === 'ADDED') {
              handleAdded(event.object).catch((err) =>
                console.error('handleAdded error:', err.message)
              );
            } else if (event.type === 'DELETED') {
              handleDeleted(event.object).catch((err) =>
                console.error('handleDeleted error:', err.message)
              );
            }
          } catch (err) {
            console.error('Failed to parse watch event:', err.message);
          }
        }
      });

      res.on('end', () => {
        console.log('Watch stream closed, reconnecting in 2s...');
        setTimeout(watchDummySites, 2000);
      });
    }
  );

  req.on('error', (err) => {
    console.error('Watch request error:', err.message);
    setTimeout(watchDummySites, 5000);
  });

  req.end();
};

watchDummySites();
