'use strict';
/* Doce Pomar — TM DEV · PWA v13 (poderes de combinação em powers.js)
   Frutas 3D glossy grandes, mapa de 500 fases em regiões, obstáculos em
   camadas numeradas travando a peça coberta, capim, máquina de chiclete
   que recobre a cada 3 jogadas e chuva de poder descendo a tela a partir da fase 10. */
const ROWS = 8, COLS = 8, TOTAL_LEVELS = 500, VERSION = 13;
const SAVE_KEY = 'doce-pomar-save-v11';
const OLD_SAVE_KEY = 'doce-pomar-save-v1';
const $ = (s, el) => (el || document).querySelector(s);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (n) => n.toLocaleString('pt-BR');

const FRUITS = [
  { name: 'Morango', plural: 'morangos', light: '#ffb3c2', main: '#f43f5e', dark: '#be123c' },
  { name: 'Manga', plural: 'mangas', light: '#fde68a', main: '#f59e0b', dark: '#c2410c' },
  { name: 'Limão', plural: 'limões', light: '#fef9c3', main: '#facc15', dark: '#a16207' },
  { name: 'Açaí', plural: 'açaís', light: '#d8b4fe', main: '#8b5cf6', dark: '#5b21b6' },
  { name: 'Mirtilo', plural: 'mirtilos', light: '#bfdbfe', main: '#3b82f6', dark: '#1e3a8a' },
  { name: 'Maracujá', plural: 'maracujás', light: '#fbcfe8', main: '#a855f7', dark: '#701a75' },
];
const LEAF = '<path d="M50 16 C42 4 28 2 18 8 C26 18 40 21 50 16 C60 21 74 18 82 8 C72 2 58 4 50 16Z" fill="#22c55e" stroke="#15803d" stroke-width="2"/>';
const SHINE = '<ellipse cx="35" cy="31" rx="17" ry="9" transform="rotate(-28 35 31)" fill="#fff" opacity=".55"/>';
function fruitSVG(i) {
  const g = 'url(#fg' + i + ')', st = ' stroke="rgba(60,10,30,.18)" stroke-width="2"';
  let body = '';
  if (i === 0) body = '<path d="M50 95 C22 74 13 50 22 33 C31 17 69 17 78 33 C87 50 78 74 50 95Z" fill="' + g + '"' + st + '/>' + LEAF +
    '<g fill="#fff7ed" opacity=".9"><ellipse cx="36" cy="45" rx="2.4" ry="3.6"/><ellipse cx="52" cy="42" rx="2.4" ry="3.6"/><ellipse cx="66" cy="48" rx="2.4" ry="3.6"/><ellipse cx="43" cy="62" rx="2.4" ry="3.6"/><ellipse cx="59" cy="64" rx="2.4" ry="3.6"/><ellipse cx="50" cy="79" rx="2.4" ry="3.6"/></g>';
  else if (i === 1) body = '<ellipse cx="50" cy="55" rx="36" ry="42" transform="rotate(-16 50 55)" fill="' + g + '"' + st + '/>' + LEAF;
  else if (i === 2) body = '<ellipse cx="50" cy="52" rx="45" ry="32" transform="rotate(-26 50 52)" fill="' + g + '"' + st + '/><circle cx="88" cy="31" r="7" fill="' + g + '"' + st + '/><circle cx="12" cy="73" r="7" fill="' + g + '"' + st + '/>' + LEAF;
  else if (i === 3) body = '<circle cx="35" cy="40" r="25" fill="' + g + '"' + st + '/><circle cx="66" cy="40" r="25" fill="' + g + '"' + st + '/><circle cx="50" cy="67" r="28" fill="' + g + '"' + st + '/>' + LEAF;
  else if (i === 4) body = '<circle cx="50" cy="56" r="40" fill="' + g + '"' + st + '/><path d="M50 34 l4 8 9-3-6 8 8 5-10 2-1 9-5-8-9 3 5-8-8-5 10-1z" fill="#172554" opacity=".75"/>' + LEAF;
  else body = '<ellipse cx="50" cy="55" rx="38" ry="42" transform="rotate(14 50 55)" fill="' + g + '"' + st + '/><ellipse cx="50" cy="57" rx="27" ry="32" transform="rotate(14 50 57)" fill="#fde047"/><g fill="#854d0e"><circle cx="42" cy="45" r="2.6"/><circle cx="58" cy="50" r="2.6"/><circle cx="47" cy="63" r="2.6"/><circle cx="60" cy="70" r="2.6"/><circle cx="40" cy="74" r="2.6"/></g>' + LEAF;
  return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + body + SHINE + '</svg>';
}
const FRUIT_SVG = FRUITS.map((_, i) => fruitSVG(i));
const GRADIENT_DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  FRUITS.map((f, i) => '<radialGradient id="fg' + i + '" cx="34%" cy="26%" r="82%"><stop offset="0%" stop-color="' + f.light + '"/><stop offset="52%" stop-color="' + f.main + '"/><stop offset="100%" stop-color="' + f.dark + '"/></radialGradient>').join('') +
  '</defs></svg>';

