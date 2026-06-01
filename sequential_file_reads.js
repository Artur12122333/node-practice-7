const http = require('http');
const fs = require('fs').promises;
const path = require('path');

// Фіксовано ставимо порт 3000, щоб Windows не плутала аргументи консолі
const port = 3000;

const server = http.createServer(async (req, res) => {
  // Перевіряємо успішний кейс: GET /sequential
  if (req.url === '/sequential' && req.method === 'GET') {
    const startTime = process.hrtime();

    try {
      // Читаємо файли строго один за одним
      const fileA = await fs.readFile(path.join(__dirname, 'a.txt'), 'utf8');
      const fileB = await fs.readFile(path.join(__dirname, 'b.txt'), 'utf8');
      const fileC = await fs.readFile(path.join(__dirname, 'c.txt'), 'utf8');

      const diff = process.hrtime(startTime);
      const elapsedMs = (diff[0] * 1000 + diff[diff.length - 1] / 1000000).toFixed(2);

      const responseData = {
        combined: (fileA + fileB + fileC).replace(/\r?\n|\r/g, ""), // прибираємо переноси рядків Windows
        elapsedMs: parseFloat(elapsedMs)
      };

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(responseData));
      return;
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Error reading files: ' + err.message);
      return;
    }
  }

  // Негативний кейс: будь-який інший запит
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

// Цей напис з'явиться в консолі МИТТЄВО при старті
console.log("=== НАМАГАЄМОСЯ ЗАПУСТИТИ СЕРВЕР НА ПОРТУ 3000 ===");

server.listen(port, '0.0.0.0', () => {
  console.log("-> СЕРВЕР УСПІШНО ЗАПУЩЕНО І ВІН ПРАЦЮЄ!");
});