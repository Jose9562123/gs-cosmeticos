/* ============================================================
   TESTIMONIALS.JS — Depoimentos Dinâmicos (Google Sheets CSV)
   Colunas: id | depoimento | autor | local | active
   ============================================================ */

const SHEET_ID_TESTIMONIALS = '1HReJYzYsLWF__gr53K3hCDUd5C-gMc_vuJbVqLA2KBw';
const SHEET_TESTIMONIALS_NAME = 'Depoimentos';
const SHEET_TESTIMONIALS_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID_TESTIMONIALS}/gviz/tq?tqx=out:csv&sheet=${SHEET_TESTIMONIALS_NAME}`;

const fallbackTestimonials = [
  {
    id: '1',
    depoimento: 'Antes eu perdia vendas esperando produto chegar de São Paulo. Com a GS Cosméticos recebo tudo aqui em Maceió super rápido e com garantia de produto original.',
    autor: 'Studio Hair Maceió',
    local: 'Jatiúca, Maceió - AL'
  },
  {
    id: '2',
    depoimento: 'As linhas de lavatório e finalizadores têm um rendimento absurdo na barbearia. O atendimento no WhatsApp é direto ao ponto e resolve rápido.',
    autor: 'Barbearia Imperial AL',
    local: 'Farol, Maceió - AL'
  },
  {
    id: '3',
    depoimento: 'Sou do interior e sempre tive dificuldade com distribuidora séria. A GS envia certinho e ainda dá suporte técnico sobre os ativos.',
    autor: 'Espaço Beleza & Cor',
    local: 'Interior de Alagoas'
  }
];

/* ---------- Extrair Iniciais para o Avatar ---------- */
function getInitials(name) {
  return name
    .split(' ')
    .filter(word => word.length > 2)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('') || 'GS';
}

/* ---------- Parse CSV ---------- */
function parseTestimonialsCSV(text) {
  const lines = text.trim().split(/\r?\n/).slice(1);
  return lines.map(line => {
    const cols = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g) || [];
    const clean = s => (s || '').replace(/^"|"$/g, '').trim();

    return {
      id: clean(cols[0]),
      depoimento: clean(cols[1]),
      autor: clean(cols[2]),
      local: clean(cols[3]),
      active: clean(cols[4]).toUpperCase() === 'SIM'
    };
  }).filter(t => t.active && t.depoimento);
}

/* ---------- Renderizar Cards ---------- */
function renderTestimonials(items) {
  const grid = document.getElementById('testimonials-grid');
  if (!grid) return;

  if (!items.length) {
    grid.innerHTML = '';
    return;
  }

  grid.innerHTML = items.map(item => {
    const initials = getInitials(item.autor);

    return `
      <article class="group relative bg-white p-7 md:p-8 rounded-2xl border border-gray-200 border-t-4 border-t-gs-gold shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-1 text-gs-gold text-sm">
              <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
            </div>
            <span class="font-serif text-4xl leading-none text-gs-gold/30 select-none">”</span>
          </div>

          <p class="text-gray-700 italic text-sm md:text-[15px] leading-relaxed mb-6">
            "${item.depoimento}"
          </p>
        </div>

        <div class="pt-4 border-t border-gray-100 flex items-center gap-3.5">
          <div class="w-11 h-11 rounded-full bg-gs-black text-gs-gold font-serif font-bold text-sm flex items-center justify-center shrink-0 ring-2 ring-gs-gold/30">
            ${initials}
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <strong class="text-sm font-bold text-gs-black truncate">${item.autor}</strong>
              <span class="inline-flex items-center justify-center w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold shrink-0" title="Parceiro Verificado">✓</span>
            </div>
            <span class="block text-xs text-gray-500 truncate">📍 ${item.local}</span>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

/* ---------- Inicialização ---------- */
(async function loadTestimonials() {
  try {
    const res = await fetch(SHEET_TESTIMONIALS_URL);
    const csv = await res.text();
    const list = parseTestimonialsCSV(csv);
    renderTestimonials(list.length ? list : fallbackTestimonials);
  } catch (err) {
    console.error('Erro ao carregar depoimentos:', err);
    renderTestimonials(fallbackTestimonials);
  }
})();
