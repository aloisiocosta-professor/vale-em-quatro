# Agentes no Vale em Quatro

Escopo: somente este repositório. O jogo publicado no Pages é a Expedição Ridge web de 60 vistas e sete cristais. ROM NES e sim65 são alvos separados de distribuição, nunca arquivos do Pages. O código em `vendor/ridge/` é uma dependência de geração, não o motor do site.

1. Leia [README](README.md) e [especificação](docs/agentic/spec.md). Confirme branch, SHA e versão atual antes de planejar.
2. Classifique o trabalho pela [régua de hardness](docs/agentic/workflow.md#hardness-régua-do-projeto). Vincule requisitos, tarefas e critérios de aceite. Atualize a especificação antes de mudar o contrato.
3. Aplique [ridge-spec](.agents/skills/ridge-spec/SKILL.md) para planejar e [ridge-verification](.agents/skills/ridge-verification/SKILL.md) para verificar. Se o agente não descobrir os arquivos automaticamente, leia-os diretamente.
4. Use TDD para regras ou correção de bugs: primeiro reproduza, preserve a falha, depois aplique e teste a menor mudança. Não afrouxe um teste só para ficar verde. Para documentação, verifique links, afirmações e aderência ao código.
5. Abra PR para `develop` com Conventional Commits e evidências. O fluxo para `main` passa por `release/*` e pelo check obrigatório. Não faça push direto, não use credenciais em logs e não contorne aprovações.
6. Não altere o upstream, não misture a ROM aos arquivos do Pages e não mude o jogo ao documentá-lo. Registre o que foi observado e o que continua sem teste. O README e `llms.txt` devem refletir o que existe no código, sem depender de resumos externos.
