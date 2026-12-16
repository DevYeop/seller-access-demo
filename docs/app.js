const resolve = id => document.getElementById(id);
const amount = new Intl.NumberFormat('ko-KR');
const storageKey = 'seller-access-demo-sharing';
const roleButtons = [...document.querySelectorAll('[data-role]')];
const orderSelect = resolve('order-select');
const consentButton = resolve('toggle-consent');
const staticDemo = location.hostname === 'devyeop.github.io';
const staticPolicy = staticDemo ? import('./demo-policy.js') : null;
if (staticDemo) resolve('response').querySelector('summary').textContent = '이 역할의 모의 응답 보기';

const roles = {
  buyer: ['구매자 주문 상세', '이 주문의 판매자 연락처 공유를 관리할 수 있습니다.'],
  seller: ['판매자 주문 관리', '내 판매점의 주문을 봅니다. 공유에 동의한 주문에는 가린 연락처가 표시됩니다.'],
  support: ['고객지원 주문 조회', '가상 문의를 처리하는 담당자 화면입니다. 판매자 공유 동의와 별도로 필요한 연락처를 확인합니다.'],
  settlement: ['판매자 정산 명세', '수수료와 지급 예정액을 확인합니다. 연락처와 리포트 입력은 받지 않습니다.'],
};
const labels = {
  product: '상품', amount: '결제 금액', payment: '결제', delivery: '제공 상태', refund: '환불',
  buyerName: '구매자 이름', contact: '구매자 연락처', fee: '결제 수수료 · 3% 가정',
  operatingFee: '운영비 · 10% 가정', payoutAmount: '지급 예정액', payout: '지급 상태',
};
const moneyFields = new Set(['amount', 'fee', 'operatingFee', 'payoutAmount']);
let role = 'buyer';
let shared = true;
let currentRequest;
try { shared = localStorage.getItem(storageKey) !== 'no'; } catch { /* The demo still works without storage. */ }

async function render() {
  currentRequest?.abort();
  const controller = new AbortController();
  currentRequest = controller;
  const [title, hint] = roles[role];
  const order = orderSelect.value;
  const fields = resolve('fields');
  const status = resolve('status');
  const badge = resolve('consent-badge');
  resolve('view-order').textContent = order;
  resolve('view-title').textContent = title;
  resolve('role-hint').textContent = hint;
  badge.textContent = shared ? '연락처 공유 동의' : '연락처 공유 철회';
  badge.dataset.active = String(shared);
  badge.hidden = !['buyer', 'seller'].includes(role) || order !== 'R-1042';
  roleButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.role === role)));
  resolve('consent-panel').hidden = true;
  consentButton.disabled = true;
  resolve('response').hidden = true;
  resolve('json').textContent = '';
  fields.replaceChildren();
  status.dataset.error = 'false';
  status.textContent = '주문을 확인하고 있습니다.';

  try {
    const query = new URLSearchParams({ role, order, shared: shared ? 'yes' : 'no' });
    let code;
    let data;
    if (staticDemo) {
      await staticPolicy;
      [code, data] = globalThis.demoPolicy.projectOrder(query);
    } else {
      const response = await fetch(`/api/order?${query}`, { signal: controller.signal });
      code = response.status;
      data = await response.json();
    }
    if (controller.signal.aborted) return;
    if (code !== 200) {
      status.dataset.error = 'true';
      status.textContent = data.message;
      return;
    }

    for (const [key, value] of Object.entries(data)) {
      if (!labels[key]) continue;
      const row = document.createElement('div');
      const label = document.createElement('dt');
      const entry = document.createElement('dd');
      label.textContent = labels[key];
      entry.textContent = moneyFields.has(key) ? `${amount.format(value)}원` : value;
      row.classList.toggle('total', key === 'payoutAmount');
      row.append(label, entry);
      fields.append(row);
    }

    status.textContent = role === 'seller' && !('contact' in data) ? '이 주문에는 판매자에게 공유할 연락처가 없습니다.' : '';
    resolve('json').textContent = JSON.stringify(data, null, 2);
    resolve('response').hidden = false;
    if (role === 'buyer') {
      consentButton.textContent = data.shared ? '공유 동의 철회' : '다시 공유에 동의';
      consentButton.disabled = false;
      resolve('consent-panel').hidden = false;
    }
  } catch (error) {
    if (error.name === 'AbortError') return;
    status.dataset.error = 'true';
    status.textContent = '주문을 불러오지 못했습니다. 역할이나 주문을 다시 선택해 주세요.';
  }
}

function changeSharing(value) {
  shared = value;
  try { localStorage.setItem(storageKey, value ? 'yes' : 'no'); } catch { /* Keep the in-page choice. */ }
  render();
}

roleButtons.forEach(button => button.addEventListener('click', () => {
  role = button.dataset.role;
  render();
}));
orderSelect.addEventListener('change', render);
consentButton.addEventListener('click', () => changeSharing(!shared));
resolve('reset').addEventListener('click', () => {
  role = 'buyer';
  orderSelect.value = 'R-1042';
  changeSharing(true);
});
render();
