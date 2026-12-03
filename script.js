// Chaves do LocalStorage
const ADMINS_KEY = 'tele_estoque_admins_v2';
const SESSION_KEY = 'tele_estoque_session_v2';
const PRODUCTS_KEY = 'tele_estoque_products_v2';
const SUPPLIERS_KEY = 'tele_estoque_suppliers_v2';
const HISTORY_KEY = 'tele_estoque_history_v2';

// Fornecedores iniciais de exemplo
const DEFAULT_SUPPLIERS = [
  { id: 1, name: 'TechDistribuidora Brasil', specialty: 'Mouses e Teclados', leadTime: '4 dias úteis', contact: 'comercial@techdistribuidora.com.br' },
  { id: 2, name: 'AudioVision Importados', specialty: 'Headsets e Webcams', leadTime: '7 dias úteis', contact: '(11) 98888-1234' },
  { id: 3, name: 'GamerSupply Atacado', specialty: 'Mousepads e Acessórios', leadTime: '3 dias úteis', contact: 'vendas@gamersupply.com.br' }
];

// Produtos iniciais de exemplo (Periféricos)
const DEFAULT_PRODUCTS = [
  { id: 1, sku: 'PER-001', name: 'Mouse Gamer RGB 7200 DPI', category: 'Mouses', supplier: 'TechDistribuidora Brasil', price: 129.90, qty: 18, min: 5 },
  { id: 2, sku: 'PER-002', name: 'Teclado Mecânico Switch Blue', category: 'Teclados', supplier: 'TechDistribuidora Brasil', price: 249.00, qty: 4, min: 6 },
  { id: 3, sku: 'PER-003', name: 'Headset Surround 7.1 USB', category: 'Headsets', supplier: 'AudioVision Importados', price: 199.90, qty: 12, min: 5 },
  { id: 4, sku: 'PER-004', name: 'Webcam Full HD 1080p c/ Microfone', category: 'Webcams', supplier: 'AudioVision Importados', price: 175.00, qty: 0, min: 4 },
  { id: 5, sku: 'PER-005', name: 'Mousepad Speed Extra Grande', category: 'Acessórios', supplier: 'GamerSupply Atacado', price: 59.90, qty: 25, min: 8 }
];

let categoryChartInstance = null;
let minStockChartInstance = null;

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  seedDefaultsIfEmpty();
  checkSession();
});

function seedDefaultsIfEmpty() {
  if (!localStorage.getItem(SUPPLIERS_KEY)) {
    localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(DEFAULT_SUPPLIERS));
  }
  if (!localStorage.getItem(PRODUCTS_KEY)) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
  }
}

function resetDemoData() {
  if (!confirm('Restaurar os periféricos, fornecedores e histórico de demonstração?')) return;
  localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(DEFAULT_SUPPLIERS));
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
  localStorage.removeItem(HISTORY_KEY);
  renderProducts();
  renderSuppliers();
  renderHistory();
}

// ================= AUTENTICAÇÃO =================
function switchAuthTab(tab) {
  document.getElementById('login-error').textContent = '';
  document.getElementById('reg-msg').textContent = '';

  if (tab === 'login') {
    document.getElementById('tab-login').classList.add('active');
    document.getElementById('tab-register').classList.remove('active');
    document.getElementById('login-form').classList.remove('hidden');
    document.getElementById('register-form').classList.add('hidden');
  } else {
    document.getElementById('tab-register').classList.add('active');
    document.getElementById('tab-login').classList.remove('active');
    document.getElementById('register-form').classList.remove('hidden');
    document.getElementById('login-form').classList.add('hidden');
  }
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const password = document.getElementById('reg-password').value;

  const admins = JSON.parse(localStorage.getItem(ADMINS_KEY) || '[]');
  if (admins.some(a => a.email === email)) {
    alert('Este e-mail já está cadastrado como administrador.');
    return;
  }

  admins.push({ name, email, password });
  localStorage.setItem(ADMINS_KEY, JSON.stringify(admins));

  document.getElementById('reg-msg').textContent = 'Administrador cadastrado! Redirecionando para o login...';
  document.getElementById('register-form').reset();

  setTimeout(() => {
    switchAuthTab('login');
    document.getElementById('login-email').value = email;
  }, 1000);
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;

  const admins = JSON.parse(localStorage.getItem(ADMINS_KEY) || '[]');
  const found = admins.find(a => a.email === email && a.password === password);

  if (!found) {
    document.getElementById('login-error').textContent = 'E-mail ou senha incorretos (ou administrador não cadastrado).';
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(found));
  checkSession();
}

