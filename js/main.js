/* ══════════════════════════════════════════════
   Dashboard API — Pokémon & Rick and Morty
   main.js
   ══════════════════════════════════════════════ */

// ─── ESTADO GLOBAL ──────────────────────────────────────────────────────
let allPokemon    = [];
let filteredPoke  = [];
let pokemonTypes  = new Set();

let allChars      = [];
let filteredRick  = [];

// ─── UTILIDADES ─────────────────────────────────────────────────────────

/**
 * Escapa caracteres HTML para evitar inyección.
 * @param {string} str
 * @returns {string}
 */
function html(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Limita la frecuencia de ejecución de una función.
 * @param {Function} fn
 * @param {number} ms
 * @returns {Function}
 */
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/**
 * Muestra un mensaje de error en el grid indicado.
 * @param {string} gridId
 * @param {string} msg
 */
function showError(gridId, msg) {
  document.getElementById(gridId).innerHTML =
    `<div class="error-msg">⚠️ ${html(msg)}</div>`;
}

/**
 * Muestra un mensaje de "sin resultados" en el grid indicado.
 * @param {string} gridId
 * @param {string} [msg]
 */
function showEmpty(gridId, msg = 'Sin resultados') {
  document.getElementById(gridId).innerHTML =
    `<div class="empty">🔍 ${msg}</div>`;
}

// ─── POKÉMON API ─────────────────────────────────────────────────────────

/**
 * Carga los primeros 151 Pokémon desde PokéAPI y los muestra.
 */
async function loadPokemon() {
  try {
    // 1. Obtener lista base
    const listRes  = await fetch('https://pokeapi.co/api/v2/pokemon?limit=151');
    const listData = await listRes.json();

    // 2. Obtener detalles en paralelo
    const details = await Promise.all(
      listData.results.map(p => fetch(p.url).then(r => r.json()))
    );

    // 3. Normalizar datos
    allPokemon = details.map(p => ({
      id:       p.id,
      name:     p.name,
      img:      p.sprites.other['official-artwork']?.front_default || p.sprites.front_default,
      types:    p.types.map(t => t.type.name),
      stats:    p.stats.map(s => ({ name: s.stat.name, val: s.base_stat })),
      height:   p.height,
      weight:   p.weight,
      base_exp: p.base_experience,
    }));

    // 4. Construir set de tipos únicos
    allPokemon.forEach(p => p.types.forEach(t => pokemonTypes.add(t)));
    buildTypeFilter();

    // 5. Actualizar barra de estadísticas
    document.getElementById('poke-stats').innerHTML = `
      <div class="stat">
        <span class="stat-val yellow">${allPokemon.length}</span>
        <span class="stat-label">Total</span>
      </div>
      <div class="stat">
        <span class="stat-val yellow">${pokemonTypes.size}</span>
        <span class="stat-label">Tipos</span>
      </div>
    `;

    filteredPoke = [...allPokemon];
    renderPokemon();

  } catch (e) {
    showError('poke-grid', 'Error al cargar PokéAPI. ' + e.message);
  }
}

/**
 * Rellena el select de tipos con los tipos encontrados.
 */
function buildTypeFilter() {
  const sel = document.getElementById('poke-type');
  [...pokemonTypes].sort().forEach(t => {
    const opt = document.createElement('option');
    opt.value       = t;
    opt.textContent = t.charAt(0).toUpperCase() + t.slice(1);
    sel.appendChild(opt);
  });
}

/**
 * Renderiza las tarjetas de Pokémon filtradas.
 */
function renderPokemon() {
  const grid = document.getElementById('poke-grid');

  if (!filteredPoke.length) {
    showEmpty('poke-grid', 'Sin Pokémon encontrados');
    return;
  }

  grid.innerHTML = filteredPoke.map(p => `
    <div class="poke-card" onclick="openPokeModal(${p.id})">
      <img
        src="${p.img}"
        alt="${p.name}"
        loading="lazy"
        onerror="this.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png'"
      />
      <div class="poke-name">${p.name}</div>
      <div class="poke-id">#${String(p.id).padStart(3, '0')}</div>
      <div class="poke-types">
        ${p.types.map(t => `<span class="type-badge type-${t}">${t}</span>`).join('')}
      </div>
    </div>
  `).join('');
}

/**
 * Filtra el listado de Pokémon según búsqueda y tipo seleccionado.
 */
function filterPokemon() {
  const q    = document.getElementById('poke-search').value.toLowerCase().trim();
  const type = document.getElementById('poke-type').value;

  filteredPoke = allPokemon.filter(p =>
    (!q    || p.name.includes(q) || String(p.id).includes(q)) &&
    (!type || p.types.includes(type))
  );

  // Actualizar contador
  document.getElementById('poke-stats').querySelector('.stat-val').textContent = filteredPoke.length;
  renderPokemon();
}

// Eventos de búsqueda y filtro — Pokémon
document.getElementById('poke-search').addEventListener('input',  debounce(filterPokemon, 250));
document.getElementById('poke-type').addEventListener('change',   filterPokemon);

// ─── RICK & MORTY API ────────────────────────────────────────────────────

/**
 * Carga hasta 200 personajes desde la Rick and Morty API.
 */
async function loadRick() {
  try {
    let url   = 'https://rickandmortyapi.com/api/character';
    let chars = [];

    // Paginar hasta obtener 200 personajes
    while (url && chars.length < 200) {
      const res  = await fetch(url);
      const data = await res.json();
      chars = chars.concat(data.results);
      url   = data.info.next;
    }

    // Normalizar datos
    allChars = chars.map(c => ({
      id:       c.id,
      name:     c.name,
      status:   c.status,
      species:  c.species,
      origin:   c.origin.name,
      location: c.location.name,
      img:      c.image,
      episode:  c.episode.length,
    }));

    // Actualizar barra de estadísticas
    const alive = allChars.filter(c => c.status === 'Alive').length;
    const dead  = allChars.filter(c => c.status === 'Dead').length;

    document.getElementById('rick-stats').innerHTML = `
      <div class="stat">
        <span class="stat-val cyan">${allChars.length}</span>
        <span class="stat-label">Total</span>
      </div>
      <div class="stat">
        <span class="stat-val cyan">${alive}</span>
        <span class="stat-label">Vivos</span>
      </div>
      <div class="stat">
        <span class="stat-val" style="color:var(--error)">${dead}</span>
        <span class="stat-label">Muertos</span>
      </div>
    `;

    filteredRick = [...allChars];
    renderRick();

  } catch (e) {
    showError('rick-grid', 'Error al cargar Rick & Morty API. ' + e.message);
  }
}

/**
 * Renderiza las tarjetas de personajes filtradas.
 */
function renderRick() {
  const grid = document.getElementById('rick-grid');

  if (!filteredRick.length) {
    showEmpty('rick-grid', 'Sin personajes encontrados');
    return;
  }

  // Mostrar máximo 80 para no sobrecargar el DOM
  grid.innerHTML = filteredRick.slice(0, 80).map(c => `
    <div class="rick-card" onclick="openRickModal(${c.id})">
      <img src="${c.img}" alt="${html(c.name)}" loading="lazy"/>
      <div class="rick-info">
        <div class="rick-name">${html(c.name)}</div>
        <div class="rick-meta">
          <span class="status-dot ${c.status.toLowerCase()}"></span>${c.status}
        </div>
      </div>
    </div>
  `).join('');
}

/**
 * Filtra los personajes según búsqueda y estado seleccionado.
 */
function filterRick() {
  const q      = document.getElementById('rick-search').value.toLowerCase().trim();
  const status = document.getElementById('rick-status').value;

  filteredRick = allChars.filter(c =>
    (!q      || c.name.toLowerCase().includes(q)) &&
    (!status || c.status === status)
  );

  // Actualizar contador
  document.getElementById('rick-stats').querySelector('.stat-val').textContent = filteredRick.length;
  renderRick();
}

// Eventos de búsqueda y filtro — Rick & Morty
document.getElementById('rick-search').addEventListener('input',  debounce(filterRick, 250));
document.getElementById('rick-status').addEventListener('change', filterRick);

// ─── MODALES ─────────────────────────────────────────────────────────────

/**
 * Abre el modal con los detalles de un Pokémon.
 * @param {number} id
 */
function openPokeModal(id) {
  const p = allPokemon.find(x => x.id === id);
  if (!p) return;

  const hpStat  = p.stats.find(s => s.name === 'hp');
  const atkStat = p.stats.find(s => s.name === 'attack');
  const defStat = p.stats.find(s => s.name === 'defense');
  const spdStat = p.stats.find(s => s.name === 'speed');

  document.getElementById('modal-content').innerHTML = `
    <button class="modal-close" onclick="closeModalBtn()">✕</button>
    <img
      class="modal-img"
      src="${p.img}"
      alt="${p.name}"
      onerror="this.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png'"
    />
    <div class="modal-name">${p.name}</div>
    <div class="modal-id">
      #${String(p.id).padStart(3, '0')} ·
      ${p.types.map(t => `<span class="type-badge type-${t}">${t}</span>`).join(' ')}
    </div>
    <div class="modal-stats">
      ${makeStatBox('Altura',   (p.height / 10).toFixed(1) + ' m')}
      ${makeStatBox('Peso',     (p.weight / 10).toFixed(1) + ' kg')}
      ${makeStatBox('Exp. base', p.base_exp ?? '—')}
      ${makeStatBox('Tipos',    p.types.length)}
    </div>
    <div style="margin-top:1rem">
      ${makeStatBar('HP',     hpStat?.val,  255)}
      ${makeStatBar('Ataque', atkStat?.val, 190)}
      ${makeStatBar('Def',    defStat?.val, 250)}
      ${makeStatBar('Vel',    spdStat?.val, 200)}
    </div>
  `;

  document.getElementById('modal').classList.add('open');

  // Animar barras con un pequeño delay para que la transición sea visible
  setTimeout(() => {
    document.querySelectorAll('.stat-bar-fill').forEach(el => {
      el.style.width = el.dataset.w;
    });
  }, 50);
}

/**
 * Abre el modal con los detalles de un personaje de Rick & Morty.
 * @param {number} id
 */
function openRickModal(id) {
  const c = allChars.find(x => x.id === id);
  if (!c) return;

  const truncate = (str, n) => str.length > n ? str.slice(0, n) + '…' : str;

  document.getElementById('modal-content').innerHTML = `
    <button class="modal-close" onclick="closeModalBtn()">✕</button>
    <img class="modal-img rick-modal-img" src="${c.img}" alt="${html(c.name)}"/>
    <div class="modal-name">${html(c.name)}</div>
    <div class="modal-id">
      <span class="status-dot ${c.status.toLowerCase()}"></span>
      ${c.status} · ${html(c.species)}
    </div>
    <div class="modal-stats">
      ${makeStatBox('Origen',    truncate(c.origin,   18))}
      ${makeStatBox('Ubicación', truncate(c.location, 18))}
      ${makeStatBox('Episodios', c.episode)}
      ${makeStatBox('ID',        '#' + c.id)}
    </div>
  `;

  document.getElementById('modal').classList.add('open');
}

/**
 * Genera el HTML de una caja de estadística del modal.
 * @param {string} label
 * @param {string|number} val
 * @returns {string}
 */
function makeStatBox(label, val) {
  return `
    <div class="modal-stat">
      <div class="modal-stat-label">${label}</div>
      <div class="modal-stat-val">${val}</div>
    </div>
  `;
}

/**
 * Genera el HTML de una barra de estadística animada.
 * @param {string} label
 * @param {number|undefined} val
 * @param {number} max
 * @returns {string}
 */
function makeStatBar(label, val, max) {
  const pct = val ? Math.round((val / max) * 100) : 0;
  return `
    <div style="margin-bottom:.5rem">
      <div style="display:flex;justify-content:space-between;font-family:'DM Mono',monospace;font-size:.6rem;color:var(--muted);margin-bottom:.3rem">
        <span>${label}</span><span>${val ?? '—'}</span>
      </div>
      <div class="stat-bar-wrap">
        <div class="stat-bar-fill" style="width:0%" data-w="${pct}%"></div>
      </div>
    </div>
  `;
}

/**
 * Cierra el modal al hacer clic en el fondo oscuro.
 * @param {MouseEvent} e
 */
function closeModal(e) {
  if (e.target === document.getElementById('modal')) {
    document.getElementById('modal').classList.remove('open');
  }
}

/**
 * Cierra el modal mediante el botón ✕.
 */
function closeModalBtn() {
  document.getElementById('modal').classList.remove('open');
}

// Cerrar modal con tecla Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.getElementById('modal').classList.remove('open');
  }
});

// ─── INICIALIZACIÓN ──────────────────────────────────────────────────────
loadPokemon();
loadRick();
