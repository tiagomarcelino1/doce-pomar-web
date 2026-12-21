'use strict';
/* Doce Pomar v13 — poderes de combinação (match) + Chuva de poder (fase 10+).
   Carrega DEPOIS de app.js e substitui as funções globais de tabuleiro,
   reaproveitando HUD, obstáculos, máquina de chiclete, save e mapa do núcleo.
   Peça especial: cell.sp = 'line-h' | 'line-v' | 'bomb' | 'rainbow'.
   A arco-íris usa cell.f = 6 (fora das 6 frutas) e nunca entra em match comum.

   Regras:
   - 4 em linha  -> fruta listrada (limpa a linha se o match foi horizontal,
                    limpa a coluna se foi vertical).
   - L / T / +   -> bomba de área (explode 3x3 no cruzamento).
   - 5 em linha  -> arco-íris (trocar com uma fruta limpa todas daquela fruta;
                    tocar duas vezes limpa a fruta mais comum do tabuleiro).
   - Combinar especiais arrastando um sobre o outro explode os dois:
     listrado+listrado = cruz linha+coluna; listrado+bomba = 3 linhas + 3 colunas;
     bomba+bomba = área 5x5; arco-íris+listrado/bomba = todas as frutas daquela
     cor viram aquele poder e disparam; arco-íris+arco-íris = tabuleiro todo.
   - Especial atingido por match ou por explosão dispara em cadeia.
   - Tocar num especial selecionado de novo ativa ele sozinho (gasta 1 jogada). */

const POWER_LABEL = {
  'line-h': 'Listrado ↔ limpa a linha',
  'line-v': 'Listrado ↕ limpa a coluna',
  bomb: 'Bomba 💣 explode 3×3',
  rainbow: 'Arco-íris 🌈 limpa uma fruta inteira',
};
const POWER_ICON = { 'line-h': '↔', 'line-v': '↕', bomb: '💣', rainbow: '🌈' };
const POWER_BONUS = { 'line-h': 150, 'line-v': 150, bomb: 250, rainbow: 500 };
const RAINBOW_F = 6;
const POWER_RAIN_FROM = 10;

/* ---------- análise de combinações ---------- */
function analyzeMatches(board) {
  const ok = (c) => c && c.f >= 0 && c.f < RAINBOW_F && !c.obs && !c.machine;
  const runs = [];
  for (let r = 0; r < ROWS; r++) {
    let start = 0;
    for (let c = 1; c <= COLS; c++) {
      const cur = c < COLS ? board[r * COLS + c] : null;
      const first = board[r * COLS + start];
      if (!ok(cur) || !ok(first) || cur.f !== first.f) {
        if (ok(first) && c - start >= 3)
          runs.push({ dir: 'h', f: first.f, cells: Array.from({ length: c - start }, (_, k) => r * COLS + start + k) });
        start = c;
      }
    }
  }
  for (let c = 0; c < COLS; c++) {
    let start = 0;
    for (let r = 1; r <= ROWS; r++) {
      const cur = r < ROWS ? board[r * COLS + c] : null;
      const first = board[start * COLS + c];
      if (!ok(cur) || !ok(first) || cur.f !== first.f) {
        if (ok(first) && r - start >= 3)
          runs.push({ dir: 'v', f: first.f, cells: Array.from({ length: r - start }, (_, k) => (start + k) * COLS + c) });
        start = r;
      }
    }
  }
  return runs;
}
findMatches = function (board) {
  const set = new Set();
  for (const run of analyzeMatches(board)) for (const i of run.cells) set.add(i);
  return set;
};

/* Decide quais poderes nascem de um conjunto de matches.
   preferred = casas da jogada (o poder nasce onde o jogador mexeu). */
