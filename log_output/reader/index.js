const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const FILE_PATH = path.join('/usr/src/app/files', 'output.txt');

const server = http.createServer((req, res) => {
  try {
    const content = fs.readFileSync(FILE_PATH, 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(content);
  } catch (err) {
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Log file not ready yet\n');
  }
});

server.listen(PORT, () => {
  console.log(`Log reader server started in port ${PORT}`);
});
