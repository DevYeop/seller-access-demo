const orders = new Map([
  ['R-1042', { id: 'R-1042', seller: 'studio-a', product: '맞춤형 리포트', amount: 19000, name: '이하늘', phone: '010-0000-1042', payment: '승인 완료', delivery: '리포트 준비 중', refund: '요청 없음', payout: '지급 예정' }],
  ['R-1043', { id: 'R-1043', seller: 'studio-b', product: '주간 맞춤 리포트', amount: 24000, name: '박이음', phone: '010-0000-1043', payment: '승인 완료', delivery: '제공 완료', refund: '요청 없음', payout: '지급 예정' }],
]);

const projections = new Map([
  ['buyer', (order, shared) => ({ ...statusFields(order), shared })],
  ['seller', (order, shared) => ({
    ...statusFields(order),
    buyerName: `${order.name[0]}**`,
    ...(shared ? { contact: `010-****-${order.phone.slice(-4)}` } : {}),
  })],
  ['support', order => ({ ...statusFields(order), buyerName: order.name, contact: order.phone })],
  ['settlement', order => {
    const fee = Math.round(order.amount * 0.03);
    const operatingFee = Math.round(order.amount * 0.10);
    return { id: order.id, amount: order.amount, fee, operatingFee, payoutAmount: order.amount - fee - operatingFee, payout: order.payout };
  }],
]);

function statusFields({ id, product, amount, payment, delivery, refund }) {
  return { id, product, amount, payment, delivery, refund };
}

// Role and consent are fixture inputs for this sandbox. A real app resolves both on the server.
module.exports = function orderHandler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  function reply(status, body) {
    res.statusCode = status;
    res.end(JSON.stringify(body));
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return reply(405, { message: '조회 요청만 지원합니다.' });
  }

  const query = new URL(req.url, 'http://localhost').searchParams;
  const role = query.get('role');
  const view = projections.get(role);
  const shared = query.get('shared');
  if (!view || !['yes', 'no'].includes(shared)) return reply(400, { message: '시연 조건을 확인해 주세요.' });

  const order = orders.get(query.get('order'));
  if (!order) return reply(404, { message: '시연 주문을 찾을 수 없습니다.' });
  if ((role === 'seller' || role === 'buyer') && order.seller !== 'studio-a') {
    return reply(403, { message: '이 역할로는 다른 판매자의 주문을 열 수 없습니다.' });
  }

  return reply(200, view(order, shared === 'yes'));
};
