# Vale em Quatro · protótipo 0.1.0

**[Jogar no navegador](https://aloisiocosta-professor.github.io/vale-em-quatro/)**

O site abre a **Expedição Ridge**, uma adaptação web baseada na edição NES do [Ridge](https://github.com/monteslu/retro-3d-ridge). A pé ou pulando, explore o terreno e atravesse o rio para achar sete cristais. Use as setas, A para pular, B para girar e esquerda + B para virar no sentido oposto, ou use os controles de toque.

As 60 vistas e a raposa são geradas a partir do código original de Luis Montes no commit [5db87af](https://github.com/monteslu/retro-3d-ridge/tree/5db87af157a8f90c68f4b0f24e09259f5b1d8314), com os avisos MIT em [vendor/ridge/LICENSE](vendor/ridge/LICENSE). O navegador roda lógica reimplementada em [AssemblyScript](ridge-core.ts), não a ROM NES. A paleta RGB, o acompanhamento da câmera, a composição, os efeitos sonoros e o tempo de execução não pretendem reproduzir o sinal analógico e a temporização exata do console. Nenhum emulador ou ROM de terceiros é publicado pelo site.

Para testar a Expedição localmente depois de compilar, sirva `dist/site` em HTTP (por exemplo, `python -m http.server --directory dist/site 8000`) e abra `http://localhost:8000/`.

## Protótipo inicial preservado

O texto abaixo descreve o protótipo de quatro vistas (web em `prototipo.html` e NES/NROM), que continua disponível separadamente.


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
