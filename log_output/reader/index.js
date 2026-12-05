const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const LOG_FILE = path.join('/usr/src/app/files', 'output.txt');
const PING_PONG_URL = process.env.PING_PONG_URL || 'http://ping-pong-svc:2345/pings';

const fetchPongCount = async () => {
  const res = await fetch(PING_PONG_URL);
  if (!res.ok) {
    throw new Error(`Ping-pong service responded with ${res.status}`);
  }
  return (await res.text()).trim();
};

const server = http.createServer(async (req, res) => {
  try {
    const logContent = fs.readFileSync(LOG_FILE, 'utf8').trim();
    const pongs = await fetchPongCount();

    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`${logContent}\nPing / Pongs: ${pongs}\n`);
  } catch (err) {
    console.error('Error handling request:', err.message);
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Service unavailable: ${err.message}\n`);
  }
});

server.listen(PORT, () => {
  console.log(`Log reader server started in port ${PORT}, PING_PONG_URL=${PING_PONG_URL}`);
});
