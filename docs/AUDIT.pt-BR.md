# Auditoria do portfólio 3.0

30/12/2026 · VinihAugs/Profissional-2.0 · checkpoint técnico em feat/portfolio-3, antes do redesign.

## Ponto de partida

HEAD `a5a41663f212d2d0e1aee17d127a93c224321fc5`. Árvore e índice inicialmente limpos. Conferidos remoto, status, diff, inventário rastreado, lockfile npm, build, vercel.json e fluxos principais do cliente e servidor. A inspeção de componentes auxiliares, binários, documentação antiga e histórico foi parcial. A leitura automatizada dos arquivos não equivale a uma revisão manual linha a linha.

Scripts iniciais dev, build, build:server, start, check e db:push. Não havia suíte automatizada nem lint configurados. Start encadeava atualização do schema. O servidor dependia de DATABASE_URL ao importar módulos e usava seed condicionado à tabela vazia. Alterar o seed não atualizava uma base preenchida. O fallback de categoria podia ocultar divergência do schema. A home reunia formulário, efeitos e paginação. Havia links sociais invisíveis e ícones inconsistentes. A preferência linguística dependia de storage disponível.

Node portátil 22.22.0 com SHA-256 conferido e npm 10.9.4 no Windows. Ferramentas locais em .tools ignoradas. A versão original foi compilada com npm run build após npm ci --ignore-scripts. npm run check e build passaram. Não executei o start antigo. As primeiras tentativas falharam por instalação ainda em andamento e restrição uv_os_get_passwd no sandbox. Preview estático isolado, com APIs e terceiros bloqueados. Imagens anteriores documentam a primeira tela sem dados do banco.

## Evidências de interface

| Página | Desktop 1440 | Mobile 390 |
|---|---|---|
| Antes | [Imagem](before-desktop.webp) | [Imagem](before-mobile.webp) |
| Home | [Imagem](home-1440.png) | [Imagem](home-390.png) |
| Projetos | [Imagem](projects-1440.png) | [Imagem](projects-390.png) |
| Genesis | [Imagem](projects-genesis-1440.png) | [Imagem](projects-genesis-390.png) |
| Sobre | [Imagem](about-1440.png) | [Imagem](about-390.png) |
| Contato sem chave | [Imagem](contact-1440.png) | [Imagem](contact-390.png) |
| Lanterna revelada | [Imagem](secret-1440.png) | [Imagem](secret-390.png) |

Mesmas dimensões iniciais de viewport, altura 900. Capturas novas de página inteira, Chromium headless com movimento reduzido e WebGL desativado. A imagem não compara tempo de renderização. A navegação móvel mantém links visíveis, sem menu recolhível. A marca mantém preto, amarelo e tipografia editorial do sistema. A arte CSS substitui o fundo 3D. Não há loop de renderização, scroll controlado nem dependência de animação para ler conteúdo.

## Revisão da experiência original

O módulo [Lanterna](secret.md) restaura o seletor, os três cartões e a citação de a5a4166, o feixe por mouse ou toque, o guia e os quatro comandos de voz. O layout compartilhado, o botão Revelar e a saída sem microfone foram preservados. A textura passou a ser local em CSS. A futura migração para Creative Lab não foi implementada.

O novo build separa o CSS geral (3,00 kB) do CSS de /secret (3,81 kB). O JavaScript da rota mede 10,27 kB, ou 5,15 kB gzip. Os quatro testes adicionais passaram em Chromium. Axe não encontrou violações no diálogo sem suporte de voz. Reconhecimento, comandos, erro e interrupções foram simulados. Não houve acesso a microfone físico. A restauração da lanterna não exigiu dependências adicionais.

## Catálogo e evidências externas

Todos os cinco links de repositórios responderam 200 em GET anônimo. As cinco demos responderam 200 e exibiram os títulos esperados no Chromium. A ferramenta web inicial não conseguiu abrir as páginas. A segunda verificação bloqueou APIs e métodos diferentes de GET. Esses resultados não comprovam o funcionamento de serviços externos. Foram consultados os READMEs e os relatórios técnicos. Testes dos projetos são descritos conforme a documentação de origem, sem reexecução.

