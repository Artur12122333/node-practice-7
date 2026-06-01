@'
const http = require('http');
const crypto = require('crypto');

const port = 3000;

const server = http.createServer((req, res) => {
  // Перевірка правильного маршруту та методу GET
  if (req.url === '/threadpool-limit' && req.method === 'GET') {
    
    // Імітація важкої операції, яка навантажує Threadpool (Libuv)
    // Генеруємо міцний ключ синхронно, щоб задіяти ресурси
    try {
      crypto.pbkdf2Sync('secret', 'salt', 100000, 64, 'sha512');
      
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('Threadpool operation completed');
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Internal Server Error');
    }

  // Перевірка негативного кейсу: POST на правильний ендпоінт
  } else if (req.url === '/threadpool-limit' && req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'text/plain' });
    res.end('Method Not Allowed');

  // Усі інші неіснуючі маршрути (наприклад, /nope)
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

console.log("=== СЕРВЕР 7.4 (THREADPOOL LIMIT) ЗАПУСКАЄТЬСЯ ===");
server.listen(port, '127.0.0.1', () => {
  console.log("-> СЕРВЕР ПРАЦЮЄ НА ПОРТУ 3000");
});
'@ | Out-File -FilePath threadpool_limit.js -Encoding utf8