const REGIONS = [
  ['Pomar Inicial', '🌳', '#86efac', '#16a34a'], ['Vale do Morango', '🍓', '#fda4af', '#e11d48'],
  ['Colinas do Limão', '🍋', '#fde68a', '#d97706'], ['Rio do Açaí', '🫐', '#c4b5fd', '#7c3aed'],
  ['Bosque da Manga', '🥭', '#fdba74', '#ea580c'], ['Serra do Maracujá', '🌺', '#f0abfc', '#a21caf'],
  ['Lagoa Azul', '💧', '#7dd3fc', '#0284c7'], ['Campos de Capim', '🌿', '#bef264', '#65a30d'],
  ['Montanha de Chocolate', '🍫', '#d6a05a', '#92400e'], ['Reino do Pomar', '👑', '#fcd34d', '#b45309'],
];
const INTRO = { 2: '🧊 Novo: gelo! Combine ao lado para quebrar as camadas numeradas.', 3: '🌿 Novo: capim! Combine frutas sobre ele para limpar.', 4: '🫧 Novo: chiclete! A peça coberta fica travada.', 5: '🍫 Novo: chocolate em camadas! Combine ao lado para derreter.', 7: '🍬 A máquina de chiclete recobre uma fruta a cada 3 jogadas!', 10: '🌧️ Novo poder: Chuva de poder descendo a tela, uma vez por fase!' };

function levelConfig(n) {
  n = clamp(Math.round(n) || 1, 1, TOTAL_LEVELS);
  const region = Math.floor((n - 1) / 50);
  const types = n === 1 ? 4 : n < 16 ? 5 : 6;
  const moves = n === 1 ? 24 : 24 + Math.min(8, Math.floor((n - 1) / 25)) + (n % 5 === 0 ? 2 : 0);
  return {
    level: n, region, regionName: REGIONS[region][0], types,
    target: (n - 1) % types,
    moves,
    harvest: n === 1 ? 38 : 28 + Math.min(22, Math.floor((n - 1) / 10)) + (n % 5 === 0 ? 5 : 0),
    score: n === 1 ? 12000 : Math.round((moves * 430 + (n - 1) * 35) / 500) * 500,
    ice: n >= 2 ? Math.min(8, 2 + Math.ceil(n / 4)) : 0,
    grass: n >= 3 ? Math.min(14, 4 + Math.ceil(n / 3)) : 0,
    gum: n >= 4 ? Math.min(7, 1 + Math.ceil(n / 5)) : 0,
    chocolate: n >= 5 ? Math.min(7, 1 + Math.ceil(n / 6)) : 0,
    machines: n >= 7 ? (n >= 150 ? 2 : 1) : 0,
    rain: n >= 10,
  };
}
function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function weightedFruit(cfg, rnd) {
  const r = (rnd || Math.random)();
  if (r < 0.34) return cfg.target; // fruta do objetivo aparece mais: colheita viável
  let f = Math.floor(((r - 0.34) / 0.66) * (cfg.types - 1));
  if (f >= cfg.target) f++;
  return clamp(f, 0, cfg.types - 1);
}

let save = loadSave();
function loadSave() {
  const base = { unlocked: 1, stars: {}, best: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (raw) return { unlocked: clamp(raw.unlocked || 1, 1, TOTAL_LEVELS), stars: raw.stars || {}, best: raw.best || {} };
    const old = JSON.parse(localStorage.getItem(OLD_SAVE_KEY) || 'null'); // migra progresso da versão anterior
    if (old) {
      base.unlocked = clamp(old.highestUnlocked || 1, 1, TOTAL_LEVELS);
      (old.stars || []).forEach((s, i) => { if (s) base.stars[i + 1] = s; });
      (old.best || []).forEach((s, i) => { if (s) base.best[i + 1] = s; });
    }
  } catch (e) { /* progresso local indisponível */ }
  return base;
}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

const app = document.getElementById('app');
let G = null, cellEls = [], cellSig = [], cellSize = 48, toastTimer = 0, installPrompt = null, wakeLock = null;

