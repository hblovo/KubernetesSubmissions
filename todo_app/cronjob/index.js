const requireEnv = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const WIKI_RANDOM_URL = requireEnv('WIKI_RANDOM_URL');
const BACKEND_URL = requireEnv('BACKEND_URL');

const run = async () => {
  // Fetch with redirect: 'manual' to grab the Location header of the random Wikipedia article
  const wikiRes = await fetch(WIKI_RANDOM_URL, {
    redirect: 'manual',
    headers: { 'User-Agent': 'DevOpsWithKubernetesCourse/1.0' },
  });

  const articleUrl = wikiRes.headers.get('location');
  if (!articleUrl) {
    throw new Error(`No Location header returned from ${WIKI_RANDOM_URL} (status ${wikiRes.status})`);
  }

  const content = `Read ${articleUrl}`;
  console.log('Creating todo:', content);

  const postRes = await fetch(BACKEND_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });

  if (!postRes.ok) {
    const errText = await postRes.text();
    throw new Error(`Backend responded with ${postRes.status}: ${errText}`);
  }

  const created = await postRes.json();
  console.log('Todo created successfully:', created);
};

run().catch((err) => {
  console.error('CronJob failed:', err.message);
  process.exit(1);
});
