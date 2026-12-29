const http = require('http');

const PORT = Number(process.env.PORT || 3000);
const GREETING = process.env.GREETING || 'Hello from version 1';

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('OK\n');
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(`${GREETING}\n`);
});

server.listen(PORT, () => {
  console.log(`Greeter server started in port ${PORT} (${GREETING})`);
});