function buildUI() {
  document.body.dataset.version = VERSION;
  app.innerHTML = GRADIENT_DEFS +
  '<section id="mapScreen" class="screen">' +
    '<header class="map-head"><div class="brand"><span class="brand-fruit">' + FRUIT_SVG[0] + '</span><div><h1>Doce Pomar</h1><p>500 fases · 10 regiões · TM DEV</p></div></div>' +
    '<div class="map-actions"><span id="totalStars" class="pill"></span><button id="installBtn" class="pill btn hidden" type="button">📲 Instalar</button>' +
    '<button class="pill btn" type="button" data-action="help" aria-label="Como jogar">?</button></div></header>' +
    '<button id="continueBtn" class="continue" type="button"></button>' +
    '<div id="mapScroll" class="map-scroll"><div id="mapPath"></div></div>' +
  '</section>' +
  '<section id="gameScreen" class="screen hidden">' +
    '<header class="hud">' +
      '<button class="icon-btn" type="button" data-action="map" aria-label="Voltar ao mapa">🗺️</button>' +
      '<div class="hud-title"><strong id="levelTitle"></strong><small id="regionTitle"></small></div>' +
      '<div class="moves-box"><small>JOGADAS</small><strong id="movesLeft"></strong></div>' +
      '<button class="icon-btn" type="button" data-action="restart" aria-label="Reiniciar fase">↻</button>' +
    '</header>' +
    '<div class="objectives">' +
      '<div class="objective" id="harvestObj"><span id="harvestIcon" class="obj-icon"></span><div><small id="harvestLabel"></small><strong id="harvestCount"></strong><div class="bar"><i id="harvestBar"></i></div></div><span class="check" id="harvestCheck"></span></div>' +
      '<div class="objective" id="scoreObj"><span class="obj-icon star-icon">⭐</span><div><small>PONTOS</small><strong id="scoreCount"></strong><div class="bar"><i id="scoreBar"></i></div></div><span class="check" id="scoreCheck"></span></div>' +
    '</div>' +
    '<div id="obstacleChips" class="chips" aria-live="polite"></div>' +
    '<div class="board-wrap"><div id="board" role="grid" aria-label="Tabuleiro de frutas"></div><div id="rainLayer"></div><div id="scoreFloat"></div></div>' +
    '<footer class="game-actions">' +
      '<button id="rainBtn" class="power" type="button"></button>' +
      '<button class="power secondary" type="button" data-action="hint">💡 Dica</button>' +
      '<button class="power secondary" type="button" data-action="help">❓ Ajuda</button>' +
    '</footer>' +
  '</section>' +
  '<div id="toast" role="status" aria-live="polite"></div>' +
  '<div id="modal" class="hidden"><div class="modal-card" role="dialog" aria-modal="true"><div id="modalBody"></div></div></div>';
  const board = $('#board');
  for (let i = 0; i < ROWS * COLS; i++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cell'; b.dataset.i = i; b.setAttribute('role', 'gridcell');
    board.appendChild(b); cellEls.push(b); cellSig.push('');
  }
  app.addEventListener('click', onActionClick);
  $('#continueBtn').addEventListener('click', () => startLevel(Math.min(save.unlocked, TOTAL_LEVELS)));
  $('#installBtn').addEventListener('click', async () => { if (!installPrompt) return; installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; $('#installBtn').classList.add('hidden'); });
  $('#rainBtn').addEventListener('click', () => rainPower());
  bindDrag(board);
  window.addEventListener('resize', measure, { passive: true });
  // Tela travada: sem rolagem/zoom da página; só o mapa rola por dentro.
  document.addEventListener('touchmove', (e) => { if (!e.target.closest || !e.target.closest('.map-scroll,.modal-card')) e.preventDefault(); }, { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
  board.addEventListener('contextmenu', (e) => e.preventDefault());
}
function measure() { const b = $('#board'); if (b && b.clientWidth) cellSize = b.clientWidth / COLS; }
function toast(msg, ms) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms || 2600);
}
function onActionClick(e) {
  const el = e.target.closest('[data-action],[data-level]'); if (!el) return;
  if (el.dataset.level) {
    const n = +el.dataset.level;
    if (n <= save.unlocked) startLevel(n); else toast('🔒 Complete a fase ' + (n - 1) + ' para desbloquear.');
    return;
  }
  const a = el.dataset.action;
  if (a === 'map') { closeModal(); showMap(); }
  else if (a === 'restart' && G) { closeModal(); startLevel(G.level); }
  else if (a === 'next' && G) { closeModal(); startLevel(Math.min(TOTAL_LEVELS, G.level + 1)); }
  else if (a === 'help') showHelp();
  else if (a === 'close') closeModal();
  else if (a === 'hint') showHint();
}

/* ---------- Mapa: 500 fases em 10 regiões ---------- */
function renderMap() {
  const totalStars = Object.values(save.stars).reduce((a, b) => a + (+b || 0), 0);
  $('#totalStars').textContent = '⭐ ' + totalStars + ' / ' + (TOTAL_LEVELS * 3);
  $('#continueBtn').textContent = '▶ Jogar fase ' + Math.min(save.unlocked, TOTAL_LEVELS);
  const offsets = [0, 68, 104, 68, 0, -68, -104, -68];
  let html = '';
  for (let r = 0; r < REGIONS.length; r++) {
    const [name, emoji, c1, c2] = REGIONS[r];
    html += '<section class="region"><div class="region-banner" style="background:linear-gradient(90deg,' + c2 + ',' + c1 + ')"><span>' + emoji + '</span><div><strong>' + name + '</strong><small>Fases ' + (r * 50 + 1) + '–' + (r * 50 + 50) + '</small></div></div><div class="region-path">';
    for (let k = 1; k <= 50; k++) {
      const n = r * 50 + k, locked = n > save.unlocked, stars = save.stars[n] || 0;
      html += '<div class="node-row"><button type="button" id="level-' + n + '" data-level="' + n + '" class="node' + (locked ? ' locked' : '') + (n === save.unlocked ? ' current' : '') + (stars ? ' done' : '') + '" style="transform:translateX(calc(-50% + ' + offsets[(n - 1) % 8] + 'px));background:radial-gradient(circle at 32% 26%,#fff8,' + c1 + ' 45%,' + c2 + ')" aria-label="Fase ' + n + (locked ? ' bloqueada' : '') + '">' +
        (locked ? '🔒' : '<span>' + n + '</span>') + (stars ? '<small class="node-stars">' + '⭐'.repeat(stars) + '</small>' : '') + '</button></div>';
    }
    html += '</div></section>';
  }
  $('#mapPath').innerHTML = html;
}
function showMap() {
  G = null; releaseWake();
  $('#gameScreen').classList.add('hidden'); $('#mapScreen').classList.remove('hidden');
  renderMap();
  requestAnimationFrame(() => { const el = $('#level-' + Math.min(save.unlocked, TOTAL_LEVELS)); if (el) el.scrollIntoView({ block: 'center' }); });
}

