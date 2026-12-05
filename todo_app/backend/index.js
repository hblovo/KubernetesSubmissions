const http = require('http');

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const PORT = Number(requireEnv('PORT'));
const TODO_MAX_LENGTH = Number(requireEnv('TODO_MAX_LENGTH'));

const todos = [
  { id: 1, content: 'Learn JavaScript' },
  { id: 2, content: 'Learn Kubernetes' },
];
let nextId = 3;

const readJsonBody = (req) =>
  new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });

const server = http.createServer(async (req, res) => {
  if (req.url === '/todos' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(todos));
    return;
  }

  if (req.url === '/todos' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const content = typeof body.content === 'string' ? body.content.trim() : '';

      if (!content || content.length > TODO_MAX_LENGTH) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: `Todo content must be 1 to ${TODO_MAX_LENGTH} characters` }));
        return;
      }

      const todo = { id: nextId++, content };
      todos.push(todo);
      console.log('Created todo:', todo);

      res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(todo));
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Invalid JSON body' }));
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(PORT, () => {
  console.log(`Todo backend started in port ${PORT}`);
});
