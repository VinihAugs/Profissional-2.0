import { z } from "zod";
const line = z.string().min(1);
const copy = z.tuple([line, line, line]);
const dimensions = z.tuple([
  z.number().int().positive(),
  z.number().int().positive(),
]);
const project = z.object({
  id: z.number().int().positive(),
  slug: line.regex(/^[a-z0-9-]+$/),
  title: line,
  repo: line.url().startsWith("https://github.com/VinihAugs/"),
  link: line.url().startsWith("https://"),
  tech: z.array(line).nonempty(),
  dimensions,
  imageUrl: line.regex(/^\/[a-z0-9-]+\.webp$/),
  summary: copy,
  problem: copy,
  flow: copy,
  decision: copy,
  security: copy,
  tests: copy,
  alt: copy,
  category: copy,
  color: line.regex(/^#[a-f0-9]{6}$/),
  diagram: z.tuple([line, line, line]),
  detail: z
    .object({ dimensions, src: line.regex(/^\/[a-z0-9-]+\.webp$/), alt: copy })
    .optional(),
});
export const catalog = z
  .array(project)
  .superRefine((items, ctx) => {
    for (const key of ["slug", "id"] as const)
      if (new Set(items.map((p) => p[key])).size !== items.length)
        ctx.addIssue({ code: "custom", message: key });
  })
  .parse([
    {
      id: 1,
      slug: "genesis",
      title: "Genesis Ecommerce",
      repo: "https://github.com/VinihAugs/GenesisEcommerce",
      link: "https://genesis-ecommerce.vercel.app",
      tech: ["Next.js", "React", "TypeScript", "RSC"],
      imageUrl: "/genesis-ecommerce.webp",
      dimensions: [1440, 900],
      summary: [
        "Shop with a cart and simulated Pix checkout.",
        "Loja com carrinho e checkout Pix simulado.",
        "カートとPix決済シミュレーションを備えたストア。",
      ],
      problem: [
        "How can a phone approve a purchase without losing later cart edits?",
        "Como aprovar pelo celular sem perder edições posteriores no carrinho?",
        "スマホで承認する間に変更したカートをどう保つか。",
      ],
      flow: [
        "Server Components load products. The original tab polls for the QR decision.",
        "Server Components carregam produtos. A aba original consulta a decisão do QR.",
        "Server Componentsで商品を読み込み、元のタブでQRの承認状態を確認します。",
      ],
      decision: [
        "A snapshot protects new items, but closing the tab can lose the order history.",
        "Uma cópia preserva itens novos, mas fechar a aba pode perder o histórico da compra.",
        "注文時の内容を固定します。タブを閉じると履歴が残らない場合があります。",
      ],
      security: [
        "The API recalculates prices. No money moves.",
        "A API recalcula preços. Não há transferência real.",
        "APIで価格を再計算します。実際の送金はありません。",
      ],
      tests: [
        "Node pricing tests and Playwright QR flow. Redis requires separate validation.",
        "Preços em Node e fluxo QR no Playwright. Redis exige validação separada.",
        "Nodeで価格、PlaywrightでQRを検証。Redisは別途確認が必要です。",
      ],
      color: "#22d3ee",
      category: ["E-commerce", "Comércio eletrônico", "ECサイト"],
      diagram: ["React", "Next.js RSC", "Pix (demo)"],
      alt: [
        "Product search, filters and catalog",
        "Busca, filtros e catálogo de produtos",
        "商品検索、絞り込み、カタログ",
      ],
      detail: {
        src: "/cart.webp",
        dimensions: [1440, 1024],
        alt: [
          "Shopping cart with simulated checkout",
          "Carrinho com checkout simulado",
          "決済をシミュレートするカート",
        ],
      },
    },
    {
      id: 2,
      slug: "yoda-comms",
      title: "YODA COMMS",
      repo: "https://github.com/VinihAugs/MyDiscord",
      link: "https://mymy-ruddy.vercel.app",
      tech: ["WebRTC", "Next.js", "PostgreSQL"],
      imageUrl: "/mymy-ruddy.webp",
      dimensions: [1440, 900],
      summary: [
        "Temporary rooms for chat, voice and screen sharing.",
        "Salas temporárias de texto, voz e compartilhamento de tela.",
        "チャット、通話、画面共有ができる一時ルーム。",
      ],
      problem: [
        "Let guests join a call without an account.",
        "Permitir chamadas entre convidados sem cadastro.",
        "アカウントなしで通話に参加できるようにする。",
      ],
      flow: [
        "Next.js handles signaling. PostgreSQL tracks rooms. WebRTC carries media.",
        "Next.js faz a sinalização, PostgreSQL mantém salas e WebRTC transporta mídia.",
        "Next.jsで接続情報を交換し、PostgreSQLで部屋を管理。音声はWebRTCで送ります。",
      ],
      decision: [
        "Direct connections reduce relay traffic. Restricted networks may need TURN.",
        "Conexões diretas reduzem tráfego intermediário. Redes restritas podem exigir TURN.",
        "直接通信で中継を減らします。ネットワークによってはTURNが必要です。",
      ],
      security: [
        "Participant tokens scope access to rooms.",
        "Tokens de participante restringem o acesso às salas.",
        "参加者トークンでルームへのアクセスを制限します。",
      ],
      tests: [
        "Synthetic media and PGlite. Production TURN unverified.",
        "Mídia sintética e PGlite. TURN em produção não verificado.",
        "疑似メディアとPGliteで検証。本番のTURNは未確認です。",
      ],
      color: "#8b5cf6",
      category: [
        "Real-time communication",
        "Comunicação em tempo real",
        "リアルタイム通信",
      ],
      diagram: ["WebRTC", "Next.js", "PostgreSQL"],
      alt: [
        "Test room with two fictitious participants",
        "Sala de teste com dois participantes fictícios",
        "架空の参加者2名のテストルーム",
      ],
    },
    {
      id: 3,
      slug: "ai-interview",
      title: "AI Interview Pro",
      repo: "https://github.com/VinihAugs/entrevista_2.0",
      link: "https://entrevista-2-0.vercel.app",
      tech: ["React", "Vite", "TypeScript", "Zod"],
      imageUrl: "/entrevista-2-0.webp",
      dimensions: [1366, 950],
      summary: [
        "Interview practice with a local demo or your own AI key.",
        "Treino de entrevistas com demo local ou chave própria de IA.",
        "ローカルデモまたは自分のAIキーで面接練習。",
      ],
      problem: [
        "Practice before configuring a provider.",
        "Praticar antes de configurar um provedor.",
        "プロバイダーの設定前に練習できるようにする。",
      ],
      flow: [
        "React runs the demo locally. A Node endpoint connects to Gemini or OpenAI.",
        "React executa a demo localmente. Um endpoint Node conecta Gemini ou OpenAI.",
        "デモはReact内で動作し、AI利用時はNode経由でGeminiかOpenAIに接続します。",
      ],
      decision: [
        "Batching questions reduces requests but rules out adaptive follow-ups.",
        "Gerar em lote reduz chamadas, mas impede perguntas adaptadas à última resposta.",
        "一括生成で通信を減らしますが、回答に応じた追加質問はできません。",
      ],
      security: [
        "Zod checks scores and IDs. Only use a key you control.",
        "Zod valida notas e IDs. Use apenas uma chave sob seu controle.",
        "Zodで点数とIDを検証。自分で管理するキーのみ使用してください。",
      ],
      tests: [
        "Demo and simulated responses. Live providers unverified.",
        "Demo e respostas simuladas. Provedores reais não verificados.",
        "デモと模擬応答で検証。実際のAPIは未確認です。",
      ],
      color: "#3b82f6",
      category: ["AI & education", "IA e educação", "AIと教育"],
      diagram: ["React", "Node.js", "Gemini / OpenAI"],
      alt: [
        "Practice interview with demo answers",
        "Entrevista de treino com respostas de demonstração",
        "デモ回答を使った面接練習",
      ],
    },
    {
      id: 4,
      slug: "arcane-registry",
      title: "Arcane Registry",
      repo: "https://github.com/VinihAugs/RPG",
      link: "https://arcane-registry.vercel.app",
      tech: ["React", "Express", "MongoDB", "JWT", "OAuth"],
      imageUrl: "/arcane-registry.webp",
      dimensions: [1366, 860],
      summary: [
        "RPG character sheets in Portuguese, English and Japanese.",
        "Fichas de RPG em português, inglês e japonês.",
        "ポルトガル語、英語、日本語に対応したRPGキャラクターシート。",
      ],
      problem: [
        "Keep each player’s characters private.",
        "Manter as fichas privadas por jogador.",
        "プレイヤーごとにシートを保護する。",
      ],
      flow: [
        "React sends edits to Express, which checks ownership before accessing MongoDB.",
        "React envia edições ao Express, que verifica o dono antes de acessar MongoDB.",
        "Reactから編集内容を送り、Expressが所有者を確認してMongoDBにアクセスします。",
      ],
      decision: [
        "Tab storage survives reloads but injected scripts could read tokens.",
        "O token sobrevive à recarga da aba, mas scripts injetados poderiam lê-lo.",
        "再読み込み後もトークンは残りますが、挿入されたスクリプトから読み取れるリスクがあります。",
      ],
      security: [
        "JWT sessions and server-side Google identity checks.",
        "Sessões JWT e verificação da identidade Google no servidor.",
        "JWTセッションを使用し、サーバーでGoogleの本人確認を行います。",
      ],
      tests: [
        "Google key distribution simulated. Live consent unverified.",
        "Distribuição de chaves Google simulada. Consentimento real não verificado.",
        "Google鍵配信を模擬。本番の同意画面は未確認です。",
      ],
      color: "#c084fc",
      category: ["RPG tools", "Ferramentas de RPG", "RPGツール"],
      diagram: ["React", "Express", "MongoDB"],
      alt: [
        "Sample character sheet for Lyra",
        "Ficha da personagem fictícia Lyra",
        "架空のキャラクター「Lyra」のシート",
      ],
    },
    {
      id: 5,
      slug: "cinescope",
      title: "CineScope",
      repo: "https://github.com/VinihAugs/cinescope",
      link: "https://cinescope-rust-one.vercel.app",
      tech: ["Vue", "Pinia", "TypeScript", "TMDB"],
      imageUrl: "/cinescope-rust-one.webp",
      dimensions: [1360, 900],
      summary: [
        "Find films and series in Portuguese, English and Japanese.",
        "Busca de filmes e séries em português, inglês e japonês.",
        "ポルトガル語、英語、日本語で映画やドラマを検索。",
      ],
      problem: [
        "Explore TMDB without embedding credentials in the browser.",
        "Explorar o TMDB sem incluir credenciais no navegador.",
        "ブラウザに認証情報を渡さずにTMDBを検索する。",
      ],
      flow: [
        "Vue 3 renders results. Pinia manages state. Node queries TMDB.",
        "Vue 3 exibe resultados, Pinia gerencia estado e Node consulta o TMDB.",
        "Vue 3で結果を表示し、Piniaで状態を管理。NodeがTMDBに問い合わせます。",
      ],
      decision: [
        "A proxy adds a network hop. Without a token the API returns 503.",
        "O proxy adiciona uma etapa de rede. Sem token a API retorna 503.",
        "プロキシを経由する分、通信が増えます。トークン未設定時は503を返します。",
      ],
      security: [
        "The TMDB token stays on the server.",
        "O token do TMDB fica no servidor.",
        "TMDBトークンはサーバーだけで扱います。",
      ],
      tests: [
        "Browser tests use fixtures. Live catalog unverified.",
        "Testes de navegador usam dados simulados. Catálogo real não verificado.",
        "ブラウザテストは固定データを使用。実際のカタログは未確認です。",
      ],
      color: "#ef4444",
      category: ["Film discovery", "Descoberta de filmes", "映画検索"],
      diagram: ["Vue + Pinia", "Node.js", "TMDB"],
      alt: [
        "Catalog with test titles",
        "Catálogo com títulos de teste",
        "テスト作品のカタログ",
      ],
      detail: {
        src: "/film.webp",
        dimensions: [1360, 900],
        alt: [
          "Film details with test data",
          "Detalhes do filme com dados de teste",
          "テストデータを使った映画の詳細",
        ],
      },
    },
  ]);