/* ---------- Tabuleiro ---------- */
const idx = (r, c) => r * COLS + c;
const rowOf = (i) => Math.floor(i / COLS), colOf = (i) => i % COLS;
function neighbors(i) {
  const r = rowOf(i), c = colOf(i), out = [];
  if (r > 0) out.push(i - COLS); if (r < ROWS - 1) out.push(i + COLS);
  if (c > 0) out.push(i - 1); if (c < COLS - 1) out.push(i + 1);
  return out;
}
const movable = (cell) => cell && cell.f >= 0 && !cell.obs && !cell.machine;
function genBoard(cfg) {
  const rnd = mulberry(cfg.level * 2654435761 >>> 0);
  const board = Array.from({ length: 64 }, () => ({ f: -1, obs: null, layer: 0, grass: 0, machine: 0 }));
  const spots = [...board.keys()].sort(() => rnd() - 0.5);
  let p = 0;
  const layerFor = (base) => base + (rnd() < Math.min(0.65, cfg.level / 70) ? 1 : 0) + (cfg.level >= 120 && rnd() < 0.3 ? 1 : 0);
  const place = (count, fn) => { for (let k = 0; k < count && p < spots.length; k++) fn(board[spots[p++]]); };
  place(cfg.machines, (c) => { c.machine = 3; });
  place(cfg.ice, (c) => { c.obs = 'ice'; c.layer = layerFor(1); });
  place(cfg.gum, (c) => { c.obs = 'gum'; c.layer = layerFor(1); });
  place(cfg.chocolate, (c) => { c.obs = 'chocolate'; c.layer = layerFor(2); });
  // Capim fica sob a fruta (não trava), pode dividir célula com fruta livre.
  let grassLeft = cfg.grass;
  for (const i of spots) { if (!grassLeft) break; if (!board[i].obs && !board[i].machine && !board[i].grass) { board[i].grass = 1 + (cfg.level >= 30 && rnd() < 0.4 ? 1 : 0); grassLeft--; } }
  const fill = () => {
    for (let i = 0; i < 64; i++) {
      if (board[i].machine) { board[i].f = -1; continue; }
      let f = weightedFruit(cfg, rnd), tries = 0;
      while (tries++ < 24 && createsRun(board, i, f)) f = weightedFruit(cfg, rnd);
      board[i].f = f;
    }
  };
  fill();
  let guard = 0;
  while ((!findMove(board) || findMatches(board).size) && guard++ < 40) fill();
  return board;
}
function createsRun(board, i, f) {
  const r = rowOf(i), c = colOf(i);
  const same = (j) => movable(board[j]) && board[j].f === f;
  return (c >= 2 && same(i - 1) && same(i - 2)) || (r >= 2 && same(i - COLS) && same(i - 2 * COLS));
}
function findMatches(board) {
  const out = new Set();
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS;) {
    const cell = board[idx(r, c)];
    if (!movable(cell)) { c++; continue; }
    let e = c + 1; while (e < COLS && movable(board[idx(r, e)]) && board[idx(r, e)].f === cell.f) e++;
    if (e - c >= 3) for (let k = c; k < e; k++) out.add(idx(r, k));
    c = e;
  }
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS;) {
    const cell = board[idx(r, c)];
    if (!movable(cell)) { r++; continue; }
    let e = r + 1; while (e < ROWS && movable(board[idx(e, c)]) && board[idx(e, c)].f === cell.f) e++;
    if (e - r >= 3) for (let k = r; k < e; k++) out.add(idx(k, c));
    r = e;
  }
  return out;
}
function findMove(board) {
  for (let i = 0; i < 64; i++) {
    if (!movable(board[i])) continue;
    for (const j of [i + 1, i + COLS]) {
      if (j >= 64 || (j === i + 1 && colOf(i) === COLS - 1) || !movable(board[j])) continue;
      [board[i].f, board[j].f] = [board[j].f, board[i].f];
      const ok = findMatches(board).size > 0;
      [board[i].f, board[j].f] = [board[j].f, board[i].f];
      if (ok) return [i, j];
    }
  }
  return null;
}

