'use strict';
/* Doce Pomar — TM DEV. Versão web PWA jogável, offline e com progresso local. */
const W = 8, H = 8;
const FRUITS = [
  { name: 'Morango', glyph: '♥', color: '#eb3852' },
  { name: 'Manga', glyph: '●', color: '#f58c29' },
  { name: 'Limão', glyph: '◆', color: '#f2d93b' },
  { name: 'Açaí', glyph: '✿', color: '#8c4dd9' },
  { name: 'Mirtilo', glyph: '★', color: '#4073f2' },
  { name: 'Maracujá', glyph: '☀', color: '#fa9e8c' }
];
const LEVELS = [
  { name: 'Primeira Colheita', moves: 22, kinds: 4, ice: 0, iceLayers: 0, gum: 0, gumLayers: 0, star2: 3500, star3: 6000,
    objectives: [{ type: 'score', target: 2500 }, { type: 'fruit', fruit: 0, target: 18 }] },
  { name: 'Gelo no Pomar', moves: 24, kinds: 5, ice: 8, iceLayers: 1, gum: 0, gumLayers: 0, star2: 4500, star3: 7500,
    objectives: [{ type: 'ice', target: 8 }, { type: 'score', target: 3000 }] },
  { name: 'Chiclete Grudento', moves: 26, kinds: 5, ice: 6, iceLayers: 1, gum: 8, gumLayers: 1, star2: 5500, star3: 9000,
    objectives: [{ type: 'gum', target: 8 }, { type: 'fruit', fruit: 3, target: 22 }] },
  { name: 'Festa das Frutas', moves: 26, kinds: 6, ice: 10, iceLayers: 2, gum: 6, gumLayers: 1, star2: 7000, star3: 11000,
    objectives: [{ type: 'ice', target: 16 }, { type: 'score', target: 5000 }] },
  { name: 'Pomar Congelado', moves: 28, kinds: 6, ice: 12, iceLayers: 2, gum: 10, gumLayers: 2, star2: 8500, star3: 13000,
    objectives: [{ type: 'gum', target: 16 }, { type: 'fruit', fruit: 4, target: 28 }] },
  { name: 'Grande Colheita', moves: 30, kinds: 6, ice: 14, iceLayers: 3, gum: 12, gumLayers: 2, star2: 10000, star3: 16000,
    objectives: [{ type: 'score', target: 8000 }, { type: 'ice', target: 24 }, { type: 'gum', target: 18 }] }
];
const POWERS = ['Martelo', 'Embaralhar', '+5 mov.', 'Bomba'];
const SAVE_KEY = 'doce-pomar-save-v1';
const app = document.getElementById('app');
let deferredInstallPrompt = null;
let save = loadSave();
let game = null; let boardCache = null;
// tabuleiro reutilizado entre renders (sem recriar 64 celulas/listeners)

function loadSave() {
  const fallback = { coins: 150, highestUnlocked: 1, stars: [0,0,0,0,0,0], best: [0,0,0,0,0,0],
    inventory: [2,1,1,1], adsRemoved: false };
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!parsed) return fallback;
    return Object.assign(fallback, parsed);
  } catch { return fallback; }
}
function persist() { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); }
function totalStars() { return save.stars.reduce((a, b) => a + b, 0); }
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
function button(label, className, onClick, disabled) {
  const b = el(`<button class="btn ${className || ''}">${label}</button>`);
  b.disabled = !!disabled; b.addEventListener('click', onClick); return b;
}
function footer() { return el('<div class="footer">TM DEV</div>'); }

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault(); deferredInstallPrompt = event;
  const install = document.getElementById('install');
  if (install) install.hidden = false;
});
window.addEventListener('appinstalled', () => { deferredInstallPrompt = null; });
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').catch(() => {}));
}

