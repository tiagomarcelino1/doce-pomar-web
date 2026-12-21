# Doce Pomar — TM DEV

Versão web PWA jogável, instalável e offline do Doce Pomar, por TM DEV.

**Jogar:** https://tiagomarcelino1.github.io/doce-pomar-web/

## Versão 11 (protótipo match-3 aprovado)

- **Frutas 3D glossy grandes**, preenchendo a célula e a tela (tabuleiro 8×8 responsivo, safe-area).
- **Mapa de 500 fases em 10 regiões** (50 fases por região), com estrelas, cadeados e progresso salvo no aparelho — inclusive migração do progresso da versão anterior.
- **Objetivos duplos balanceados**: colheita da fruta indicada **+** pontos. Fase 1: **38 morangos + 12.000 pontos em 24 jogadas**.
- **Gelo, chiclete e chocolate em camadas numeradas**: a peça coberta fica **travada**; combinar frutas ao lado tira 1 camada.
- **Capim** sob a fruta: combinar sobre ele para limpar.
- **Máquina de chiclete** (fase 7+): **recobre uma fruta a cada 3 jogadas**; pode ser quebrada combinando ao lado.
- **Chuva de poder** (fase 9+): colhe 14 frutas de uma vez, uma vez por fase.
- **Tela travada**: sem rolagem/zoom durante o jogo (só o mapa rola por dentro) e tela mantida acesa.
- **Arrastar otimizado**: Pointer Events + `requestAnimationFrame` + apenas `transform` nas duas frutas, sem redesenhar o tabuleiro durante o arrasto.
- **PWA**: cache `doce-pomar-v11`, rede primeiro para HTML/JS/CSS e reserva offline; atualização automática ao abrir.

## Arquivos

- `index.html` — casca do PWA (assets `?v=11`).
- `app.js` — jogo completo: mapa, fases, obstáculos, poderes e arrastar.
- `styles.css` — visual glossy, tabuleiro em tela cheia e tela travada.
- `service-worker.js` — cache offline v11.
- `manifest.webmanifest` + ícones PNG/SVG — instalação na tela inicial.

## Ícone no iPhone

Se um atalho antigo mostrar a letra “D”, apague-o e adicione novamente pelo Safari (Compartilhar → Adicionar à Tela de Início). Para regenerar os PNGs, rode o workflow “Gerar ícones PNG do PWA” no GitHub Actions.