function startLevel(n) {
  const cfg = levelConfig(n);
  G = { level: n, cfg, board: genBoard(cfg), movesLeft: cfg.moves, score: 0, harvest: 0, busy: false, over: false, selected: -1, rainUsed: false, machineIn: 3 };
  $('#mapScreen').classList.add('hidden'); $('#gameScreen').classList.remove('hidden');
  $('#levelTitle').textContent = 'Fase ' + n;
  $('#regionTitle').textContent = REGIONS[cfg.region][1] + ' ' + cfg.regionName;
  $('#harvestIcon').innerHTML = FRUIT_SVG[cfg.target];
  $('#harvestLabel').textContent = 'COLHA ' + FRUITS[cfg.target].plural.toUpperCase();
  cellSig.fill(''); renderBoard(); updateHUD(); measure(); requestWake();
  if (INTRO[n]) setTimeout(() => toast(INTRO[n], 4200), 250);
  else if (n === 1) setTimeout(() => toast('Arraste uma fruta: colha 38 morangos e faça 12.000 pontos em 24 jogadas!', 4200), 250);
}
const OBS_LABEL = { ice: ['🧊', 'Gelo'], gum: ['🫧', 'Chiclete'], chocolate: ['🍫', 'Chocolate'] };
function renderCell(i) {
  const cell = G.board[i];
  const sig = [cell.f, cell.obs, cell.layer, cell.grass, cell.machine, G.selected === i].join('|');
  if (sig === cellSig[i]) { if (cell.f >= 0) cellEls[i].classList.remove('clearing'); return; } // só redesenha célula que mudou
  cellSig[i] = sig;
  const el = cellEls[i];
  el.className = 'cell' + (G.selected === i ? ' selected' : '') + (cell.obs ? ' locked' : '');
  let html = '';
  if (cell.grass) html += '<span class="grass" aria-hidden="true"></span>' + (cell.grass > 1 ? '<b class="grass-badge">' + cell.grass + '</b>' : '');
  if (cell.machine) html += '<span class="machine" aria-hidden="true"><i>🍬</i><small>MÁQUINA</small></span><b class="badge machine-badge" title="Resistência da máquina">' + cell.machine + '</b>';
  else if (cell.f >= 0) html += '<span class="fruit" aria-hidden="true">' + FRUIT_SVG[cell.f] + '</span>';
  if (cell.obs) html += '<span class="obstacle obs-' + cell.obs + '" aria-hidden="true"><i>' + OBS_LABEL[cell.obs][0] + '</i></span><b class="badge" title="Camadas restantes">' + cell.layer + '</b>';
  el.innerHTML = html;
  el.setAttribute('aria-label', cell.machine ? 'Máquina de chiclete, resistência ' + cell.machine :
    (cell.f >= 0 ? FRUITS[cell.f].name : 'Vazio') + (cell.obs ? ' travado por ' + OBS_LABEL[cell.obs][1].toLowerCase() + ', ' + cell.layer + ' camada(s)' : '') + (cell.grass ? ', sobre capim' : ''));
}
function renderBoard() { for (let i = 0; i < 64; i++) renderCell(i); }
function updateHUD() {
  if (!G) return;
  const { cfg } = G;
  $('#movesLeft').textContent = G.movesLeft;
  $('#movesLeft').parentElement.classList.toggle('low', G.movesLeft <= 5);
  $('#harvestCount').textContent = Math.min(G.harvest, cfg.harvest) + ' / ' + cfg.harvest;
  $('#scoreCount').textContent = fmt(Math.min(G.score, cfg.score)) + ' / ' + fmt(cfg.score);
  $('#harvestBar').style.width = clamp(G.harvest / cfg.harvest * 100, 0, 100) + '%';
  $('#scoreBar').style.width = clamp(G.score / cfg.score * 100, 0, 100) + '%';
  $('#harvestCheck').textContent = G.harvest >= cfg.harvest ? '✅' : '';
  $('#scoreCheck').textContent = G.score >= cfg.score ? '✅' : '';
  const count = (fn) => G.board.filter(fn).length;
  const chips = [];
  if (count((c) => c.obs === 'ice')) chips.push('🧊 Gelo ×' + count((c) => c.obs === 'ice'));
  if (count((c) => c.obs === 'gum')) chips.push('🫧 Chiclete ×' + count((c) => c.obs === 'gum'));
  if (count((c) => c.obs === 'chocolate')) chips.push('🍫 Chocolate ×' + count((c) => c.obs === 'chocolate'));
  if (count((c) => c.grass)) chips.push('🌿 Capim ×' + count((c) => c.grass));
  if (count((c) => c.machine)) chips.push('🍬 Máquina recobre em ' + G.machineIn + ' jogada' + (G.machineIn === 1 ? '' : 's'));
  $('#obstacleChips').innerHTML = chips.map((c) => '<span>' + c + '</span>').join('');
  const rain = $('#rainBtn');
  rain.disabled = !cfg.rain || G.rainUsed || G.over;
  rain.textContent = !cfg.rain ? '🌧️ Chuva · fase 10+' : G.rainUsed ? '🌧️ Chuva usada' : '🌧️ Chuva de poder (1)';
}
function floatScore(text) { const el = $('#scoreFloat'); el.textContent = text; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }

