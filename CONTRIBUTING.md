# Contribuição

- O fluxo é `feature/*` ou `fix/*` → PR para `develop` → `release/x.y.z` → PR para `main`. Faça backmerge para `develop` após a release. Hotfix parte de `main` e retorna também a `develop`.
- Use Conventional Commits (por exemplo, `feat(nes): detectar um toque por giro`) e títulos de PR no mesmo formato.
- Mantenha testes do motor Wasm, da rota de sete cristais e dos controles por toque e teclado. O código em `vendor/ridge/` é referência fixada para o build; não altere arquivos upstream sem documentar a origem e a licença. A CI registra o ator autenticado do evento e seu gatilho original; autoria de commit, identidade do push e assinatura criptográfica são informações distintas.
- Faça releases SemVer `vMAJOR.MINOR.PATCH` no commit de `main` aprovado e verificado pela CI. Atualize a versão em package.json, package-lock.json e CHANGELOG.md na preparação da release. Não publique tags de commits de `develop`.
- A intenção da proteção em `main` é exigir PR e verificações, sem exclusão, sobrescrita de histórico ou exceção de administrador.

- Para trabalho com IA, siga [AGENTS.md](AGENTS.md) e vincule no PR o requisito, o teste e o resultado. Use a [régua de hardness](docs/agentic/workflow.md#hardness-régua-do-projeto) para escolher a evidência necessária.