async function installApp(messageEl) {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    messageEl.textContent = choice.outcome === 'accepted'
      ? 'Instalando Doce Pomar na tela inicial…' : 'Instalação cancelada. Você pode tentar depois.';
    return;
  }
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  messageEl.textContent = isIos
    ? 'No Safari: toque em Compartilhar e depois em “Adicionar à Tela de Início”.'
    : 'No menu do navegador, escolha “Instalar app” ou “Adicionar à tela inicial”. Depois de abrir uma vez, o jogo funciona offline.';
}

function showMenu() {
  game = null; app.innerHTML = '';
  app.append(el('<img class="icon" src="icon.svg" alt="Ícone do Doce Pomar">'));
  app.append(el('<h1>Doce Pomar</h1>'));
  app.append(el('<p class="subtitle">Combine frutas, quebre o gelo e limpe o chiclete!</p>'));
  app.append(el(`<div class="stats">🪙 Moedas: ${save.coins} &nbsp; ⭐ Estrelas: ${totalStars()}/18</div>`));
  app.append(button('Jogar', '', () => startLevel(save.highestUnlocked)));
  app.append(button('Fases', 'green', showLevels));
  const message = el('<div class="message" role="status"></div>'); app.append(message);
  app.append(el('<p class="small">Progresso salvo neste aparelho. Depois da primeira abertura, jogue offline.</p>'));
  app.append(footer());
}

function showLevels() {
  app.innerHTML = ''; app.append(el('<h1>Fases</h1>'));
  LEVELS.forEach((level, i) => {
    const unlocked = i + 1 <= save.highestUnlocked;
    const stars = '★'.repeat(save.stars[i]) + '☆'.repeat(3 - save.stars[i]);
    const label = unlocked ? `${i + 1}. ${level.name} &nbsp; ${stars}` : `${i + 1}. 🔒 ${level.name}`;
    const b = button(label, 'level', () => startLevel(i + 1), !unlocked);
    app.append(b);
  });
  app.append(button('Voltar', 'blue', showMenu)); app.append(footer());
}

function randomFruit(kinds) { return Math.floor(Math.random() * kinds); }
function inside(x, y) { return x >= 0 && x < W && y >= 0 && y < H; }
function key(x, y) { return x + ',' + y; }
function parseKey(k) { const p = k.split(','); return { x: +p[0], y: +p[1] }; }

function generateBoard(level) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const cells = [];
    for (let x = 0; x < W; x++) { cells[x] = [];
      for (let y = 0; y < H; y++) {
        let fruit;
        do { fruit = randomFruit(level.kinds); }
        while ((x >= 2 && cells[x-1][y].fruit === fruit && cells[x-2][y].fruit === fruit) ||
               (y >= 2 && cells[x][y-1].fruit === fruit && cells[x][y-2].fruit === fruit));
        cells[x][y] = { fruit, special: null, ice: 0, gum: 0 };
      }
    }
    const positions = [];
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) positions.push([x, y]);
    shuffle(positions);
    let i = 0;
    for (let n = 0; n < level.ice; n++, i++) cells[positions[i][0]][positions[i][1]].ice = Math.max(1, level.iceLayers);
    for (let n = 0; n < level.gum; n++, i++) cells[positions[i][0]][positions[i][1]].gum = Math.max(1, level.gumLayers);
    if (hasPossibleMove(cells)) return cells;
  }
  throw new Error('Não foi possível gerar o tabuleiro.');
}
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]];
  }
}
function swapCells(cells, a, b) {
  const ca = cells[a.x][a.y], cb = cells[b.x][b.y];
  [ca.fruit, cb.fruit] = [cb.fruit, ca.fruit];
  [ca.special, cb.special] = [cb.special, ca.special];
}
function findMatches(cells) {
  const groups = [];
  for (let y = 0; y < H; y++) { let x = 0;
    while (x < W) { const fruit = cells[x][y].fruit; if (fruit < 0) { x++; continue; }
      const start = x; while (x < W && cells[x][y].fruit === fruit) x++;
      if (x - start >= 3) { const g = { fruit, horizontal: true, cells: [] };
        for (let i = start; i < x; i++) g.cells.push({ x: i, y }); groups.push(g); } } }
  for (let x = 0; x < W; x++) { let y = 0;
    while (y < H) { const fruit = cells[x][y].fruit; if (fruit < 0) { y++; continue; }
      const start = y; while (y < H && cells[x][y].fruit === fruit) y++;
      if (y - start >= 3) { const g = { fruit, horizontal: false, cells: [] };
        for (let i = start; i < y; i++) g.cells.push({ x, y: i }); groups.push(g); } } }
  return groups;
}
function hasPossibleMove(cells) {
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    if (cells[x][y].special === 'rainbow') return true;
    for (const d of [{x:1,y:0},{x:0,y:1}]) {
      const a = { x, y }, b = { x: x + d.x, y: y + d.y };
      if (!inside(b.x, b.y)) continue;
      swapCells(cells, a, b); const ok = findMatches(cells).length > 0; swapCells(cells, a, b);
      if (ok) return true;
    }
  }
  return false;
}

