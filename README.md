# Vale em Quatro · protótipo 0.1.0

Um minijogo em que a raposa permanece no centro. Gire a câmera entre quatro vistas e colete um cristal em cada direção. Quatro luzes no rodapé mostram a coleta. O objetivo é comparar a lógica da mesma regra em duas arquiteturas.

## Jogar

- **Web:** extraia o ZIP e abra `dist/vale-em-quatro.html` em um navegador com WebAssembly. Não depende de servidor nem de internet. Use os três botões na tela ou B, A e Enter quando o foco não estiver num botão. O motor é WebAssembly; JavaScript só liga a interface ao motor e desenha.
- **NES:** abra `dist/vale-em-quatro.nes` num emulador NES. **B** gira, **A** coleta, **Start** reinicia. Os quatro indicadores acesos significam vitória. A ROM usa NROM (mapper 0), sem MMC5.

## Como foi feito

| Arquivo | Responsabilidade |
|---|---|
| `nes/main.s` | Motor 6502, leitura do controle e atualização da tela |
| `nes/nrom.cfg` | Mapa de setores para o ligador ld65 |
| `core.ts` | Mesmo estado e regras em AssemblyScript para compilar em Wasm |
| `scenes.mjs` | Tiles e quatro paisagens originais, compartilhados no build |
| `web.html` | Interface e desenho com Canvas |
| `test.mjs` | Compara o estado nas duas versões; lê a RAM do NES no emulador |
| `test-web.mjs` | Exercita a interface web com toque e teclado |

Com Node.js 24+, rode `npm ci --ignore-scripts`, `npm run build` e `npm test`. O pacote romdevtools fornece ca65, ld65 e o emulador. Para a interface, use `npm run test:web`; se necessário, informe o executável do Chromium em `CHROMIUM_PATH`.

## Exercício
1. Preveja o resultado de pressionar B quatro vezes sem apertar A.
2. Confirme nas duas versões. No NES, os bytes de estado são `$0000` (vista) e `$0001` (máscara dos cristais).
3. Altere uma única paisagem em `scenes.mjs`, recompile e confira se a mesma alteração aparece em ambos.

Referência: [Ridge](https://github.com/monteslu/retro-3d-ridge), de monteslu, inspirado por BX3D. O protótipo recria a ideia de vistas pré-calculadas com código e arte próprios. Não é uma porta integral: são quatro vistas fixas, sem deslocamento, áudio ou renderização 3D em tempo real.