function planCreations(runs, preferred = []) {
  const creations = new Map();
  const consumed = new Set();
  const byCell = new Map();
  runs.forEach((run, ri) => {
    for (const i of run.cells) {
      if (!byCell.has(i)) byCell.set(i, []);
      byCell.get(i).push(ri);
    }
  });
  // L / T / + : cruzamento de linha com coluna vira bomba no cruzamento.
  for (const [i, ris] of byCell) {
    const dirs = new Set(ris.map((ri) => runs[ri].dir));
    if (dirs.has('h') && dirs.has('v')) {
      creations.set(i, { kind: 'bomb', f: runs[ris[0]].f });
      ris.forEach((ri) => consumed.add(ri));
    }
  }
  runs.forEach((run, ri) => {
    if (consumed.has(ri) || run.cells.length < 4) return;
    const kind = run.cells.length >= 5 ? 'rainbow' : run.dir === 'h' ? 'line-h' : 'line-v';
    const at = preferred.find((p) => run.cells.includes(p)) ?? run.cells[Math.floor(run.cells.length / 2)];
    const old = creations.get(at);
    const rank = { rainbow: 3, bomb: 2, 'line-h': 1, 'line-v': 1 };
    if (!old || rank[kind] > rank[old.kind]) creations.set(at, { kind, f: run.f });
  });
  return creations;
}

/* ---------- alcance de cada poder ---------- */
const rowCells = (r, board = G.board) =>
  Array.from({ length: COLS }, (_, c) => r * COLS + c).filter((i) => movable(board[i]));
const colCells = (c, board = G.board) =>
  Array.from({ length: ROWS }, (_, r) => r * COLS + c).filter((i) => movable(board[i]));
function areaCells(center, rad, board = G.board) {
  const r0 = Math.floor(center / COLS), c0 = center % COLS, out = [];
  for (let r = Math.max(0, r0 - rad); r <= Math.min(ROWS - 1, r0 + rad); r++)
    for (let c = Math.max(0, c0 - rad); c <= Math.min(COLS - 1, c0 + rad); c++) {
      const i = r * COLS + c;
      if (movable(board[i])) out.push(i);
    }
  return out;
}
function mostCommonFruit(board = G.board) {
  const counts = new Array(RAINBOW_F).fill(0);
  for (const c of board) if (movable(c) && c.f < RAINBOW_F) counts[c.f]++;
  return counts.indexOf(Math.max(...counts));
}
function specialCells(i, kind, board = G.board) {
  const r = Math.floor(i / COLS), c = i % COLS;
  if (kind === 'line-h') return rowCells(r, board);
  if (kind === 'line-v') return colCells(c, board);
  if (kind === 'bomb' || kind === 'bomb-big') return areaCells(i, kind === 'bomb-big' ? 2 : 1, board);
  if (kind === 'rainbow') {
    const f = mostCommonFruit(board);
    const out = board.map((cell, j) => (movable(cell) && cell.f === f ? j : -1)).filter((j) => j >= 0);
    if (movable(board[i]) && !out.includes(i)) out.push(i);
    return out;
  }
  return [i];
}

/* Expande um conjunto inicial disparando em cadeia todo especial atingido.
   protectedSet = casas onde um poder novo nasce (não são limpas, mas um
   especial antigo que estava ali ainda dispara). forced = efeitos extras
   (combinação arco-íris + listrado/bomba, cruz, etc.). */
function expandSpecials(seed, protectedSet = new Set(), forced = []) {
  const set = new Set();
  const effects = [];
  const queue = [];
  const add = (j) => {
    if (movable(G.board[j]) && !protectedSet.has(j) && !set.has(j)) { set.add(j); queue.push(j); }
  };
  for (const i of seed) { add(i); if (protectedSet.has(i)) queue.push(i); }
  const fire = (at, kind) => { effects.push({ at, kind }); for (const j of specialCells(at, kind)) add(j); };
  for (const fx of forced) fire(fx.at, fx.kind);
  const fired = new Set();
  while (queue.length) {
    const i = queue.shift();
    const sp = G.board[i] && G.board[i].sp;
    if (sp && !fired.has(i)) { fired.add(i); fire(i, sp); }
  }
  return { set, effects };
}

/* Combinação de dois especiais (ou arco-íris + fruta) ao trocar de lugar.
   Chamado DEPOIS da troca; b é a casa de destino. */
