# Profissional 2.0 — Web Portfolio Builder

Portfólio interativo com foco em **apresentação profissional**, **experiência visual** e **backend simples e robusto** para armazenar projetos e mensagens de contato. O projeto combina uma interface moderna (animações, smooth scroll e background 3D) com uma API leve para listar projetos e receber contatos.

> **Status**: produção na Vercel (frontend + API Serverless) + Postgres gerenciado.

---

## Visão geral (o que este projeto entrega)

- **Página única** (Home) com seções de Hero, Trabalhos, Sobre e Contato.
- **Projetos em destaque** com **tabs** para separar **Técnico** e **Hobbies**.
- **Experiência interativa “Secret”**:
  - modo **Mouse** (efeito lanterna com máscara radial)
  - modo **Voz** (comandos por reconhecimento de fala)
  - toggle no topo para alternar modo sem reload.
- **API** para:
  - listar projetos (`GET /api/projects`)
  - receber mensagens do formulário (`POST /api/contact`)
- **Persistência em Postgres**:
  - projetos e mensagens ficam armazenados no banco.
- **E-mail de contato** via **Resend** (enviado pelo backend).

---

## Arquitetura (entendível em qualquer nível)

Este repositório é dividido em 3 partes principais:

- **`client/`**: aplicação React (Vite).  
  Aqui ficam páginas, componentes, animações e toda a UI.
- **`server/`**: backend Express (montado para rodar como Serverless na Vercel).  
  Expõe rotas `GET/POST` e conversa com o banco.
- **`shared/`**: contratos e schemas (Zod + Drizzle).  
  Garante que backend e frontend falem “a mesma língua” nos tipos/validações.

### Como roda na Vercel
Na Vercel, a API roda como **Serverless Function** em `api/[...path].ts`, que inicializa o app Express e encaminha requisições para as rotas do backend. O frontend é buildado e servido como **SPA** (com fallback para `index.html`).

Arquivos importantes:
- **`vercel.json`**: roteamento (SPA + `/api/*`).
- **`api/[...path].ts`**: handler serverless para as rotas da API.

---

## Stack / Bibliotecas

### Frontend
- **React** + **TypeScript**
- **Vite** (build e dev server)
- **TailwindCSS** + componentes UI (Radix-based)
- **TanStack Query** (data fetching/cache)
- **Framer Motion** (animações de entrada em cards)
- **GSAP + ScrollTrigger** (animações de texto/marquee e efeitos controlados por scroll)
- **Lenis** (smooth scroll)
- **Three.js (@react-three/fiber + drei)** (background 3D)
- **Lucide** (ícones)
- **Wouter** (roteamento leve)

### Backend
- **Node.js** + **Express**
- **Drizzle ORM** + **pg**
- **Zod** (validação)
- **express-rate-limit** (proteção contra abuso)
- **Helmet** (headers de segurança)
- **CORS** (controle de origem)
- **Resend** (envio de e-mails do formulário de contato)

---

## Mecânicas interativas (o “diferencial” do portfólio)

### 1) Background 3D (imersão)
O `ThreeBackground` usa `@react-three/fiber` e `drei` para criar um fundo com presença visual sem comprometer a leitura. A ideia é **sinalizar domínio técnico** e elevar percepção de qualidade.

### 2) Motion/entrada de projetos (clareza + impacto)
Os cards de projetos (`ProjectCard`) usam `framer-motion` com `useInView` para animar entrada com suavidade, evitando poluição visual e chamando atenção para cada projeto.

### 3) Scroll suave e animações (polimento)
- **Lenis** deixa o scroll mais fluido.
- **GSAP/ScrollTrigger** controla animações de texto e a faixa marquee.

### 4) Página `Secret` (experiência + narrativa)
Arquivo: `client/src/pages/Secret.tsx`

- **Modo Mouse**: efeito “lanterna” via `radial-gradient` numa máscara fixa.
- **Modo Voz**: comandos por **Web Speech API** (`SpeechRecognition` / `webkitSpeechRecognition`), com idioma baseado no i18n.
- **Toggle no topo** com ícones `Mouse`/`Mic` (Lucide) para alternar modo sem refresh.

