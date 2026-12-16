const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const { createDemoServer } = require('../server');

test('the order response respects demo role, seller ownership, and sharing', async t => {
  const server = createDemoServer().listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  async function get(role, shared = 'yes', order = 'R-1042') {
    const response = await fetch(`${base}/api/order?${new URLSearchParams({ role, shared, order })}`);
    return { status: response.status, data: await response.json() };
  }

  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /id="order-select"/);
  const seller = await get('seller');
  assert.equal(seller.status, 200);
  assert.equal(seller.data.contact, '010-****-1042');
  assert.equal(seller.data.buyerName, '이**');
  const afterWithdrawal = await get('seller', 'no');
  assert.equal(afterWithdrawal.status, 200);
  assert.equal(Object.hasOwn(afterWithdrawal.data, 'contact'), false);
  assert.equal(afterWithdrawal.data.id, 'R-1042');
  assert.equal((await get('seller', 'yes', 'R-1043')).status, 403);
  assert.equal((await get('buyer', 'yes', 'R-1043')).status, 403);
  assert.equal((await get('support', 'no')).data.contact, '010-0000-1042');
  const settlement = await get('settlement', 'no');
  assert.equal(settlement.data.payoutAmount, 16530);
  assert.equal(Object.hasOwn(settlement.data, 'contact'), false);
  assert.equal(Object.hasOwn(settlement.data, 'buyerName'), false);
  assert.equal((await get('buyer', 'no')).data.shared, false);
  assert.equal((await get('unknown')).status, 400);
});
