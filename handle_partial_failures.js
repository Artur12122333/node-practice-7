@'
const http = require('http');
const fs = require('fs').promises;
const path = require('path');

const port = 3000;

const server = http.createServer((req, res) => {
  // Перевіряємо маршрут та метод
  if (req.url === '/error-handling' && req.method === 'POST') {
    let body = '';

    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      let fileNames;
      
      // Сценарій 400: Якщо JSON поламаний або це не масив
      try {
        fileNames = JSON.parse(body);
        if (!Array.isArray(fileNames)) {
          throw new Error();
        }
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Bad Request: Invalid JSON or not an array');
        return;
      }

      // Сценарій 200: Читаємо файли паралельно з обробкою помилок для кожного окремо
      try {
        const results = await Promise.all(
          fileNames.map(async (name) => {
            try {
              const content = await fs.readFile(path.join(__dirname, name), 'utf8');
              return content.replace(/\r?\n|\r/g, ""); // прибираємо переноси Windows
            } catch (err) {
              // Якщо файлу немає, повертаємо текст помилки для цього елемента масиву
              return `Error: ${err.message}`;
            }
          })
        );

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(results));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Server Error');
      }
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

console.log("=== СЕРВЕР ОБРОБКИ ПОМИЛОК (7.3) ЗАПУСКАЄТЬСЯ ===");
server.listen(port, '127.0.0.1', () => {
  console.log("-> СЕРВЕР ПРАЦЮЄ НА ПОРТУ 3000");
});
'@ | Out-File -FilePath handle_partial_failures.js -Encoding utf8