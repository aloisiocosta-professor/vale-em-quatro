# Fluxo de engenharia para agentes

As etapas abaixo são um modo de trabalhar neste repositório. Não são um relato retroativo da implementação nem um orquestrador instalado. A organização por especificação segue a ideia de especificação → plano → tarefas → implementação do [GitHub Spec Kit](https://github.github.com/spec-kit/), sem depender de instalar o toolkit.

## Graph Engineering

```mermaid
flowchart TD
  A["Ler issue, SHA e especificação"] --> B["Classificar dificuldade e definir aceite"]
  B --> C["Implementar mudança mínima em branch"]
  C --> D["Verificar motor e build"]
  C --> E["Verificar interface e documentação"]
  D --> F{"Evidência suficiente?"}
  E --> F
  F -->|"falhou; dentro do limite"| C
  F -->|"sem dados ou limite atingido"| G["Registrar bloqueio e parar"]
  F -->|"sim"| H["PR e CI em develop"]
  H --> I["PR de release e CI obrigatória em main"]
  I --> J["Pages: abrir URL e conferir resultado"]
```

As etapas descrevem dependências, não convertem um agente em vários. No CI atual, o build precede todos os testes; os testes de interface precisam dos arquivos gerados. A publicação depende do check obrigatório e das permissões já configuradas.

## Loop Engineering

Em cada tentativa, registre requisito, comando, resultado e hipótese. Comece pelo **red** em mudanças de comportamento, faça a menor correção e confirme a passagem do mesmo teste. Só então execute a suíte do escopo ao redor. Use até **três tentativas fundamentadas por falha**; não repita sem hipótese nova. Pare ao obter os critérios, encontrar bloqueio externo, exigir mudança fora de escopo ou atingir o limite. Informe a falha original e o próximo passo verificável. Para documentação, troque o red/green por uma revisão de fatos, links, arquivos e saída gerada.

## Hardness: régua do projeto

Hardness aqui é uma **classificação de dificuldade e risco para escolher testes**, não uma métrica universal nem sinônimo de segurança ou dificuldade do jogo. Use o nível mais alto aplicável.

| Nível | Quando usar | Evidência mínima adicional |
|---|---|---|
| H1 · direto | Texto, nomenclatura ou comentário, sem mudança de comportamento. | Verificar fatos, links e diff; CI do PR. |
| H2 · integração | Controle, câmera, regras existentes ou formato de dados entre módulos. | Regressão red/green, testes adjacentes, Chromium para fluxo visível, relatório de limites. |
| H3 · crítico | Mudança de arquitetura, build, publicação ou garantia de fidelidade/desempenho. | Especificação revisada, build limpo, regressão completa, comparação com baseline e validação no ambiente real relevante; revisão antes de promover. |

Exemplo H2: corrigir o giro reverso. Primeiro reproduza que sair de 0 não vai a 59; verifique 0 → 59 após a correção e confirme que a célula da raposa não muda. Exemplo H3: declarar tempo de rotação idêntico ao de um NES exige medir o mesmo cenário em ambiente de referência, registrar tolerância e publicar números, não só mostrar que há 60 imagens.

## Evidência no PR

```text
Requisito(s): R__
Hardness: H__ (motivo)
Base: branch + SHA
Falha inicial: reprodução ou N/A para documentação
Validação: comandos, ambientes e resultados observados
Aceite: link para a execução da CI e para o deploy, quando houver
Limitações: o que não foi testado
```
