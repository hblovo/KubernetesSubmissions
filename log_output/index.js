const http = require('http');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const randomString = crypto.randomUUID();
let latestTimestamp = new Date().toISOString();

const logStatus = () => {
  latestTimestamp = new Date().toISOString();
  console.log(`${latestTimestamp}: ${randomString}`);
};

logStatus();
setInterval(logStatus, 5000);

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(`${latestTimestamp}: ${randomString}\n`);
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