function startLevel(index) {
  const level = LEVELS[index - 1];
  game = { index, level, cells: generateBoard(level), score: 0, moves: level.moves,
    collected: [0,0,0,0,0,0], iceBroken: 0, gumCleared: 0, selected: null,
    armedPower: null, busy: false, finished: false, lastSwap: null, coinsEarned: 0, doubled: false };
  renderGame('Arraste uma fruta para trocar.');
}

function objectiveText(o) {
  if (o.type === 'score') return `Faça ${o.target} pontos`;
  if (o.type === 'fruit') return `Colete ${o.target}x ${FRUITS[o.fruit].name}`;
  if (o.type === 'ice') return `Quebre ${o.target} camadas de gelo`;
  return `Limpe ${o.target} camadas de chiclete`;
}
function objectiveProgress(o) {
  if (o.type === 'score') return game.score;
  if (o.type === 'fruit') return game.collected[o.fruit];
  if (o.type === 'ice') return game.iceBroken;
  return game.gumCleared;
}
function objectivesComplete() { return game.level.objectives.every(o => objectiveProgress(o) >= o.target); }

function renderGame(message) {
  if (!game) return;
  app.innerHTML = '';
  app.append(el(`<h2>Fase ${game.index} — ${game.level.name}</h2>`));
  const hud = el('<div class="hud"></div>');
  hud.append(el(`<div>Movimentos: ${game.moves} &nbsp; Pontos: ${game.score} &nbsp; 🪙 ${save.coins}</div>`));
  for (const o of game.level.objectives) {
    const progress = Math.min(objectiveProgress(o), o.target);
    hud.append(el(`<div>${progress >= o.target ? '✓' : '•'} ${objectiveText(o)}: ${progress}/${o.target}</div>`));
  }
  app.append(hud);
  const board = boardCache && boardCache.children.length === W * H ? boardCache : (boardCache = el('<div class="board" aria-label="Tabuleiro 8 por 8"></div>'));
  if (board.children.length) { let i = 0; for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) paintCell(board.children[i++], x, y); }
  else for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) board.append(renderCell(x, y));
  app.append(board);
  app.append(el(`<div class="message" role="status">${message || ''}</div>`));
  const powers = el('<div class="powers"></div>');
  POWERS.forEach((name, i) => {
    const unlocked = save.highestUnlocked >= i + 1;
    const label = unlocked ? `${name}<br>x${save.inventory[i]}` : `${name}<br>🔒 fase ${i + 1}`;
    powers.append(button(label, 'purple', () => usePower(i), !unlocked || save.inventory[i] <= 0 || game.busy || game.finished));
  });
  app.append(powers);
  const row = el('<div class="row"></div>');
  row.append(button('Menu', 'blue', showMenu));
  row.append(button('Reiniciar', 'gray', () => startLevel(game.index)));
  app.append(row); app.append(footer());
}

