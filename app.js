const STORAGE_KEY = 'estoque-inventario-v1';
const state = loadState();
let toastTimer;

const elements = {
  productsBody: document.querySelector('#products-body'),
  emptyState: document.querySelector('#empty-state'),
  emptyTitle: document.querySelector('#empty-title'),
  emptyDescription: document.querySelector('#empty-description'),
  search: document.querySelector('#search-input'),
  categoryFilter: document.querySelector('#category-filter'),
  movementsList: document.querySelector('#movements-list'),
  emptyMovements: document.querySelector('#empty-movements'),
  productDialog: document.querySelector('#product-dialog'),
  movementDialog: document.querySelector('#movement-dialog'),
};

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { products: [], movements: [] };
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed.products) || !Array.isArray(parsed.movements)) {
      throw new Error('O formato dos dados salvos é inválido.');
    }
    return parsed;
  } catch (error) {
    console.error('Não foi possível carregar os dados do inventário.', error);
    window.alert('Não foi possível ler os dados salvos neste navegador. Exporte ou recupere uma cópia antes de continuar.');
    return { products: [], movements: [] };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Não foi possível salvar os dados do inventário.', error);
    showToast('Não foi possível salvar. Verifique o espaço disponível neste navegador.');
    throw error;
  }
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function formatDate(value, options = { day: '2-digit', month: 'short' }) {
  return new Intl.DateTimeFormat('pt-BR', options).format(new Date(value));
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2800);
}

function render() {
  renderStats();
  renderCategoryFilter();
  renderProducts();
  renderMovements();
}

function renderStats() {
  document.querySelector('#total-products').textContent = state.products.length;
  document.querySelector('#total-units').textContent = state.products.reduce((sum, product) => sum + product.quantity, 0).toLocaleString('pt-BR');
  document.querySelector('#low-stock-count').textContent = state.products.filter((product) => product.quantity <= product.minimum).length;
  document.querySelector('#total-movements').textContent = state.movements.length.toLocaleString('pt-BR');
}

function renderProducts() {
  const term = elements.search.value.trim().toLocaleLowerCase('pt-BR');
  const category = elements.categoryFilter.value;
  const products = state.products.filter((product) => {
    const matchesText = `${product.name} ${product.sku} ${product.category}`.toLocaleLowerCase('pt-BR').includes(term);
    return matchesText && (!category || product.category === category);
  });

  elements.productsBody.innerHTML = products.map((product) => {
    const low = product.quantity <= product.minimum;
    return `<tr>
      <td><div class="product-cell"><span class="product-avatar">${escapeHtml(product.name.charAt(0))}</span><span><span class="product-name">${escapeHtml(product.name)}</span><span class="product-unit">Unidade</span></span></div></td>
      <td>${escapeHtml(product.category || '—')}</td>
      <td>${escapeHtml(product.sku || '—')}</td>
      <td><span class="stock-number">${product.quantity.toLocaleString('pt-BR')}</span> <span class="product-unit">un.</span></td>
      <td><span class="badge ${low ? 'badge-low' : 'badge-ok'}">${low ? 'Estoque baixo' : 'Em estoque'}</span></td>
      <td><div class="row-actions"><button class="small-action" type="button" data-edit="${escapeHtml(product.id)}">Editar</button><button class="small-action" type="button" data-movement="entrada" data-id="${escapeHtml(product.id)}">+ Entrada</button><button class="small-action" type="button" data-movement="saida" data-id="${escapeHtml(product.id)}">− Saída</button><button class="small-action danger-action" type="button" data-remove="${escapeHtml(product.id)}">Remover</button></div></td>
    </tr>`;
  }).join('');

  const noProducts = state.products.length === 0;
  const noMatches = !noProducts && products.length === 0;
  elements.emptyState.classList.toggle('visible', noProducts || noMatches);
  elements.emptyTitle.textContent = noMatches ? 'Nenhum produto encontrado' : 'Seu estoque começa aqui';
  elements.emptyDescription.textContent = noMatches
    ? 'Tente ajustar a busca ou escolher outra categoria.'
    : 'Cadastre um produto ou carregue exemplos para conhecer o sistema.';
  document.querySelector('#product-count-label').textContent = `${products.length} ${products.length === 1 ? 'produto' : 'produtos'}`;
}

