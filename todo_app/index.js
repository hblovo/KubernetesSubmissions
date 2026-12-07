const http = require('http');
const fs = require('fs');
const path = require('path');

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const PORT = Number(requireEnv('PORT'));
const IMAGE_DIR = requireEnv('IMAGE_DIR');
const IMAGE_FILENAME = requireEnv('IMAGE_FILENAME');
const IMAGE_PATH = path.join(IMAGE_DIR, IMAGE_FILENAME);
const CACHE_TTL_MS = Number(requireEnv('IMAGE_CACHE_TTL_MS'));
const IMAGE_URL = requireEnv('IMAGE_URL');
const BACKEND_API_PATH = requireEnv('BACKEND_API_PATH');
const TODO_MAX_LENGTH = Number(requireEnv('TODO_MAX_LENGTH'));

fs.mkdirSync(IMAGE_DIR, { recursive: true });

let isFetching = false;

const fetchAndSaveImage = async () => {
  if (isFetching) return;
  isFetching = true;
  try {
    console.log('Fetching a new image from', IMAGE_URL);
    const res = await fetch(IMAGE_URL);
    if (!res.ok) {
      throw new Error(`Failed to fetch image: ${res.status}`);
    }
    const buffer = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(IMAGE_PATH, buffer);
    console.log('New image saved to', IMAGE_PATH);
  } catch (err) {
    console.error('Error fetching image:', err.message);
  } finally {
    isFetching = false;
  }
};

const isImageExpired = () => {
  const stats = fs.statSync(IMAGE_PATH);
  return Date.now() - stats.mtimeMs > CACHE_TTL_MS;
};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>The Project — Todo App</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; max-width: 600px; margin: 40px auto; padding: 0 16px; }
    img { display: block; width: 400px; max-width: 100%; border-radius: 8px; margin-bottom: 16px; }
    form { display: flex; gap: 8px; margin-bottom: 16px; }
    input[type="text"] { flex: 1; padding: 8px; }
    button { padding: 8px 16px; cursor: pointer; }
  </style>
</head>
<body>
  <h1>The Project App</h1>
  <img src="/image" alt="Random cached picture" />
  <form id="todo-form">
    <input type="text" id="todo-input" maxlength="${TODO_MAX_LENGTH}" placeholder="Enter a todo (max ${TODO_MAX_LENGTH} chars)" required />
    <button type="submit">Create todo</button>
  </form>
  <ul id="todo-list"></ul>
  <p>DevOps with Kubernetes 2026</p>
  <script>
    const BACKEND_API_PATH = ${JSON.stringify(BACKEND_API_PATH)};
    const listEl = document.getElementById('todo-list');
    const formEl = document.getElementById('todo-form');
    const inputEl = document.getElementById('todo-input');

    const renderTodos = (todos) => {
      listEl.innerHTML = '';
      todos.forEach((todo) => {
        const li = document.createElement('li');
        li.textContent = todo.content;
        if (todo.done) {
          li.style.textDecoration = 'line-through';
        } else {
          const button = document.createElement('button');
          button.textContent = 'Done';
          button.onclick = async () => {
            button.disabled = true;
            try {
              const res = await fetch(BACKEND_API_PATH + '/' + todo.id, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ done: true })
              });
              if (!res.ok) throw new Error('Update failed');
              await loadTodos();
            } catch {
              button.disabled = false;
              alert('Could not update todo. Please retry.');
            }
          };
          li.append(' ', button);
        }
        listEl.appendChild(li);
      });
    };

    const loadTodos = async () => {
      const res = await fetch(BACKEND_API_PATH);
      if (res.ok) {
        const todos = await res.json();
        renderTodos(todos);
      }
    };

    formEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      const content = inputEl.value.trim();
      if (!content) return;
      const res = await fetch(BACKEND_API_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (res.ok) {
        inputEl.value = '';
        await loadTodos();
      }
    });

    loadTodos();
  </script>
</body>
</html>
`;

const server = http.createServer(async (req, res) => {
  if (req.url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('OK\n');
    return;
  }

  if (req.url === '/image') {
    if (!fs.existsSync(IMAGE_PATH)) {
      await fetchAndSaveImage();
    } else if (isImageExpired()) {
      fetchAndSaveImage();
    }

    if (!fs.existsSync(IMAGE_PATH)) {
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Image not available yet\n');
      return;
    }

    res.writeHead(200, { 'Content-Type': 'image/jpeg' });
    fs.createReadStream(IMAGE_PATH).pipe(res);
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