function comboPlan(a, b) {
  const ca = G.board[a], cb = G.board[b];
  const kinds = [ca.sp, cb.sp];
  const allMovable = G.board.map((c, i) => (movable(c) ? i : -1)).filter((i) => i >= 0);
  if (kinds[0] === 'rainbow' && kinds[1] === 'rainbow')
    return { seed: allMovable, forced: [{ at: b, kind: 'rainbow' }], label: '🌈🌈 TEMPESTADE ARCO-ÍRIS!', bonus: 3000 };
  if (kinds.includes('rainbow')) {
    const otherIdx = kinds[0] === 'rainbow' ? b : a;
    const other = G.board[otherIdx];
    const targets = allMovable.filter((i) => G.board[i].f === other.f);
    if (other.sp === 'line-h' || other.sp === 'line-v' || other.sp === 'bomb')
      return {
        seed: [...targets, a, b],
        forced: targets.map((at) => ({ at, kind: other.sp })),
        label: other.sp === 'bomb' ? '🌈💣 CHUVA DE BOMBAS!' : '🌈↔ RAJADA LISTRADA!',
        bonus: 1500,
      };
    return { seed: [...targets, a, b], forced: [{ at: kinds[0] === 'rainbow' ? a : b, kind: 'rainbow' }], label: '🌈 ARCO-ÍRIS!', bonus: 800 };
  }
  const r = Math.floor(b / COLS), c = b % COLS;
  if (kinds.includes('bomb') && (kinds.includes('line-h') || kinds.includes('line-v'))) {
    const seed = new Set([a, b]);
    const forced = [];
    for (const rr of [r - 1, r, r + 1]) if (rr >= 0 && rr < ROWS) { rowCells(rr).forEach((i) => seed.add(i)); forced.push({ at: rr * COLS + c, kind: 'line-h' }); }
    for (const cc of [c - 1, c, c + 1]) if (cc >= 0 && cc < COLS) { colCells(cc).forEach((i) => seed.add(i)); forced.push({ at: r * COLS + cc, kind: 'line-v' }); }
    return { seed: [...seed], forced, label: '💣↔ EXPLOSÃO EM CRUZ GIGANTE!', bonus: 1200 };
  }
  if (kinds[0] === 'bomb' && kinds[1] === 'bomb')
    return { seed: [...areaCells(b, 2), a], forced: [{ at: b, kind: 'bomb-big' }], label: '💣💣 MEGA BOMBA 5×5!', bonus: 1000 };
  // listrado + listrado: cruz linha + coluna, qualquer que seja a orientação.
  return {
    seed: [...rowCells(r), ...colCells(c), a],
    forced: [{ at: b, kind: 'line-h' }, { at: b, kind: 'line-v' }],
    label: '↔↕ CRUZ LISTRADA!', bonus: 600,
  };
}
const isComboSwap = (a, b) => {
  const ca = G.board[a], cb = G.board[b];
  return !!ca && !!cb && movable(ca) && movable(cb) &&
    (ca.sp === 'rainbow' || cb.sp === 'rainbow' || (!!ca.sp && !!cb.sp));
};
const cellsAdjacent = (a, b) =>
  Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS)) + Math.abs((a % COLS) - (b % COLS)) === 1;

/* ---------- efeitos visuais no tabuleiro ---------- */
function fxLayer() {
  let layer = document.getElementById('fxLayer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'fxLayer';
    layer.setAttribute('aria-hidden', 'true');
    document.getElementById('board').appendChild(layer);
  }
  return layer;
}
function showPowerEffects(effects) {
  if (!effects.length) return;
  const layer = fxLayer();
  for (const fx of effects.slice(0, 18)) {
    const r = Math.floor(fx.at / COLS), c = fx.at % COLS;
    const d = document.createElement('div');
    if (fx.kind === 'line-h') { d.className = 'fx-beam fx-h'; d.style.top = ((r + 0.5) / ROWS) * 100 + '%'; }
    else if (fx.kind === 'line-v') { d.className = 'fx-beam fx-v'; d.style.left = ((c + 0.5) / COLS) * 100 + '%'; }
    else if (fx.kind === 'rainbow') d.className = 'fx-flash';
    else {
      d.className = 'fx-blast' + (fx.kind === 'bomb-big' ? ' fx-blast-big' : '');
      d.style.left = ((c + 0.5) / COLS) * 100 + '%';
      d.style.top = ((r + 0.5) / ROWS) * 100 + '%';
    }
    layer.appendChild(d);
    setTimeout(() => d.remove(), 700);
  }
  if (navigator.vibrate) navigator.vibrate(effects.some((e) => e.kind.includes('bomb')) ? [40, 30, 70] : 35);
}