function renderCategoryFilter() {
  const selected = elements.categoryFilter.value;
  const categories = [...new Set(state.products.map((product) => product.category).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'pt-BR'));
  elements.categoryFilter.innerHTML = '<option value="">Todas as categorias</option>'
    + categories.map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join('');
  if (categories.includes(selected)) elements.categoryFilter.value = selected;
}

function renderMovements() {
  const recent = [...state.movements].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);
  elements.movementsList.innerHTML = recent.map((movement) => {
    const isEntry = movement.kind === 'entrada';
    const verb = isEntry ? 'Entrada' : 'Saída';
    return `<article class="movement-item">
      <span class="movement-icon ${isEntry ? 'movement-in' : 'movement-out'}">${isEntry ? '↓' : '↑'}</span>
      <div class="movement-info"><strong>${verb} de ${escapeHtml(movement.productName)}</strong><span>${escapeHtml(movement.note || (isEntry ? 'Reposição de estoque' : 'Baixa de estoque'))}</span></div>
      <span class="movement-amount ${isEntry ? 'amount-in' : 'amount-out'}">${isEntry ? '+' : '−'}${movement.quantity.toLocaleString('pt-BR')}</span>
      <time class="movement-time" datetime="${escapeHtml(movement.date)}">${formatDate(movement.date)}</time>
    </article>`;
  }).join('');
  elements.emptyMovements.hidden = recent.length > 0;
}

function openProductDialog(product) {
  document.querySelector('#product-form').reset();
  document.querySelector('#product-id').value = product?.id || '';
  document.querySelector('#product-dialog-title').textContent = product ? 'Editar produto' : 'Novo produto';
  document.querySelector('#product-name').value = product?.name || '';
  document.querySelector('#product-category').value = product?.category || '';
  document.querySelector('#product-sku').value = product?.sku || '';
  document.querySelector('#product-quantity').value = product?.quantity ?? 0;
  document.querySelector('#product-minimum').value = product?.minimum ?? 5;
  document.querySelector('#product-quantity').disabled = Boolean(product);
  document.querySelector('#product-quantity').title = product ? 'Altere a quantidade registrando uma entrada ou saída.' : '';
  elements.productDialog.showModal();
  document.querySelector('#product-name').focus();
}

function openMovementDialog(kind, productId) {
  if (!state.products.length) {
    showToast('Cadastre um produto antes de registrar movimentações.');
    return;
  }
  const productSelect = document.querySelector('#movement-product');
  productSelect.innerHTML = state.products.map((product) =>
    `<option value="${escapeHtml(product.id)}">${escapeHtml(product.name)} · ${product.quantity} un.</option>`).join('');
  if (productId) productSelect.value = productId;
  const entry = kind === 'entrada';
  document.querySelector('#movement-form').reset();
  if (productId) productSelect.value = productId;
  document.querySelector('#movement-kind').value = kind;
  document.querySelector('#movement-kind-label').textContent = entry ? 'ENTRADA DE ESTOQUE' : 'SAÍDA DE ESTOQUE';
  document.querySelector('#movement-dialog-title').textContent = entry ? 'Registrar entrada' : 'Registrar saída';
  document.querySelector('#movement-submit').textContent = `Confirmar ${kind}`;
  document.querySelector('#movement-quantity').value = '';
  updateMovementHint();
  elements.movementDialog.showModal();
  document.querySelector('#movement-quantity').focus();
}

function updateMovementHint() {
  const product = state.products.find((item) => item.id === document.querySelector('#movement-product').value);
  const isEntry = document.querySelector('#movement-kind').value === 'entrada';
  document.querySelector('#movement-stock-hint').textContent = product
    ? `Estoque atual: ${product.quantity} un. · Após a movimentação: ${isEntry ? 'a quantidade aumenta' : 'a quantidade diminui'}.`
    : '';
}

function validBackup(data) {
  return data && Array.isArray(data.products) && Array.isArray(data.movements)
    && data.products.every((product) => product && typeof product.id === 'string'
      && typeof product.name === 'string' && Number.isInteger(product.quantity)
      && product.quantity >= 0 && Number.isInteger(product.minimum) && product.minimum >= 0)
    && data.movements.every((movement) => movement && typeof movement.id === 'string'
      && typeof movement.productName === 'string' && Number.isInteger(movement.quantity)
      && movement.quantity > 0 && ['entrada', 'saida'].includes(movement.kind)
      && !Number.isNaN(Date.parse(movement.date)));
}

