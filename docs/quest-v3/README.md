# The Hiring Quest · revisão gráfica V3

Rota `/lab/the-hiring-quest`. Comparação com o commit 42750b0. A homologação artística permanece manual.

## Capturas reais

| Caminhada | Corrida |
| --- | --- |
| ![Caminhada no jardim](caminhada.gif) | ![Corrida na universidade](corrida.gif) |
| **Queda e recuperação** | **Comemoração** |
| ![Queda com a caneta no inventário](queda.gif) | ![Comemoração na primeira saída](comemoracao.gif) |

Os GIFs são trechos do vídeo capturado pelo Playwright em Chrome com movimento normal, interface em português e teclado. A partida chegou à vitória após 112,54 segundos de jogo, caminhando na primeira fase e correndo nas demais. A gravação inclui carregamento e tela final. A amostragem de 8 quadros/s e a paleta GIF podem perder detalhes. A [prancha do canvas](canvas.png) mostra poses efetivamente desenhadas pelo Phaser, agrupadas pela primeira ocorrência de cada combinação de estado, quadro e escala.

[Casa](home.png) · [Biblioteca](library.png) · [Cidade](city.png) · [Escritório](office.png) · [Queda](queda.png) · [Comemorações 1](fim0.png) / [2](fim1.png) / [3](fim2.png) / [4](fim3.png)

## Comparação e decisões

Inspeção das sete prévias GIF e das 45 células da V3, com comparação dos PNGs sobre fundo claro e escuro. O cinza dos GIFs fornecidos é opaco. A borda transparente foi verificada diretamente nos PNGs. A versão anterior usava 37 células de 128 × 128 e apenas partículas e opacidade na queda. As novas folhas de 256 × 256 são cópias da entrega. Não se aplicou máscara por cor. O Phaser recorta linhas residuais na renderização e seleciona poses completas. A contagem física permanece no [manifesto](../../client/public/game/hiring-quest/manifest.json).

A tabela usa numeração a partir de 1. O manifesto usa índices a partir de 0.

| Folha | Escala | Quadros usados | Ajuste ou limitação |
| --- | ---: | --- | --- |
| idle | 0,400 | 1–6 | Altura aparente de cerca de 73 px. Há pouca diferença entre poses. |
| walk | 0,435 | 1–7 | Melhor distinção das pernas e dos braços. As passadas ainda têm poses semelhantes. |
| run | 0,465 | 1–7 | Remoção visual dos fragmentos sob os pés em 3 e 4. O ajuste de origem preserva a elevação da passada. |
| jump | 0,450 | 2, 3, 3, 5, 5 | A cabeça do quadro 4 está cortada. As poses 1 e 6 apoiam as mãos no chão e não acompanham a trajetória aérea. |
| interact | 0,490 | 2, 3, 4, 4, 3, 2 | Recorte superior em 2 e 3. Centralização pelo corpo em 4, sem contar o brilho. Excluídas as poses 1, 5 e 6 com pé incompleto. |
| death | 0,490 | 2–7 | A pose 1 tem pé incompleto. Linhas externas abaixo de 3 e 4 foram excluídas. A mochila e os óculos ficam menos distinguíveis no fim da queda. |
| victory | 0,395 | 1, 2, 3, 2, 5, 6 | A pose 4 tem cortes superiores nas mãos e no cabelo. A elevação da pose 3 é desativada com movimento reduzido. |

Para revisão da arte, priorizar reposição das poses incompletas citadas, sem alterar personagem, grade ou ordem da folha. Fornecer PNG RGBA com espaço transparente entre poses, centro horizontal em x=128 e apoio em y=240. A elevação visual não altera o ponto físico. A animação de queda ocorre uma vez, seguida de dissipação e retorno à última bandeira com os itens preservados.

## Cenários

[Antes à esquerda e candidatos V3 à direita](fundos.png). A composição mais aberta e a maior definição justificaram trocar os quatro fundos. A casa mede 413 × 203, a universidade 396 × 203, a cidade 397 × 203 e o escritório 408 × 203. A arte de escritório já contém a placa “Tech Co.”. O fundo noturno anterior continua na tela de vitória. As pinturas têm escala uniforme, com pequeno recorte superior para esconder a borda da prancha. Em telas estreitas a câmera mostra parte da largura. As imagens são pequenas e compostas, sem camadas independentes. Persistem suavização e perda de nitidez em tela cheia.

## Validação e custo

- Seis testes unitários, incluindo dimensões dos PNGs, RGBA e índices de reprodução, e 18 testes Playwright passaram na execução local de `npm run ci`. O percurso verificou as quatro coletas, os diálogos, a bandeira, a preservação do inventário, a passarela móvel, o final e o reinício.
- `npm audit` retornou zero vulnerabilidades. `git diff --check` passou.
- A entrada inicial permaneceu em 262,99 kB (84,79 kB com gzip). O motor sob demanda passou de 335,15 para 335,40 kB com gzip. O Vite alerta sobre o tamanho desse arquivo. As sete novas folhas PNG somam 1.692.530 bytes, contra 198.171 bytes das seis anteriores. O carregamento inicial da partida ficou mais pesado.
- Testes em Chrome local com emulação móvel. Não foram testados aparelhos físicos, Safari ou Firefox. A captura local não certifica a disponibilidade externa do preview.
