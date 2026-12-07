const http = require('http');
const { Pool } = require('pg');

const PORT = Number(process.env.PORT || 3000);

const pool = new Pool({
  host: process.env.PGHOST || 'postgres-svc',
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE || 'postgres',
});

const initDb = async (retries = 10) => {
  for (let i = 1; i <= retries; i += 1) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS pings (
          id INTEGER PRIMARY KEY,
          count INTEGER NOT NULL
        );
      `);
      await pool.query(`
        INSERT INTO pings (id, count)
        VALUES (1, 0)
        ON CONFLICT (id) DO NOTHING;
      `);
      console.log('Database initialized successfully');
      return;
    } catch (err) {
      console.error(`DB init attempt ${i}/${retries} failed: ${err.message}`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw new Error('Could not connect to PostgreSQL after retries');
};

const server = http.createServer(async (req, res) => {
  try {
    if (req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('OK\n');
      return;
    }

    if (req.url === '/healthz') {
      await pool.query('SELECT 1;');
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('OK\n');
      return;
    }

    if (req.url === '/pingpong') {
      const result = await pool.query(
        'UPDATE pings SET count = count + 1 WHERE id = 1 RETURNING count;'
      );
      const count = result.rows[0].count;
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`pong ${count}\n`);
      return;
    }

    if (req.url === '/pings') {
      const result = await pool.query('SELECT count FROM pings WHERE id = 1;');
      const count = result.rows[0].count;
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`${count}`);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found\n');
  } catch (err) {
    console.error('Database query error:', err.message);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal Server Error\n');
  }
});

initDb()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Ping-pong server started in port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