document.querySelector('#today-label').textContent = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
}).format(new Date());

document.querySelectorAll('#new-product-button, #desktop-add-button, #empty-add-button')
  .forEach((button) => button.addEventListener('click', () => openProductDialog()));
document.querySelectorAll('[data-close]').forEach((button) => {
  button.addEventListener('click', () => document.querySelector(`#${button.dataset.close}`).close());
});
document.querySelector('#demo-button').addEventListener('click', () => {
  if (state.products.length && !window.confirm('Os exemplos serão adicionados aos produtos atuais. Deseja continuar?')) return;
  const now = new Date();
  const examples = [
    { id: crypto.randomUUID(), name: 'Café em grãos', category: 'Alimentos', sku: 'CAF-001', quantity: 24, minimum: 8 },
    { id: crypto.randomUUID(), name: 'Caneca de cerâmica', category: 'Acessórios', sku: 'ACE-014', quantity: 6, minimum: 5 },
    { id: crypto.randomUUID(), name: 'Chá de camomila', category: 'Alimentos', sku: 'CHA-003', quantity: 3, minimum: 10 },
  ];
  state.products.push(...examples);
  state.movements.push({ id: crypto.randomUUID(), kind: 'entrada', productName: 'Café em grãos', quantity: 24, note: 'Estoque inicial de demonstração', date: now.toISOString() });
  state.movements.push({ id: crypto.randomUUID(), kind: 'entrada', productName: 'Caneca de cerâmica', quantity: 6, note: 'Estoque inicial de demonstração', date: now.toISOString() });
  state.movements.push({ id: crypto.randomUUID(), kind: 'entrada', productName: 'Chá de camomila', quantity: 3, note: 'Estoque inicial de demonstração', date: now.toISOString() });
  saveState();
  render();
  showToast('Exemplos carregados. Faça testes e limpe os dados ao terminar.');
});

document.querySelector('#product-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const id = document.querySelector('#product-id').value;
  const name = document.querySelector('#product-name').value.trim();
  const category = document.querySelector('#product-category').value.trim();
  const sku = document.querySelector('#product-sku').value.trim();
  const quantity = Number(document.querySelector('#product-quantity').value);
  const minimum = Number(document.querySelector('#product-minimum').value);
  if (!name || !Number.isInteger(quantity) || quantity < 0 || !Number.isInteger(minimum) || minimum < 0) {
    showToast('Confira o nome e as quantidades informadas.');
    return;
  }
  const duplicateSku = sku && state.products.some((product) => product.sku.toLocaleLowerCase('pt-BR') === sku.toLocaleLowerCase('pt-BR') && product.id !== id);
  if (duplicateSku) {
    showToast('Já existe um produto cadastrado com esse código.');
    return;
  }
  if (id) {
    const product = state.products.find((item) => item.id === id);
    Object.assign(product, { name, category, sku, minimum });
  } else {
    const product = { id: crypto.randomUUID(), name, category, sku, quantity, minimum };
    state.products.push(product);
    if (quantity > 0) state.movements.push({
      id: crypto.randomUUID(), kind: 'entrada', productName: name, quantity,
      note: 'Estoque inicial', date: new Date().toISOString(),
    });
  }
  try {
    saveState();
    elements.productDialog.close();
    render();
    showToast(id ? 'Produto atualizado.' : 'Produto cadastrado.');
  } catch { /* saveState already reports the storage error */ }
});

elements.productsBody.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.remove) {
    const index = state.products.findIndex((product) => product.id === button.dataset.remove);
    if (index === -1) return;
    const product = state.products[index];
    const confirmed = window.confirm(
      `Remover "${product.name}" do catálogo? O saldo atual de ${product.quantity} unidade(s) será removido. O histórico de movimentações será mantido.`,
    );
    if (!confirmed) return;
    state.products.splice(index, 1);
    try {
      saveState();
      render();
      showToast('Produto removido. O histórico de movimentações foi mantido.');
    } catch {
      state.products.splice(index, 0, product);
    }
  } else if (button.dataset.edit) {
    const product = state.products.find((item) => item.id === button.dataset.edit);
    if (product) openProductDialog(product);
  } else if (button.dataset.movement) openMovementDialog(button.dataset.movement, button.dataset.id);
});