/* ---------- renderização com especiais ---------- */
renderCell = function (i) {
  const cell = G.board[i], el = cellEls[i];
  const sel = G.selected === i, hint = !!(G.hintPair && G.hintPair.includes(i));
  const sig = [cell.f, cell.sp || '', cell.obs, cell.layer, cell.grass, cell.machine, sel ? 1 : 0, hint ? 1 : 0].join('|');
  if (cellSig[i] === sig) return;
  cellSig[i] = sig;
  el.className = 'cell' + (cell.obs ? ' locked' : '') + (sel ? ' selected' : '') + (hint ? ' hint' : '') + (cell.sp ? ' sp sp-' + cell.sp : '');
  let html = '';
  if (cell.grass) html += '<span class="grass" aria-hidden="true"></span>' + (cell.grass > 1 ? '<b class="grass-badge">' + cell.grass + '</b>' : '');
  if (cell.f === RAINBOW_F) html += '<span class="fruit rainbow-fruit">🌈</span>';
  else if (cell.f >= 0) html += '<span class="fruit">' + FRUIT_SVG[cell.f] + '</span>';
  if (cell.sp) html += '<span class="power-badge" aria-hidden="true">' + POWER_ICON[cell.sp] + '</span>';
  if (cell.machine) html += '<span class="machine" aria-hidden="true"><i>🍬</i><small>MÁQUINA</small></span><b class="badge machine-badge" title="Resistência da máquina">' + cell.machine + '</b>';
  else if (cell.obs) html += '<span class="obstacle obs-' + cell.obs + '" aria-hidden="true"><i>' + OBS_LABEL[cell.obs][0] + '</i></span>' +
    (cell.layer > 1 ? '<b class="badge">' + cell.layer + '</b>' : '');
  el.innerHTML = html;
  el.setAttribute('aria-label',
    (cell.sp ? POWER_LABEL[cell.sp] + (cell.f >= 0 && cell.f < RAINBOW_F ? ' de ' + FRUITS[cell.f].name : '')
             : cell.f >= 0 ? FRUITS[cell.f].name : 'Vazio') +
    (cell.obs ? ' travado por ' + OBS_LABEL[cell.obs][1].toLowerCase() + ', ' + cell.layer + ' camada(s)' : '') +
    (cell.grass ? ', sobre capim' : ''));
};

/* ---------- gravidade / embaralhar levando o especial junto ---------- */
gravity = function () {
  for (let c = 0; c < COLS; c++) {
    let write = ROWS - 1;
    for (let r = ROWS - 1; r >= 0; r--) {
      const i = r * COLS + c, cell = G.board[i];
      if (cell.obs || cell.machine) { write = r - 1; continue; }
      if (cell.f >= 0) {
        if (write !== r) {
          const target = G.board[write * COLS + c];
          target.f = cell.f; target.sp = cell.sp || null;
          cell.f = -1; cell.sp = null;
          cellSig[write * COLS + c] = ''; cellSig[i] = '';
        }
        write--;
      }
    }
    for (let r = write; r >= 0; r--) {
      const cell = G.board[r * COLS + c];
      if (!cell.obs && !cell.machine && cell.f < 0) {
        cell.f = weightedFruit(G.cfg); cell.sp = null; cellSig[r * COLS + c] = '';
      }
    }
  }
};
findMove = function (board) {
  for (let i = 0; i < board.length; i++) {
    for (const j of [i + 1, i + COLS]) {
      if (j >= board.length) continue;
      if (j === i + 1 && Math.floor(j / COLS) !== Math.floor(i / COLS)) continue;
      const a = board[i], b = board[j];
      if (!movable(a) || !movable(b)) continue;
      if (a.sp === 'rainbow' || b.sp === 'rainbow' || (a.sp && b.sp)) return [i, j];
      [a.f, b.f] = [b.f, a.f]; [a.sp, b.sp] = [b.sp, a.sp];
      const hit = findMatches(board).size > 0;
      [a.f, b.f] = [b.f, a.f]; [a.sp, b.sp] = [b.sp, a.sp];
      if (hit) return [i, j];
    }
  }
  return null;
};
ensureMove = function () {
  if (findMove(G.board)) return;
  if (G.board.some((c) => movable(c) && c.sp)) return; // especial sempre é jogada (toque duplo)
  const free = G.board.map((c, i) => (movable(c) ? i : -1)).filter((i) => i >= 0);
  for (let attempt = 0; attempt < 200; attempt++) {
    const pieces = free.map((i) => ({ f: G.board[i].f, sp: G.board[i].sp || null }));
    for (let k = pieces.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [pieces[k], pieces[j]] = [pieces[j], pieces[k]];
    }
    free.forEach((i, k) => { G.board[i].f = pieces[k].f; G.board[i].sp = pieces[k].sp; cellSig[i] = ''; });
    if (!findMatches(G.board).size && findMove(G.board)) break;
  }
  renderBoard();
  toast('🔀 Sem jogadas: tabuleiro embaralhado!');
};