/* ---------- Jogada, cascatas e obstáculos ---------- */
async function trySwap(a, b) {
  if (!G || G.busy || G.over || !movable(G.board[a]) || !movable(G.board[b])) return;
  G.busy = true; G.selected = -1;
  [G.board[a].f, G.board[b].f] = [G.board[b].f, G.board[a].f];
  renderCell(a); renderCell(b);
  await sleep(130);
  if (!findMatches(G.board).size) {
    [G.board[a].f, G.board[b].f] = [G.board[b].f, G.board[a].f];
    renderCell(a); renderCell(b); cellEls[a].classList.add('shake'); cellEls[b].classList.add('shake');
    await sleep(170); cellEls[a].classList.remove('shake'); cellEls[b].classList.remove('shake');
    G.busy = false; return;
  }
  G.movesLeft--; updateHUD();
  await resolveBoard();
  if (checkEnd()) { G.busy = false; return; }
  machineTick();
  await ensureMove();
  updateHUD(); checkEnd();
  G.busy = false;
}
async function resolveBoard() {
  let cascade = 1, matches = findMatches(G.board);
  while (matches.size) {
    await clearCells(matches, cascade);
    cascade++;
    matches = findMatches(G.board);
  }
}
async function clearCells(set, cascade) {
  const cfg = G.cfg;
  let gained = set.size * 120 * cascade + Math.max(0, set.size - 3) * 200;
  let picked = 0;
  set.forEach((i) => { if (G.board[i].f === cfg.target) picked++; });
  G.score += gained; G.harvest += picked;
  floatScore('+' + fmt(gained) + (cascade > 1 ? '  ×' + cascade : ''));
  damageNeighbors(set); // combinação ao lado quebra 1 camada do gelo/chiclete/chocolate/máquina
  set.forEach((i) => { cellEls[i].classList.add('clearing'); if (G.board[i].grass) G.board[i].grass--; });
  updateHUD();
  await sleep(185);
  set.forEach((i) => { G.board[i].f = -1; });
  gravity(); set.forEach(i => { cellEls[i].classList.remove('clearing'); cellSig[i] = ''; }); renderBoard();
  lastMoved.forEach((i) => cellEls[i].classList.add('drop')); set.forEach((i) => cellEls[i].classList.add('drop'));
  await sleep(165);
  cellEls.forEach((el) => el.classList.remove('drop', 'clearing'));
  updateHUD();
}
function damageNeighbors(set) {
  const hit = new Set();
  set.forEach((i) => neighbors(i).forEach((j) => { if (G.board[j].obs || G.board[j].machine) hit.add(j); }));
  hit.forEach((j) => {
    const cell = G.board[j];
    if (cell.machine) { cell.machine--; if (!cell.machine) { cell.f = -1; toast('🎉 Máquina de chiclete quebrada!'); } }
    else if (cell.obs) { cell.layer--; if (cell.layer <= 0) { cell.obs = null; cell.layer = 0; } }
    cellSig[j] = ''; renderCell(j); cellEls[j].classList.add('hit');
    setTimeout(() => cellEls[j].classList.remove('hit'), 260);
  });
}
/* v12: gravidade por trecho (também abaixo de obstáculo/máquina) + refill total; 'clearing' é removido e cellSig invalidado, senão fruta igual à removida voltava invisível (opacity:0) e parecia espaço vazio. */ let lastMoved = new Set(); function gravity() { lastMoved = new Set(); const moved = lastMoved;
  // Peça coberta/máquina é fixa: frutas caem só dentro do trecho livre da coluna.
  for (let c = 0; c < COLS; c++) {
    let write = ROWS - 1;
    for (let r = ROWS - 1; r >= 0; r--) {
      const cell = G.board[idx(r, c)];
      if (cell.obs || cell.machine) { for (let k = write; k > r; k--) { const t = G.board[idx(k, c)]; if (t.f < 0) { t.f = weightedFruit(G.cfg); moved.add(idx(k, c)); } } write = r - 1; continue; }
      if (cell.f >= 0) {
        if (write !== r) { G.board[idx(write, c)].f = cell.f; cell.f = -1; moved.add(idx(write, c)); }
        write--;
      }
    }
  }
  G.board.forEach((cell, i) => { if (!cell.obs && !cell.machine && cell.f < 0) { cell.f = weightedFruit(G.cfg); moved.add(i); } });
}
function machineTick() {
  const machines = G.board.map((c, i) => c.machine ? i : -1).filter((i) => i >= 0);
  if (!machines.length) return;
  G.machineIn--;
  if (G.machineIn > 0) { updateHUD(); return; }
  G.machineIn = 3; // recobre a cada 3 jogadas válidas
  for (const m of machines) {
    let candidates = neighbors(m).filter((j) => movable(G.board[j]));
    if (!candidates.length) candidates = G.board.map((c, i) => movable(c) ? i : -1).filter((i) => i >= 0);
    if (!candidates.length) continue;
    const j = candidates[Math.floor(Math.random() * candidates.length)];
    G.board[j].obs = 'gum'; G.board[j].layer = 1; G.selected = -1;
    cellSig[j] = ''; renderCell(j); cellEls[j].classList.add('hit');
    setTimeout(() => cellEls[j].classList.remove('hit'), 400);
  }
  toast('🍬 A máquina recobriu uma fruta com chiclete!');
  updateHUD();
}
async function rainPower() {
  if (!G || G.busy || G.over || !G.cfg.rain || G.rainUsed) return;
  G.busy = true; G.rainUsed = true; G.selected = -1; updateHUD();
  const layer = $('#rainLayer'); layer.innerHTML = '';
  for (let k = 0; k < 42; k++) { const d = document.createElement('i'); d.style.left = Math.random() * 100 + '%'; d.style.animationDelay = (Math.random() * 0.45) + 's'; layer.appendChild(d); }
  layer.classList.add('raining');
  toast('🌧️ Chuva de poder!');
  await sleep(520);
  const movableCells = G.board.map((c, i) => movable(c) ? i : -1).filter((i) => i >= 0).sort(() => Math.random() - 0.5);
  await clearCells(new Set(movableCells.slice(0, 14)), 1);
  layer.classList.remove('raining'); layer.innerHTML = '';
  await resolveBoard();
  if (!checkEnd()) { await ensureMove(); checkEnd(); }
  updateHUD(); G.busy = false;
}
async function ensureMove() {
  if (findMove(G.board)) return;
  toast('🔀 Sem jogadas: embaralhando as frutas livres…');
  await sleep(350);
  const free = G.board.map((c, i) => movable(c) ? i : -1).filter((i) => i >= 0);
  let guard = 0;
  do {
    const fruits = free.map((i) => G.board[i].f).sort(() => Math.random() - 0.5);
    free.forEach((i, k) => { G.board[i].f = fruits[k]; cellSig[i] = ''; });
  } while ((findMatches(G.board).size || !findMove(G.board)) && guard++ < 80);
  renderBoard();
}
function checkEnd() {
  if (!G || G.over) return true;
  const { cfg } = G;
  if (G.score >= cfg.score && G.harvest >= cfg.harvest) {
    G.over = true;
    const bonus = G.movesLeft * 250; G.score += bonus;
    const stars = 1 + (G.movesLeft >= 4 ? 1 : 0) + (G.movesLeft >= 9 || G.score >= cfg.score * 1.45 ? 1 : 0);
    save.stars[G.level] = Math.max(save.stars[G.level] || 0, stars);
    save.best[G.level] = Math.max(save.best[G.level] || 0, G.score);
    save.unlocked = clamp(Math.max(save.unlocked, G.level + 1), 1, TOTAL_LEVELS);
    persist(); updateHUD();
    showModal('<div class="modal-emoji">🎉</div><h2>Fase ' + G.level + ' completa!</h2><div class="stars">' + '⭐'.repeat(stars) + '<span>' + '☆'.repeat(3 - stars) + '</span></div>' +
      '<p>🍓 Colheita: <b>' + G.harvest + ' / ' + cfg.harvest + '</b><br>⭐ Pontos: <b>' + fmt(G.score) + '</b>' + (bonus ? ' (bônus +' + fmt(bonus) + ')' : '') + '</p>' +
      '<div class="modal-actions"><button type="button" data-action="map">🗺️ Mapa</button><button type="button" data-action="restart">↻ Repetir</button>' +
      (G.level < TOTAL_LEVELS ? '<button type="button" class="primary" data-action="next">Próxima ▶</button>' : '') + '</div>');
    return true;
  }
  if (G.movesLeft <= 0) {
    G.over = true; updateHUD();
    const missing = [];
    if (G.harvest < cfg.harvest) missing.push('faltaram ' + (cfg.harvest - G.harvest) + ' ' + FRUITS[cfg.target].plural);
    if (G.score < cfg.score) missing.push('faltaram ' + fmt(cfg.score - G.score) + ' pontos');
    showModal('<div class="modal-emoji">🌱</div><h2>Quase lá!</h2><p>Na fase ' + G.level + ', ' + missing.join(' e ') + '.</p>' +
      '<p>Colheita <b>' + G.harvest + ' / ' + cfg.harvest + '</b> · Pontos <b>' + fmt(G.score) + ' / ' + fmt(cfg.score) + '</b></p>' +
      '<div class="modal-actions"><button type="button" data-action="map">🗺️ Mapa</button><button type="button" class="primary" data-action="restart">↻ Tentar de novo</button></div>');
    return true;
  }
  return false;
}
function showHint() {
  if (!G || G.busy || G.over) return;
  const move = findMove(G.board);
  if (!move) { toast('Sem jogadas possíveis agora.'); return; }
  move.forEach((i) => cellEls[i].classList.add('hint'));
  setTimeout(() => move.forEach((i) => cellEls[i].classList.remove('hint')), 1400);
}