function paintCell(b, x, y) {
  const cell = game.cells[x][y];
  const sig = cell.fruit + '|' + (cell.special || '') + '|' + cell.ice + '|' + cell.gum + '|' + (game.selected && game.selected.x === x && game.selected.y === y ? 1 : 0);
  if (b.dataset.sig === sig) return b;
  b.dataset.sig = sig;
  const classes = ['cell'];
  if ((x + y) % 2) classes.push('alt');
  if (cell.ice > 0) classes.push('ice'); else if (cell.gum > 0) classes.push('gum');
  if (game.selected && game.selected.x === x && game.selected.y === y) classes.push('selected');
  b.className = classes.join(' ');
  b.setAttribute('aria-label', 'Casa ' + (x + 1) + ', ' + (y + 1));
  b.style.transform = '';
  b.textContent = '';
  if (cell.fruit >= 0 || cell.special === 'rainbow') {
    const fruit = cell.special === 'rainbow'
      ? { glyph: '✦', color: 'conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)' }
      : FRUITS[cell.fruit];
    b.append(el(`<span class="fruit" style="background:${fruit.color}">${fruit.glyph}</span>`));
  }
  const badge = cell.special === 'lineH' ? '↔' : cell.special === 'lineV' ? '↕' : cell.special === 'bomb' ? '✸' : '';
  if (badge) b.append(el(`<span class="badge">${badge}</span>`));
  if (cell.ice > 0) b.append(el(`<span class="layers">G${cell.ice}</span>`));
  else if (cell.gum > 0) b.append(el(`<span class="layers">C${cell.gum}</span>`));
  return b;
}
function renderCell(x, y) {
  const b = el('<button class="cell" aria-label="Casa ' + (x + 1) + ', ' + (y + 1) + '"></button>');
  paintCell(b, x, y);
  // Arrasto imediato: fruta segue o dedo (transform GPU via rAF) e a troca
  // dispara ja no pointermove ao passar de 12px, sem esperar soltar.
  let drag = null;
  const resetDrag = () => {
    if (!drag) return;
    if (drag.raf) cancelAnimationFrame(drag.raf);
    const f = b.querySelector('.fruit'); if (f) f.style.transform = '';
    if (drag.neighbor) { const nf = drag.neighbor.querySelector('.fruit'); if (nf) nf.style.transform = ''; drag.neighbor.classList.remove('drag-neighbor'); }
    b.classList.remove('dragging');
    drag = null;
  };
  b.addEventListener('pointerdown', (e) => {
    if (!game || game.busy || game.finished) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, raf: 0, done: false, neighbor: null, size: b.offsetWidth || 44, tapOnly: game.armedPower !== null };
    try { b.setPointerCapture(e.pointerId); } catch {}
    if (!drag.tapOnly) { b.classList.add('dragging'); const f = b.querySelector('.fruit'); if (f) f.style.transform = 'translate3d(0,0,0) scale(1.12)'; }
  });
  b.addEventListener('pointermove', (e) => {
    if (!drag || drag.done || drag.tapOnly || e.pointerId !== drag.id) return;
    let dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) >= Math.abs(dy)) dy = 0; else dx = 0;
    const lim = drag.size;
    dx = Math.max(-lim, Math.min(lim, dx)); dy = Math.max(-lim, Math.min(lim, dy));
    drag.dx = dx; drag.dy = dy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= 12) {
      const dir = dx ? { x: Math.sign(dx), y: 0 } : { x: 0, y: dy < 0 ? 1 : -1 };
      const tx = x + dir.x, ty = y + dir.y;
      if (inside(tx, ty)) { drag.done = true; resetDrag(); trySwap({ x, y }, { x: tx, y: ty }); return; }
    }
    if (!drag.raf) drag.raf = requestAnimationFrame(() => {
      if (!drag) return; drag.raf = 0;
      const f = b.querySelector('.fruit');
      if (f) f.style.transform = 'translate3d(' + drag.dx + 'px,' + drag.dy + 'px,0) scale(1.12)';
      const dir = drag.dx ? { x: Math.sign(drag.dx), y: 0 } : drag.dy ? { x: 0, y: drag.dy < 0 ? 1 : -1 } : null;
      const board = b.parentElement;
      const nb = dir && board && inside(x + dir.x, y + dir.y) ? board.children[(H - 1 - (y + dir.y)) * W + (x + dir.x)] : null;
      if (drag.neighbor && drag.neighbor !== nb) { const nf = drag.neighbor.querySelector('.fruit'); if (nf) nf.style.transform = ''; drag.neighbor.classList.remove('drag-neighbor'); }
      drag.neighbor = nb || null;
      if (nb) { nb.classList.add('drag-neighbor'); const nf = nb.querySelector('.fruit'); if (nf) nf.style.transform = 'translate3d(' + (-drag.dx * 0.85) + 'px,' + (-drag.dy * 0.85) + 'px,0)'; }
    });
  }, { passive: true });
  b.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dist = Math.hypot(e.clientX - drag.x, e.clientY - drag.y), done = drag.done;
    resetDrag();
    if (!done && dist < 12) tapCell(x, y);
  });
  b.addEventListener('pointercancel', resetDrag);
  b.addEventListener('click', (e) => { if (e.detail === 0) tapCell(x, y); });
  return b;
}