/* ---------- limpar, criar poderes e cascatas ---------- */
clearCells = async function (set, cascade = 1, opts = {}) {
  const creations = opts.creations || new Map();
  if (!set.size && !creations.size) return;
  showPowerEffects(opts.effects || []);
  damageNeighbors(new Set([...set, ...creations.keys()]));
  let gained = opts.bonus || 0, picked = 0;
  for (const i of set) {
    const c = G.board[i];
    if (c.f === G.cfg.target) picked++;
    if (c.grass > 0) c.grass--;
    gained += 120 * cascade + (c.sp ? POWER_BONUS[c.sp] : 0);
  }
  for (const [i, cr] of creations) {
    if (G.board[i].grass > 0) G.board[i].grass--;
    gained += POWER_BONUS[cr.kind] + 50;
  }
  G.score += gained;
  G.harvest += picked;
  renderBoard();
  for (const i of set) cellEls[i].classList.add('clearing');
  floatScore('+' + fmt(gained));
  if (opts.label) toast(opts.label);
  await sleep((opts.effects || []).length ? 440 : 300);
  for (const i of set) { G.board[i].f = -1; G.board[i].sp = null; cellSig[i] = ''; }
  for (const [i, cr] of creations) {
    G.board[i].sp = cr.kind;
    G.board[i].f = cr.kind === 'rainbow' ? RAINBOW_F : cr.f;
    cellSig[i] = '';
  }
  renderBoard();
  if (creations.size) {
    for (const [i, cr] of creations) {
      cellEls[i].classList.add('power-born');
      floatScore(POWER_ICON[cr.kind] + ' ' + POWER_LABEL[cr.kind]);
    }
    await sleep(320);
  }
  gravity();
  renderBoard();
  updateHUD();
  await sleep(240);
};
resolveBoard = async function (preferred = []) {
  let cascade = 1;
  for (;;) {
    const runs = analyzeMatches(G.board);
    if (!runs.length) break;
    const creations = planCreations(runs, preferred);
    const matched = new Set(runs.flatMap((run) => run.cells));
    const seed = [...matched].filter((i) => !creations.has(i));
    const { set, effects } = expandSpecials(seed, new Set(creations.keys()));
    // especial antigo na casa onde o poder novo nasce também dispara:
    const extra = expandSpecials([...creations.keys()], new Set(creations.keys()));
    for (const i of extra.set) set.add(i);
    await clearCells(set, cascade, { creations, effects: [...effects, ...extra.effects] });
    preferred = [];
    cascade++;
  }
  return cascade - 1;
};

