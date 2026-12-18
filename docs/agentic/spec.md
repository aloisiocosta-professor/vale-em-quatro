# Especificação vigente · Expedição Ridge

## Objetivo e limites

O jogador explora a paisagem com uma raposa e completa o jogo ao encontrar sete cristais. O navegador roda o motor Wasm; o cenário é composto com imagens geradas na compilação. Esta especificação é do **alvo web**. Os pacotes retro separados estão descritos em [RELEASES.md](../RELEASES.md). O site não carrega ROM nem emulador. Leia os créditos e preserve a licença vendorizada.

## Requisitos e aceite

| ID | Requisito observável | Evidência |
|---|---|---|
| R01 | Há 60 vistas numeradas de 0 a 59. Uma volta chega a 0; esquerda + giro vai de 0 a 59 sem mover a raposa. | `test-ridge.mjs`: volta, rotação reversa, posição; build: 60 PNGs e atlas. |
| R02 | O terreno determina transições permitidas. A raposa anda, pula, atravessa o rio e não atravessa célula bloqueada. | `test-ridge.mjs`: salto transitório, célula bloqueada e travessia na rota. |
| R03 | Cristais são coletados por célula, não por botão. Repetir uma coleta não soma novo ponto; 7/7 encerra o objetivo, reiniciar zera o estado. | `test-ridge.mjs`: rota de sete cristais, máscara 127 e reset; interface: indicador e mensagem de vitória. |
| R04 | A interface tem entrada por toque e teclado, giro e reinício e desenho legível em viewport móvel. | `test-ridge-web.mjs`: Chromium a 390 px, toque, movimento, rotação, reinício, sem transbordamento horizontal nem erro de página. |
| R05 | O pacote de Pages contém apenas a versão web atual e a atribuição; `llms.txt` tem o contrato atual. | `test-ridge.mjs`: conteúdo de `dist/site/`; CI: publica só após testes. |
| R06 | Documentação distingue referência NES de alvo web; upstream é usado na geração, não executado no navegador. | Leia README, `llms.txt`, build e imports; confira o SHA usado por ferramentas externas. |

## Ordem de implementação para reconstrução

1. **T01 → R02/R03:** defina terreno, estado e regras em AssemblyScript; teste o Wasm com uma grade controlada e a rota conhecida.
2. **T02 → R01/R05:** fixe a fonte do Ridge com licença e extraia imagens/atlas/projeções no build. Teste índice de câmera e saída.
3. **T03 → R04:** conecte comandos a bits de entrada, desenhe a cena e exponha progresso. Espere T01 e T02.
4. **T04 → R05/R06:** rode CI, documente contratos, confira a publicação pelo mesmo caminho que o jogador usa.

## Fora de escopo

ROM no pacote web, emulador no navegador, multiplayer, servidor, banco, renderização 3D em tempo real e paridade de temporização ou áudio com hardware NES. Passar no Chromium simulado não comprova comportamento em aparelho físico.
