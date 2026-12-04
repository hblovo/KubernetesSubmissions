const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DIR = '/usr/src/app/files';
const FILE_PATH = path.join(DIR, 'pongs.txt');

fs.mkdirSync(DIR, { recursive: true });

const readCounter = () => {
  try {
    const val = parseInt(fs.readFileSync(FILE_PATH, 'utf8').trim(), 10);
    return Number.isNaN(val) ? 0 : val;
  } catch {
    return 0;
  }
};

let counter = readCounter();
fs.writeFileSync(FILE_PATH, `${counter}\n`, 'utf8');

const server = http.createServer((req, res) => {
  if (req.url === '/pingpong') {
    counter += 1;
    fs.writeFileSync(FILE_PATH, `${counter}\n`, 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`pong ${counter}\n`);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found\n');
});

server.listen(PORT, () => {
  console.log(`Ping-pong server started in port ${PORT}, initial counter=${counter}`);
});