/* ---------- Arrastar otimizado: Pointer Events + transform + rAF ----------
   Durante o arrasto nada é redesenhado: só translate3d nas duas frutas. */
function bindDrag(board) {
  let drag = null, raf = 0, lastEvent = null;
  const fruitEl = (i) => cellEls[i].querySelector('.fruit');
  const clearPreview = () => {
    if (!drag) return;
    [drag.i, drag.j].forEach((i) => { if (i >= 0) { const f = fruitEl(i); if (f) f.style.transform = ''; cellEls[i].classList.remove('dragging'); } });
  };
  const applyPreview = () => {
    raf = 0; if (!drag || !lastEvent) return;
    const dx = lastEvent.clientX - drag.x, dy = lastEvent.clientY - drag.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    const dir = horizontal ? Math.sign(dx) : Math.sign(dy);
    const j = horizontal ? drag.i + dir : drag.i + dir * COLS;
    const valid = dir !== 0 && j >= 0 && j < 64 && (!horizontal || rowOf(j) === rowOf(drag.i)) && movable(G.board[j]);
    if (drag.j !== j) { clearPreview(); drag.j = valid ? j : -1; }
    const dist = clamp(horizontal ? dx : dy, -cellSize, cellSize);
    const f = fruitEl(drag.i);
    if (f) f.style.transform = 'translate3d(' + (horizontal ? dist : 0) + 'px,' + (horizontal ? 0 : dist) + 'px,0) scale(1.06)';
    cellEls[drag.i].classList.add('dragging');
    if (valid) {
      const nf = fruitEl(j);
      if (nf) nf.style.transform = 'translate3d(' + (horizontal ? -dist * 0.88 : 0) + 'px,' + (horizontal ? 0 : -dist * 0.88) + 'px,0)';
      cellEls[j].classList.add('dragging');
      if (Math.abs(dist) >= cellSize * 0.36 && !drag.committed) {
        drag.committed = true; const a = drag.i; clearPreview(); drag = null;
        trySwap(a, j);
      }
    }
  };
  board.addEventListener('pointerdown', (e) => {
    if (!G || G.busy || G.over) return;
    const cell = e.target.closest('.cell'); if (!cell) return;
    const i = +cell.dataset.i;
    if (!movable(G.board[i])) { toast('🔒 Peça travada: combine frutas ao lado para quebrar a cobertura.'); return; }
    e.preventDefault(); measure();
    drag = { i, j: -1, x: e.clientX, y: e.clientY, id: e.pointerId, committed: false };
    try { board.setPointerCapture(e.pointerId); } catch (err) {}
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    e.preventDefault(); lastEvent = e;
    if (!raf) raf = requestAnimationFrame(applyPreview);
  }, { passive: false });
  const finish = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const wasDrag = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) >= 10;
    const i = drag.i; clearPreview(); drag = null;
    if (raf) cancelAnimationFrame(raf), raf = 0;
    if (!wasDrag && e.type === 'pointerup') handleTap(i);
  };
  board.addEventListener('pointerup', finish);
  board.addEventListener('pointercancel', finish);
  board.addEventListener('click', (e) => { // teclado (Enter/Espaço)
    if (e.detail !== 0 || !G || G.busy) return;
    const cell = e.target.closest('.cell'); if (cell) handleTap(+cell.dataset.i);
  });
}
function handleTap(i) {
  if (!G || G.busy || G.over) return;
  if (!movable(G.board[i])) { toast('🔒 Peça travada pela cobertura.'); return; }
  if (G.selected === i) { G.selected = -1; renderCell(i); return; }
  if (G.selected >= 0 && neighbors(G.selected).includes(i)) { const a = G.selected; trySwap(a, i); return; }
  const old = G.selected; G.selected = i;
  if (old >= 0) renderCell(old);
  renderCell(i);
}

