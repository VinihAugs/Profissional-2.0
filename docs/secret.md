# Tela `Secret` — Documentação Técnica (UI, libs, métodos e porquês)

## Objetivo da tela
A tela `Secret` (`client/src/pages/Secret.tsx`) é uma experiência interativa “easter egg” do portfólio: ela esconde conteúdo sob uma camada de “escuridão” e permite revelar/alterar estados por **interação com mouse** (efeito lanterna) ou por **comandos de voz** (Web Speech API).

## TL;DR (como funciona)
- **Modo Mouse**: o cursor (ou toque) controla uma máscara com `radial-gradient`, criando o “cone de luz”.
- **Modo Voz**: o reconhecimento de fala fica ativo e interpreta comandos (“acender/apagar/revelar/esquecer”) para mudar estados da tela.
- **Alternância**: o usuário escolhe o modo no modal inicial e pode alternar depois pelo botão fixo no topo (ícone `Mouse` / `Mic`).

---

## Onde está o código
- **Tela/feature**: `client/src/pages/Secret.tsx`
- **Traduções**: `client/src/lib/i18n.ts` (chave `secret.*`)
- **Contexto de idioma**: `client/src/contexts/LanguageContext.tsx`

---

## Bibliotecas / ferramentas utilizadas (e por quê)

### React (`react`)
- **Por quê**: composição de UI + estado/efeitos com hooks.
- **Usos principais na tela**:
  - `useState`: estados de interação/efeitos visuais.
  - `useEffect`: ciclo de vida do reconhecimento de voz e ajuste responsivo do raio.
  - `useCallback`: handlers estáveis (`handleMouseMove`, `toggleInteractionMode`) para evitar recriações desnecessárias.
  - `useRef`: referências mutáveis (`containerRef`, `recognitionRef`) sem re-render.

### Wouter (`wouter`)
- **Por quê**: roteamento simples/leve no client.
- **Uso**: `Link` para voltar ao `/#work`.

### TailwindCSS
- **Por quê**: estilização rápida e consistente, com utilitários para camadas (`z-index`), blur, bordas, transições e responsividade (`md:`).
- **Uso**: praticamente toda a UI (modal, overlays, botões, layout).

### Lucide (`lucide-react`)
- **Por quê**: ícones padronizados e leves.
- **Uso**: botão fixo do topo usa `Mic` (modo voz) e `Mouse` (modo mouse).

### Web Speech API (nativa do browser)
- **Por quê**: reconhecimento de voz **sem dependência externa** e com baixa fricção (quando suportado pelo navegador).
- **Uso**:
  - `window.SpeechRecognition` / `window.webkitSpeechRecognition`
  - `recognition.continuous = true` para ouvir continuamente
  - `recognition.lang` ligado ao idioma (`pt-BR` / `en-US`)

---

## Estrutura de camadas (UI/UX)
A tela é construída por camadas para permitir o efeito “lanterna”:

1. **Conteúdo** (atrás): textos/cards (`pointer-events-none` para evitar seleção/cliques em elementos decorativos).
2. **Máscara de escuridão** (por cima): `div` fixa cobrindo a tela (`fixed inset-0`) com `background` dinâmico.
3. **Glow/bulbo** (por cima da máscara): um círculo levemente brilhante no centro do “cone”.
4. **Overlays**:
   - modal inicial (seleção de modo)
   - instruções (dependem do modo)
5. **Controles**:
   - botão “Voltar”
   - botão fixo do topo para alternar modo

### Por que esse design em camadas?
- Mantém o conteúdo “intocado” e controla o efeito apenas via CSS `background`.
- Evita uso de canvas/WebGL para algo que CSS resolve bem (mais leve e simples).
- Facilita transições e estados (ex.: “luz total” vira `transparent`).

---

## Estados principais (o que cada um faz e por quê)
Dentro do componente `FlashlightWall`:

- **`interactionMode: 'mouse' | 'voice' | null`**
  - **Por quê**: fonte única da verdade para o modo atual.
  - `null` força o modal inicial para o usuário escolher (evita comportamento “mágico” sem contexto).

- **`mousePos: {x, y}`**
  - **Por quê**: posição do ponto focal do `radial-gradient` no modo mouse.

- **`isInside: boolean`**
  - **Por quê**: controla se o “cone de luz” está ativo.
  - Permite fallback elegante: quando o usuário “sai”, vira escuridão total, com transição.

- **`flashlightRadius: number`**
  - **Por quê**: responsividade simples para garantir boa leitura em mobile vs desktop.

- **`isFullLight: boolean`**
  - **Por quê**: estado “acender/apagar” que remove a máscara e revela tudo.

- **`isDisintegrated: boolean`**
  - **Por quê**: efeito dramático de “sumir/revelar” do conteúdo (opacity + blur + transform).