function tapCell(x, y) {
  if (!game || game.busy || game.finished) return;
  if (game.armedPower !== null) { useArmedPower(x, y); return; }
  if (game.selected && Math.abs(game.selected.x - x) + Math.abs(game.selected.y - y) === 1) {
    trySwap(game.selected, { x, y }); return;
  }
  game.selected = { x, y };
  // Selecao sem re-render: so alterna a classe nas celulas envolvidas.
  if (boardCache && boardCache.children.length === W * H) {
    boardCache.querySelectorAll('.cell.selected').forEach((c) => { c.classList.remove('selected'); if (c.dataset.sig) c.dataset.sig = c.dataset.sig.replace(/\|1$/, '|0'); });
    const cellEl = boardCache.children[(H - 1 - y) * W + x];
    cellEl.classList.add('selected');
    if (cellEl.dataset.sig) cellEl.dataset.sig = cellEl.dataset.sig.replace(/\|0$/, '|1');
    const msgEl = document.querySelector('.message');
    if (msgEl) msgEl.textContent = 'Toque numa fruta vizinha para trocar.';
  } else renderGame('Toque numa fruta vizinha para trocar.');
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
async function trySwap(a, b) {
  if (!game || game.busy || game.finished || !inside(b.x, b.y)) return;
  if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) !== 1) return;
  game.busy = true; game.selected = null; game.lastSwap = b;
  swapCells(game.cells, a, b); renderGame(''); await sleep(105);
  const ca = game.cells[a.x][a.y], cb = game.cells[b.x][b.y];
  const rainbow = ca.special === 'rainbow' || cb.special === 'rainbow';
  const bothSpecial = ca.special && cb.special;
  if (rainbow || bothSpecial) {
    game.moves--;
    const clear = new Set();
    if (ca.special === 'rainbow' && cb.special === 'rainbow') {
      for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) clear.add(key(x, y));
    } else if (rainbow) {
      const rainbowPos = ca.special === 'rainbow' ? a : b;
      const target = ca.special === 'rainbow' ? cb.fruit : ca.fruit;
      clear.add(key(rainbowPos.x, rainbowPos.y));
      for (let x = 0; x < W; x++) for (let y = 0; y < H; y++)
        if (game.cells[x][y].fruit === target) clear.add(key(x, y));
    } else { expandSpecial(a, clear, true); expandSpecial(b, clear, true); }
    await clearAndCascade(clear, 1);
  } else if (findMatches(game.cells).length > 0) {
    game.moves--; await resolveMatches(1);
  } else {
    swapCells(game.cells, a, b); renderGame('Essa troca não forma combinação.'); await sleep(105);
  }
  game.busy = false; afterTurn();
}