function checkSession() {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY));
  if (session) {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('app-screen').classList.remove('hidden');
    document.getElementById('admin-name-display').textContent = session.name;
    document.getElementById('admin-email-display').textContent = session.email;
    document.getElementById('admin-avatar').textContent = session.name.charAt(0).toUpperCase();
    renderProducts();
    renderSuppliers();
    renderHistory();
  } else {
    document.getElementById('auth-screen').classList.remove('hidden');
    document.getElementById('app-screen').classList.add('hidden');
  }
}

function handleLogout() {
  localStorage.removeItem(SESSION_KEY);
  checkSession();
}

// ================= NAVEGAÇÃO =================
function showSection(section, btn) {
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  btn.classList.add('active');

  document.getElementById('section-dashboard').classList.add('hidden');
  document.getElementById('section-suppliers').classList.add('hidden');
  document.getElementById('section-history').classList.add('hidden');

  if (section === 'dashboard') {
    document.getElementById('section-dashboard').classList.remove('hidden');
    document.getElementById('page-title').textContent = 'Controle de Estoque — Periféricos';
    renderProducts();
  } else if (section === 'suppliers') {
    document.getElementById('section-suppliers').classList.remove('hidden');
    document.getElementById('page-title').textContent = 'Gestão de Fornecedores';
    renderSuppliers();
  } else {
    document.getElementById('section-history').classList.remove('hidden');
    document.getElementById('page-title').textContent = 'Histórico de Movimentações';
    renderHistory();
  }
}

// ================= ESTOQUE, GRÁFICOS & ALERTAS =================
function getProducts() {
  return JSON.parse(localStorage.getItem(PRODUCTS_KEY) || '[]');
}

function saveProductsList(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  renderProducts();
}

