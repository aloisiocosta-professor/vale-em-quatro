# Vale em Quatro · Expedição Ridge

**[Jogar no GitHub Pages](https://aloisiocosta-professor.github.io/vale-em-quatro/)**

Vale em Quatro é um jogo web de exploração inspirado na edição NES de Ridge. Você controla uma raposa, atravessa o rio e explora o pomar para encontrar **sete cristais**. A câmera percorre **60 vistas** pré-calculadas. O motor é escrito em **AssemblyScript**, compilado para **WebAssembly (Wasm)**. JavaScript recebe os comandos e desenha o mundo em **Canvas 2D**.

## Downloads

Na [release v0.4.0](https://github.com/aloisiocosta-professor/vale-em-quatro/releases/tag/v0.4.0), baixe separadamente a PWA web/Wasm, a ROM NES MMC5 ou a versão **textual** para o simulador sim65 (CPU 6502). Veja [como abrir os três pacotes](docs/RELEASES.md). O site do Pages continua com o jogo web, sem emular o NES nem servir a ROM.

## Como reconstruir o jogo com um agente de IA

> **Prompt canônico para o alvo web:** Reconstrua a Expedição Ridge como um jogo **web estático**. Use **60 imagens de terreno pré-calculadas**, uma raposa que anda e pula e **sete cristais coletados ao entrar nas células**. O motor em AssemblyScript/Wasm é dono da posição, câmera e coleta; a interface em JavaScript recebe toque e teclado, chama o motor e desenha por Canvas 2D. Gere a saída em `dist/site/`; não implemente cartucho NES, emulador, backend ou 3D em tempo real. A versão ativa é essa expedição, não o protótipo inicial.

| Prática | Como aplicar aqui |
|---|---|
| **Agente e skills** | Comece por [AGENTS.md](AGENTS.md). Use [ridge-spec](.agents/skills/ridge-spec/SKILL.md) para transformar pedido em especificação e [ridge-verification](.agents/skills/ridge-verification/SKILL.md) para obter evidência. São instruções locais do repositório, não plugins instalados globalmente. |
| **Spec-driven** | Antes de editar, mapeie objetivo → requisito identificável → tarefa → teste. A [especificação vigente](docs/agentic/spec.md) define o comportamento, os limites e o aceite. |
| **Loop Engineering** | Reproduza → escreva um teste de regressão → faça a menor mudança → rode e inspecione os testes. Se falhar, volte à etapa indicada pela evidência. Pare ao passar ou ao atingir o limite, com registro. |
| **Graph Engineering** | Separe especificação, implementação, verificações e publicação em etapas com dependências explícitas. O [grafo](docs/agentic/workflow.md) define rotas de falha, permissões e pontos de decisão. Não exige vários agentes nem um orquestrador. |
| **Hardness** | Classifique a dificuldade por incerteza, abrangência e impacto. Mudanças mais difíceis exigem evidências mais fortes, não mais autonomia. Veja a [régua do projeto](docs/agentic/workflow.md#hardness-régua-do-projeto). |

Use a `main` como fonte atual e registre o SHA lido. Se uma ferramenta mostrar o jogo de quatro vistas, o material não representa a versão ativa. Confirme os requisitos e os arquivos deste README antes de reutilizar qualquer prompt gerado.

## Controles

| Ação | Teclado | Celular |
|---|---|---|
| Andar | Setas | Segure uma direção |
| Pular | A | A · Pular |
| Girar a câmera | Segure B | Segure B · Girar |
| Girar no sentido oposto | Esquerda + B | Segure ← e B juntos |
| Reiniciar | Enter (fora dos botões) | Recomeçar |

Os cristais são coletados ao passar por eles. Você vence ao coletar os sete.

## Arquitetura

```mermaid
flowchart LR
  Input["Toque ou teclado"] --> UI["ridge-ui.js"]
  UI -->|"bitmask de entrada"| Core["ridge-core.ts → módulo Wasm"]
  Core -->|"posição, câmera, salto e cristais"| UI
  UI --> Canvas["Canvas 2D e indicador de cristais"]
  Vendor["vendor/ridge · gerador original"] --> Export["build-ridge.mjs"]
  Export -->|"60 PNGs, atlas e dados do mundo"| Web["dist/site/"]
  Web --> UI
```

| Arquivo | Responsabilidade |
|---|---|
| [`ridge.html`](ridge.html) | Página, palco e controles acessíveis. No build, vira `dist/site/index.html`. |
| [`ridge-ui.js`](ridge-ui.js) | Entrada por toque e teclado, desenho, áudio, carregamento das vistas e laço de atualização. |
| [`ridge-core.ts`](ridge-core.ts) | Motor determinístico: posição da raposa, terreno, colisão, salto, rotação e coleta. Não usa DOM, rede nem Canvas. |
| [`build-ridge.mjs`](build-ridge.mjs) | Exporta as 60 vistas, atlas da raposa e tabelas de terreno/projeção; incorpora os dados e o Wasm no HTML. |
| [`vendor/ridge/`](vendor/ridge/) | Código original de geração do terreno, projeção e arte. Usado durante a compilação; não roda no navegador. |
| [`test-ridge.mjs`](test-ridge.mjs) e [`test-ridge-web.mjs`](test-ridge-web.mjs) | Verificam o motor Wasm e a interação com o site gerado. |
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | Compila, testa e publica o site estático; só `main` pode publicar. |

Neste build **web**, o NES é a referência, não o destino: o site não emula o console nem inclui ROM. A ROM e o sim65 são compilados separadamente por `npm run build:retro`. A adaptação preserva o terreno, as vistas e regras centrais, não o sinal analógico, o áudio ou a temporização exata do hardware. Não há backend, autenticação, banco de dados, WebGL nem renderização 3D em tempo real.

## Compilar e testar

Requisite **Node.js 24 ou superior**. O build é reproduzido com o lockfile:

```bash
npm ci --ignore-scripts
npm run build
npm test
npm run test:web
```

Para o teste de navegador, ajuste `CHROMIUM_PATH` se o Chromium não estiver em `/usr/bin/chromium`. O workflow prepara o executável automaticamente. O teste de motor verifica a rota original pelos sete cristais, a travessia do rio, a volta completa da câmera, o salto e as colisões. O teste de navegador verifica carregamento, entrada, rotação, reinício e layout móvel simulado.

Para jogar localmente, sirva o diretório gerado e visite `http://localhost:8000/`:

```bash
python -m http.server --directory dist/site 8000
```

O [GitHub Pages](https://aloisiocosta-professor.github.io/vale-em-quatro/) recebe apenas `dist/site/` após a CI verde. O desenvolvimento segue feature → `develop` → release → `main`, conforme [CONTRIBUTING.md](CONTRIBUTING.md). O check obrigatório se chama **NES e Web** por compatibilidade com a proteção da branch; os testes atuais exercitam o jogo web.

## Referências para análise automatizada

Use a branch `main`, este README e [`llms.txt`](llms.txt). Para explicar o jogo, comece por `ridge.html`, `ridge-ui.js`, `ridge-core.ts` e `build-ridge.mjs`. Para descrever o gerador com precisão, inclua `vendor/ridge/` mesmo se a ferramenta esconder dependências vendorizadas. Confirme o commit analisado quando diagramas e resumos vierem de cache.

## Créditos

Terreno, projeções e arte gerados com [Ridge, de Luis Montes](https://github.com/monteslu/retro-3d-ridge/tree/5db87af157a8f90c68f4b0f24e09259f5b1d8314), fixado nesse commit. Veja [o aviso MIT do código upstream](vendor/ridge/LICENSE). O projeto Vale em Quatro e o repositório upstream são distintos.
