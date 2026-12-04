const http = require('http');

const PORT = process.env.PORT || 3000;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>The Project — Todo App</title>
</head>
<body>
  <h1>The Project App</h1>
  <p>DevOps with Kubernetes — Todo App is running on port ${PORT}.</p>
</body>
</html>
`;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
