const http = require('http');

const PORT = process.env.PORT || 3000;
let counter = 0;

const server = http.createServer((req, res) => {
  if (req.url === '/pingpong') {
    const response = `pong ${counter}\n`;
    counter += 1;
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(response);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found\n');
});

server.listen(PORT, () => {
  console.log(`Ping-pong server started in port ${PORT}`);
});