/* ---------- Modal / ajuda ---------- */
function showModal(html) { $('#modalBody').innerHTML = html; $('#modal').classList.remove('hidden'); }
function closeModal() { $('#modal').classList.add('hidden'); }
function showHelp() {
  showModal('<div class="modal-emoji">🍓</div><h2>Como jogar</h2><div class="help">' +
    '<p>👆 <b>Arraste</b> uma fruta para trocar com a vizinha e alinhar 3 ou mais.</p>' +
    '<p>🎯 Cumpra <b>os dois objetivos</b>: colheita da fruta indicada <b>e</b> pontos, antes de acabarem as jogadas. Fase 1: <b>38 morangos + 12.000 pontos em 24 jogadas</b>.</p>' +
    '<p>🧊🫧🍫 <b>Gelo, chiclete e chocolate</b> cobrem a fruta em camadas numeradas e <b>travam a peça</b>. Combine frutas <b>ao lado</b> para tirar 1 camada por combinação.</p>' +
    '<p>🌿 <b>Capim</b> fica sob a fruta: combine sobre ele para limpar.</p>' +
    '<p>🍬 A <b>máquina de chiclete</b> recobre uma fruta <b>a cada 3 jogadas</b>. Combine ao lado dela para quebrá-la (resistência numerada).</p>' +
    '<p>✨ <b>Poderes de combinação:</b> 4 em linha cria fruta <b>listrada</b> ↔↕ (limpa a linha ou a coluna); formato <b>L/T</b> cria <b>bomba</b> 💣 (explode 3×3); 5 em linha cria <b>arco-íris</b> 🌈 (troque com uma fruta para limpar todas dela). Arraste um especial sobre outro para <b>combinar os poderes</b> numa explosão maior, ou toque duas vezes num especial para ativar.</p><p>🌧️ Da <b>fase 10</b>, a <b>Chuva de poder</b> desce a tela, colhe 14 frutas e deixa 2 poderes no tabuleiro, uma vez por fase.</p></div>' +
    '<div class="modal-actions"><button type="button" class="primary" data-action="close">Entendi ▶</button></div>');
}

/* ---------- PWA: instalação, atualização e tela acesa ---------- */
async function requestWake() { try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch (e) {} }
function releaseWake() { if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && G && !G.over) requestWake(); });
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; const b = $('#installBtn'); if (b) b.classList.remove('hidden'); });
if ('serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('./service-worker.js', { updateViaCache: 'none' }).then((reg) => reg.update()).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !sessionStorage.getItem('doce-pomar-updated-v13')) {
      sessionStorage.setItem('doce-pomar-updated-v13', '1'); location.reload();
    }
  });
}
buildUI();
showMap();
window.DocePomar = { version: VERSION, levelConfig, startLevel, getState: () => G };
