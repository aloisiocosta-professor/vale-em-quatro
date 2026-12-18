---
name: ridge-verification
description: Verifica mudanças do Vale em Quatro com regressões do motor WebAssembly, artefatos do build, testes de navegador e validação do Pages. Use antes de integrar ou publicar.
---

# Verificar e reportar

1. Relacione a mudança ao requisito em `docs/agentic/spec.md` e à hardness. Para um bug, reproduza e guarde a falha antes de corrigir; para documentação, compare afirmações com código e testes existentes.
2. Em uma cópia autorizada, use Node 24+: `npm ci --ignore-scripts`, `npm run build`, `npm test` e, se o escopo exigir interface, `npm run test:web`. Para Chromium, use `CHROMIUM_PATH` conforme o README.
3. Confirme que a saída do Pages em `dist/site/` inclui 60 vistas, atlas, licença e `llms.txt`, sem protótipo antigo. No Pages, não inclua ROM. Para Releases, valide os pacotes retro separadamente pelo workflow.
4. Relate comando, commit, ambiente, resultado e limites da medição. Um teste simulado não é teste em dispositivo físico.
5. Não faça push direto à `main`, não contorne CI e não publique sem as autorizações aplicáveis. Com deploy aprovado, abra o URL público e verifique o jogo e o `llms.txt`.