/* ---------- jogadas ---------- */
function swapPieces(a, b) {
  const ca = G.board[a], cb = G.board[b];
  [ca.f, cb.f] = [cb.f, ca.f];
  [ca.sp, cb.sp] = [cb.sp || null, ca.sp || null];
  cellSig[a] = ''; cellSig[b] = '';
}
async function finishMove() {
  if (checkEnd()) return; machineTick();
  ensureMove();
  renderBoard();
  updateHUD();
  checkEnd();
}
trySwap = async function (a, b) {
  if (G.busy || G.over) return;
  G.busy = true;
  G.selected = -1; G.hintPair = null;
  const combo = isComboSwap(a, b);
  swapPieces(a, b);
  renderBoard();
  await sleep(180);
  if (combo) {
    G.movesLeft--;
    const plan = comboPlan(a, b);
    const { set, effects } = expandSpecials(plan.seed, new Set(), plan.forced);
    await clearCells(set, 1, { effects, label: plan.label, bonus: plan.bonus });
    await resolveBoard();
  } else if (findMatches(G.board).size) {
    G.movesLeft--;
    await resolveBoard([b, a]);
  } else {
    swapPieces(a, b);
    renderBoard();
    const sp = G.board[a].sp || G.board[b].sp;
    if (sp && sp !== 'rainbow') toast(POWER_ICON[sp] + ' Combine o especial ou toque nele duas vezes para ativar.');
    await sleep(180);
    G.busy = false;
    updateHUD();
    return;
  }
  await finishMove();
  G.busy = false;
};
async function activateSpecial(i) {
  if (G.busy || G.over || !G.board[i].sp) return;
  const kind = G.board[i].sp;
  G.busy = true;
  G.selected = -1; G.hintPair = null;
  G.movesLeft--;
  const { set, effects } = expandSpecials([i]);
  await clearCells(set, 1, { effects, label: POWER_ICON[kind] + ' ' + POWER_LABEL[kind] + '!' });
  await resolveBoard();
  await finishMove();
  G.busy = false;
}
handleTap = function (i) {
  if (G.busy || G.over || !movable(G.board[i])) return;
  if (G.selected === i) {
    if (G.board[i].sp) { activateSpecial(i); return; }
    G.selected = -1; renderBoard(); return;
  }
  if (G.selected >= 0 && cellsAdjacent(G.selected, i)) { trySwap(G.selected, i); return; }
  G.selected = i;
  G.hintPair = null;
  renderBoard();
  const sp = G.board[i].sp;
  if (sp) toast(POWER_ICON[sp] + ' ' + POWER_LABEL[sp] + '. Toque de novo para ativar ou arraste sobre outra peça.');
};
showHint = function () {
  if (G.busy || G.over) return;
  const spIdx = G.board.findIndex((c) => movable(c) && c.sp);
  const move = findMove(G.board);
  if (move) {
    G.hintPair = move;
    renderBoard();
    const [a, b] = move;
    toast(isComboSwap(a, b) ? '💡 Arraste um especial sobre o outro para combinar os poderes!'
      : spIdx >= 0 ? '💡 Você tem um poder: ' + POWER_LABEL[G.board[spIdx].sp] + '. Toque duas vezes ou combine.'
      : '💡 Combine as frutas destacadas.');
  } else if (spIdx >= 0) {
    G.hintPair = [spIdx];
    renderBoard();
    toast('💡 Toque duas vezes no poder para ativar: ' + POWER_LABEL[G.board[spIdx].sp]);
  }
};

