const { projectOrder } = require('../docs/demo-policy');

// Role and consent are fixture inputs for this sandbox. A real app resolves both on the server.
module.exports = function orderHandler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.statusCode = 405;
    return res.end(JSON.stringify({ message: '조회 요청만 지원합니다.' }));
  }

  const query = new URL(req.url, 'http://localhost').searchParams;
  const [status, body] = projectOrder(query);
  res.statusCode = status;
  return res.end(JSON.stringify(body));
};
