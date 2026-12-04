const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DIR = '/usr/src/app/files';
const LOG_FILE = path.join(DIR, 'output.txt');
const PONG_FILE = path.join(DIR, 'pongs.txt');

const server = http.createServer((req, res) => {
  try {
    const logContent = fs.readFileSync(LOG_FILE, 'utf8').trim();
    let pongs = '0';
    try {
      pongs = fs.readFileSync(PONG_FILE, 'utf8').trim() || '0';
    } catch {
      pongs = '0';
    }

    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`${logContent}\nPing / Pongs: ${pongs}\n`);
  } catch (err) {
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Log file not ready yet\n');
  }
});

server.listen(PORT, () => {
  console.log(`Log reader server started in port ${PORT}`);
});