Documentação completa:
- `docs/secret.md`
- `docs/documentacao-pagina-secret.html`

---

## API (rotas)

- **`GET /api/projects`**
  - Retorna a lista de projetos cadastrados no banco.
  - Suporta query params:
    - `limit` (1–100)
    - `offset` (0–10000)
    - `sort`: `id` | `createdAt`
    - `order`: `asc` | `desc`
    - `category`: `technical` | `hobbies`

- **`GET /api/projects/:id`**
  - Retorna um projeto específico.

- **`POST /api/contact`**
  - Valida payload com Zod
  - Salva a mensagem no banco
  - Envia e-mail via Resend
  - Anti-spam:
    - **Honeypot** (`website`)
    - **Turnstile** (quando configurado em produção)

---

## Banco de dados (Drizzle)

Schema em `shared/schema.ts`:

- **`projects`**
  - `title`, `description`, `category`, `tech[]`, `link`, `repo`, `imageUrl`
- **`messages`**
  - `name`, `email`, `message`, `createdAt`

---

## Variáveis de ambiente (produção)

### Obrigatórias
- **`DATABASE_URL`**: string de conexão Postgres (com SSL quando necessário)

### Contato (Resend)
- **`RESEND_API_KEY`**
- **`CONTACT_EMAIL`**
- **`FROM_EMAIL`** (recomendado: remetente verificado no Resend)

### Segurança / CORS
- **`ALLOWED_ORIGIN`**: domínio(s) permitido(s) (separados por vírgula)

### Opcional
- **`PG_POOL_MAX`**: tamanho do pool de conexões (padrão: 5)
- **`SEED_DATABASE=true`**: habilita seed em produção (use com cuidado)
- **Turnstile (anti-spam)**
  - **`VITE_TURNSTILE_SITE_KEY`**: site key (client)
  - **`TURNSTILE_SECRET_KEY`**: secret key (server)

---

## Rodando localmente

### 1) Instalar dependências

```bash
npm install
```

### 2) Configurar `.env`
Crie um arquivo `.env` na raiz com:

```bash
DATABASE_URL="postgres://..."
RESEND_API_KEY="..."
CONTACT_EMAIL="seuemail@exemplo.com"
FROM_EMAIL="no-reply@seudominio.com"
ALLOWED_ORIGIN="http://localhost:5173"
VITE_TURNSTILE_SITE_KEY="0x..."
TURNSTILE_SECRET_KEY="0x..."
```

### 3) Subir dev server

```bash
npm run dev
```

O backend e o frontend rodam juntos em desenvolvimento via `server/index.ts` e Vite middleware.

---

## Migração / manutenção de dados

### Aplicar mudanças de schema no banco (Drizzle)

```bash
npm run db:push
```

### Backfill de categorias (`projects.category`)
Depois de adicionar a coluna `category`, rode uma vez:

```bash
npx tsx script/backfill-project-categories.ts
```

---

## Build & Deploy

### Build local

```bash
npm run build
```

Gera:
- frontend em `dist/public`
- bundle do server em `dist/index.cjs` (para execução Node tradicional)

### Deploy na Vercel
- O projeto está preparado com `vercel.json` e `api/[...path].ts`.
- Configure as env vars no Project da Vercel.
- Faça o deploy.

---

## Filosofia de implementação (por quê assim?)

- **Separação clara** (`client/`, `server/`, `shared/`) para manutenção e evolução.
- **Contratos tipados** (Zod/Drizzle) para reduzir bugs de integração.
- **Interações com propósito**: efeitos visuais (GSAP/Three/Lenis) usados para fortalecer narrativa e percepção de qualidade, sem sacrificar legibilidade.
- **API pequena e confiável**: endpoints mínimos, validação rigorosa e proteção contra abuso (rate limit).

---

## Licença
MIT


