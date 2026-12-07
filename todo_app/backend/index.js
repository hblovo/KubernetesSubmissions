const http = require('http');
const { Pool } = require('pg');

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const PORT = Number(requireEnv('PORT'));
const TODO_MAX_LENGTH = Number(requireEnv('TODO_MAX_LENGTH'));

const pool = new Pool({
  host: requireEnv('PGHOST'),
  port: Number(requireEnv('PGPORT')),
  user: requireEnv('PGUSER'),
  password: requireEnv('PGPASSWORD'),
  database: requireEnv('PGDATABASE'),
});

const initDb = async (retries = 10) => {
  for (let i = 1; i <= retries; i += 1) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS todos (
          id SERIAL PRIMARY KEY,
          content TEXT NOT NULL
        );
      `);
      await pool.query('ALTER TABLE todos ADD COLUMN IF NOT EXISTS done BOOLEAN NOT NULL DEFAULT FALSE');
      console.log('Todos database initialized successfully');
      return;
    } catch (err) {
      console.error(`DB init attempt ${i}/${retries} failed: ${err.message}`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw new Error('Could not connect to PostgreSQL after retries');
};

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

const { connect, JSONCodec } = require('nats');
const codec = JSONCodec();
let nc;
function publish(subject, todo) {
  try {
    nc.publish(subject, codec.encode(todo));
  } catch (err) {
    console.error('Notification failed:', err.message);
  }
}

const server = http.createServer(async (req, res) => {
  console.log(`[REQ] ${new Date().toISOString()} ${req.method} ${req.url}`);

  try {
    if (req.url === '/' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('OK\n');
      return;
    }

    if (req.url === '/healthz' && req.method === 'GET') {
      await pool.query('SELECT 1;');
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('OK\n');
      return;
    }

    const update = req.url.match(/^[/]todos[/]([0-9]+)$/);
    if (update && req.method === 'PUT') {
      const id = Number(update[1]);
      const body = await readJsonBody(req).catch(() => null);
      if (typeof body?.done !== 'boolean' || id > 2147483647) {
        res.writeHead(400);
        return res.end('Invalid todo update');
      }
      const result = await pool.query(
        'UPDATE todos SET done = $1 WHERE id = $2 RETURNING id, content, done',
        [body.done, id]
      );
      if (!result.rowCount) {
        res.writeHead(404);
        return res.end('Todo not found');
      }
      publish('todo.updated', result.rows[0]);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(result.rows[0]));
    }

    if (req.url === '/todos' && req.method === 'GET') {
      const result = await pool.query('SELECT id, content, done FROM todos ORDER BY id ASC;');
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(result.rows));
      return;
    }

    if (req.url === '/todos' && req.method === 'POST') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch {
        console.error('[REJECTED] POST /todos failed: Invalid JSON body');
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Invalid JSON body' }));
        return;
      }

      const content = typeof body.content === 'string' ? body.content.trim() : '';
      console.log(`[POST /todos] Received todo (length=${content.length}): "${content}"`);

      if (!content || content.length > TODO_MAX_LENGTH) {
        console.error(
          `[REJECTED] Todo blocked: length ${content.length} is invalid (must be 1..${TODO_MAX_LENGTH})`
        );
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: `Todo content must be 1 to ${TODO_MAX_LENGTH} characters` }));
        return;
      }

      const result = await pool.query(
        'INSERT INTO todos (content) VALUES ($1) RETURNING id, content, done;',
        [content]
      );
      const todo = result.rows[0];
      publish('todo.created', todo);
      console.log(`[CREATED] Todo id=${todo.id}: "${todo.content}"`);

      res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(todo));
      return;
    }

    console.warn(`[404] Unknown route: ${req.method} ${req.url}`);
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  } catch (err) {
    console.error('[ERROR] Database query error:', err.message);
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Internal Server Error' }));
  }
});

initDb()
  .then(async () => {
    nc = await connect({ servers: requireEnv('NATS_URL'), maxReconnectAttempts: -1 });
    server.listen(PORT, () => {
      console.log(`Todo backend started in port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