document.querySelector('#movement-product').addEventListener('change', updateMovementHint);
document.querySelector('#movement-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const kind = document.querySelector('#movement-kind').value;
  const product = state.products.find((item) => item.id === document.querySelector('#movement-product').value);
  const quantity = Number(document.querySelector('#movement-quantity').value);
  const note = document.querySelector('#movement-note').value.trim();
  if (!product || !Number.isInteger(quantity) || quantity <= 0) {
    showToast('Informe um produto e uma quantidade válida.');
    return;
  }
  if (kind === 'saida' && quantity > product.quantity) {
    showToast(`Estoque insuficiente. Disponível: ${product.quantity} unidade(s).`);
    return;
  }
  const previousQuantity = product.quantity;
  product.quantity += kind === 'entrada' ? quantity : -quantity;
  state.movements.push({
    id: crypto.randomUUID(), kind, productName: product.name, quantity,
    note, date: new Date().toISOString(),
  });
  try {
    saveState();
    elements.movementDialog.close();
    render();
    showToast(`${kind === 'entrada' ? 'Entrada' : 'Saída'} registrada.`);
  } catch {
    product.quantity = previousQuantity;
    state.movements.pop();
  }
});

elements.search.addEventListener('input', renderProducts);
elements.categoryFilter.addEventListener('change', renderProducts);

document.querySelector('#export-button').addEventListener('click', () => {
  const backup = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), ...state }, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(backup);
  link.download = `inventario-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  showToast('Cópia dos dados exportada.');
});

document.querySelector('#clear-button').addEventListener('click', () => {
  if (!state.products.length && !state.movements.length) {
    showToast('Não há dados para limpar.');
    return;
  }
  if (!window.confirm('Isso apagará todos os produtos e movimentações salvos neste navegador. Exporte uma cópia antes, se necessário. Deseja continuar?')) return;
  const previous = { products: [...state.products], movements: [...state.movements] };
  state.products.length = 0;
  state.movements.length = 0;
  try {
    saveState();
    render();
    showToast('Dados apagados. O estoque está pronto para começar.');
  } catch {
    state.products.push(...previous.products);
    state.movements.push(...previous.movements);
  }
});

document.querySelector('#import-button').addEventListener('click', () => document.querySelector('#import-file-trigger').click());
document.querySelector('#import-file-trigger').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    const backup = JSON.parse(await file.text());
    if (!validBackup(backup)) throw new Error('O arquivo não contém uma cópia válida do inventário.');
    if (!window.confirm('A importação substituirá os produtos e movimentações atuais. Deseja continuar?')) return;
    const previous = { products: [...state.products], movements: [...state.movements] };
    state.products.splice(0, state.products.length, ...backup.products);
    state.movements.splice(0, state.movements.length, ...backup.movements);
    try {
      saveState();
    } catch (error) {
      state.products.splice(0, state.products.length, ...previous.products);
      state.movements.splice(0, state.movements.length, ...previous.movements);
      throw error;
    }
    render();
    showToast('Cópia importada com sucesso.');
  } catch (error) {
    console.error('Falha ao importar a cópia do inventário.', error);
    window.alert(`Não foi possível importar o arquivo: ${error.message}`);
  }
});

let deferredInstallPrompt = null;
const installAppButton = document.querySelector('#install-app-button');

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installAppButton.hidden = false;
});

installAppButton.addEventListener('click', async () => {
  if (!deferredInstallPrompt) {
    window.alert('Para instalar, abra o menu do navegador e escolha “Instalar app” ou “Adicionar à tela inicial”. No iPhone/iPad, use Compartilhar > Adicionar à Tela de Início.');
    return;
  }
  try {
    await deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice.outcome === 'accepted') showToast('Aplicativo instalado.');
    deferredInstallPrompt = null;
    installAppButton.hidden = true;
  } catch (error) {
    console.error('Não foi possível abrir a instalação do aplicativo.', error);
    showToast('Use o menu do navegador para instalar o aplicativo.');
  }
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  installAppButton.hidden = true;
  showToast('Aplicativo instalado.');
});

if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js')
      .catch((error) => {
        console.error('Não foi possível ativar o modo instalável.', error);
        showToast('Para instalar, abra pelo atalho local ou por um endereço HTTPS.');
      });
  });
}

render();
