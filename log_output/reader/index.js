const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const LOG_FILE = path.join('/usr/src/app/files', 'output.txt');
const CONFIG_FILE = path.join('/usr/src/app/config', 'information.txt');
const PING_PONG_URL = process.env.PING_PONG_URL || 'http://ping-pong-svc:2345/pings';
const GREETER_URL = process.env.GREETER_URL || 'http://greeter-svc';
const MESSAGE = process.env.MESSAGE || '';

const fetchText = async (url, label) => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`${label} responded with ${res.status}`);
  }
  return (await res.text()).trim();
};

const server = http.createServer(async (req, res) => {
  if (req.url === '/healthz') {
    try {
      await fetchText(PING_PONG_URL, 'Ping-pong service');
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('OK\n');
    } catch (err) {
      console.error('Readiness check failed:', err.message);
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Ready\n');
    }
    return;
  }

  try {
    const fileContent = fs.readFileSync(CONFIG_FILE, 'utf8').trim();
    const logContent = fs.readFileSync(LOG_FILE, 'utf8').trim();
    const pongs = await fetchText(PING_PONG_URL, 'Ping-pong service');
    const greeting = await fetchText(GREETER_URL, 'Greeter service');

    const output = [
      `file content: ${fileContent}`,
      `env variable: MESSAGE=${MESSAGE}`,
      `${logContent}`,
      `Ping / Pongs: ${pongs}`,
      `greetings: ${greeting}`,
    ].join('\n');

    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`${output}\n`);
  } catch (err) {
    console.error('Error handling request:', err.message);
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Service unavailable: ${err.message}\n`);
  }
});

server.listen(PORT, () => {
  console.log(
    `Log reader server started in port ${PORT}, PING_PONG_URL=${PING_PONG_URL}, GREETER_URL=${GREETER_URL}`
  );
});
