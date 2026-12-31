# The Hiring Quest

A [revisão gráfica V3](quest-v3/README.md) contém as animações atuais, os novos cenários e os resultados de validação. A auditoria e as limitações abaixo registram a versão anterior.

## Histórico da revisão narrativa V2

Abra `/lab/the-hiring-quest` pelo Creative Lab. A/D ou setas movem, Shift acelera, Espaço salta e Esc pausa. Solte e pressione novamente para cada salto. Na tela sensível ao toque, mantenha a direção enquanto toca em pular. A coleta é automática ao aterrissar junto ao objeto. Use o botão do diálogo para revelar o texto completo ou avançar e Pular para dispensá-lo.

## Percurso e evidências

| Capítulo | Largura | Desafio | Diálogo | Conclusão |
|---|---:|---|---|---|
| [The Beginning](quest-v2/home.png) | 2.100 | Saltar o riacho, alcançar a caneta e passar pelas bandeiras | [The First Step](quest-v2/story0.png) | [1/4](quest-v2/complete0.png) |
| [Knowledge](quest-v2/library.png) | 2.370 | Escalar três degraus até o caderno | [Never Stop Learning](quest-v2/story1.png) | [2/4](quest-v2/complete1.png) |
| [The Developer](quest-v2/city.png) | 2.690 | Usar a passarela móvel para chegar ao laptop | [Beyond the Code](quest-v2/story2.png) | [3/4](quest-v2/complete2.png) |
| [The Opportunity](quest-v2/office.png) | 2.160 | Entrar no escritório e chegar ao contrato na sala de entrevistas | [The Next Chapter](quest-v2/story3.png) | [4/4](quest-v2/complete3.png) |

[Menu](quest-v2/menu.png) · [Queda](quest-v2/fall.png) · [Transição](quest-v2/transition.png) · [Vitória](quest-v2/victory.png) · [Horizontal](quest-v2/landscape.png) · [320](quest-v2/quest320.png) · [390](quest-v2/quest390.png) · [768](quest-v2/quest768.png) · [1440](quest-v2/quest1440.png)

## Auditoria de arte

[Comparação visual das seis folhas](quest-v2/comparacao.png) · [Medições por quadro](quest-v2/quadros.md) · [Prévia animada local](quest-v2/animacoes.html)

Abra animacoes.html localmente junto a comparacao.png. A primeira linha de cada par mostra o checkpoint 817cc9b e a segunda a revisão. Há pausa e avanço quadro a quadro. A prévia percorre todos os quadros, inclusive o primeiro da corrida, excluído no jogo.

As 37 células têm 128 × 128 px, RGBA e base na linha 121 contando do zero. A tabela numera as poses a partir de 1 e mede o retângulo e o total de pixels com alfa acima de 30. A comparação de bytes por folha não encontrou quadros idênticos. Poses semelhantes ainda são visíveis.

A máscara antiga excluía cores escuras da roupa. A nova extração usou a folha de recursos fornecida, recortes individuais e seleção da silhueta conectada. A cabeça dos saltos 3 e 4 e as áreas de tecido da caminhada e corrida foram recuperadas nos limites da fonte. A escala da vitória é 87% para compensar a altura de 84–85 px frente aos 73–74 px em repouso. O retrato vem da ficha de personagem. Os quatro itens perderam margens transparentes assimétricas. As folhas conceituais completas continuam fora do site.

### Problemas artísticos restantes e substituições

| Recurso | Quadros | Evidência e necessidade |
|---|---|---|
| run.png | 1 | Apenas uma perna distinguível na referência. Excluído da reprodução. Substituir por pose com as duas pernas legíveis. |
| run.png | 2–5 e 6–8 | Grupos de passadas semelhantes, com pouco contraste na perna recuada. Para um ciclo contínuo, redesenhar o conjunto 1–8 com apoios alternados. |
| walk.png | 1–8 | O original repete o mesmo lado do passo em boa parte do ciclo. Melhorar alternância de pés e braços. |
| jump.png | 2–4 | Sobreposição de pernas e variação de altura na subida. Revisar poses no ar em conjunto. |
| interact.png | 4 | Brilho incorporado à mão. Fornecer a pose limpa com o brilho separado para ajustar o efeito. |
| idle.png e victory.png | 1–6 e 1–5 | Variação sutil no repouso e mudança de proporções na comemoração. Sem perda corporal que exija substituição imediata. |
| death.png | ausente | Para substituir o efeito temporário, fornecer uma sequência de queda, por exemplo seis poses sem repetição. Até lá, opacidade e partículas sinalizam a recuperação ilimitada. |

