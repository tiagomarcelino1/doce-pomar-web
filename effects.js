'use strict';
/* Doce Pomar — camada visual própria (TM DEV): frutas vetoriais glossy
   (morango, manga, limão, açaí, mirtilo, maracujá), cenário de pomar,
   HUD com ícones/objetivos, poderes ilustrados e partículas.
   Não altera as regras do jogo em app.js. */
const FRUIT_NAMES = ['Morango', 'Manga', 'Limão', 'Açaí', 'Mirtilo', 'Maracujá'];
const OLD_NAMES = ['Morango', 'Laranja', 'Limão', 'Uva', 'Mirtilo', 'Pêssego'];
const FRUIT_COLORS = ['#ff4d5e', '#ffb703', '#f4d35e', '#7b2cbf', '#2196d3', '#9d4edd'];
const GLYPH_KIND = { '♥': 0, '●': 1, '◆': 2, '✿': 3, '★': 4, '☀': 5, '✦': 6 };
try { FRUITS.forEach((fruit, i) => { fruit.name = FRUIT_NAMES[i]; }); } catch (error) { /* app.js ainda não carregou */ }
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const DEFS = '<defs>'
  + '<radialGradient id="g0" cx="35%" cy="28%" r="85%"><stop offset="0%" stop-color="#ffc2b2"/><stop offset="38%" stop-color="#ff5d6c"/><stop offset="76%" stop-color="#e0113a"/><stop offset="100%" stop-color="#9d0208"/></radialGradient>'
  + '<radialGradient id="g1" cx="34%" cy="26%" r="88%"><stop offset="0%" stop-color="#fff7ae"/><stop offset="42%" stop-color="#ffc300"/><stop offset="78%" stop-color="#fb8500"/><stop offset="100%" stop-color="#dc5a03"/></radialGradient>'
  + '<radialGradient id="g2" cx="36%" cy="30%" r="85%"><stop offset="0%" stop-color="#ffffd6"/><stop offset="48%" stop-color="#f9e04b"/><stop offset="82%" stop-color="#e9b949"/><stop offset="100%" stop-color="#b08900"/></radialGradient>'
  + '<radialGradient id="g3" cx="34%" cy="28%" r="85%"><stop offset="0%" stop-color="#e0aaff"/><stop offset="42%" stop-color="#9d4edd"/><stop offset="78%" stop-color="#5a189a"/><stop offset="100%" stop-color="#2b0650"/></radialGradient>'
  + '<radialGradient id="g4" cx="34%" cy="27%" r="88%"><stop offset="0%" stop-color="#d8f6ff"/><stop offset="40%" stop-color="#54c6eb"/><stop offset="76%" stop-color="#1479c9"/><stop offset="100%" stop-color="#073b7a"/></radialGradient>'
  + '<radialGradient id="g5" cx="38%" cy="30%" r="88%"><stop offset="0%" stop-color="#d580ff"/><stop offset="48%" stop-color="#8338c8"/><stop offset="100%" stop-color="#3a0a6e"/></radialGradient>'
  + '<radialGradient id="pulp" cx="42%" cy="36%" r="80%"><stop offset="0%" stop-color="#fff3a6"/><stop offset="58%" stop-color="#ffd60a"/><stop offset="100%" stop-color="#f59e0b"/></radialGradient>'
  + '<linearGradient id="leafG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#b7e64a"/><stop offset="58%" stop-color="#43aa3c"/><stop offset="100%" stop-color="#1d6f42"/></linearGradient>'
  + '</defs>';