function expandSpecial(p, clear, combo) {
  const cell = game.cells[p.x][p.y];
  if (cell.special === 'lineH') {
    for (let x = 0; x < W; x++) clear.add(key(x, p.y));
    if (combo) for (let y = 0; y < H; y++) clear.add(key(p.x, y));
  } else if (cell.special === 'lineV') {
    for (let y = 0; y < H; y++) clear.add(key(p.x, y));
    if (combo) for (let x = 0; x < W; x++) clear.add(key(x, p.y));
  } else if (cell.special === 'bomb') {
    const r = combo ? 2 : 1;
    for (let x = p.x - r; x <= p.x + r; x++) for (let y = p.y - r; y <= p.y + r; y++)
      if (inside(x, y)) clear.add(key(x, y));
  } else clear.add(key(p.x, p.y));
}
function expandTriggered(clear) {
  const queue = [...clear], processed = new Set();
  while (queue.length) {
    const k = queue.shift(); if (processed.has(k)) continue; processed.add(k);
    const before = clear.size; expandSpecial(parseKey(k), clear, false);
    if (clear.size > before) for (const added of clear) if (!processed.has(added)) queue.push(added);
  }
}
async function resolveMatches(cascade) {
  while (true) {
    const groups = findMatches(game.cells);
    if (!groups.length) return;
    const clear = new Set();
    for (const g of groups) for (const p of g.cells) clear.add(key(p.x, p.y));
    let createAt = null, createType = null, createFruit = -1;
    const counts = {};
    for (const k of clear) counts[k] = (counts[k] || 0) + 1;
    for (const g of groups) if (g.cells.length >= 5) {
      createAt = pickCreate(g); createType = 'rainbow'; createFruit = -1; break;
    }
    if (!createType) for (const k of Object.keys(counts)) if (counts[k] >= 2) {
      createAt = parseKey(k); createType = 'bomb'; createFruit = game.cells[createAt.x][createAt.y].fruit; break;
    }
    if (!createType) for (const g of groups) if (g.cells.length === 4) {
      createAt = pickCreate(g); createType = g.horizontal ? 'lineH' : 'lineV'; createFruit = g.fruit; break;
    }
    if (createAt) clear.delete(key(createAt.x, createAt.y));
    expandTriggered(clear);
    if (createAt) clear.delete(key(createAt.x, createAt.y));
    await clearCells(clear, cascade);
    let message = '';
    if (createAt) {
      const cell = game.cells[createAt.x][createAt.y];
      cell.fruit = createFruit; cell.special = createType;
      message = createType === 'rainbow' ? 'Fruta arco-íris criada!' :
        createType === 'bomb' ? 'Bomba de pomar criada!' : 'Fruta listrada criada!';
    }
    gravityAndRefill(); renderGame(message); await sleep(140);
    cascade++;
  }
}
function pickCreate(group) {
  if (game.lastSwap && group.cells.some(p => p.x === game.lastSwap.x && p.y === game.lastSwap.y)) return game.lastSwap;
  return group.cells[Math.floor(group.cells.length / 2)];
}
async function clearAndCascade(clear, cascade) {
  expandTriggered(clear); await clearCells(clear, cascade);
  gravityAndRefill(); renderGame('Explosão!'); await sleep(140);
  await resolveMatches(cascade + 1);
}
async function clearCells(clear, cascade) {
  await sleep(90);
  const damaged = new Set();
  for (const k of clear) {
    const p = parseKey(k), cell = game.cells[p.x][p.y];
    if (cell.fruit >= 0) game.collected[cell.fruit]++;
    game.score += 60 * cascade; damaged.add(k);
    for (const d of [{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}])
      if (inside(p.x + d.x, p.y + d.y)) damaged.add(key(p.x + d.x, p.y + d.y));
    cell.fruit = -1; cell.special = null;
  }
  for (const k of damaged) {
    const p = parseKey(k), cell = game.cells[p.x][p.y];
    if (cell.ice > 0) { cell.ice--; game.iceBroken++; game.score += 40; }
    else if (cell.gum > 0) { cell.gum--; game.gumCleared++; game.score += 40; }
  }
  renderGame('');
}
function gravityAndRefill() {
  for (let x = 0; x < W; x++) {
    let write = 0;
    for (let y = 0; y < H; y++) {
      const cell = game.cells[x][y];
      if (cell.fruit < 0 && cell.special !== 'rainbow') continue;
      if (write !== y) {
        game.cells[x][write].fruit = cell.fruit;
        game.cells[x][write].special = cell.special;
        cell.fruit = -1; cell.special = null;
      }
      write++;
    }
    for (let y = write; y < H; y++) {
      game.cells[x][y].fruit = randomFruit(game.level.kinds);
      game.cells[x][y].special = null;
    }
  }
}

