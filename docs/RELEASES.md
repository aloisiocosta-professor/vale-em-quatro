# Vale em Quatro · Expedição Ridge v0.4.0

Três pacotes separados. Nenhum inclui o emulador ou o toolchain.

| Pacote | Como executar | O que você verá |
|---|---|---|
| **Web PWA/Wasm** | Jogue em https://aloisiocosta-professor.github.io/vale-em-quatro/ ou extraia o ZIP e sirva a pasta com `python -m http.server 8000`; abra `http://localhost:8000`. | Jogo visual com 60 vistas, sete cristais, toque e teclado. Instale pelo menu do navegador quando disponível. Na primeira visita, aguarde a indicação de que está pronto para jogar offline. |
| **NES MMC5** | Extraia o arquivo `.nes` e abra em um emulador compatível com o mapper **MMC5 (5)**, como FCEUmm. Direcional move, A pula, B gira, esquerda+B gira ao contrário, Start reinicia. | Ridge para NES, com os gráficos e o código originais de Luis Montes, recompilado da fonte versionada. |
| **6502 sim65** | Extraia o arquivo e execute `sim65 expedicao-ridge-sim6502` com o sim65 do cc65 instalado. Use W/A/S/D, B/V para girar, J para preparar um pulo, R para reiniciar, Q para sair. Pressione Enter para enviar comandos. | Versão de terminal em 6502: mesmo mapa e sete cristais, 60 orientações lógicas, representação em texto com norte fixo. Não usa os gráficos do NES nem abre como ROM ou binário bruto em qualquer simulador. |

No pacote web, abrir diretamente como `file://` **não** instala o service worker. Use HTTPS ou localhost. A instalação gráfica depende do navegador. O pacote sim65 usa o formato desse simulador e não foi validado no app Android Six Five Oh Two. O cartucho foi validado em emulação, não em NES físico.

Veja os hashes em `SHA256SUMS.txt` e a fonte em https://github.com/aloisiocosta-professor/vale-em-quatro. Os pacotes NES e web incluem a licença de Ridge; o pacote sim65 inclui a mesma licença porque reutiliza dados derivados do terreno original.
