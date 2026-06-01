@'
const http = require('http');
const fs = require('fs').promises;
const path = require('path');

const port = 3000;

const server = http.createServer(async (req, res) => {
  // Перевіряємо успішний кейс: GET /parallel
  if (req.url === '/parallel' && req.method === 'GET') {
    const startTime = process.hrtime();
    try {
      // Запускаємо читання ВСІХ файлів одночасно (паралельно)
      const [fileA, fileB, fileC] = await Promise.all([
        fs.readFile(path.join(__dirname, 'a.txt'), 'utf8'),
        fs.readFile(path.join(__dirname, 'b.txt'), 'utf8'),
        fs.readFile(path.join(__dirname, 'c.txt'), 'utf8')
      ]);

      const diff = process.hrtime(startTime);
      const elapsedMs = (diff[0] * 1000 + diff[1] / 1000000).toFixed(2);

      const responseData = {
        combined: (fileA + fileB + fileC).replace(/\r?\n|\r/g, ""),
        elapsedMs: parseFloat(elapsedMs)
      };

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(responseData));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Error: ' + err.message);
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

console.log("=== ПАРАЛЕЛЬНИЙ СЕРВЕР ЗАПУСКАЄТЬСЯ ===");
server.listen(port, '127.0.0.1', () => {
  console.log("-> СЕРВЕР ПРАЦЮЄ НА ПОРТУ 3000 (PARALLEL)");
});
'@ | Out-File -FilePath parallel_reads.js -Encoding utf8