/* ---------- Chuva de poder: descendo a tela toda, da fase 10 ---------- */
function powerBanner(text) {
  let banner = document.getElementById('powerBanner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'powerBanner';
    banner.setAttribute('aria-hidden', 'true');
    document.body.appendChild(banner);
  }
  banner.textContent = text;
  banner.classList.remove('show');
  void banner.offsetWidth;
  banner.classList.add('show');
  setTimeout(() => banner.classList.remove('show'), 2400);
}
rainPower = async function () { if (!G) return;
  if (G.busy || G.over) return;
  if (G.level < POWER_RAIN_FROM) { toast('🔒 Chuva de poder libera na fase ' + POWER_RAIN_FROM + '.'); return; }
  if (G.rainUsed) { toast('🌧️ Chuva de poder já usada nesta fase.'); return; }
  G.busy = true;
  G.rainUsed = true;
  G.selected = -1; G.hintPair = null;
  updateHUD();
  powerBanner('🌧️ CHUVA DE PODER!');
  const layer = document.getElementById('rainLayer');
  layer.innerHTML = '';
  const icons = ['💧', '✨', '🍓', '🌈', '💣', '↔', '↕', '🍋', '🫐', '🥭'];
  for (let k = 0; k < 90; k++) {
    const d = document.createElement(k % 3 === 0 ? 'span' : 'i');
    if (d.tagName === 'SPAN') d.textContent = icons[k % icons.length];
    d.style.left = Math.random() * 100 + 'vw';
    d.style.animationDelay = Math.random() * 0.9 + 's';
    d.style.animationDuration = 1.1 + Math.random() * 1.1 + 's';
    d.style.fontSize = 18 + Math.random() * 26 + 'px';
    d.style.setProperty('--sway', (Math.random() * 70 - 35) + 'px');
    layer.appendChild(d);
  }
  layer.classList.add('raining');
  if (navigator.vibrate) navigator.vibrate([30, 40, 30, 40, 60]);
  await sleep(1500); // a chuva desce a tela antes de limpar
  const free = G.board.map((c, i) => (movable(c) && !c.sp ? i : -1)).filter((i) => i >= 0);
  for (let k = free.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [free[k], free[j]] = [free[j], free[k]];
  }
  const { set, effects } = expandSpecials(free.slice(0, 14));
  await clearCells(set, 1, { effects, label: '🌧️ A chuva limpou o pomar!', bonus: 500 });
  await resolveBoard();
  layer.classList.remove('raining');
  layer.innerHTML = '';
  // a chuva deixa 2 poderes plantados no tabuleiro:
  const spots = G.board.map((c, i) => (movable(c) && !c.sp && c.f < RAINBOW_F ? i : -1)).filter((i) => i >= 0);
  const gifts = ['line-h', 'line-v', 'bomb'];
  let planted = 0;
  for (let n = 0; n < 2 && spots.length; n++) {
    const i = spots.splice(Math.floor(Math.random() * spots.length), 1)[0];
    G.board[i].sp = gifts[Math.floor(Math.random() * gifts.length)];
    cellSig[i] = '';
    renderBoard();
    cellEls[i].classList.add('power-born');
    planted++;
  }
  if (planted) toast('🌱 A chuva deixou ' + planted + ' poder(es) no tabuleiro!');
  await finishMove();
  G.busy = false;
};

