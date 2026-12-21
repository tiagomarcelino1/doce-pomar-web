# Doce Pomar — TM DEV

Versão web PWA jogável, instalável e offline do Doce Pomar, por TM DEV.

**Jogar:** https://tiagomarcelino1.github.io/doce-pomar-web/

## Versão 13 (poderes de combinação + chuva de poder na fase 10)

- **4 em linha → fruta listrada** ↔↕: match horizontal cria listrado que limpa a **linha**; match vertical cria listrado que limpa a **coluna**.
- **L / T / + → bomba de área** 💣: explode **3×3** no cruzamento.
- **5 em linha → arco-íris** 🌈: trocar com uma fruta limpa **todas** as frutas daquela cor; tocar duas vezes limpa a fruta mais comum do tabuleiro.
- **Combinar especiais** arrastando um sobre o outro explode os dois: listrado+listrado = cruz linha+coluna; listrado+bomba = 3 linhas + 3 colunas; bomba+bomba = área 5×5; arco-íris+listrado/bomba = todas as frutas daquela cor viram aquele poder e disparam; arco-íris+arco-íris = tabuleiro todo. Especial atingido por match ou explosão dispara **em cadeia**; tocar duas vezes num especial ativa ele sozinho (gasta 1 jogada).
- **Chuva de poder (fase 10+)**: animação visível **descendo a tela toda** (gotas, frutas e poderes caindo + faixa “CHUVA DE PODER”), colhe 14 frutas, deixa **2 poderes** plantados no tabuleiro, uma vez por fase. Antes era fase 9 — ajustado para 10.
- **Testes embutidos**: abrir o jogo com `?teste=1` roda 15 verificações dos poderes (4/5 em linha, L, T, alcances, arco-íris e chuva fase 9/10) e mostra o resultado; `?teste=1&fase=10` abre a fase 10 com um de cada poder no tabuleiro e `&chuva=1` dispara a chuva para conferir a animação.
- **Frutas 3D glossy grandes**, preenchendo a célula e a tela (tabuleiro 8×8 responsivo, safe-area).
- **Mapa de 500 fases em 10 regiões** (50 fases por região), com estrelas, cadeados e progresso salvo no aparelho — inclusive migração do progresso da versão anterior.
- **Objetivos duplos balanceados**: colheita da fruta indicada **+** pontos. Fase 1: **38 morangos + 12.000 pontos em 24 jogadas**.
- **Gelo, chiclete e chocolate em camadas numeradas**: a peça coberta fica **travada**; combinar frutas ao lado tira 1 camada. Explosões de poderes também tiram camada dos obstáculos vizinhos.
- **Capim** sob a fruta: combinar sobre ele para limpar.
- **Máquina de chiclete** (fase 7+): **recobre uma fruta a cada 3 jogadas**; pode ser quebrada combinando ao lado.
- **Gravidade/refill/cascata** (v12): sem espaços vazios — a gravidade repõe também o trecho abaixo de obstáculo/máquina, levando o especial junto.
- **Tela travada**: sem rolagem/zoom durante o jogo (só o mapa rola por dentro) e tela mantida acesa.
- **Arrastar otimizado**: Pointer Events + `requestAnimationFrame` + apenas `transform` nas duas frutas, sem redesenhar o tabuleiro durante o arrasto.
- **PWA**: cache `doce-pomar-v13`, rede primeiro para HTML/JS/CSS e reserva offline; atualização automática ao abrir.

## Arquivos

- `index.html` — casca do PWA (assets `?v=13`).
- `app.js` — núcleo do jogo: mapa, fases, obstáculos e arrastar.
- `powers.js` — poderes de combinação (listrado, bomba L/T, arco-íris, combinações entre especiais), chuva de poder animada e testes embutidos. Carrega depois de `app.js`.
- `styles.css` — visual glossy, tabuleiro em tela cheia, tela travada e efeitos dos poderes/chuva.
- `service-worker.js` — cache offline v13.
- `manifest.webmanifest` + ícones PNG/SVG — instalação na tela inicial.

## Ícone no iPhone

Se um atalho antigo mostrar a letra “D”, apague-o e adicione novamente pelo Safari (Compartilhar → Adicionar à Tela de Início). Para regenerar os PNGs, rode o workflow “Gerar ícones PNG do PWA” no GitHub Actions.
