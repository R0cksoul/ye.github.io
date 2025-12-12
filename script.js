const form = document.getElementById('booking-form');
const message = document.getElementById('message');
const tbody = document.getElementById('records-body');
const refreshBtn = document.getElementById('refresh-btn');
const exportBtn = document.getElementById('export-btn');
const clearBtn = document.getElementById('clear-btn');
const qrCanvas = document.getElementById('qr-canvas');
const qrUrlText = document.getElementById('qr-url');

const STORAGE_KEY = 'appointments_local_v1';

const setMessage = (text, isError = false) => {
  message.textContent = text;
  message.classList.toggle('error', isError);
};

const loadRecords = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (err) {
    return [];
  }
};

const saveRecords = (records) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
};

const renderRows = (records) => {
  if (!records.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="placeholder">暂无记录</td></tr>`;
    return;
  }

  const ordered = [...records].sort(
    (a, b) => new Date(b.createdAt).valueOf() - new Date(a.createdAt).valueOf()
  );

  tbody.innerHTML = ordered
    .map(
      (r) => `
      <tr>
        <td>${r.name || ''}</td>
        <td>${r.phone || ''}</td>
        <td>${r.apptTime || ''}</td>
        <td>${Number(r.amount || 0).toFixed(2)}</td>
        <td>${r.isNewCustomer ? '是' : '否'}</td>
        <td>${new Date(r.createdAt).toLocaleString('zh-CN')}</td>
      </tr>
    `
    )
    .join('');
};

const refresh = () => {
  renderRows(loadRecords());
  setMessage('');
};

const exportCSV = () => {
  const records = loadRecords();
  if (!records.length) {
    setMessage('暂无数据可导出', true);
    return;
  }

  const header = ['姓名', '住址', '电话', '预约时间', '预约金额', '是否新客', '创建时间'];
  const rows = records.map((r) => [
    r.name,
    r.address,
    r.phone,
    r.apptTime,
    r.amount,
    r.isNewCustomer ? '是' : '否',
    new Date(r.createdAt).toLocaleString('zh-CN'),
  ]);

  const csv = [header, ...rows]
    .map((cols) =>
      cols
        .map((c) => {
          const v = c == null ? '' : String(c);
          return `"${v.replace(/"/g, '""')}"`;
        })
        .join(',')
    )
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `appointments-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  setMessage('已导出 CSV');
};

const clearAll = () => {
  if (!confirm('确认清空所有本地记录？此操作不可恢复。')) return;
  localStorage.removeItem(STORAGE_KEY);
  refresh();
  setMessage('已清空');
};

form.addEventListener('submit', (e) => {
  e.preventDefault();
  setMessage('');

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

  const records = loadRecords();
  records.push({
    ...payload,
    amount: Number(payload.amount) || 0,
    createdAt: new Date().toISOString(),
  });
  saveRecords(records);
  form.reset();
  refresh();
  setMessage('提交成功（已存到本地浏览器）');
});

refreshBtn.addEventListener('click', refresh);
exportBtn.addEventListener('click', exportCSV);
clearBtn.addEventListener('click', clearAll);

refresh();

// 生成当前页面 URL 的二维码，便于分享/扫码打开
(() => {
  if (!qrCanvas || !window.QRCode) return;
  // file:// 只能本机访问，若部署到公网/内网 URL，可扫码访问
  const url = window.location.href;
  qrUrlText.textContent = url;
  QRCode.toCanvas(qrCanvas, url, { width: 180, margin: 1 }, (err) => {
    if (err) {
      console.error('二维码生成失败', err);
      setMessage('二维码生成失败', true);
    }
  });
})();