- **`recognitionRef`**
  - **Por quê**: manter uma instância do reconhecimento de voz viva entre renders sem colocar no estado.
  - Evita re-render quando a instância muda e evita re-instanciar desnecessariamente.

---

## Modo Mouse (efeito “lanterna”)

### Método usado
Uma `div` fixa (`fixed inset-0`) recebe um `background` com:
- `radial-gradient(circle Rpx at Xpx Ypx, transparent 0%, rgba(0,0,0,0.98) 80%, rgba(0,0,0,1) 100%)`

### Por que `radial-gradient`?
- É um truque de CSS muito eficiente: barato de implementar e “bom o suficiente” visualmente.
- Permite “buraco” transparente com borda suave sem cálculos complexos.

### Por que `cursor-none` no modo mouse?
O efeito “mágico” fica mais imersivo sem o cursor padrão.  
**Porém**, isso pode atrapalhar a usabilidade — por isso o botão do topo força `cursor-auto` para ficar clicável/visível.

### Detalhe importante: coordenadas relativas
O `mousePos` é calculado relativo ao container (`getBoundingClientRect()`), garantindo que o gradiente se alinhe ao elemento correto mesmo com scroll/layout.

---

## Modo Voz (reconhecimento e comandos)

### Setup do reconhecimento
O `useEffect` cria o `SpeechRecognition` e configura:
- **`continuous = true`**: mantém a escuta ativa
- **`lang`**: `pt-BR` ou `en-US` de acordo com o `language`
- **`interimResults = false`**: simplifica (só processa resultado final)

### Interpretação de comandos
O código normaliza o texto:
- `toLowerCase()`, `trim()`, remove espaços extras
E checa palavras-chave com `includes()` (tolerante e simples).

Comandos atuais (exemplos):
- **Acender**: liga `isFullLight`
- **Apagar**: desliga `isFullLight`
- **Esquecer**: liga `isDisintegrated`
- **Revelar**: desliga `isDisintegrated`

### Por que ignorar resultados quando não está no modo voz?
No `onresult`, existe um guard:
- `if (!isVoiceMode) return;`

Isso evita que a voz altere estados enquanto o usuário está no modo mouse (princípio: “um modo ativo por vez”).

### Por que reiniciar no `onend` / tratar `onerror`?
Reconhecimento de fala pode encerrar sozinho (silêncio, instabilidade, perda de foco).  
O código tenta manter a experiência “sempre ligada” quando em modo voz:
- `onend`: se ainda estiver em modo voz, tenta dar `start()` novamente
- `onerror`: para erros transitórios, tenta reiniciar; para `not-allowed`/`no-speech`, para de insistir

### Limitações (importante documentar)
- Nem todo navegador suporta bem (Safari/Firefox variam).
- Em geral, requer **HTTPS** (ou `localhost`) para permissões.
- Permissões de microfone podem ser negadas e a UX depende disso.

---

## Alternância de modo (sem refresh)

### Modal inicial (obrigatório)
Quando `interactionMode === null`, a tela exibe um modal para o usuário escolher:
- `mouse` ou `voice`

### Botão fixo no topo (pós-escolha)
Quando `interactionMode !== null`, aparece um botão no topo:
- Mostra `Mic` quando está em voz
- Mostra `Mouse` quando está em mouse
- Clique alterna `voice <-> mouse`

### Por que o botão só aparece depois da escolha?
Evita mostrar controle “sem contexto” antes do usuário entender que há modos diferentes.

### Correção de clique no botão Voltar (`pointer-events`)
O topo usa um container fixo (área inteira). Mesmo transparente, ele pode bloquear cliques abaixo.  
Por isso:
- container do topo: `pointer-events-none` (não intercepta nada)
- wrapper do botão: `pointer-events-auto` (só o botão recebe clique)

---

## Acessibilidade e UX
- **`aria-label`/`title`** no botão do topo (texto vindo de `t.secret.voiceButtonActive` / `voiceButtonInactive`).
- Overlays com `pointer-events-none` para não “roubar” foco/clique quando são só instrução.
- Sugestão (futuro): estado visual de “microfone sem permissão” e feedback (toast/badge).

---

## Melhorias futuras recomendadas
- **Tipar `recognitionRef`** (em vez de `any`) com uma interface mínima da Web Speech API.
- **Estado de permissão/erro do microfone** (ex.: mostrar ícone “bloqueado” e instruções).
- **Debounce/throttle** do `handleMouseMove` para reduzir setState em máquinas lentas (opcional; hoje deve estar ok).
- **Internacionalizar comandos** (hoje são arrays fixas; pode virar config por idioma).

---

## Referências rápidas (arquivos)
- `client/src/pages/Secret.tsx`
- `client/src/lib/i18n.ts`
- `client/src/contexts/LanguageContext.tsx`



