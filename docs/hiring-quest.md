# The Hiring Quest

Acesse /lab/the-hiring-quest pelo Creative Lab ou abra a rota diretamente. A página inicial e a introdução do jogo não precisam do Phaser. O botão de início importa o motor e carrega os recursos locais. Não há áudio, persistência da partida ou chamadas à API do portfólio.

## Homologação

Use A/D ou as setas, Espaço para saltar, Shift para correr e Esc para pausar. No celular, segure a direção e toque em pular. Mantenha o salto pressionado para repetir. A coleta é automática. Caminhe até a seta após pegar o item. O trajeto contínuo das quatro fases leva aproximadamente dois minutos correndo, antes de eventuais quedas e pausas.

Confira a caneta na casa, o caderno na universidade, o laptop na cidade japonesa e o contrato no distrito tecnológico. Confira também o retorno ao chão após um vão, a saída bloqueada antes da coleta, o reinício e os links finais. O contato está disponível desde a introdução.

## Arte e desempenho

Os 15 arquivos públicos somam 290.826 bytes. As referências ficaram fora do site. As seis folhas têm canal alfa e 37 células de 128 × 128 no total. O ponto de apoio é a linha 122. A colisão considera os pés e nove pixels para cada lado. As imagens de fundo são composições únicas com deslocamento limitado, desabilitado com redução de movimento. O chão e as plataformas são desenhados em código.

A resolução original é pequena. Há suavização nos fundos, diferenças de escala e recortes irregulares nas pernas e nas poses de interação. O salto repete o terceiro quadro no lugar do quarto, cortado na cabeça. A vitória usa os cinco quadros do manifesto. A aprovação visual permanece pendente.

Comparação local com 4e0c15b em kB, com gzip entre parênteses.

| JavaScript | Antes | Depois |
| --- | --- | --- |
| Entrada | 262,57 (84,63) | 262,99 (84,79) |
| Secret | 9,52 (4,77) | 9,52 (4,77) |
| Quest | — | 6,40 (3,18) |
| Motor sob demanda | — | 1.211,25 (333,94) |

O Vite avisa sobre o tamanho do motor. O primeiro início depende da transferência desse arquivo. Em conexão lenta, aguarde o carregamento.

## Verificação local

Em Node 22, execute `npm run ci`, `npm audit` e `git diff --check`. O Playwright gera capturas das quatro coletas e das larguras 320, 390, 768 e 1440 em test-results. No Windows desta validação, CHROME_PATH aponta para o Chrome instalado. A inspeção adicional de movimento usou emulação de toque com três pontos e cancelamento. Não foram usados aparelhos físicos, Safari ou Firefox.


Na execução local, npm run ci passou com cinco testes unitários e 17 testes Playwright. O percurso de teclado com pausa, saída, reentrada, quatro coletas, verificação dos links finais e nova partida levou 2,1 minutos. O teste móvel validou a recuperação após falha de download. O npm audit indicou zero vulnerabilidades. As [capturas de homologação](quest/) incluem as quatro fases, os quatro tamanhos e um salto com multitoque.