function usePower(i) {
  if (!game || game.busy || game.finished || save.inventory[i] <= 0) return;
  save.inventory[i]--; persist();
  if (i === 0 || i === 3) {
    game.armedPower = i;
    renderGame(i === 0 ? 'Toque numa casa para martelar.' : 'Toque no centro da explosão.');
  } else if (i === 1) { shuffleBoard(); renderGame('Tabuleiro embaralhado!'); }
  else { game.moves += 5; renderGame('+5 movimentos!'); }
}
async function useArmedPower(x, y) {
  const power = game.armedPower; game.armedPower = null; game.busy = true;
  const clear = new Set();
  if (power === 3) {
    for (let cx = x - 1; cx <= x + 1; cx++) for (let cy = y - 1; cy <= y + 1; cy++)
      if (inside(cx, cy)) clear.add(key(cx, cy));
  } else clear.add(key(x, y));
  await clearAndCascade(clear, 1);
  game.busy = false; afterTurn();
}
function shuffleBoard() {
  const fruits = [];
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++)
    if (game.cells[x][y].special !== 'rainbow') fruits.push(game.cells[x][y].fruit);
  for (let attempt = 0; attempt < 200; attempt++) {
    shuffle(fruits); let i = 0;
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++)
      if (game.cells[x][y].special !== 'rainbow') game.cells[x][y].fruit = fruits[i++];
    if (!findMatches(game.cells).length && hasPossibleMove(game.cells)) return;
  }
}

function afterTurn() {
  if (objectivesComplete()) {
    game.score += Math.max(0, game.moves) * 100; game.finished = true;
    const stars = game.score >= game.level.star3 ? 3 : game.score >= game.level.star2 ? 2 : 1;
    game.coinsEarned = 30 + stars * 20 + game.moves * 2;
    save.coins += game.coinsEarned;
    const idx = game.index - 1;
    save.stars[idx] = Math.max(save.stars[idx], stars);
    save.best[idx] = Math.max(save.best[idx], game.score);
    save.highestUnlocked = Math.max(save.highestUnlocked, Math.min(game.index + 1, LEVELS.length));
    if (game.index <= 4) save.inventory[game.index - 1]++;
    persist(); showWin(stars); return;
  }
  if (game.moves <= 0) { game.finished = true; showLose(); return; }
  if (!hasPossibleMove(game.cells)) { shuffleBoard(); renderGame('Sem movimentos possíveis: embaralhando grátis.'); return; }
  renderGame('');
}

