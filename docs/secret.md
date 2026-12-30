# Beyond the Surface

A rota preserva a experiência de mouse e voz do commit a5a4166. O Creative Lab em /lab abre /lab/beyond-the-surface. A rota /secret continua disponível. As capturas mostram a [escolha sem voz](secret-choice.png), o [feixe](secret-pointer.png), o [guia com reconhecimento simulado](secret-voice.png) e o mural revelado em [desktop](visual/lab-beyond-the-surface-1440.png) e [mobile](visual/lab-beyond-the-surface-390.png).

## Uso

Escolha mouse ou toque para explorar sem microfone. Escape fecha o diálogo por essa mesma opção. O botão Revelar oferece leitura completa por teclado sem precisar seguir o feixe. Apagar volta à escuridão. Mudar modo reabre a escolha. O botão Parar microfone volta ao ponteiro.

Em navegadores compatíveis, a opção de voz começa uma sessão contínua após uma escolha explícita. O navegador pode enviar áudio ao serviço de reconhecimento. O site não grava áudio nem registra transcrições. A ausência de suporte, a recusa de permissão e o fim da sessão deixam a alternativa sem voz disponível. Não há reinício automático.

| Ação | PT-BR | EN | JA |
|---|---|---|---|
| Iluminar | Acender | Light up | 点灯 |
| Escurecer | Apagar | Switch off | 消灯 |
| Dissolver | Esquecer | Disappear | 隠す |
| Restaurar texto | Revelar | Appear | 表示 |

Iluminação e dissolução são independentes. Para restaurar o texto no escuro, use Revelar e depois Acender. O botão Revelar restaura ambos os estados.

## Organização para manutenção

- [Secret.tsx](../client/src/pages/Secret.tsx) conecta a rota ao layout, fornece o link de volta e remonta o mural ao mudar de idioma.
- [FlashlightWall.tsx](../client/src/features/flashlight/FlashlightWall.tsx) reúne controles, mural, três cartões, citação e guia. A posição do ponteiro usa coordenadas locais e variáveis CSS, sem renderização React a cada movimento.
- [ModeDialog.tsx](../client/src/features/flashlight/ModeDialog.tsx) usa o diálogo nativo para seleção e aviso de privacidade.
- [useVoice.ts](../client/src/features/flashlight/useVoice.ts) mantém o interpretador de comandos, adaptador Web Speech e limpeza de callbacks. Interrompe a sessão ao ocultar a aba, sair da página ou desmontar o componente.
- [content.ts](../client/src/features/flashlight/content.ts) mantém os textos originais exibidos em português e inglês e uma versão japonesa a revisar.
- [flashlight.css](../client/src/features/flashlight/flashlight.css) concentra o fundo preto texturizado, destaque neon, cartões coloridos, cursor luminoso, raios de 180 e 280 px e dissolução por desfoque. A textura CSS local substitui a imagem remota. O movimento reduzido desativa transições e pulsação.

Ambas as rotas carregam o mesmo FlashlightWall sob LanguageProvider. Voltar leva ao laboratório no novo endereço e à home no endereço anterior. Os controles permanecem visíveis e o layout compartilhado continua acessível fora do diálogo.

## Validação

Execute `npm run ci`. [Testes da lanterna](../tests/flashlight.spec.ts) simulam a API de voz sem acessar o microfone. Cobrem modos exclusivos, comandos, erro, troca de idioma, ocultação, saída, teclado e toque. Os [testes de navegação](../tests/site.spec.ts) incluem a rota nas quatro larguras e verificam o mural revelado com axe em desktop.

Ainda falta testar permissões reais e precisão nos três idiomas, microfone físico, leitores de tela e dispositivos móveis reais. A API de voz depende do navegador e do contexto seguro.
