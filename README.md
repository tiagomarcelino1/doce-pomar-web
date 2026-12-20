# Doce Pomar — TM DEV

Versão web PWA jogável e instalável do Doce Pomar, por TM DEV.

**Jogar:** https://tiagomarcelino1.github.io/doce-pomar-web/

## Visual

Arte própria em alta resolução: cenário de pomar ensolarado (céu, nuvens,
colinas, árvores e folhas caindo), frutas vetoriais glossy — morango, manga,
limão, açaí, mirtilo e maracujá —, tabuleiro premium de madeira, HUD com
ícones de movimentos/pontos/moedas, objetivos com miniaturas das frutas,
poderes ilustrados (martelo, embaralhar, +5 movimentos e bomba), animações
e partículas de suco/estrelas ao combinar e pontuar.

- `app.js` — regras e telas do jogo.
- `effects.js` — arte das frutas, cenário, HUD/poderes com ícones e partículas.
- `styles.css` — visual premium e layout para iPhone (safe-area incluída).

## Ícone no iPhone (atalho com a letra "D")

O iOS não aceita SVG como `apple-touch-icon`; por isso o atalho antigo caía
para a letra inicial. Agora o projeto tem PNGs gerados a partir de
`icon.svg`:

- `apple-touch-icon.png` (180×180) — Tela de Início do iPhone;
- `icon-192.png` e `icon-512.png` — manifest PWA;
- `icon-maskable-512.png` — ícone maskable (zona segura).

**Importante:** apague o atalho antigo com a letra "D" e adicione novamente
pelo Safari (Compartilhar → Adicionar à Tela de Início) para o iPhone buscar
o ícone novo. Para regenerar os PNGs, rode o workflow
"Gerar ícones PNG do PWA" no GitHub Actions (ou
`pip install cairosvg pillow && python tools/generate_icons.py`).