Entregar folhas horizontais PNG RGBA sem fundo, células 128 × 128, voltadas para a direita, referência horizontal x=64, pés em y=121 nos apoios, proporção compatível com repouso e sem resíduos das poses vizinhas. Manter cabelo castanho acobreado, barba, óculos, mochila, físico e roupas. Atualizar o manifesto e reativar o primeiro quadro da corrida somente após revisão. Para alta resolução, fornecer fontes maiores antes da montagem.

Os quatro fundos compostos medem apenas 220 ou 221 × 132 px. A ampliação suaviza a ilustração. As estantes, passarelas e o escritório usam formas do Phaser. Não há pinturas inéditas de interiores nem camadas originais de parallax. Para evoluir, fornecer fundos de pelo menos 1480 × 792, planos transparentes com o mesmo enquadramento e, opcionalmente, a biblioteca e a sala em arte própria. A configuração aceita texturas adicionais previamente carregadas e fator de rolagem por plano.

## Implementação

Em client/src/quest, levels.ts define os quatro mapas, world.ts desenha a geometria e engine.ts coordena movimento e animações. A bandeira salva a última posição válida e o inventário sobrevive à queda. session.ts descreve os estados. Dialogue.tsx e story.ts separam a apresentação da física e preservam os textos originais em português. A preferência de movimento reduzido elimina a digitação, o deslocamento decorativo e as partículas. A passarela conserva o movimento necessário à travessia.

O componente React remove listeners e destrói a instância ao sair. O diálogo encerra seu temporizador ao desmontar. O modo ampliado ocupa a janela se a API de tela cheia for recusada. Não foram adicionadas dependências, serviços externos, persistência ou áudio.

## Validação

Execute `npm run ci`, `npm audit` e `git diff --check`. O Playwright grava as evidências em test-results. A jornada usa eventos reais de teclado com saltos individuais por posição. Verifica queda após coleta, ponto de retorno, inventário, plataforma móvel, diálogos, estado final e links. Há cobertura móvel com toque, idiomas, larguras variadas, erro de imagem e tela cheia com fallback. A simulação usa Chromium. Safari, Firefox, aparelhos físicos e leitores de tela continuam pendentes de validação manual.

| JavaScript em kB (gzip) | 817cc9b | Revisão |
|---|---:|---:|
| Entrada | 262,99 (84,79) | 262,99 (84,79) |
| Quest | 6,40 (3,18) | 14,18 (6,74) |
| Motor sob demanda | 1.211,25 (333,94) | 1.213,86 (335,15) |

O Vite avisa sobre o tamanho do arquivo do motor. O Phaser continua fora da entrada e só é solicitado ao iniciar. A aprovação visual permanece pendente de homologação manual.


### Partida em português

O percurso automatizado com caminhada, uma queda, animações e espera pela digitação integral levou 121,34 segundos. O percurso acelerado com Shift e avanço imediato dos diálogos levou cerca de 78 segundos. O tempo depende da leitura e das tentativas.

[Galeria](quest-v2/galeria.png) · [Caneta](quest-v2/pt-story0.png) · [Caderno](quest-v2/pt-story1.png) · [Notebook](quest-v2/pt-story2.png) · [Contrato](quest-v2/pt-story3.png) · [Queda com partículas](quest-v2/pt-fall.png) · [Vitória](quest-v2/pt-end.png)

Na validação local desta revisão, npm run ci passou com cinco testes unitários e 18 testes Playwright. O npm audit indicou zero vulnerabilidades e a verificação de espaços do Git passou.