/* ---------- testes embutidos (?teste=1) ---------- */
function blankBoard() {
  // padrão sem matches: (r + 2c) % 4 nunca repete 3 seguidos
  return Array.from({ length: ROWS * COLS }, (_, i) => ({
    f: (Math.floor(i / COLS) + 2 * (i % COLS)) % 4, obs: null, layer: 0, grass: 0, machine: 0, sp: null,
  }));
}
function runPowerTests() {
  const results = [];
  const check = (name, cond) => results.push({ name, ok: !!cond });
  let b = blankBoard();
  check('tabuleiro base sem match', analyzeMatches(b).length === 0);
  b = blankBoard(); [0, 1, 2, 3].forEach((i) => (b[i].f = 5));
  let creations = planCreations(analyzeMatches(b), [2]);
  check('4 em linha horizontal -> listrado linha', creations.get(2)?.kind === 'line-h' && creations.size === 1);
  b = blankBoard(); [0, 8, 16, 24].forEach((i) => (b[i].f = 5));
  creations = planCreations(analyzeMatches(b), [16]);
  check('4 em linha vertical -> listrado coluna', creations.get(16)?.kind === 'line-v');
  b = blankBoard(); [0, 1, 2, 3, 4].forEach((i) => (b[i].f = 5));
  creations = planCreations(analyzeMatches(b), [4]);
  check('5 em linha -> arco-íris', creations.get(4)?.kind === 'rainbow');
  b = blankBoard(); [16, 17, 18, 10, 26].forEach((i) => (b[i].f = 5)); // T com cruzamento em 18
  creations = planCreations(analyzeMatches(b));
  check('T -> bomba no cruzamento', creations.get(18)?.kind === 'bomb' && creations.size === 1);
  b = blankBoard(); [0, 1, 2, 8, 16].forEach((i) => (b[i].f = 5)); // L no canto 0
  creations = planCreations(analyzeMatches(b));
  check('L -> bomba no canto', creations.get(0)?.kind === 'bomb');
  b = blankBoard();
  check('listrado linha alcança 8', specialCells(27, 'line-h', b).length === 8);
  check('listrado coluna alcança 8', specialCells(27, 'line-v', b).length === 8);
  check('bomba alcança 9 (3x3)', specialCells(27, 'bomb', b).length === 9);
  check('bomba de canto alcança 4', specialCells(0, 'bomb', b).length === 4);
  check('mega bomba alcança 25 (5x5)', specialCells(27, 'bomb-big', b).length === 25);
  b = blankBoard(); b[0].f = 6; b[0].sp = 'rainbow';
  const rainbowCells = specialCells(0, 'rainbow', b);
  check('arco-íris limpa a fruta mais comum + ele mesmo',
    rainbowCells.includes(0) && rainbowCells.every((i) => i === 0 || b[i].f === mostCommonFruit(b)));
  check('chuva bloqueada na fase 9', levelConfig(9).rain === false);
  check('chuva liberada na fase 10', levelConfig(10).rain === true);
  check('chuva segue liberada na fase 50', levelConfig(50).rain === true);
  return results;
}
window.DocePomar = Object.assign(window.DocePomar || {}, {
  analyzeMatches, planCreations, specialCells, comboPlan, expandSpecials,
  runPowerTests, POWER_RAIN_FROM,
  state: () => G,
});
(function powerTestMode() {
  const params = new URLSearchParams(location.search);
  if (!params.has('teste')) return;
  const results = runPowerTests();
  const passed = results.filter((r) => r.ok).length;
  window.__docePomarTests = results;
  document.title = 'Testes v13: ' + passed + '/' + results.length;
  const fase = parseInt(params.get('fase') || '0', 10);
  if (fase >= 1) {
    startLevel(fase);
    // cenário visual: um de cada poder plantado em casas livres
    const spots = G.board.map((c, i) => (movable(c) ? i : -1)).filter((i) => i >= 0);
    const demo = [['line-h', null], ['line-v', null], ['bomb', null], ['rainbow', RAINBOW_F]];
    demo.forEach(([kind, f], n) => {
      const i = spots[Math.floor((n + 1) * spots.length / 5)];
      G.board[i].sp = kind;
      if (f !== null) G.board[i].f = f;
      cellSig[i] = '';
    });
    renderBoard();
    if (params.has('chuva')) setTimeout(() => rainPower(), 600);
  }
  toast('🧪 Testes v13: ' + passed + '/' + results.length + ' ✓');
})();

/* Gravidade por trecho (como a v12): cada trecho entre obstáculos/máquina
   compacta e reabastece sozinho — inclusive abaixo de obstáculo — levando
   o especial junto e marcando lastMoved para a animação de queda. */
gravity = function () {
  lastMoved = new Set();
  for (let c = 0; c < COLS; c++) {
    let segBottom = ROWS - 1;
    for (let r = ROWS - 1; r >= -1; r--) {
      const boundary = r < 0 || G.board[r * COLS + c].obs || G.board[r * COLS + c].machine;
      if (!boundary) continue;
      const pieces = [];
      for (let rr = segBottom; rr > r; rr--) {
        const cell = G.board[rr * COLS + c];
        if (cell.f >= 0) pieces.push({ f: cell.f, sp: cell.sp || null });
      }
      let write = segBottom;
      for (const piece of pieces) {
        const target = G.board[write * COLS + c];
        target.f = piece.f; target.sp = piece.sp;
        cellSig[write * COLS + c] = '';
        lastMoved.add(write * COLS + c);
        write--;
      }
      for (; write > r; write--) {
        const target = G.board[write * COLS + c];
        target.f = weightedFruit(G.cfg); target.sp = null;
        cellSig[write * COLS + c] = '';
        lastMoved.add(write * COLS + c);
      }
      segBottom = r - 1;
    }
  }
};
const clearCellsWithDrop = clearCells;
clearCells = async function (...args) {
  await clearCellsWithDrop(...args);
  lastMoved.forEach((i) => cellEls[i].classList.add('drop'));
};