| Fonte e auditoria | Demo | Evidência e limite |
|---|---|---|
| [Genesis](https://github.com/VinihAugs/GenesisEcommerce) · [relatório](https://github.com/VinihAugs/GenesisEcommerce/blob/HEAD/docs/AUDIT.pt-BR.md) | [Loja](https://genesis-ecommerce.vercel.app) | RSC e Pix simulado. Sem pagamento nem validação de Redis. |
| [YODA](https://github.com/VinihAugs/MyDiscord) · [relatório](https://github.com/VinihAugs/MyDiscord/blob/HEAD/docs/AUDIT.pt-BR.md) | [Salas](https://mymy-ruddy.vercel.app) | A página abriu sem CSS no ambiente restrito. Usei a [captura de teste](https://github.com/VinihAugs/MyDiscord/blob/HEAD/docs/screenshots/room.png) com participantes fictícios. TURN opcional, produção não confirmada. |
| [Interview](https://github.com/VinihAugs/entrevista_2.0) · [relatório](https://github.com/VinihAugs/entrevista_2.0/blob/HEAD/docs/AUDIT.pt-BR.md) | [Treino](https://entrevista-2-0.vercel.app) | Gemini e OpenAI documentados. Sem chaves nem inferência real. |
| [Arcane](https://github.com/VinihAugs/RPG) · [relatório](https://github.com/VinihAugs/RPG/blob/HEAD/docs/AUDIT.pt-BR.md) | [Fichas](https://arcane-registry.vercel.app) | Projeto RPG atual. Google OAuth real não exercitado. |
| [CineScope](https://github.com/VinihAugs/cinescope) · [relatório](https://github.com/VinihAugs/cinescope/blob/HEAD/docs/AUDIT.pt-BR.md) | [Lista](https://cinescope-rust-one.vercel.app) | Captura da lista vazia. Catálogo TMDB bloqueado na sessão. |

A ordem é editorial. As telas são WebP com dimensões reservadas. O material anterior indica FATEC São Paulo e período 2020–2025. Conclusão em 2025 e experiência de 5+ anos informadas pelo proprietário. Não foi encontrada base para atribuir autoria exclusiva ou delimitar responsabilidades individuais em cada projeto. Confirmar essas contribuições antes de detalhá-las. Sem currículo fornecido, telefone, promessas de visto ou proficiência declarada. Revisão de japonês por nativo pendente.

## Medição e qualidade

Comparação dos arquivos de produção gerados pelo Vite no mesmo ambiente Node, sem chave de captcha, em kB decimais arredondados. Soma dos chunks inclui módulos sob demanda. Não representa bytes transferidos na primeira visita. Mapas de código excluídos da soma e desativados no novo build. Versões de dependências mudaram durante a correção dos alertas.

| Métrica | Inicial | Final |
|---|---:|---:|
| Todos os chunks JS | 1501,91 | 269,85 |
| Maior JS | 859,99 (Three) | 254,39 (index) |
| CSS | 77,26 | 6,81 |
| Alertas npm | 53 | 0 |

Antes, em kB, charts 0,47 · ThreeBackground 1,05 · Lenis 16,98 · Query 34,45 · UI 59,63 · index 70,02 e 203,38 · Motion 114,99 · React 140,95 · Three 859,99. Depois, About 1,46 · Contact 1,83 · Projects 1,90 · Secret 10,27 · index 254,39 (81,59 gzip). O build emite avisos de comentários de otimização do Zod removidos pelo Rollup. A configuração anterior forçava chunks de bibliotecas mesmo para recursos pouco utilizados. Removidos componentes Radix da antiga camada visual, Three, Framer, Lenis, GSAP, sessão e Passport após levantamento de imports. Na revisão final, removemos bibliotecas sem importações, incluindo adaptadores de estilos, tipos antigos e o SDK Resend. O envio continua pela API REST. O npm sinalizou fim de suporte do ESLint 9.

| Classificação | Resultado |
|---|---|
| PASS | Antes da limpeza final, npm ci --ignore-scripts em diretório isolado, 441 pacotes instalados. npm audit final sem alertas. npm audit inicial indicou 1 baixo, 11 moderados, 37 altos e 4 críticos. Correções compatíveis e atualizações específicas do Drizzle e Zod. Sem force ou legacy-peer-deps. |
| PASS | npm run lint, npm run check, npm run build. Servidor compilado local respondeu 200 em /api/health, /api/projects, /projects/genesis e /about após sinal de escuta. |
| PASS / MOCK | npm test, 4 testes. Zod, injeção de dependências no Express, limites, parâmetros, honeypot, hostname, action, erro de verificação e notificação após persistência. Sem banco ou e-mail real. |
| PASS / MOCK | npm run ci completo. 12 testes Playwright em Chromium, incluindo 320, 390, 768 e 1440 px, links diretos, filtros, idiomas, storage indisponível, 404, teclado, movimento reduzido e sem WebGL. Axe sem violações detectadas em home, catálogo, Genesis, sobre, contato sem chave e lanterna revelada a 1440 px. Formulário em servidor de teste com script simulado, expiração, 403, 429, timeout de rede simulado e 201. |
| FAIL intermediário | Instalação concorrente deixou módulos incompletos durante uma execução. Playwright e axe usavam tipos diferentes. Versões alinhadas. Primeiro Tab ignorava skip link porque o layout focava main na montagem. Foco programático passou a ocorrer somente nas trocas de rota. |
| NOT TESTED | Lighthouse, métricas de campo, zoom real, leitor de tela, outros motores, hardware de áudio, voz real, Google, TURN, TMDB, Postgres, Resend, Turnstile real, Vercel e GitHub Actions remoto. Axe não estabelece conformidade WCAG integral. |

## Revisão do checkpoint

- A suíte final npm run ci passou localmente com Node 22.22.0. Inclui ESLint, TypeScript, quatro testes Node, build e doze testes Playwright em Chromium. Os testes extras cobrem títulos localizados em rotas com barra final e rejeição de dados de contato malformados. O aviso de falha de notificação é deliberado no teste de persistência simulada.
- A instalação isolada de 441 pacotes descrita na etapa inicial antecede a limpeza de dependências. Para o lockfile final, npm ci --dry-run --ignore-scripts --no-audit --offline verificou a resolução e npm audit retornou zero alertas. O estado da CI remota deve ser conferido pelo SHA da branch.
- A varredura local de arquivos e do build comparou padrões e valores do ambiente histórico sem imprimir credenciais. O histórico preexistente não foi alterado. Arquivos .env.* ficam ignorados, exceto .env.example. O Compose local exige senha explícita e publica a porta apenas no loopback.
- As capturas da etapa anterior permanecem válidas. Não houve redesign, nova experiência, alteração da configuração Vercel ou aplicação de SQL. O preview automático, se houver, exige validação independente.

## Segurança, implantação e reversão

- .env estava rastreado. Removido apenas do índice, junto com o estado local de agente Replit. Arquivos locais preservados. Triagem por padrões em HEAD e git log --all encontrou referências de conexão em .env, exemplo, script antigo e arquivos históricos. Padrões podem incluir exemplos. Nenhum valor reproduzido. **Revogar ou rotacionar credenciais reais expostas de banco e SMTP antes da publicação.** Conferir acessos e cópias históricas. O histórico não foi reescrito. A varredura dos assets compilados pelos mesmos indicadores e nomes de segredos não encontrou correspondências. Não é prova de ausência de segredos.
- Catálogo e contrato puro em shared. O schema Drizzle mantém as duas tabelas. GET /api/projects muda origem e IDs, sem escrever em projects. Conferir consumidores externos. O pool só é importado ao salvar. Ausência de coluna falha explicitamente sem tentativas alternativas. Sem seed, migração ou db:push. db:generate apenas propõe SQL. Para base existente não aplicar migração inicial.
- Express limita JSON e requisições por instância. Sem CORS permissivo ou confiança automática em proxy. Helmet permite challenges.cloudflare.com no Express de produção. Os assets estáticos servidos diretamente pela Vercel não passam pelo Helmet. Conferir política equivalente em preview. Confirmar topologia antes de habilitar TRUST_PROXY e verificar se o IP percebido é o do cliente. Rate limit local pode ser compartilhado por visitantes ou contornado entre instâncias.
- POST /api/contact retorna 201 após persistência mesmo se a notificação falhar. Logs não incluem conteúdo de mensagens ou erros dos provedores. Falha de rede pode deixar recebimento incerto. Não há idempotência distribuída. Definir prazo de retenção, operador e rotina de exclusão incluindo backups antes de ativar o formulário. A função reinicia a inicialização após rejeição. Health é liveness, sem probe de banco.
- Revisar [.env.example](../.env.example) e [operação](../README.pt-BR.md). No preview isolado, verificar Node 22, TLS, variáveis, domínio permitido, action contact, CSP e rotas diretas. Não usar banco de produção. Autorizar separadamente testes reais. Sem alterações de Vercel, DNS, banco ou provedores nesta entrega.
- SEO da SPA limitado ao HTML genérico com título e descrição atualizados em JS. A rota desconhecida mostra 404 visual, mas o fallback pode responder 200. Adiar prerender até definir URLs linguísticas, manifesto de rotas e hidratação. Revisar compartilhamento social em preview.
- Promover só após revisão. Em regressão, restaurar artefato conhecido com variáveis compatíveis e inicialização sem db:push. Para reativar o catálogo antigo, recuperar o adaptador de leitura do Git e testar contra réplica antes de trocar a origem. Nenhuma tabela precisa ser restaurada por esta entrega.

## Avaliação técnica

Notas editoriais de 0 a 10 para orientar revisão, sem caráter de certificação.

| Critério | Antes | Depois | Motivo |
|---|---:|---:|---|
| Código | 5 | 8 | Home menor e responsabilidades distribuídas. Ainda há textos inline. |
| Arquitetura | 4 | 8 | Catálogo versionado e API independente do banco para leitura. |
| Stack | 6 | 8 | React e Wouter preservados, menos bibliotecas sobrepostas. |
| Segurança | 3 | 6 | Startup seguro e validação no servidor. Rotação e proxy pendentes. |
| Performance | 4 | 8 | Menos JS e imagens WebP. Faltam medições de campo. |
| Testes | 1 | 7 | Suíte local e workflow. Faltam provedores reais e outros motores. |
| Acessibilidade | 4 | 7 | Foco, skip link e alternativa sem voz. Falta avaliação assistiva. |
| Documentação | 5 | 8 | Guias bilíngues, evidência e plano de reversão. |
| Diferencial | 6 | 8 | Lanterna opcional e discussões técnicas em três idiomas. |
| Valor para portfólio | 5 | 8 | Cinco cases verificáveis. Faltam CV e escopo individual confirmado. |