function renderProducts() {
  const products = getProducts();
  const search = document.getElementById('search-input').value.toLowerCase();
  const statusFilter = document.getElementById('status-filter').value;
  const tbody = document.getElementById('products-tbody');

  let totalItems = 0;
  let totalValue = 0;
  let lowStockItems = [];

  products.forEach(p => {
    totalItems += p.qty;
    totalValue += p.qty * p.price;
    if (p.qty <= p.min) {
      lowStockItems.push(p);
    }
  });

  document.getElementById('kpi-total-skus').textContent = products.length;
  document.getElementById('kpi-total-items').textContent = totalItems;
  document.getElementById('kpi-total-value').textContent = totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  document.getElementById('kpi-low-stock').textContent = lowStockItems.length;

  const alertCard = document.getElementById('kpi-alert-card');
  const alertBanner = document.getElementById('low-stock-banner');

  if (lowStockItems.length > 0) {
    alertCard.classList.add('has-alerts');
    alertBanner.classList.remove('hidden');
    const names = lowStockItems.map(i => `${i.name} (${i.qty} un.)`).join(', ');
    document.getElementById('low-stock-text').textContent = `${lowStockItems.length} periférico(s) em nível crítico: ${names}`;
  } else {
    alertCard.classList.remove('has-alerts');
    alertBanner.classList.add('hidden');
  }

  renderCharts(products);

  const filtered = products.filter(p => {
    const matchesText =
      p.name.toLowerCase().includes(search) ||
      p.sku.toLowerCase().includes(search) ||
      p.category.toLowerCase().includes(search) ||
      (p.supplier || '').toLowerCase().includes(search);
    const isLow = p.qty <= p.min;
    if (statusFilter === 'low') return matchesText && isLow;
    if (statusFilter === 'ok') return matchesText && !isLow;
    return matchesText;
  });

  tbody.innerHTML = '';
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; color:#64748B;">Nenhum periférico encontrado.</td></tr>';
    return;
  }

  filtered.forEach(p => {
    let badgeHtml = '<span class="badge badge-ok">Normal</span>';
    let rowClass = '';

    if (p.qty === 0) {
      badgeHtml = '<span class="badge badge-out">Esgotado</span>';
      rowClass = 'row-out';
    } else if (p.qty <= p.min) {
      badgeHtml = '<span class="badge badge-low">Estoque Baixo</span>';
      rowClass = 'row-low';
    }

    const tr = document.createElement('tr');
    tr.className = rowClass;
    tr.innerHTML = `
      <td><strong>${p.sku}</strong></td>
      <td>${p.name}</td>
      <td>${p.category}</td>
      <td>${p.supplier || '-'}</td>
      <td>${p.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
      <td><strong>${p.qty}</strong> un.</td>
      <td>${p.min} un.</td>
      <td>${badgeHtml}</td>
      <td class="no-print">
        <div class="action-btns">
          <button class="icon-btn" title="Movimentação Avulsa (+/-)" onclick="openMovementModal(${p.id})">± Mov.</button>
          <button class="icon-btn" title="Editar Periférico" onclick="openProductModal(${p.id})">✏️</button>
          <button class="icon-btn del" title="Excluir Periférico" onclick="deleteProduct(${p.id})">🗑️</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderCharts(products) {
  if (typeof Chart === 'undefined') return;

  const categories = ['Mouses', 'Teclados', 'Headsets', 'Webcams', 'Acessórios'];
  const catTotals = categories.map(cat =>
    products.filter(p => p.category === cat).reduce((acc, item) => acc + item.qty, 0)
  );

  const ctxCat = document.getElementById('categoryChart').getContext('2d');
  if (categoryChartInstance) categoryChartInstance.destroy();
  categoryChartInstance = new Chart(ctxCat, {
    type: 'bar',
    data: {
      labels: categories,
      datasets: [{
        label: 'Unidades em Estoque',
        data: catTotals,
        backgroundColor: ['#0B3B70', '#F47920', '#1D5FA7', '#F99B52', '#334155'],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 5 } } }
    }
  });

  const ctxMin = document.getElementById('minStockChart').getContext('2d');
  if (minStockChartInstance) minStockChartInstance.destroy();
  minStockChartInstance = new Chart(ctxMin, {
    type: 'line',
    data: {
      labels: products.map(p => p.sku),
      datasets: [
        {
          label: 'Qtd. Atual',
          data: products.map(p => p.qty),
          borderColor: '#0B3B70',
          backgroundColor: 'rgba(11, 59, 112, 0.15)',
          tension: 0.3,
          fill: true
        },
        {
          label: 'Estoque Mínimo',
          data: products.map(p => p.min),
          borderColor: '#F47920',
          borderDash: [5, 5],
          tension: 0.3,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true } }
    }
  });
}

function filterLowStockOnly() {
  document.getElementById('status-filter').value = 'low';
  renderProducts();
}

function deleteProduct(id) {
  if (!confirm('Deseja realmente excluir este periférico do estoque?')) return;
  const products = getProducts().filter(p => p.id !== id);
  saveProductsList(products);
}

// ================= MODAL CADASTRO / EDIÇÃO PRODUTO =================
function populateSupplierSelect(selectedValue = '') {
  const suppliers = JSON.parse(localStorage.getItem(SUPPLIERS_KEY) || '[]');
  const select = document.getElementById('prod-supplier');
  select.innerHTML = '';
  suppliers.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.name;
    opt.textContent = s.name;
    if (s.name === selectedValue) opt.selected = true;
    select.appendChild(opt);
  });
}

function openProductModal(editId = null) {
  document.getElementById('product-form').reset();
  document.getElementById('prod-edit-id').value = '';

  if (editId !== null) {
    const prod = getProducts().find(p => p.id === editId);
    if (!prod) return;
    document.getElementById('product-modal-title').textContent = 'Editar Periférico';
    document.getElementById('prod-edit-id').value = prod.id;
    document.getElementById('prod-sku').value = prod.sku;
    document.getElementById('prod-category').value = prod.category;
    document.getElementById('prod-name').value = prod.name;
    document.getElementById('prod-price').value = prod.price;
    document.getElementById('prod-qty').value = prod.qty;
    document.getElementById('prod-min').value = prod.min;
    populateSupplierSelect(prod.supplier);
  } else {
    document.getElementById('product-modal-title').textContent = 'Cadastrar Novo Periférico';
    populateSupplierSelect();
  }

  document.getElementById('product-modal').classList.remove('hidden');
}

function closeProductModal() {
  document.getElementById('product-modal').classList.add('hidden');
}

function saveProduct(e) {
  e.preventDefault();
  const editId = document.getElementById('prod-edit-id').value;
  const sku = document.getElementById('prod-sku').value.trim().toUpperCase();
  const category = document.getElementById('prod-category').value;
  const name = document.getElementById('prod-name').value.trim();
  const supplier = document.getElementById('prod-supplier').value;
  const price = parseFloat(document.getElementById('prod-price').value);
  const qty = parseInt(document.getElementById('prod-qty').value, 10);
  const min = parseInt(document.getElementById('prod-min').value, 10);

  const products = getProducts();

  // Validação de SKU duplicado
  const duplicateSku = products.find(p => p.sku === sku && String(p.id) !== String(editId));
  if (duplicateSku) {
    alert(`Já existe um periférico cadastrado com o código SKU "${sku}". Use outro código.`);
    return;
  }

  if (editId) {
    const idx = products.findIndex(p => String(p.id) === String(editId));
    if (idx !== -1) {
      products[idx] = { ...products[idx], sku, category, name, supplier, price, qty, min };
      saveProductsList(products);
      logHistory(name, 'Edição de Cadastro', qty, 'Dados ou saldo atualizados');
    }
  } else {
    products.push({ id: Date.now(), sku, category, name, supplier, price, qty, min });
    saveProductsList(products);
    logHistory(name, 'Cadastro Inicial', qty, `Fornecedor: ${supplier}`);
  }

  closeProductModal();
}

// ================= MOVIMENTAÇÃO AVULSA =================
function openMovementModal(id) {
  const prod = getProducts().find(p => p.id === id);
  if (!prod) return;
  document.getElementById('movement-form').reset();
  document.getElementById('mov-prod-id').value = prod.id;
  document.getElementById('mov-prod-info').innerHTML =
    `<strong>${prod.sku} — ${prod.name}</strong><br>Saldo atual: <strong>${prod.qty} un.</strong> (Mínimo: ${prod.min} un.)`;
  document.getElementById('movement-modal').classList.remove('hidden');
}

function closeMovementModal() {
  document.getElementById('movement-modal').classList.add('hidden');
}

function saveMovement(e) {
  e.preventDefault();
  const id = parseInt(document.getElementById('mov-prod-id').value, 10);
  const type = document.getElementById('mov-type').value;
  const amount = parseInt(document.getElementById('mov-qty').value, 10);
  const note = document.getElementById('mov-note').value.trim() || (type === 'in' ? 'Entrada em estoque' : 'Saída de estoque');

  const products = getProducts();
  const prod = products.find(p => p.id === id);
  if (!prod) return;

  if (type === 'out' && prod.qty - amount < 0) {
    alert(`Saldo insuficiente! Você possui apenas ${prod.qty} unidade(s) em estoque.`);
    return;
  }

  prod.qty = type === 'in' ? prod.qty + amount : prod.qty - amount;
  saveProductsList(products);
  logHistory(prod.name, type === 'in' ? 'Entrada (+)' : 'Saída (-)', amount, note);
  closeMovementModal();
}

// ================= FORNECEDORES =================
function openSupplierModal() {
  document.getElementById('supplier-form').reset();
  document.getElementById('supplier-modal').classList.remove('hidden');
}

function closeSupplierModal() {
  document.getElementById('supplier-modal').classList.add('hidden');
}

function saveSupplier(e) {
  e.preventDefault();
  const name = document.getElementById('sup-name').value.trim();
  const specialty = document.getElementById('sup-specialty').value.trim();
  const leadTime = document.getElementById('sup-leadtime').value.trim();
  const contact = document.getElementById('sup-contact').value.trim();

  const suppliers = JSON.parse(localStorage.getItem(SUPPLIERS_KEY) || '[]');
  suppliers.push({ id: Date.now(), name, specialty, leadTime, contact });
  localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(suppliers));
  closeSupplierModal();
  renderSuppliers();
}

function deleteSupplier(id) {
  if (!confirm('Remover este fornecedor da lista?')) return;
  const suppliers = JSON.parse(localStorage.getItem(SUPPLIERS_KEY) || '[]').filter(s => s.id !== id);
  localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(suppliers));
  renderSuppliers();
}

function renderSuppliers() {
  const suppliers = JSON.parse(localStorage.getItem(SUPPLIERS_KEY) || '[]');
  const tbody = document.getElementById('suppliers-tbody');
  tbody.innerHTML = '';

  if (suppliers.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#64748B;">Nenhum fornecedor cadastrado.</td></tr>';
    return;
  }

  suppliers.forEach(s => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${s.name}</strong></td>
      <td>${s.specialty}</td>
      <td>${s.contact}</td>
      <td>${s.leadTime}</td>
      <td class="no-print">
        <button class="icon-btn del" onclick="deleteSupplier(${s.id})">🗑️</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ================= HISTÓRICO =================
function logHistory(productName, type, qty, note = '-') {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY));
  const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  history.unshift({
    date: new Date().toLocaleString('pt-BR'),
    product: productName,
    type,
    qty,
    note,
    admin: session ? session.name : 'Admin'
  });
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

function renderHistory() {
  const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  const tbody = document.getElementById('history-tbody');
  tbody.innerHTML = '';

  if (history.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#64748B;">Nenhuma movimentação registrada ainda.</td></tr>';
    return;
  }

  history.forEach(item => {
    const isOut = item.type.includes('Saída');
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.date}</td>
      <td><strong>${item.product}</strong></td>
      <td><span class="badge ${isOut ? 'badge-out' : 'badge-ok'}">${item.type}</span></td>
      <td>${item.qty} un.</td>
      <td>${item.note || '-'}</td>
      <td>${item.admin}</td>
    `;
    tbody.appendChild(tr);
  });
}

function clearHistory() {
  if (!confirm('Limpar todo o histórico de movimentações?')) return;
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
}

// ================= EXPORTAÇÃO CSV =================
function exportCSV() {
  const products = getProducts();
  const headers = ['SKU', 'Nome', 'Categoria', 'Fornecedor', 'Preco_Unitario', 'Quantidade_Atual', 'Estoque_Minimo', 'Status'];
  const rows = products.map(p => {
    const status = p.qty === 0 ? 'Esgotado' : (p.qty <= p.min ? 'Estoque Baixo' : 'Normal');
    return [
      p.sku,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.category}"`,
      `"${(p.supplier || '').replace(/"/g, '""')}"`,
      p.price.toFixed(2),
      p.qty,
      p.min,
      status
    ].join(';');
  });

  const csvContent = '﻿' + [headers.join(';'), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'tele-estoque-relatorio.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
