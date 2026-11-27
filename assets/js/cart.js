/* ============================================================
   CART.JS — Carrinho lateral + geração de mensagem WhatsApp
   ============================================================ */
window.Cart = (function () {
  let items = JSON.parse(localStorage.getItem('gs_cart') || '[]');
  const WHATSAPP_NUMBER = '5582988021158';

  /* ---------- Persistência ---------- */
  function save() {
    localStorage.setItem('gs_cart', JSON.stringify(items));
  }

  /* ---------- Render ---------- */
  function render() {
    const container = document.getElementById('cart-items');
    const countEl = document.getElementById('cart-count');
    const totalEl = document.getElementById('cart-total');

    // Contador
    const totalQty = items.reduce((s, i) => s + i.qty, 0);
    countEl.textContent = totalQty;

    // Total
    const total = items.reduce((s, i) => s + (i.price * i.qty), 0);
    totalEl.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;

    // Lista
    if (!items.length) {
      container.innerHTML = '<p class="text-gray-500 text-sm text-center mt-8">Seu carrinho está vazio.</p>';
      return;
    }

    container.innerHTML = items.map((i, idx) => `
      <div class="flex gap-3 border-b pb-3">
        <img src="${i.image}" alt="${i.name}" class="w-16 h-16 object-cover rounded-lg bg-gray-100" />
        <div class="flex-1">
          <p class="font-semibold text-sm leading-tight">${i.name}</p>
          <p class="text-xs text-gray-500 mb-1">${i.category}</p>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <button data-idx="${idx}" data-delta="-1" class="qty-btn w-6 h-6 border rounded-full text-sm hover:bg-gray-100 transition">−</button>
              <span class="text-sm font-semibold">${i.qty}</span>
              <button data-idx="${idx}" data-delta="1" class="qty-btn w-6 h-6 border rounded-full text-sm hover:bg-gray-100 transition">+</button>
            </div>
            <span class="font-bold text-sm">R$ ${(i.price * i.qty).toFixed(2).replace('.', ',')}</span>
          </div>
        </div>
        <button data-remove="${idx}" class="text-red-400 hover:text-red-600 text-xs self-start transition">remover</button>
      </div>
    `).join('');

    // Eventos de quantidade / remoção
    container.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = +btn.dataset.idx;
        const delta = +btn.dataset.delta;
        items[idx].qty += delta;
        if (items[idx].qty <= 0) items.splice(idx, 1);
        save();
        render();
      });
    });

    container.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        items.splice(+btn.dataset.remove, 1);
        save();
        render();
      });
    });
  }

  /* ---------- Adicionar item ---------- */
  function add(product) {
    const existing = items.find(i => i.id === product.id);
    if (existing) {
      existing.qty += 1;
    } else {
      items.push({ ...product, qty: 1 });
    }
    save();
    render();
    
    // O carrinho NÃO abre sozinho. Em vez disso, damos um feedback no botão.
    const btn = document.querySelector(`button[data-add*='"id":"${product.id}"']`);
    if (btn) {
      const originalText = btn.innerHTML;
      btn.innerHTML = '✓ Adicionado';
      btn.classList.add('bg-green-600', 'text-white');
      btn.classList.remove('bg-gs-black', 'text-gs-black');
      
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.classList.remove('bg-green-600', 'text-white');
        btn.classList.add('bg-gs-black', 'text-gs-black');
      }, 1500); 
    }
  }

  /* ---------- Drawer ---------- */
  function openDrawer() {
    document.getElementById('cart-drawer').classList.remove('translate-x-full');
    document.getElementById('cart-overlay').classList.remove('hidden');
  }

  function closeDrawer() {
    document.getElementById('cart-drawer').classList.add('translate-x-full');
    document.getElementById('cart-overlay').classList.add('hidden');
  }

  /* ---------- Enviar pedido via WhatsApp ---------- */
  function sendOrder() {
    if (!items.length) {
      alert('Adicione pelo menos um produto ao carrinho.');
      return;
    }

    // Captura os 4 campos do formulário
    const name = document.getElementById('client-name').value.trim();
    const documentId = document.getElementById('client-document').value.trim();
    const professional = document.getElementById('client-professional').value.trim();
    const location = document.getElementById('client-location').value.trim();

    // Validação
    if (!name || !documentId || !professional || !location) {
      alert('Por favor, preencha todos os campos obrigatórios (Solicitante, CNPJ/CPF, Nome do Salão e Localização).');
      return;
    }

    const total = items.reduce((s, i) => s + (i.price * i.qty), 0);

    // Montagem da mensagem
    let msg = `*🛒 NOVO PEDIDO — GS COSMÉTICOS PROFISSIONAL*\n\n`;
    msg += `*Solicitante:* ${name}\n`;
    msg += `*CNPJ/CPF:* ${documentId}\n`;
    msg += `*Salão/Profissional:* ${professional}\n`;
    msg += `*Localização:* ${location}\n\n`;
    msg += `*📦 ITENS DO PEDIDO:*\n`;
    
    items.forEach(i => {
      const sub = i.price > 0 ? `R$ ${(i.price * i.qty).toFixed(2).replace('.', ',')}` : 'Sob Consulta';
      msg += `• ${i.qty}x ${i.name} — ${sub}\n`;
    });
    
    msg += `\n*💰 TOTAL ESTIMADO:* R$ ${total.toFixed(2).replace('.', ',')}\n\n`;
    msg += `_Pedido enviado via catálogo online._`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');

    // Limpa carrinho e fecha
    items = [];
    save();
    render();
    
    // Limpa os 4 campos
    document.getElementById('client-name').value = '';
    document.getElementById('client-document').value = '';
    document.getElementById('client-professional').value = '';
    document.getElementById('client-location').value = '';
    
    closeDrawer();
  }

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    render();
    document.getElementById('cart-toggle').addEventListener('click', openDrawer);
    document.getElementById('cart-close').addEventListener('click', closeDrawer);
    document.getElementById('cart-overlay').addEventListener('click', closeDrawer);
    document.getElementById('send-order').addEventListener('click', sendOrder);
  });

  return { add, openDrawer, closeDrawer };
})();