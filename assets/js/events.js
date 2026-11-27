/* ============================================================
   EVENTS.JS — Seção de Eventos (integrada ao Google Sheets)
   ------------------------------------------------------------
   Estrutura esperada na aba "Eventos":
   id | title | date | location | description | image | status | cta_link | active
   ============================================================ */

const SHEET_ID_EVENTS = '1HReJYzYsLWF__gr53K3hCDUd5C-gMc_vuJbVqLA2KBw'; // mesmo ID da planilha
const SHEET_EVENTS_NAME = 'Eventos';
const SHEET_EVENTS_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID_EVENTS}/gviz/tq?tqx=out:csv&sheet=${SHEET_EVENTS_NAME}`;

/* ---------- Parse CSV (mesma lógica robusta do catálogo) ---------- */
function parseEventsCSV(text) {
  const lines = text.trim().split('\n').slice(1);
  return lines.map(line => {
    const cols = line.match(/(".*?"|[^",]+)(?=,|$)/g) || [];
    const clean = s => (s || '').replace(/^"|"$/g, '').trim();
    return {
      id: clean(cols[0]),
      title: clean(cols[1]),
      date: clean(cols[2]),
      location: clean(cols[3]),
      description: clean(cols[4]),
      image: clean(cols[5]),
      status: clean(cols[6]).toLowerCase(),
      ctaLink: clean(cols[7]),
      active: clean(cols[8]).toUpperCase() === 'SIM'
    };
  }).filter(e => e.active && e.id);
}

/* ---------- Formatar data (AAAA-MM-DD → DD/MM/AAAA) ---------- */
function formatDate(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

/* ---------- Renderizar destaque ---------- */
function renderFeatured(event) {
  const wrap = document.getElementById('event-featured');
  if (!event) {
    wrap.classList.add('hidden');
    return;
  }
  wrap.classList.remove('hidden');
  wrap.innerHTML = `
    <article class="relative overflow-hidden rounded-3xl bg-gs-black text-white grid md:grid-cols-2 shadow-2xl">
      <div class="p-8 md:p-12 flex flex-col justify-center order-2 md:order-1">
        <span class="inline-block self-start bg-gs-gold text-gs-black text-[10px] font-bold tracking-[0.2em] px-4 py-1.5 rounded-full uppercase mb-4">
          ⭐ Próximo Evento
        </span>
        <h3 class="font-serif text-3xl md:text-4xl font-bold mb-3">${event.title}</h3>
        <p class="text-gs-gold-light text-sm mb-1">📅 ${formatDate(event.date)}</p>
        <p class="text-gs-silver text-sm mb-5">📍 ${event.location}</p>
        <p class="text-gray-300 mb-8">${event.description}</p>
        ${event.ctaLink ? `
          <a href="${event.ctaLink}" target="_blank"
             class="inline-flex self-start items-center gap-2 bg-gs-gold text-gs-black font-bold px-8 py-3 rounded-full hover:bg-white transition">
            Quero Participar
          </a>` : ''
        }
      </div>
      <div class="aspect-[4/3] md:aspect-auto md:min-h-[420px] order-1 md:order-2">
        <img src="${event.image}" alt="${event.title}" class="w-full h-full object-cover" />
      </div>
    </article>
  `;
}

/* ---------- Renderizar cards ---------- */
function renderEventsGrid(events) {
  const grid = document.getElementById('events-grid');
  document.getElementById('events-loading').style.display = 'none';

  if (!events.length) {
    grid.innerHTML = `<p class="col-span-full text-center text-gray-500 py-8">Nenhum evento cadastrado no momento.</p>`;
    return;
  }

  grid.innerHTML = events.map(e => {
    const isPast = e.status === 'passado';
    const badgeColor = isPast ? 'bg-gray-400' : 'bg-gs-gold';
    const badgeLabel = isPast ? 'Evento Realizado' : 'Em Breve';

    return `
      <article class="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition flex flex-col">
        <div class="relative aspect-[16/10] bg-gray-100 overflow-hidden">
          <img src="${e.image}" alt="${e.title}" loading="lazy"
               class="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
               onerror="this.src='https://via.placeholder.com/600x400?text=GS+Evento'"/>
          <span class="absolute top-3 left-3 ${badgeColor} text-gs-black text-[10px] font-bold tracking-wider px-3 py-1 rounded-full uppercase">
            ${badgeLabel}
          </span>
        </div>
        <div class="p-5 flex flex-col flex-1">
          <p class="text-xs text-gs-gold font-semibold mb-1">📅 ${formatDate(e.date)}</p>
          <h3 class="font-serif text-lg font-bold mb-2 line-clamp-2">${e.title}</h3>
          <p class="text-xs text-gray-500 mb-2">📍 ${e.location}</p>
          <p class="text-sm text-gray-600 mb-4 line-clamp-2 flex-1">${e.description}</p>
          ${e.ctaLink && !isPast ? `
            <a href="${e.ctaLink}" target="_blank"
               class="inline-flex items-center justify-center bg-gs-black text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-gs-gold hover:text-gs-black transition">
              Saber Mais
            </a>` : `
            <span class="text-xs text-gray-400 italic">Realizado com sucesso ✓</span>`
          }
        </div>
      </article>
    `;
  }).join('');
}

/* ---------- Init ---------- */
(async function loadEvents() {
  try {
    const res = await fetch(SHEET_EVENTS_URL);
    const csv = await res.text();
    const all = parseEventsCSV(csv);

    // Ordena por data (mais recente primeiro para passados, mais próxima primeiro para próximos)
    const featured = all.find(e => e.status === 'destaque');
    const others = all.filter(e => e.status !== 'destaque')
                      .sort((a, b) => new Date(b.date) - new Date(a.date));

    renderFeatured(featured);
    renderEventsGrid(others);
  } catch (err) {
    console.error('Erro ao carregar eventos:', err);
    document.getElementById('events-loading').innerHTML =
      '<p class="text-red-500">Não foi possível carregar os eventos agora.</p>';
  }
})();