const { createServer } = require('node:http');
const { createReadStream } = require('node:fs');
const { join } = require('node:path');
const orderHandler = require('./api/order');

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/app.js', ['app.js', 'application/javascript']],
  ['/styles.css', ['styles.css', 'text/css']],
]);

function createDemoServer() {
  return createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname === '/api/order') return orderHandler(req, res);
    const asset = assets.get(pathname);
    if (!asset) {
      res.statusCode = 404;
      return res.end('Not found');
    }
    const [file, type] = asset;
    res.setHeader('Content-Type', `${type}; charset=utf-8`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method === 'HEAD') return res.end();
    createReadStream(join(__dirname, 'public', file)).on('error', () => {
      res.statusCode = 500;
      res.end('Demo asset unavailable');
    }).pipe(res);
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT ?? 4173);
  const server = createDemoServer();
  server.on('error', error => {
    if (error.code === 'EADDRINUSE') console.error(`포트 ${port}를 사용 중입니다. 다른 PORT 값으로 실행하세요.`);
    else console.error(error.message);
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${server.address().port}`));
}

module.exports = { createDemoServer };
