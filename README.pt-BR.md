# VINICIUS.DEV

[English](README.md) · [Auditoria e evidências](docs/AUDIT.pt-BR.md)

## Desenvolvimento

Use Node 22 e npm. Execute `npm ci` e `npm run dev`. Acesse 127.0.0.1 na porta 5000. A navegação dispensa credenciais. Para testar em ambiente isolado, exporte as variáveis de [.env.example](.env.example) no shell. Nunca carregue o .env histórico. Só VITE_TURNSTILE_SITE_KEY é pública e precisa estar presente no build para habilitar o formulário.

Instale Chromium com `npx playwright install chromium`. Execute `npm run ci` para ESLint, TypeScript, testes Node, build e Playwright. Execute também `npm audit`. CAPTURE=1 atualiza capturas e CHROME_PATH permite selecionar o executável. O preview estático usa 4173 e o formulário simulado usa 4174. Para servir a versão compilada com Express, execute `npm run build` e `npm start`. HOST e PORT controlam a escuta local.

O Compose local opcional exige POSTGRES_PASSWORD no shell e expõe o Postgres apenas no endereço de loopback, na porta 5433 por padrão. Use uma senha exclusiva de desenvolvimento e mantenha os arquivos de ambiente fora do Git.

## Manutenção

React e Wouter compartilham navegação, idioma, foco e metadados. A home leva a /projects, /projects/:slug, /about, /contact e /lab. [Beyond the Surface](docs/secret.md) abre em /lab/beyond-the-surface e /secret por compatibilidade. The Hiring Quest está em fase conceitual. Edite [shared/catalog.ts](shared/catalog.ts) na ordem de exibição, preserve IDs e slugs e preencha cada texto em EN, PT-BR e JA. Valide os links e salve WebP sem dados sensíveis em client/public. Registre dimensões reais, categoria, cor, componentes da arquitetura e, se aplicável, imagem secundária. Consulte a [galeria de validação](docs/visual/README.md). Revise alt, foco, zoom e movimento reduzido. O catálogo Zod alimenta a SPA e GET /api/projects. IDs editoriais substituem os IDs do banco. Datas são nulas, ordenação por data segue a editorial e hobbies retorna lista vazia. A tabela antiga permanece.

## Operação

Na Vercel, confira vercel.json, dist/public e api/[...path].ts em preview isolado. Verifique URLs diretas, assets, cabeçalhos, proxy e Turnstile antes de promover. A SPA atualiza metadados no cliente. Robôs sem JavaScript recebem HTML genérico e erros de rota podem responder 200. Não há SSR. Veja justificativa e plano de reversão na auditoria.

POST /api/contact recebe JSON até 16 KiB. TURNSTILE_HOSTNAME é o host exato sem protocolo. O servidor exige ação contact, TURNSTILE_SECRET_KEY e DATABASE_URL. PG_POOL_MAX começa em 2 por instância. Use TLS confiável. TRUST_PROXY=1 só com um proxy que sobrescreva endereços encaminhados. Sem CORS aberto. Cada instância aceita até 5 tentativas de contato e 100 chamadas de API por 15 minutos. GET /api/health indica apenas processo ativo.

201 confirma gravação em messages. RESEND_API_KEY, CONTACT_EMAIL e FROM_EMAIL habilitam notificação opcional sem garantia de entrega. Não há fila. Em caso de dúvida, confira a gravação antes de repetir. Cloudflare processa a verificação. Restrinja o acesso e defina retenção e exclusão inclusive de e-mails e backups. Não há expurgo automático.

Nenhuma alteração de schema é necessária. Para uma base nova, `npm run db:generate` propõe SQL local. Compare com o schema real em cópia isolada, revise e faça backup antes de qualquer aplicação autorizada. Nunca aplique o SQL inicial às cegas. Reverta para uma versão validada sem migração automática.

O pacote declara MIT. Preserve licenças de dependências, marcas e imagens. Consulte os créditos no [README](README.md).
