/* ============================================================
   CATALOG.JS — Solução Definitiva com Google Sheets API v4
   ============================================================ */

// Suas credenciais
const API_KEY = 'AIzaSyDCsIKS1Hs_KyuCTNf9NrVOhlJe-WrQX6M'; // Substitua pela sua chave de API do Google
const SHEET_ID = '1HReJYzYsLWF__gr53K3hCDUd5C-gMc_vuJbVqLA2KBw'; // Substitua pelo ID da sua planilha do Google Sheets
const SHEET_NAME = 'produtos'; 

// URL da API Oficial
const API_URL = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${SHEET_NAME}?key=${API_KEY}`;

let allProducts = [];
let currentCategory = 'all';
let currentSearch = '';

/* ---------- Processar dados da API ---------- */
function processSheetData(data) {
  const rows = data.values;
  if (!rows || rows.length < 2) return []; 

  const headers = rows[0].map(h => h.trim().toLowerCase());
  const dataRows = rows.slice(1); 

  return dataRows.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = (row[index] || '').trim();
    });

    return {
      id: obj.id,
      name: obj.name,
      category: obj.category,
      description: obj.description,
      price: parseFloat(obj.price) || 0,
      image: obj.image,
      active: (obj.active || '').toUpperCase() === 'SIM'
    };
  }).filter(p => p.active && p.id); 
}

/* ---------- Renderizar os Cards ---------- */
function renderProducts(list) {
  const grid = document.getElementById('product-grid');
  const loading = document.getElementById('loading');
  if(loading) loading.style.display = 'none';

  if (!list.length) {
    grid.innerHTML = `<p class="col-span-full text-center text-gray-500 py-8">Nenhum produto encontrado.</p>`;
    return;
  }

  grid.innerHTML = list.map(p => {
    const priceLabel = p.price > 0 ? `R$ ${p.price.toFixed(2).replace('.', ',')}` : 'Sob Consulta';

    return `
      <article class="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col border border-gray-100 group">
        <div class="aspect-square bg-gray-50 overflow-hidden relative">
          <img src="${p.image}" alt="${p.name}" loading="lazy"
               class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
               onerror="this.src='https://placehold.co/400x400/f8f6f1/c9a961?text=GS+Cosmeticos'"/>
          <span class="absolute top-3 left-3 bg-white/90 backdrop-blur text-gs-black text-[10px] font-bold tracking-wider px-3 py-1 rounded-full uppercase shadow-sm">
            ${p.category}
          </span>
        </div>
        <div class="p-5 flex flex-col flex-1">
          <h3 class="font-serif text-lg font-bold text-gs-black mb-2 line-clamp-2 leading-tight">${p.name}</h3>
          <p class="text-xs text-gray-500 mb-4 line-clamp-2 flex-1">${p.description}</p>
          <div class="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
            <span class="font-bold text-gs-black text-lg">${priceLabel}</span>
            <button data-add='${JSON.stringify(p).replace(/'/g, "&apos;")}'
                    class="add-btn bg-gs-black text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-gs-gold hover:text-gs-black transition">
              + Adicionar
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const product = JSON.parse(e.target.dataset.add.replace(/&apos;/g, "'"));
      if (window.Cart) window.Cart.add(product);
    });
  });
}

/* ---------- Filtros e Busca ---------- */
function applyFilters() {
  let filtered = allProducts;
  if (currentCategory !== 'all') filtered = filtered.filter(p => p.category === currentCategory);
  
  if (currentSearch) {
    const q = currentSearch.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }
  renderProducts(filtered);
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => {
        b.classList.remove('bg-gs-black', 'text-white');
        b.classList.add('bg-white', 'border', 'border-gray-300', 'text-gray-700');
      });
      btn.classList.add('bg-gs-black', 'text-white');
      btn.classList.remove('bg-white', 'border', 'border-gray-300', 'text-gray-700');
      
      currentCategory = btn.dataset.cat;
      applyFilters();
    });
  });

  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', e => {
      currentSearch = e.target.value;
      applyFilters();
    });
  }
});

/* ---------- Iniciar Carregamento ---------- */
(async function loadCatalog() {
  try {
    // Agora usamos a API_URL e não mais SHEET_URL
    const res = await fetch(API_URL);
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error.message);
    }
    
    const data = await res.json();
    allProducts = processSheetData(data);
    
    console.log(`✅ Sucesso! ${allProducts.length} produtos carregados via API.`);
    renderProducts(allProducts);
    
  } catch (err) {
    console.error('Erro detalhado:', err);
    document.getElementById('loading').innerHTML = 
      `<div class="bg-red-50 text-red-600 p-4 rounded-xl text-sm text-center max-w-md mx-auto">
        <strong>Erro ao carregar:</strong> ${err.message}<br>
       </div>`;
  }
})();