const leaf = (x, y, r, s) => '<path d="M0 0 C9 -13 24 -16 36 -8 C28 3 12 6 0 0Z" transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + (s || 1) + ')" fill="url(#leafG)" stroke="rgba(20,90,40,.35)" stroke-width="1.4"/>';
const shine = (x, y, rx, ry, r) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + (r || -22) + ' ' + x + ' ' + y + ')" fill="#ffffff" opacity=".55"/>';
const seeds = (points, fill) => points.map((p) => '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="2.1" ry="3.1" transform="rotate(' + (p[2] || 0) + ' ' + p[0] + ' ' + p[1] + ')" fill="' + fill + '" opacity=".92"/>').join('');
const FRUIT_SVG = [
  '<svg viewBox="0 0 100 100" aria-hidden="true">' + DEFS
    + '<path d="M50 91 C29 76 17 59 20 41 C22 27 35 20 50 27 C65 20 78 27 80 41 C83 59 71 76 50 91Z" fill="url(#g0)" stroke="rgba(120,0,25,.35)" stroke-width="2"/>'
    + seeds([[35,42,-14],[50,45,0],[65,42,14],[29,56,-18],[43,59,-6],[58,59,6],[71,56,18],[37,71,-10],[50,74,0],[63,71,10],[50,84,0]], '#ffe8cf')
    + leaf(50, 27, -158, .92) + leaf(50, 27, -96, 1.02) + leaf(50, 27, -34, .92)
    + '<path d="M50 27 C50 18 54 12 61 8" fill="none" stroke="#2b7a3d" stroke-width="4.5" stroke-linecap="round"/>'
    + shine(34, 45, 7, 15) + '</svg>',
  '<svg viewBox="0 0 100 100" aria-hidden="true">' + DEFS
    + '<path d="M53 11 C74 13 85 31 83 54 C81 78 67 91 48 91 C29 91 17 77 18 54 C19 31 33 10 53 11Z" fill="url(#g1)" stroke="rgba(150,70,0,.32)" stroke-width="2"/>'
    + '<ellipse cx="68" cy="63" rx="15" ry="22" transform="rotate(-18 68 63)" fill="#ff6b81" opacity=".34"/>'
    + leaf(52, 14, -28, 1) + '<path d="M51 15 C50 9 52 5 56 2" fill="none" stroke="#7a4a16" stroke-width="4" stroke-linecap="round"/>'
    + shine(35, 40, 8, 17) + '</svg>',
  '<svg viewBox="0 0 100 100" aria-hidden="true">' + DEFS
    + '<path d="M13 50 C24 31 38 23 52 24 C68 25 80 35 88 50 C80 66 67 76 51 77 C37 78 23 68 13 50Z" fill="url(#g2)" stroke="rgba(140,105,0,.38)" stroke-width="2"/>'
    + '<circle cx="13" cy="50" r="5" fill="#e9c46a"/><circle cx="88" cy="50" r="5" fill="#e9c46a"/>'
    + seeds([[34,40,0],[50,36,0],[66,42,0],[40,62,0],[58,64,0],[72,57,0]], '#fff7bf')
    + leaf(55, 25, -24, .95) + shine(38, 40, 13, 6, -18) + '</svg>',
  '<svg viewBox="0 0 100 100" aria-hidden="true">' + DEFS
    + '<path d="M50 24 C44 34 38 42 34 50 M50 24 C50 34 50 42 50 50 M50 24 C57 34 63 42 67 50" fill="none" stroke="#3d7a2e" stroke-width="3.4" stroke-linecap="round"/>'
    + '<circle cx="33" cy="64" r="23" fill="url(#g3)" stroke="rgba(35,0,70,.4)" stroke-width="2"/>'
    + '<circle cx="67" cy="64" r="23" fill="url(#g3)" stroke="rgba(35,0,70,.4)" stroke-width="2"/>'
    + '<circle cx="50" cy="46" r="24" fill="url(#g3)" stroke="rgba(35,0,70,.4)" stroke-width="2"/>'
    + leaf(50, 24, -30, .95) + shine(41, 37, 6, 10) + shine(25, 55, 5, 8) + shine(59, 55, 5, 8) + '</svg>',
  '<svg viewBox="0 0 100 100" aria-hidden="true">' + DEFS
    + '<circle cx="50" cy="55" r="37" fill="url(#g4)" stroke="rgba(4,45,95,.4)" stroke-width="2"/>'
    + '<path d="M50 27 L54 35 L63 32 L58 40 L66 44 L57 47 L59 55 L50 50 L41 55 L43 47 L34 44 L42 40 L37 32 L46 35Z" fill="#bdeaff" stroke="#075a9c" stroke-width="1.8" stroke-linejoin="round"/>'
    + leaf(58, 22, -18, .82) + shine(34, 48, 8, 16) + '</svg>',
  '<svg viewBox="0 0 100 100" aria-hidden="true">' + DEFS
    + '<ellipse cx="50" cy="56" rx="39" ry="35" fill="url(#g5)" stroke="rgba(45,0,90,.45)" stroke-width="2"/>'
    + '<ellipse cx="50" cy="56" rx="32" ry="28" fill="#fff1d6"/>'
    + '<ellipse cx="50" cy="56" rx="27" ry="23" fill="url(#pulp)"/>'
    + seeds([[36,46,-16],[50,42,0],[64,46,16],[31,58,-10],[44,57,-4],[57,57,5],[69,58,12],[39,69,-8],[52,70,0],[63,68,9]], '#7c4a03')
    + leaf(52, 23, -26, .95) + shine(31, 39, 10, 5, -24) + '</svg>'
];
const RAINBOW_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true">' + DEFS
  + '<circle cx="50" cy="52" r="38" fill="#ffffff" stroke="rgba(90,40,140,.35)" stroke-width="2"/>'
  + '<path d="M50 52 L50 14 A38 38 0 0 1 83 33Z" fill="#ff4d5e"/><path d="M50 52 L83 33 A38 38 0 0 1 83 71Z" fill="#ffb703"/>'
  + '<path d="M50 52 L83 71 A38 38 0 0 1 50 90Z" fill="#43aa3c"/><path d="M50 52 L50 90 A38 38 0 0 1 17 71Z" fill="#2196d3"/>'
  + '<path d="M50 52 L17 71 A38 38 0 0 1 17 33Z" fill="#7b2cbf"/><path d="M50 52 L17 33 A38 38 0 0 1 50 14Z" fill="#ff8fab"/>'
  + '<circle cx="50" cy="52" r="11" fill="#fff7d6" stroke="#e9b949" stroke-width="2"/>' + shine(35, 34, 7, 12) + '</svg>';
const ICONS = {
  moves: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h13M13 5l7 7-7 7M20 12H7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9Z" fill="currentColor"/></svg>',
  target: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/></svg>',
  hammer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 4.5c2.8-1.7 6.2-.8 8 1.8-2-.5-3.7 0-4.9 1.4l-2.3 2.7-3.2-3.2 2.4-2.7ZM10.2 8.3l5.5 5.5-2.5 2.5-5.5-5.5 2.5-2.5ZM7.4 13.4l3.2 3.2-5 5a1.8 1.8 0 0 1-2.5-2.5l4.3-5.7Z" fill="currentColor"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h4l10 12h4M17 6h4v4M21 18h-4L7 6H3M7 18H3v-4" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 7v10M7 12h10" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>',
  bomb: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="14.5" r="7.5" fill="currentColor"/><path d="M15 8.5c.8-2.4 2.7-3.8 5.4-4M19 2.8l.7 2.1M21.8 5.4l-2.1.6M17.2 3.2l1.7 1.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><ellipse cx="7.8" cy="11.6" rx="2" ry="3" transform="rotate(-24 7.8 11.6)" fill="#fff" opacity=".65"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8v14.4L19 12Z" fill="currentColor"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5 9 3l6 2.5L20 3v15.5L15 21l-6-2.5L4 21Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 3v15.5M15 5.5V21" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>',
  install: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11M7 10l5 5 5-5M4.5 20.5h15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18M4 17 2.8 7.5 8.6 12 12 5l3.4 7 5.8-4.5L20 17Z" fill="currentColor"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 3.8v4.4h-4.4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4m0 1h11l-2.5 3.5L16 12H5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  basket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14l-1.6 10H6.6ZM8.5 9 12 3l3.5 6M9.5 13v3M14.5 13v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  help: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.4" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M9.5 9.2A2.8 2.8 0 1 1 12 14v1.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="18.4" r="1.4" fill="currentColor"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L13 19V5L7.5 9.5ZM16 9a4.4 4.4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
function fruitKind(cell) {
  const fruit = cell.querySelector('.fruit');
  const glyph = fruit ? fruit.textContent.trim() : '';
  if (Object.prototype.hasOwnProperty.call(GLYPH_KIND, glyph)) return GLYPH_KIND[glyph];
  const label = (cell.getAttribute('aria-label') || '') + ' ' + cell.textContent;
  for (let i = 0; i < FRUIT_NAMES.length; i++) {
    if (label.indexOf(FRUIT_NAMES[i]) >= 0 || label.indexOf(OLD_NAMES[i]) >= 0) return i;
  }
  return -1;
}
function buildScene() {
  if (document.querySelector('.scene')) return;
  const scene = document.createElement('div');
  scene.className = 'scene';
  scene.setAttribute('aria-hidden', 'true');
  scene.innerHTML = '<div class="sun"></div><div class="cloud c1"></div><div class="cloud c2"></div><div class="cloud c3"></div>'
    + '<div class="hill hill-back"></div><div class="hill hill-left"></div><div class="hill hill-right"></div>'
    + '<div class="tree tree-left"><i></i></div><div class="tree tree-right"><i></i></div><div class="grass"></div>';
  for (let i = 0; i < 12; i++) {
    const leafEl = document.createElement('span');
    leafEl.className = 'falling-leaf';
    leafEl.style.left = (4 + Math.random() * 92) + '%';
    leafEl.style.animationDelay = (-Math.random() * 14) + 's';
    leafEl.style.animationDuration = (9 + Math.random() * 8) + 's';
    scene.appendChild(leafEl);
  }
  document.body.insertBefore(scene, document.body.firstChild);
}
// Pre-render: cada SVG e parseado 1x e clonado nas celulas (sem innerHTML por render).
  const fruitTemplates = [];
  function fruitTemplate(kind) {
    if (!fruitTemplates[kind]) { const t = document.createElement('template'); t.innerHTML = kind === 6 ? RAINBOW_SVG : FRUIT_SVG[kind]; fruitTemplates[kind] = t.content.firstElementChild; }
    return fruitTemplates[kind];
  }
  function enhanceFruits(root) {
  root.querySelectorAll('.cell').forEach((cell) => {
    const fruit = cell.querySelector('.fruit');
    if (!fruit || fruit.classList.contains('art')) return;
    const kind = fruitKind(cell);
    if (kind < 0) return;
    fruit.classList.add('art');
    fruit.style.background = 'none';
    fruit.style.boxShadow = 'none';
    fruit.replaceChildren(fruitTemplate(kind).cloneNode(true));
    cell.setAttribute('aria-label', (kind === 6 ? 'Arco-íris' : FRUIT_NAMES[kind]) + ' — ' + (cell.getAttribute('aria-label') || ''));
    const match = /Casa\s*(\d+)\s*,\s*(\d+)/i.exec(cell.getAttribute('aria-label') || '');
    if (match) fruit.style.animationDelay = ((Number(match[1]) + Number(match[2])) * 5) + 'ms';
  });
}
function objectiveChip(text) {
  const raw = text.trim();
  const clean = raw.replace(/^[•✓\s]+/, '');
  const count = /(\d+)\s*\/\s*(\d+)/.exec(clean);
  const done = raw.indexOf('✓') >= 0 || (count && Number(count[1]) >= Number(count[2]));
  let icon = '<span class="obj-emoji">🎯</span>';
  for (let i = 0; i < FRUIT_NAMES.length; i++) {
    if (clean.indexOf(FRUIT_NAMES[i]) >= 0 || clean.indexOf(OLD_NAMES[i]) >= 0) icon = '<span class="obj-fruit">' + FRUIT_SVG[i] + '</span>';
  }
  if (/gelo/i.test(clean)) icon = '<span class="obj-emoji">❄️</span>';
  if (/chiclete|goma/i.test(clean)) icon = '<span class="obj-emoji">🍬</span>';
  if (/ponto/i.test(clean)) icon = '<span class="obj-emoji">⭐</span>';
  const label = clean.replace(/^Colete\s+/i, '').replace(/^Faça\s+/i, '')
    .replace('Laranja', 'Manga').replace('Uva', 'Açaí').replace('Pêssego', 'Maracujá');
  return '<span class="obj-chip' + (done ? ' done' : '') + '">' + icon + '<span>' + label + '</span>' + (done ? '<b>✓</b>' : '') + '</span>';
}
let lastScore = null;
function enhanceHud(root) {
  const hud = root.querySelector('.hud');
  if (!hud || hud.dataset.enhanced) return;
  const divs = Array.from(hud.children).map((d) => d.textContent.trim()).filter(Boolean);
  const text = divs.join(' ');
  const moves = /Movimentos:\s*(\d+)/.exec(text);
  const points = /Pontos:\s*([\d.]+)/.exec(text);
  if (!moves && !points) return;
  hud.dataset.enhanced = '1';
  const coins = /🪙\s*([\d.]+)/.exec(text);
  const score = points ? Number(points[1].replace(/\./g, '')) : 0;
  const targetMatch = /Faça\s*([\d.]+)\s*pontos/i.exec(text);
  const target = targetMatch ? Number(targetMatch[1].replace(/\./g, '')) : 0;
  const pct = target > 0 ? Math.min(100, Math.round(score * 100 / target)) : 0;
  const objectives = divs.length > 1
    ? '<div class="objectives">' + divs.slice(1).map(objectiveChip).join('') + '</div>' : '';
  hud.innerHTML = '<div class="hud-top">'
    + '<span class="hud-chip moves"><i>' + ICONS.moves + '</i><small>Movimentos</small><strong>' + (moves ? moves[1] : '–') + '</strong></span>'
    + '<span class="hud-chip score"><i>' + ICONS.star + '</i><small>Pontos</small><strong>' + score.toLocaleString('pt-BR') + '</strong></span>'
    + '<span class="hud-chip goal"><i><span class="coin-ico">🪙</span></i><small>Moedas</small><strong>' + (coins ? coins[1] : '0') + '</strong></span>'
    + '</div>'
    + (target > 0 ? '<div class="progress" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pct + '%"></span><em>🎯 ' + target.toLocaleString('pt-BR') + '</em></div>' : '')
    + objectives;
  if (lastScore !== null && score > lastScore) {
    const board = root.querySelector('.board');
    if (board) {
      const rect = board.getBoundingClientRect();
      burst(rect.left + rect.width / 2, rect.top + rect.height / 2, FRUIT_COLORS, Math.min(26, 10 + (score - lastScore) / 24));
      floatText('+' + (score - lastScore).toLocaleString('pt-BR'), rect.left + rect.width / 2, rect.top + 34);
    }
  }
  lastScore = score;
}
function powerIcon(text) {
  if (/martelo/i.test(text)) return ICONS.hammer;
  if (/embaralhar/i.test(text)) return ICONS.shuffle;
  if (/bomba/i.test(text)) return ICONS.bomb;
  if (/arco/i.test(text)) return ICONS.star;
  return ICONS.plus;
}
function enhancePowers(root) {
  root.querySelectorAll('.powers button').forEach((button) => {
    if (button.dataset.enhanced) return;
    button.dataset.enhanced = '1';
    const text = button.textContent.replace(/\s+/g, ' ').trim();
    const count = /x\s*(\d+)/i.exec(text);
    const locked = /🔒/.test(text);
    const label = text.replace(/x\s*\d+/i, '').replace('🔒', '').trim();
    button.innerHTML = '<span class="power-ico">' + powerIcon(text) + '</span><span class="power-label">' + label + '</span>'
      + '<span class="power-count">' + (locked ? '🔒' : (count ? count[1] : '0')) + '</span>';
  });
}
function buttonIcon(text) {
  if (/^jogar|continuar|próxima|proxima/i.test(text)) return ICONS.play;
  if (/fases|níveis|niveis|mapa/i.test(text)) return ICONS.map;
  if (/instalar/i.test(text)) return ICONS.install;
  if (/anúncio|anuncio|premium/i.test(text)) return ICONS.crown;
  if (/voltar|menu/i.test(text)) return ICONS.back;
  if (/reiniciar|de novo/i.test(text)) return ICONS.refresh;
  if (/desistir|sair/i.test(text)) return ICONS.flag;
  if (/loja|comprar/i.test(text)) return ICONS.basket;
  if (/como|ajuda/i.test(text)) return ICONS.help;
  if (/som|música|musica/i.test(text)) return ICONS.sound;
  return '';
}
function enhanceButtons(root) {
  root.querySelectorAll('.btn').forEach((button) => {
    if (button.dataset.icon || button.closest('.powers')) return;
    const icon = buttonIcon(button.textContent.trim());
    if (!icon) return;
    button.dataset.icon = '1';
    button.insertAdjacentHTML('afterbegin', '<span class="btn-ico">' + icon + '</span>');
  });
  root.querySelectorAll('.level').forEach((button) => {
    if (button.dataset.fruit) return;
    const number = /(\d+)/.exec(button.textContent);
    if (!number) return;
    button.dataset.fruit = '1';
    button.insertAdjacentHTML('afterbegin', '<span class="level-fruit">' + FRUIT_SVG[(Number(number[1]) - 1) % 6] + '</span>');
  });
}
function enhanceHero(root) {
  const icon = root.querySelector('.icon');
  if (!icon || icon.closest('.hero-wrap')) return;
  const wrap = document.createElement('div');
  wrap.className = 'hero-wrap';
  icon.parentNode.insertBefore(wrap, icon);
  wrap.appendChild(icon);
  [0, 1, 5, 4].forEach((kind, i) => {
    const span = document.createElement('span');
    span.className = 'hero-fruit hf' + i;
    span.innerHTML = FRUIT_SVG[kind];
    wrap.appendChild(span);
  });
}
let enhancing = false;
function enhance() {
  if (enhancing) return;
  enhancing = true;
  const app = document.getElementById('app');
  if (app) {
    enhanceFruits(app);
    enhanceHud(app);
    enhancePowers(app);
    enhanceButtons(app);
    enhanceHero(app);
    app.querySelectorAll('.message').forEach((message) => {
      message.style.display = message.textContent.trim() ? '' : 'none';
    });
  }
  enhancing = false;
}
/* Partículas de suco/estrelas */
let canvas = null;
let ctx = null;
let particles = [];
let raf = 0;
function ensureCanvas() {
  if (canvas) return;
  canvas = document.createElement('canvas');
  canvas.className = 'fx-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  ctx = canvas.getContext('2d');
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);
}
function burst(x, y, colors, count) {
  if (REDUCED) return;
  ensureCanvas();
  const total = Math.round(count || 28);
  for (let i = 0; i < total; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.4 + Math.random() * 4.6;
    particles.push({
      x: x, y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.2,
      size: 2.4 + Math.random() * 5.2,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
      decay: .012 + Math.random() * .02,
      star: Math.random() < .28,
      spin: Math.random() * Math.PI
    });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}
function tick() {
  raf = 0;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles = particles.filter((p) => p.life > 0);
  particles.forEach((p) => {
    p.x += p.vx; p.y += p.vy; p.vy += .16; p.vx *= .985; p.life -= p.decay; p.spin += .12;
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.spin);
    ctx.fillStyle = p.color;
    if (p.star) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 ? p.size * .45 : p.size;
        const angle = i * Math.PI / 5 - Math.PI / 2;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * .72, p.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.beginPath();
      ctx.ellipse(-p.size * .24, -p.size * .34, p.size * .2, p.size * .32, -.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });
  if (particles.length) raf = requestAnimationFrame(tick);
  else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
}
function floatText(text, x, y) {
  if (REDUCED) return;
  const el = document.createElement('div');
  el.className = 'float-score';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}
document.addEventListener('click', (event) => {
  const cell = event.target.closest('.cell');
  if (cell) {
    const rect = cell.getBoundingClientRect();
    const kind = fruitKind(cell);
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, kind >= 0 && kind < 6 ? [FRUIT_COLORS[kind], '#ffffff', '#ffd60a'] : FRUIT_COLORS, 8);
    return;
  }
  const power = event.target.closest('.powers button');
  if (power) {
    const rect = power.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, ['#ffd60a', '#ffffff', '#ff8fab'], 16);
    const board = document.querySelector('.board');
    if (board && /bomba|martelo/i.test(power.textContent)) {
      board.classList.remove('shake');
      void board.offsetWidth;
      board.classList.add('shake');
    }
  }
}, true);
buildScene();
enhance();
const appRoot = document.getElementById('app');
if (appRoot) {
  // Debounce via rAF + desconecta durante o enhance p/ nao se auto-disparar
  // e revarrer o DOM inteiro a cada mutacao.
  let enhanceQueued = false;
  const observer = new MutationObserver(() => {
    if (enhanceQueued) return;
    enhanceQueued = true;
    requestAnimationFrame(() => {
      enhanceQueued = false;
      observer.disconnect();
      enhance();
      observer.observe(appRoot, { childList: true, subtree: true });
    });
  });
  observer.observe(appRoot, { childList: true, subtree: true });
}
