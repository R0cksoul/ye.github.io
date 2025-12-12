const form = document.getElementById('booking-form');
const message = document.getElementById('message');
const qrCanvas = document.getElementById('qr-canvas');
const qrUrlText = document.getElementById('qr-url');

// 后端 API 地址配置
// 如果设置了 window.API_BASE_URL，使用该地址
// 否则使用当前域名（适用于前后端同域部署）
const API_BASE = window.API_BASE_URL || window.location.origin;

const setMessage = (text, isError = false) => {
  message.textContent = text;
  message.classList.toggle('error', isError);
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  setMessage('提交中...');

  const formData = new FormData(form);
  const payload = {
    name: formData.get('name').trim(),
    address: formData.get('address').trim(),
    phone: formData.get('phone').trim(),
    apptTime: formData.get('apptTime'),
    amount: formData.get('amount'),
    isNewCustomer: formData.get('isNewCustomer') === 'on',
  };

  const errors = [];
  if (!payload.name) errors.push('姓名必填');
  if (!payload.phone) errors.push('电话必填');
  if (!payload.apptTime) errors.push('预约时间必填');
  if (!payload.amount) errors.push('预约金额必填');

  if (errors.length) {
    setMessage(errors.join('；'), true);
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        amount: Number(payload.amount) || 0,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const msg = data.errors ? data.errors.join('；') : '提交失败，请稍后重试';
      setMessage(msg, true);
      return;
    }

    setMessage('提交成功！感谢您的登记。');
    form.reset();
  } catch (err) {
    setMessage('提交失败，请检查网络后重试', true);
    console.error('提交错误:', err);
  }
});

// 生成当前页面 URL 的二维码，便于分享/扫码打开
(() => {
  if (!qrCanvas || !window.QRCode) return;
  const url = window.location.href;
  qrUrlText.textContent = url;
  QRCode.toCanvas(qrCanvas, url, { width: 180, margin: 1 }, (err) => {
    if (err) {
      console.error('二维码生成失败', err);
    }
  });
})();