function showWin(stars) {
  const score = game.score, coins = game.coinsEarned, index = game.index;
  app.innerHTML = '';
  app.append(el('<h1>Você venceu! 🎉</h1>'));
  app.append(el(`<div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>`));
  app.append(el(`<p class="stats">Pontos: ${score}<br>Moedas ganhas: ${coins}<br>Saldo: ${save.coins}</p>`));
  if (index < LEVELS.length) app.append(button('Próxima fase', 'green', () => startLevel(index + 1)));
  const message = el('<div class="message" role="status"></div>');
  app.append(button('Dobrar moedas (anúncio)', 'purple', () => {
    message.textContent = 'Anúncio indisponível na versão web. Nenhum ID real está configurado.';
  }));
  app.append(button('Menu', 'blue', showMenu)); app.append(message); app.append(footer());
}
function showLose() {
  const index = game.index;
  app.innerHTML = '';
  app.append(el('<h1>Quase lá!</h1>'));
  app.append(el('<p class="subtitle">Os movimentos acabaram. Tente de novo ou continue de onde parou.</p>'));
  const message = el('<div class="message" role="status"></div>');
  app.append(button('Continuar +5 (anúncio)', 'purple', () => {
    message.textContent = 'Anúncio indisponível na versão web. Nenhum ID real está configurado.';
  }));
  if (save.inventory[2] > 0) app.append(button(`Continuar +5 (inventário x${save.inventory[2]})`, 'green', () => {
    save.inventory[2]--; persist(); game.moves += 5; game.finished = false; renderGame('+5 movimentos!');
  }));
  app.append(button('Tentar de novo', '', () => startLevel(index)));
  app.append(button('Menu', 'blue', showMenu)); app.append(message); app.append(footer());
}

showMenu();

/* iPhone/PWA: gesto preso ao tabuleiro, sem rolagem/bounce/zoom da página. */
(() => {
  const scrollable = '.screen, .modal, .modal-card, .dialog, .sheet, textarea, input, select';
  let activePointer = null;
  const lock = () => { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); };
  window.addEventListener('scroll', lock, { passive: true });
  window.addEventListener('resize', lock, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(lock, 50), { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', lock, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!(e.target instanceof Element) || !e.target.closest(scrollable)) e.preventDefault();
  }, { passive: false });
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(type =>
    document.addEventListener(type, e => e.preventDefault(), { passive: false }));
  document.addEventListener('contextmenu', e => {
    if (e.target instanceof Element && e.target.closest('.board')) e.preventDefault();
  });
  document.addEventListener('dblclick', e => {
    if (e.target instanceof Element && e.target.closest('.board')) e.preventDefault();
  });
  document.addEventListener('pointerdown', e => {
    const cell = e.target instanceof Element ? e.target.closest('.board .cell') : null;
    if (!cell) return;
    if (activePointer !== null && e.pointerId !== activePointer) {
      e.preventDefault(); e.stopPropagation(); return;
    }
    activePointer = e.pointerId;
    e.preventDefault();
    try { cell.setPointerCapture(e.pointerId); } catch (_) {}
  }, true);
  const release = e => { if (e.pointerId === activePointer) activePointer = null; };
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);
  /* Anti-duplicação: um HUD/tabuleiro/poderes/cena e um selo por célula. */
  let queued = false;
  const dedupe = () => {
    queued = false;
    ['.scene', '#app > .hud', '#app > .board', '#app > .powers'].forEach(sel =>
      document.querySelectorAll(sel).forEach((el, i) => { if (i > 0) el.remove(); }));
    document.querySelectorAll('.board .cell').forEach(cell =>
      cell.querySelectorAll('.badge').forEach((badge, i) => { if (i > 0) badge.remove(); }));
    document.querySelectorAll('.board img').forEach(img => { img.draggable = false; });
  };
  new MutationObserver(() => {
    if (!queued) { queued = true; requestAnimationFrame(dedupe); }
  }).observe(document.body, { childList: true, subtree: true });
  lock();
})();
