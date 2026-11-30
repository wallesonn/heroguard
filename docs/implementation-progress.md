# HeroGuard — Registro de avanço da landing page

**Status:** v0.2 em Next.js 16.4.0 — **em produção** desde 2026-10-19 e, com a stack renomeada, em `https://heroguard.my` desde 2026-10-23 (VPS, Docker, Traefik; domínio alterado de `heroguard.life`); imagem `wallesonnn/heroguard-app:v0.1.1`/`latest` no Docker Hub; commits passaram a ser feitos manualmente pelo usuário  
**Especificação-alvo:** [`landing-page.md`](landing-page.md)

Este documento registra os incrementos feitos para chegar à landing page descrita na especificação. Não substitui nem altera silenciosamente a especificação-alvo.

## Contexto verificado

- O repositório não tinha código de frontend; continha os documentos do produto e um `README.md` vazio.
- A branch de trabalho escolhida para esta etapa é `fix-feat`.

## Decisões para o incremento v0.1

- Usar HTML, CSS e JavaScript sem framework.
- Construir uma landing page responsiva, com direção visual premium/cinematográfica e transições e animações durante a rolagem.
- Reservar no hero o espaço para o vídeo, sem carregar um vídeo nesta versão.
- Manter a rolagem livre enquanto não houver vídeo real.
- Exibir botões e CTAs sem ações funcionais nesta versão.
- Usar conteúdo fictício nas demonstrações; não sugerir que IA, monitoramento ou integrações já funcionam.
- Preservar acessibilidade, legibilidade e desempenho; respeitar preferência por movimento reduzido.

## Fluxo de implementação e testes

1. Implementar na branch `fix-feat`.
2. Executar e verificar a versão em localhost antes do próximo commit.
3. Fazer commit somente depois do teste local aprovado.
4. Antes do merge, testar a revisão numa stack de teste da aplicação na VPS, confirmando que não é produção.
5. Com autorização do usuário e teste aprovado, fazer merge direto em `main`, sem PR; verificar o push.

## Acompanhamento

- [x] Ler a especificação-alvo e o conceito da plataforma.
- [x] Registrar o escopo v0.1 na especificação da landing page.
- [x] Implementar a landing page.
- [x] Testar em localhost e registrar resultado.
- [x] Implementar a simulação de abertura de 10 s no espaço do vídeo.
- [x] Testar a simulação em localhost e registrar resultado.
- [x] Fazer commit após o teste local — commits passaram a ser feitos manualmente pelo usuário (ver "Mudança de governança de commits").
- [x] Testar na VPS — a v0.2 foi direto para produção via Portainer (sem stack de teste intermediária); ver "Stack Docker e deploy em produção — 2026-10-19".
- [x] Deploy público verificado: `https://heroguard.life` com certificado válido.
- [x] Deploy da stack renomeada verificado: `https://heroguard.my` e `https://www.heroguard.my` com certificado válido (2026-10-23).

### Verificação local realizada

- Arquivos da implementação: `index.html`, `styles.css` e `script.js`.
- Servidor de verificação: `python -m http.server 8765 --bind 127.0.0.1 --directory C:/Users/Hermes/Documents/Walleson/Projetos/HeroGuard/heroguard-app`; `http://127.0.0.1:8765/` retornou HTTP 200.
- `node --check script.js` e parsing de `index.html` passaram.
- No navegador, desktop (1366 px) e celular (390 px) sem overflow horizontal.
- Verificados: espaço reservado sem elemento de vídeo; rolagem livre; CTAs desativados; destinos dos links internos existem; sem formulário nem referências a requisições externas nos arquivos da página.
- Rolagem progressiva revelou todos os 14 elementos animados. Com `prefers-reduced-motion: reduce`, nenhum conteúdo ficou oculto e o `scroll-behavior` foi `auto`.
- A porta 8000 reportada pelo especialista respondeu com conexão vazia; para o teste reproduzível foi usado o servidor acima na porta 8765.

### Verificação da simulação de abertura

Alteração implementada em `index.html`, `styles.css` e `script.js`: o espaço reservado no hero simula a reprodução com contador de 10 s e barra de progresso, sem arquivo de vídeo e sem requisições externas.

Resultados verificados no navegador:

- Ao abrir a página, a simulação inicia e a rolagem fica bloqueada (`overflow: hidden` na raiz, `is-scroll-locked`).
- Rolagem bloqueada confirmada: `ArrowDown` e `Space` foram cancelados e a posição não mudou; a tentativa de rolar não avançou.
- O botão **“ir para a pagina”** fica visível durante a contagem, recebe foco, tem contorno visível e libera a navegação ao ser acionado (mouse e teclado).
- Sem interação, a contagem libera sozinha aos 10 s.
- Depois da liberação, a simulação fica pausada no hero e a rolagem funciona normalmente.
- Abrir a página com âncora na URL não bloqueia a navegação.
- Clicar num link de navegação para fora do hero durante a contagem libera a página.
- Levar o foco do teclado para fora do hero libera a página, sem prender o foco.
- Sem overflow horizontal em desktop (1280 px) e celular (390 px).
- Com `prefers-reduced-motion: reduce`, a contagem avança em degraus de 1 s e nenhum conteúdo fica oculto.

Observações levantadas na verificação:

- Em viewports muito baixas, a página rola alguns pixels ao abrir para manter o contador e o botão visíveis; em desktop de altura normal a abertura fica no topo.
- O estado da simulação é gravado como `data-intro-sim` no elemento raiz, o mesmo nome usado como atributo do componente no HTML. Não causa erro hoje, mas convém renomear o estado para evitar ambiguidade em manutenção futura.

## Incremento v0.2 — migração para Next.js (registro)

Migração da landing page de HTML/CSS/JavaScript para Next.js com React, App Router e TypeScript, conforme a decisão registrada em `landing-page.md` (seção 3). Página estática primeiro: build com `output: 'export'` pré-renderiza `/` como conteúdo estático. Nenhum backend, API, rota dinâmica ou integração foi adicionado. Os arquivos estáticos anteriores (`index.html`, `script.js`, `styles.css`) foram preservados sem alteração; todo o conteúdo, copy e direção visual foram migrados sem reescrita.

Arquivos entregues (novos, sem commit):

- `package.json`, `tsconfig.json`, `next.config.mjs`, `.gitignore` — projeto Next.js 15.5.4, React 19.1.0, TypeScript.
- `app/layout.tsx` — metadata, `lang="pt-BR"`, importação dos estilos.
- `app/page.tsx` — todas as seções da página migradas do `index.html`.
- `app/globals.css` — cópia integral de `styles.css`.
- `app/intro.css` — estilos novos da camada de abertura e do botão "assistir novamente".
- `components/OpeningVideo.tsx` — componente de cliente da experiência de abertura.
- `components/PageEffects.tsx` — componente de cliente da barra de progresso e da revelação por rolagem.

Experiência de abertura implementada (simulação claramente identificada; não existe arquivo de vídeo — nada foi inventado, baixado ou substituído; nenhum teste de reprodução real de vídeo foi realizado ou alegado):

- Ao abrir a página, o espaço reservado fica em primeiro plano numa camada fixa (`intro-overlay`); a landing page fica visível atrás, escurecida e translúcida (fundo `rgba(3,7,13,0.72)` com `backdrop-filter: blur(9px)`), e a rolagem fica bloqueada (`is-scroll-locked`), sem prender foco ou leitores de tela.
- O botão `ir para a pagina` (texto preservado) encerra a abertura antecipadamente; a contagem encerra sozinha aos 10 s.
- Na página liberada, o espaço reservado fica no topo do hero, imediatamente antes do título, em pausa, com o botão `assistir novamente`.
- `assistir novamente` recomeça a abertura: camada em primeiro plano, página escurecida ao fundo, contagem reiniciada; ao final, a página é revelada novamente.
- Etiqueta `Simulação · sem vídeo` visível na camada durante a contagem.
- O componente está pronto para receber um ativo de vídeo local depois: a camada e os estados já separam reprodução de revelação.

### Verificação local da v0.2 (resultados reais de ferramentas)

Build: `npm run build` (Next.js 15.5.4) — `✓ Compiled successfully`, `✓ Generating static pages (4/4)`, `✓ Exporting (2/2)`; rota `/` marcada `○ (Static) prerendered as static content`. Verificado em servidor estático sobre `out/` (`http.server`), HTTP 200.

Resultados verificados no navegador (build de produção exportada):

- Estado de abertura: camada presente, `is-scroll-locked` ativo, foco inicial no botão `ir para a pagina`, contador `00:10`, página ao fundo escurecida e translúcida (fundo e blur confirmados via `getComputedStyle`).
- Fim automático aos 10 s: camada removida, rolagem liberada, espaço reservado em pausa (`Simulação pausada`, `00:10`) antes do título do hero, com `assistir novamente` presente e focado.
- `assistir novamente`: camada volta em primeiro plano, contagem reinicia em `00:10` com barra avançando, rolagem bloqueada novamente; revelação após o fim.
- Pular por mouse (clique) e por teclado (Enter no botão focado): ambos liberam a página, deixam o espaço reservado pausado com `assistir novamente` e movem o foco para o botão de replay.
- `ArrowDown` durante a abertura é cancelado e a posição não muda; após a liberação a rolagem funciona (posição muda com `scrollTo`).
- Espaço reservado antes do título: confirmado na ordem do DOM (`hero-screen` antes de `hero-copy`) e na geometria (`top` do espaço menor que o `top` do `h1`).
- Sem overflow horizontal em desktop (1366 px: `scrollWidth` 1351 ≤ `innerWidth` 1366) e celular (390 px: 390 ≤ 390).
- `prefers-reduced-motion: reduce` (emulado via CDP): contador avança em degraus de 1 s (`00:09`/`scaleX(0.1)` → `00:07`/`scaleX(0.3)`), sem animação contínua; após a liberação, todo o conteúdo fica acessível e as 14 seções `data-reveal` ficam visíveis ao percorrer a página.
- Abrir com âncora na URL (`/#visao`): página liberada de imediato, sem camada e sem bloqueio, espaço reservado pausado com `assistir novamente`.
- Barra de progresso de leitura ativa após a liberação (`scaleX` ≈ 0,96 perto do fim da página).

Correções feitas durante a verificação:

- Foco do botão `ir para a pagina` no replay e do `assistir novamente` após a revelação passou a esperar a montagem do React (os disparos imediatos ocorriam antes de o ref existir).
- `components/PageEffects.tsx`: o retorno antecipado do observador de revelação impedia a barra de progresso de ser registrada; os dois efeitos agora são independentes.

Observações:

- A camada de abertura usa `position: fixed`; o deslocamento de tela que a versão anterior fazia (`keepScreenInView`) deixou de ser necessário e foi removido.
- Estado da simulação não é mais gravado em `data-intro-sim` na raiz (a ambiguidade apontada na v0.1 foi eliminada; o atributo agora marca apenas o componente no hero).

## Atualização para Next.js 16.4.0 (registro)

Atualização da dependência `next` de 15.5.4 para a versão exata 16.4.0, solicitada pelo usuário. React e React DOM permanecem em 19.1.0 (aceitos pelo peer range `^19.0.0` do Next 16.4.0); nenhuma outra dependência foi atualizada. `output: 'export'`, App Router, TypeScript, conteúdo, layout e interações permanecem inalterados — nenhum recurso novo foi adicionado.

Arquivos alterados (sem commit):

- `package.json` — `"next": "15.5.4"` → `"next": "16.4.0"`.
- `package-lock.json` — regenerado de forma coerente (`next@16.4.0`, `react@19.1.0`, `lockfileVersion` 3).
- `tsconfig.json` — reescrito automaticamente pelo `next build` do Next 16: `jsx` mudou para `react-jsx` (React automatic runtime, mudança obrigatória do Next 16) e o `include` passou a incluir `.next/dev/types/**/*.ts`. Nenhuma outra alteração de configuração foi necessária.

Resultados reais de ferramentas:

- Ambiente: Node v26.7.0 (requisito do registro para `next@16.4.0`: `>=20.9.0`), npm 11.19.0.
- `npm install` concluiu sem erro; `npm ls` mostrou `next@16.4.0` com `react`/`react-dom@19.1.0` deduped.
- `npm ci` concluiu sem erro (exit 0), reinstalando a árvore a partir do lockfile.
- `npm run build` (Next.js 16.4.0, Turbopack) — `✓ Compiled successfully in 23.5s`, TypeScript concluído, `✓ Generating static pages using 3 workers (3/3)`; rotas `/` e `/_not-found` marcadas `○ (Static) prerendered as static content`.
- `out/index.html` presente em `out/`; servidor estático (`python -m http.server 8799 --bind 127.0.0.1 --directory out`) respondeu HTTP 200 em `http://127.0.0.1:8799/`.

Verificação no navegador (build de produção exportada, aba visível):

- Estado de abertura: camada presente, `is-scroll-locked` ativo, foco inicial em `ir para a pagina`, contagem `00:10`.
- Contagem decresce em tempo real (`00:10` → `00:01`) com a barra de progresso avançando continuamente (`scaleX` 0,02 → 0,97); liberação automática aos ~10 s (contador em `00:00` com desbloqueio; camada removida ~1 s depois, após o fade).
- Pular por clique (mouse) e por teclado (Enter real via CDP no botão focado): ambos liberam a página, deixam o espaço reservado pausado com `assistir novamente` e movem o foco para o botão de replay.
- `assistir novamente`: camada volta em primeiro plano com a etiqueta `Simulação · sem vídeo`, contagem reinicia (`00:10` → `00:09` → `00:08`), rolagem bloqueada; acionado também por Enter com o botão em foco.
- `ArrowDown` durante a abertura é cancelado (`defaultPrevented: true`) e a posição permanece 0.
- Espaço reservado antes do título: confirmado na ordem do DOM e na geometria (`hero-screen` em y=170 antes de `h1` em y=655).
- Depois da liberação: rolagem funciona (posição 7002 no fim da página via `scrollTo instant`), barra de progresso de leitura em `scaleX(1)` no fim da página.
- Viewport móvel (390 px emulado via CDP): `scrollWidth` 390 ≤ `innerWidth` 390, sem overflow horizontal durante a abertura e depois da liberação.
- `prefers-reduced-motion: reduce` (emulado via CDP): contagem avança em degraus de 1 s (`00:10`/`scaleX(0)` → `00:08`/`0.2` → `00:07`/`0.3` → `00:06`/`0.4` → `00:04`/`0.6`), `scroll-behavior` computado `auto` e as 14 seções `data-reveal` ficam visíveis ao chegar ao fim da página.
- Abrir com âncora na URL (`/#visao`): página liberada de imediato, sem camada e sem bloqueio, espaço reservado pausado com `assistir novamente`; a navegação para a seção ocorre normalmente.

Observação de método (não é defeito do código):

- Nas primeiras tentativas a contagem aparecia travada em `00:10` e a barra em `scaleX(0)`. A causa era o ambiente de teste, não a migração: a aba do navegador estava oculta (`document.hidden: true`), e o Chrome suspende `requestAnimationFrame` em abas ocultas (um rAF puro de sonda também não disparava). Com `Page.bringToFront` via CDP a aba fica visível e a contagem/barra funcionam como descrito acima. O fim automático aos 10 s, baseado em `setTimeout`, funcionava mesmo com a aba oculta.

## Proposta visual — imagem para a seção de presença

- Capivarte recomendou uma única imagem editorial fotorrealista de diálogo familiar para substituir a silhueta isolada. O usuário gostou da imagem e aprovou-a; ela foi incorporada à seção de presença no preview.
- Após autorização do usuário para gerar imagem estática via OpenRouter, Capivarte criou `assets/design-review/presenca-dialogo-familiar-01.png`.
- Verificação local: PNG válido, 1536 × 1024 px, 2.561.292 bytes. A imagem mostra personagens fictícios (adulto e adolescente) em ambiente doméstico, com o adolescente segurando um celular e a adulta ouvindo. Inspeção visual confirmou ausência de texto, logotipo ou interface legível.
- A imagem original permanece em `assets/design-review/`; uma cópia byte-idêntica foi colocada em `public/presenca-dialogo-familiar-01.png` para uso no Next.js. Não foi gerado vídeo.

## Direção visual — atualização aprovada pelo usuário

- A página não deve transmitir um clima sombrio ou de cybersegurança; a sensação desejada é família e proteção.
- A paleta deve ser mais aconchegante. O preview usa off-white/creme e areia, com acentos discretos verde-sálvia/teal. Os tons exatos continuam hipótese visual, sujeita a revisão do usuário.
- Manter cores GREEN/YELLOW/RED apenas para os níveis de classificação.
- A imagem aprovada está aplicada à seção de presença para comunicar diálogo familiar.

## Revisão visual acolhedora — preview local

- Arquivos visuais da aplicação: `app/warm-theme.css` (novo), `app/page.tsx`, `app/layout.tsx`, `app/intro.css`; o original `app/globals.css` foi preservado.
- Removidos do hero os anéis que pareciam radar/alvo; ocultados a linha de varredura e os pontos pulsantes; reduzidos efeitos neon. Cores GREEN/YELLOW/RED seguem reservadas às classificações.
- Build executado localmente: `npm run build` com Next.js 16.4.0 compilou com sucesso e pré-renderizou `/` e `/_not-found` como páginas estáticas.
- Prévia servida de `out/` em `http://127.0.0.1:8811/`, HTTP 200.
- No navegador: desktop 1280×900 e mobile 390×844 sem overflow horizontal; imagem carregou em ambos (1536×1024) com texto alternativo descritivo.
- Comportamento mantido e verificado: não há `<video>`; simulação abre em `00:10` e bloqueia rolagem; pular libera; sem interação libera após 10 s; simulação fica pausada e permite replay.
- Antes da iteração tipográfica, em desktop 1280×900 o título terminava em y=910 e o CTA em y=1060. A revisão subsequente compactou o hero: o título passou a y=508–716 e o CTA termina em y=875, dentro da primeira dobra.
- Nenhum commit, push, merge ou deploy; testes na stack da VPS continuam pendentes.

## Iteração tipográfica e de componentes — preview

- Tipografia proposta para avaliação: Fraunces nos títulos narrativos e DM Sans na interface/corpo, via `next/font/google` do Next. O build gerou 8 arquivos WOFF2 locais (236.048 bytes); verificado que o HTML não aponta para `fonts.googleapis.com` nem `fonts.gstatic.com`.
- Hierarquia: corpo 17–18px, textos da demonstração 16px e avisos ≥14px; headings com quebra balanceada e tracking menos comprimido.
- Componentes: cartões mais claros e arredondados; badges GREEN/YELLOW/RED com texto e fundo tonal; métricas decorativas reduzidas; setas de recursos estáticos e menu de conversa removidos; CTAs sem ação preservados como `disabled`, sem setas de link.
- Build reexecutado localmente pelo Sócio: `npm run build` com Next.js 16.4.0 concluiu com sucesso e rotas estáticas.
- Prévia atual: `http://127.0.0.1:8811/` (HTTP 200).
- Navegador desktop 1280×900: fontes carregadas, player pausado 880×320, título y=508–716 e CTA termina em y=875; sem overflow horizontal.
- Navegador mobile 390×844: sem overflow horizontal; CTA cabe na primeira dobra; cards de classificação em coluna e avisos legíveis.
- CTAs conferidos no DOM: 3 desabilitados, nenhum contém `↗`; `aria-describedby` hero/fechamento preservado. Não há elemento `<video>`.
- Simulação de 10 s e abertura/skip/replay mantidos; o build estático e a prévia seguem sem commit.

### Ajuste final de composição — notas do painel

- `app/globals.css`: notas “Contexto antes” e “Menos ruído” reposicionadas para não cobrir o painel nem o chip “Exemplo ilustrativo”; textos e DOM preservados.
- Build reexecutado localmente com Next.js 16.4.0: sucesso.
- Navegador em desktop 1280×900 e mobile 390×844: sem colisões entre notas, painel e chip; sem overflow horizontal.
- A prévia local continua em `http://127.0.0.1:8811/`; nenhum commit/push/merge feito.

### Integração da foto com fade nas bordas

- `app/warm-theme.css`: máscara CSS em dois eixos (`mask-image` e `-webkit-mask-image`) na imagem da seção de presença, com transparência suave nos quatro lados em direção ao fundo quente. Não foi usada vinheta escura; o elemento e a imagem existentes foram preservados.
- `npm run build` (Next.js 16.4.0) compilou com sucesso após parar o servidor que mantinha `out/` bloqueado.
- Preview `http://127.0.0.1:8811/` respondeu HTTP 200.
- Navegador em 1280×900 e 390×844: a imagem carregou, o fade está ativo, sem overflow horizontal.
- Nenhum arquivo de vídeo, commit, push, merge ou deploy.

## Propostas de arte — “Um mundo em movimento”

- **V1, supersedida:** `assets/design-review/mundo-em-movimento-infografico-01.png`, PNG 1448 × 1086 px, 2.025.026 bytes. A primeira tentativa enfatizou pessoas; o usuário esclareceu que esperava visualizar a movimentação do mundo no campo digital.
- **V2, base preferida:** `assets/design-review/mundo-em-movimento-infografico-02.png`, PNG 1448 × 1086 px, 1.341.557 bytes. Quatro agrupamentos de atividades digitais com balões, waveform e objetos de mídia/hobby.
- **V3, supersedida:** `assets/design-review/mundo-em-movimento-infografico-03.png`, PNG 1600 × 1200 px, 1.628.970 bytes. Foi gerada a partir de texto com o modelo `openai/gpt-image-2.5-sunburst`, não editada sobre V2; por isso alterou desenhos existentes.
- **V4, edição image-to-image da V2:** `assets/design-review/mundo-em-movimento-infografico-04.png`, PNG 1448 × 1086 px, 1.379.864 bytes. Usou `openai/gpt-image-2.5-sunburst` via OpenRouter e preservou os clusters, adicionando conexões, textos e carinhas; o logo central ficou pequeno e permaneceu uma marca duplicada no canto.
- **V5, aprovada pelo usuário:** `assets/design-review/mundo-em-movimento-infografico-05.png`, PNG 1448 × 1086 px, 1.384.998 bytes. Edição determinística da V4: o símbolo oficial SVG foi ampliado para 220 px no centro, com wordmark `HeroGuard` abaixo; a marca duplicada inferior direita foi removida. Inspecionada visualmente pelo Sócio.
- Na V5, quatro clusters, balões, seis mensagens em português, oito avatares e curvas de ligação foram preservados. A arte mantém creme/areia, sage/teal e acentos terrosos; não contém pessoas como foco, vigilância ou marcas de apps.
- V1–V5 permanecem em `assets/design-review/`; a V5 aprovada está integrada à seção `vida-digital`, com cópia byte-idêntica em `public/`. Proporção 4:3 preservada, sem crop. Nenhum commit feito.
- Custos informados pelo Capivarte: V3 US$ 0,022435; V4 US$ 0,059601. V5 foi composição determinística, sem nova geração de imagem. Nenhum vídeo foi gerado.

## Integração da V5 na seção “Um mundo em movimento”

- `app/page.tsx`: ilustração orbital antiga substituída pela arte V5; os textos aprovados, rodapé e `data-reveal` permanecem.
- `public/mundo-em-movimento-infografico-05.png` é cópia byte-idêntica do original `assets/design-review/mundo-em-movimento-infografico-05.png` (1.384.998 bytes).
- A imagem usa proporção 4:3, `object-fit: contain` e não é cortada.
- Build Next.js 16.4.0 verificado com sucesso; preview `http://127.0.0.1:8811/` e asset responderam HTTP 200.
- DOM no browser: arte carregada em 1448×1086, renderizada 561×421 no desktop 1280×900 e 344×258 no mobile 390×844; sem overflow horizontal nem vestígios da antiga cena orbital.
- Nenhum vídeo, commit, push, merge ou deploy. Stack de teste da VPS ainda não usada.

## Correção da prévia no Safari — 2026-10-14

- Ao abrir a prévia pelo host `127.0.0.1`, o servidor de desenvolvimento Next.js bloqueava solicitações cross-origin para recursos e endpoints de desenvolvimento, incluindo o HMR.
- `next.config.mjs`: adicionado `allowedDevOrigins: ['127.0.0.1']` para permitir o host local usado pela prévia. O servidor reiniciou com a configuração atualizada.
- Verificação local: `http://localhost:3000/` respondeu HTTP 200; a resposta inicial continha a contagem de 10 segundos e o botão para pular a abertura.
- O usuário confirmou que, após atualizar a página no Safari, a simulação de abertura funcionou. Continua sendo uma simulação visual, sem arquivo de vídeo real.

## Ajuste das cores do wordmark — 2026-10-14

- `app/warm-theme.css`: token `--brand: #276c63` separado de `--accent`; regra reutilizável `.brand-wordmark` criada.
- `app/page.tsx`: o token de marca foi aplicado às cinco ocorrências visíveis do nome (header, footer, título conceitual, mockup e menção inline), sem alterar a copy ou outros elementos.
- Build Next.js 16.4.0 reexecutado localmente pelo Sócio: sucesso; rotas estáticas geradas.
- Browser em 1280×900 e 390×844: 5/5 wordmarks em `rgb(39, 108, 99)`; sem overflow. Contraste calculado entre 5,23:1 e 6,06:1, acima do mínimo WCAG AA para texto normal.
- `--accent`, cores de navegação, botão primário e níveis GREEN/YELLOW/RED permaneceram inalterados.
- A prévia temporária foi encerrada após os testes. Nenhum commit, push, merge ou deploy.

## Infográfico vetorial e loop motion — integração — 2026-10-15

- O usuário aceitou a aproximação vetorial da V5 e autorizou a animação em loop, com elementos revelados em sequência e logo HeroGuard por último. A V5 PNG original continua preservada como referência/backup.
- Capivarte entregou um mestre SVG puro (`assets/design-review/mundo-em-movimento-vetor-master-01.svg`, 4:3, viewBox 1448×1086) com 138 grupos e 151 IDs únicos. `public/mundo-em-movimento-vetor-master-01.svg` é a fonte usada pelo app e pelo gerador; XML válido, sem raster embutido. A pasta `assets/design-review/` permanece ignorada pelo `.gitignore`.
- `components/MundoEmMovimento.tsx` contém o SVG inline, com 138 grupos e IDs animáveis; descrição acessível curta, sem metadata de revisão no DOM. `scripts/generate-mundo-em-movimento.mjs` lê o mestre público e regenera componente/CSS sem alterar os hashes dos dois arquivos de saída.
- `app/page.tsx` substituiu apenas o `<img>` da seção `vida-digital` pelo componente SVG; textos, footnote e animações de revelação da seção foram mantidos. Nenhuma PNG/JPG é carregada pela seção do infográfico; a foto PNG da seção de presença permanece inalterada.
- `app/mundo-em-movimento.css`: loop CSS de 12,8 s, grupos revelados em sequência, quatro conectores desenhados, logo/wordmark em `#276C63` por último, pausa narrativa e reinício; movimento reduzido mostra a composição estática completa, e o loop pausa fora da viewport. Sem vídeo ou créditos de geração de imagem.
- Browser QA na saída estática: ciclo observado até logo final e reinício; offscreen pausa; `prefers-reduced-motion` resultou em zero animações e todos os grupos visíveis. Em desktop (1280×900) e mobile (390×844), proporção 4:3 sem overflow; `#vida-digital` sem elementos `<img>` nem solicitação da PNG V5; wordmark `rgb(39,108,99)`.
- O usuário confirmou que a animação funcionou na página; nenhum ajuste visual adicional foi solicitado.
- Build do código numa cópia local temporária: `npm ci` concluiu; `npm run build` (Next.js 16.4.0/Turbopack) compilou em 8,4 s, TypeScript em 8,2 s e gerou 3/3 páginas estáticas. No caminho original UNC (`W:`), o Turbopack falhou ao enumerar `node_modules` com “Assinatura inválida”; PowerShell e Node leem os arquivos, mas o build padrão em UNC continua com essa limitação ambiental. Tentativa alternativa `--webpack` no UNC excedeu o limite de tempo.
- A cópia local de QA e o servidor da porta 4173 foram removidos/encerrados após os testes. Sem commit, push, merge ou deploy.
- Limitação visual aceita: o SVG é uma reconstrução vetorial próxima, mas não pixel-idêntica à V5; textura, sombras, microcontornos e fonte diferem (Segoe UI/Arial local no SVG).
## Stack Docker e deploy em produção — 2026-10-19

A landing v0.2 foi empacotada em imagem Docker e publicada na VPS, saindo de
"preview local" para produção em `https://heroguard.life`.

### Artefatos criados

- **`heroguard-docker/`** (repo próprio aninhado, remote
  `github.com/wallesonn/heroguard-docker`, mesmo padrão do
  `inlaudo-web/inlaudo-docker`):
  - `Dockerfile` multi-stage: `node:22-alpine` (`npm ci` + `next build`) →
    `nginx:1.27-alpine` servindo o export estático `out/` (~28 MB).
  - `nginx.conf` — gzip, cache de assets/imagens.
  - `docker-compose.yml` — serviço `app` (imagem do Docker Hub, labels
    Traefik) + serviço `db` (Postgres 17-alpine, volume `pgdata`, healthcheck)
    provisionado para o backend futuro; a landing estática ainda não o usa.
  - No GitHub, o repo versiona **apenas** `README.md` e `docker-compose.yml`
    (pedido do usuário); Dockerfile/nginx.conf/.env.example ficam só no disco.
- **`build.sh`** (raiz do app): `./build.sh vX.Y.Z` — `docker buildx`,
  `linux/amd64`, tags versão + `latest`, `--push` para
  `wallesonnn/heroguard-app`. O contexto é a raiz do repo, então
  `public/videos/` entra na imagem quando o vídeo existir.
- **`.dockerignore`** na raiz — contexto enxuto sem excluir `public/videos/`.

### Configuração alinhada à infra real da VPS

Espelhada do compose do inlaudo: rede externa `web`, entrypoint `websecure`,
certresolver `lets-encrypt`, `Host(\`heroguard.life\`)`, porta interna 80,
imagem parametrizada por `DOCKER_IMAGE`.

### Deploy (Portainer, método Repository)

Deploy manual pelo Portainer apontando para o repo público
`wallesonn/heroguard-docker`. Problemas encontrados e resolvidos:

1. **`build:` quebrava o deploy** — o Portainer clona só o repo de deploy
   (sem código-fonte) e falhava em `lstat .../heroguard-docker`. Removido o
   bloco `build:`; o compose só puxa a imagem pronta do Docker Hub.
2. **Let's Encrypt falhou → rate limit** — o DNS de `heroguard.life` era novo
   demais (`no valid A records found`); após 5 validações falhas, o LE
   aplicou limite de 1h. O Traefik retentou sozinho quando o limite expirou
   (~22:11 UTC) e o certificado foi emitido. Lição: DNS propagado antes do
   deploy.
3. **Conflito na porta 5432** — a VPS já tem outro Postgres no host. O bloco
   `ports:` do `db` foi desabilitado (comentado) no compose; o banco fica só
   na rede interna da stack (`db:5432`), suficiente para o backend futuro.
4. **`traefik.enable=false` no `db`** — o Traefik usa `exposedByDefault` e
   logava `unable to find the IP address` tentando rotear o Postgres.

### Resultado verificado

- `https://heroguard.life` → HTTP 200 (223 KB) com certificado Let's Encrypt
  válido; redirect HTTP→HTTPS ativo; tráfego real já observado nos logs.
- Imagem em produção: `wallesonnn/heroguard-app` (`v0.1.1` / `latest`).
- Fluxo de atualização: `./build.sh vX.Y.Z` → **Pull and redeploy** na stack
  (ou `DOCKER_IMAGE` travada + **Update the stack**).

### Mudança de governança de commits

A partir desta etapa, **o usuário faz commits e pushes manualmente** nos dois
repos (app e `heroguard-docker`). Agentes preparam alterações, mas não
commitam nem publicam — regra registrada em `AGENTS.md`.

## Renomeação da marca para HeroGuard — 2026-10-23

O produto passou a se chamar **HeroGuard**. Foram atualizadas apenas as
referências de texto da aplicação e da documentação; os identificadores
técnicos publicados permanecem com o nome antigo.

Alterado:

- `app/page.tsx` — wordmark dividido (`brand-hero` + `brand-guard`), textos
  "HeroGuard" (header, conceito, mockup, seção de sinais, rodapé) e letra do
  mock (`H`).
- `app/layout.tsx` — `title` e `description`.
- `app/privacidade/page.tsx` — nome do produto, responsável e textos do aviso.
- `components/Waitlist.tsx` — `alt` da logo no modal.
- `app/warm-theme.css` — token `--brand-chat` → `--brand-hero` e classe
  `.brand-chat` → `.brand-hero` (cores mantidas: `#006bc1` e `#006d99`).
- `public/mundo-em-movimento-vetor-master-01.svg` — títulos/descrição e
  wordmark do infográfico; `components/MundoEmMovimento.tsx` e
  `app/mundo-em-movimento.css` regenerados pelo script (nunca editados à mão).
  "HeroGuard" tem o mesmo número de caracteres de "HeroGuard", então o
  `textLength="90"` do `<tspan>` continua válido.
- `package.json` / `package-lock.json` — nome do pacote
  `heroguard-landing`.
- `index.html` (versão estática legada v0.1) — textos e wordmark.
- Documentação: `README.md`, `AGENTS.md`, `docs/landing-page.md`,
  `docs/product-concept.md`, este arquivo e `heroguard-docker/README.md`.

Renomeação de infraestrutura — concluída no código em 2026-10-23:

- Domínio das regras do Traefik: `chatguard.life` → `heroguard.life`
  (incluindo `www.heroguard.life`); em 2026-10-23 passou para
  `heroguard.my` — ver "Mudança de domínio para heroguard.my".
- Imagem Docker: `wallesonnn/chatguard-app` → `wallesonnn/heroguard-app`
  (repositório novo criado pelo usuário no Docker Hub) em `build.sh`,
  `docker-compose.yml` e `.env.example`.
- Containers: `chatguard-app`/`chatguard-db` → `heroguard-app`/`heroguard-db`.
- Traefik: routers/services `chatguard` → `heroguard`; labels
  `app=heroguard`, `domain=heroguard.life`, `service=heroguard-app`.
- Postgres: usuário/banco padrão `heroguard` (volume `pgdata` mantido).
- Pastas e caminhos: `chatguard-docker/` → `heroguard-docker/` (repo aninhado
  com o mesmo `.git`), referência no `.gitignore` do app e `-f
  heroguard-docker/Dockerfile` no `build.sh`. O diretório raiz do app também
  foi renomeado para `heroguard-app/`.
- `docs/landing-page.md`, `README.md`, `AGENTS.md`,
  `heroguard-docker/README.md` e este arquivo atualizados.

Logos — atualizado em 2026-10-23:

- Todas as imagens de marca passaram a usar `public/heroguard-logo-alpha.png`
  (924 × 939, fundo transparente, símbolo escudo + balão em azul/lilás):
  header e rodapé de `app/page.tsx` e logo do modal em
  `components/Waitlist.tsx`.
- O arquivo original foi entregue como `heroguard-logo- alpha.png` (com espaço
  no nome); uma cópia foi criada com o nome correto. O arquivo com espaço e os
  antigos `chatguard-sologo.png`/`chatguard-logo.png` permanecem no disco, sem
  uso.
- As cores da landing page foram mantidas (tema quente, `--brand-hero`
  `#006bc1` e `--brand-guard` `#006d99`); a paleta de `docs/visual-identity`
  não foi aplicada.

Estado da migração:

- Concluído em 2026-10-23: imagem `wallesonnn/heroguard-app` publicada e stack
  no ar (ver "Deploy da stack heroguard.my — 2026-10-23"); repositórios GitHub
  renomeados pelo usuário — app em `wallesonn/heroguard` e deploy em
  `wallesonn/heroguard-docker`. Os remotes locais também passaram para as URLs
  novas, e a stack no Portainer (*Repository*) aponta para
  `https://github.com/wallesonn/heroguard-docker`.
- Deferido: a identidade visual de `docs/visual-identity` (paleta azul/lilás,
  Manrope/Inter) fica documentada como referência para a aplicação de produto,
  a ser implementada depois. A landing page continua com o tema atual
  (`--brand-hero` `#006bc1`, `--brand-guard` `#006d99`) por decisão do usuário.

## Mudança de domínio para heroguard.my — 2026-10-23

Decisão do usuário: o domínio público passa de `heroguard.life` para
**`heroguard.my`** (incluindo `www.heroguard.my`). A marca e os demais
identificadores técnicos (imagem, containers, routers/services, labels
`app`/`service`, usuário/banco) permanecem inalterados.

Alterado:

- `heroguard-docker/docker-compose.yml` — label `domain=heroguard.my` e regra
  do Traefik `Host(\`heroguard.my\`) || Host(\`www.heroguard.my\`)`.
- `AGENTS.md`, `README.md`, `docs/landing-page.md`,
  `heroguard-docker/README.md` e este arquivo — identificadores atuais e
  instruções de deploy com o novo domínio. As seções históricas do deploy de
  2026-10-19 mantêm `heroguard.life`, que era o domínio em uso na data.

Para entrar no ar:

1. Apontar o DNS de `heroguard.my` e `www.heroguard.my` para o IP da VPS e
   confirmar a propagação (`dig +short heroguard.my`).
2. Publicar o repo `wallesonn/heroguard-docker` (o compose mudou) e fazer
   **Update the stack** no Portainer — o Traefik passa a rotear o novo host e
   emite o certificado Let's Encrypt. Sem o DNS propagado, o LE aplica rate
   limit após 5 falhas.
3. Opcional: manter `heroguard.life` na regra do Traefik durante a transição
   (basta acrescentar `|| Host(\`heroguard.life\`) || Host(\`www.heroguard.life\`)`).

> Os três passos foram executados em 2026-10-23 — ver a seção seguinte.

## Deploy da stack heroguard.my — 2026-10-23

Deploy concluído e verificado:

- DNS: `heroguard.my` e `www.heroguard.my` resolvem para `31.97.163.110`.
- HTTPS: `https://heroguard.my` e `https://www.heroguard.my` respondem
  HTTP 200 servindo o export do Next.js.
- Certificado Let's Encrypt emitido em 2026-10-23 18:01 UTC, válido até
  2027-01-21, com SAN para `heroguard.my` e `www.heroguard.my`.
- A stack anterior (`chatguard.life`) deixa de ser a versão publicada; o
  domínio antigo não está mais na regra do Traefik.

## Navegação e enxugamento de conteúdo — 2026-10-23

Análise da landing page e ajustes aplicados:

- **Header fixo:** `.site-header` passou de `absolute` para `fixed`, com
  `scroll-padding-top` de 100px no desktop e 84px no mobile (altura do header
  + folga), então as âncoras deixam de parar sob o menu.
- **Menu navegável:** novo `components/SiteNav.tsx` (client) com cinco
  destinos — `#visao`, `#conceito`, `#sinais`, `#demonstracao`,
  `#privacidade`. Abaixo de 1000px vira botão *Menu* com painel suspenso
  (fecha ao escolher link, com Escape — devolvendo o foco ao botão — ou ao
  voltar à largura de desktop). Abaixo de 520px o botão fica só com o ícone;
  abaixo de 380px o CTA do header é ocultado.
- **Âncoras novas:** `id="sinais"` na seção 05 e `id="privacidade"` na seção
  de privacidade (antes só existiam `inicio`, `vida-digital`, `visao`,
  `conceito`, `demonstracao` e `mensagem-final`).
- **Seções 05 e 06 fundidas:** “Sinais, não sentenças” absorveu “O que
  importa”; os quatro pilares viraram uma lista compacta em duas colunas
  abaixo dos cartões GREEN/YELLOW/RED, com um único aviso. A demonstração
  passou de 07 para 06.
- **Resumo editorial encurtado:** saiu a menção a “rapto” e à investigação em
  curso, e os dois links externos foram removidos (as páginas de origem
  expõem dados da menor). A atribuição ficou em texto simples: “Fontes: UOL
  (14 de outubro de 2026) e O Globo (13 de outubro de 2026)”.
- **Arte do interlúdio editorial removida:** os três cartões abstratos do SVG
  (`InterludioEditorial`, com as linhas tracejadas) não carregavam informação
  e liam como retângulos vazios. O componente foi excluído; a seção ficou só
  com texto e as fontes. `editorial-motion.css` manteve apenas estilos
  tipográficos do bloco, `.editorial-section` e `.editorial-sources`; o bloco
  de privacidade não mudou.
- **Ressalvas reduzidas:** removidos “Dados fictícios” (duas vezes),
  “• exemplo fictício” e “Mensagem ilustrativa · contexto importa” (duas
  vezes) do mock da 04; removidos “Contato ilustrativo · sem conexão” e
  “EXEMPLO DE CONVERSA FICTÍCIA” da demonstração. Cada bloco mantém ao menos
  dois rótulos de simulação (badge + rodapé).
- **Repetição:** o eyebrow da seção 02 passou de “Menos ruído. Mais
  contexto.” para “02 — O problema” (a assinatura fica no fecho e no rodapé),
  e o CTA do header passou de “Conheça a proposta” para “Entrar na lista”,
  que é o que ele faz (abre o modal).
- **Manchete da notícia:** o rótulo virou “Uma notícia, com contexto”; o
  resumo e os três passos foram substituídos por uma única frase curta em
  tipografia grande. Abaixo, a atribuição detalha veículo, tema e data para
  UOL e O Globo, sem links ou títulos originais que possam expor a menor.
- **Referência da notícia mais explícita:** a linha abaixo da manchete agora
  se identifica como “Fontes dos fatos” e associa cada veículo/data ao dado
  relatado por ele; o texto ganhou maior legibilidade sem adicionar links.

Verificação: `tsc --noEmit` e `npm run build` passaram; export em `out/`
confirma `id="sinais"`, `id="privacidade"`, `primary-nav` e ausência de
`pillars-section`/`chat-date`. Nenhum commit feito.

## Atualização de segurança do Next.js — 2026-10-23

`next` passou de `16.4.0` para **`16.4.3`** (versão travada, sem `^`). A faixa
`>=16.0.0 <=16.4.0` era afetada por três advisories:

- `GHSA-2464-fhr4-w9xw` (crítica) — RCE não autenticado na Image Optimization
  API com SVG;
- `GHSA-673q-mjm6-r5xr` (crítica) — RCE não autenticado em `use cache` com
  typed arrays;
- `GHSA-p3m5-59mp-jv5r` (alta) — DoS no App Router com Server Actions.

Exposição real no projeto era baixa (export estático não usa Server Actions,
Image Optimization nem `use cache`), mas o `next dev` roda Node e o build
passou a interromper com aviso de segurança. Depois da atualização:
`npm audit` = 0 vulnerabilidades, `tsc --noEmit` e `npm run build` limpos, e
o build não emite mais o aviso.

## Carrossel interativo das telas do beta — 2026-10-23

Na seção “Como funciona”, as cinco telas `public/HeroGuard_tela01.png` a
`public/HeroGuard_tela05.png` são apresentadas em carrossel, substituindo o
mock de painel em HTML. A tela ativa fica centralizada; as telas anterior e
próxima aparecem menores, translúcidas e em segundo plano, com transições
suaves e zoom.

- Avanço automático em loop enquanto o carrossel está visível; pausa quando
  sai da viewport.
- Navegação por swipe/arraste horizontal, setas na tela, indicadores e teclas
  de seta; ~~controles para pausar e retomar~~ (controle de play/pausa
  removido em 2026-10-23 a pedido do usuário; o loop automático e a navegação
  manual seguem sem interromper um ao outro).
- `prefers-reduced-motion` desativa a reprodução automática e as transições,
  mantendo a navegação manual.
- Sem fundo ou cenário decorativo atrás das imagens; mantém as bordas mais
  arredondadas nas telas 3 e 4.

Verificação: `tsc --noEmit` e `npm run build` passaram; a rota e as cinco
imagens respondem HTTP 200. Nenhum commit feito.

## Motions aprovados: chat “Veja na prática” e infográfico de privacidade — 2026-10-26

Dois motion graphics aprovados pelo usuário nesta data:

- **“Veja na prática” (`components/VejaNaPraticaMotion.tsx`):** conversa
  animada em janela escura, controlada por estado React (fases 0–9) em vez de
  keyframes sincronizados — a primeira versão em CSS puro desalinhava na
  segunda repetição do loop. Sequência: indicadores de digitação com três
  pontos pulsando antes de cada balão; mensagens curtas em ordem; banner
  AMARELO entrando **apenas no final** com glow pulsante; nota de contexto;
  pausa de leitura e fade para reiniciar. Roda em loop só com a seção na
  viewport e, com `prefers-reduced-motion`, exibe a conversa completa
  estática.
- **“Privacidade e segurança” (`components/PrivacidadeMotion.tsx`):**
  infográfico animado em fundo 100% transparente, sem textos — escudo com
  cadeado no centro, três órbitas girando em direções alternadas, pulsos de
  radar e três nós (chave, radar, cofre) ligados por feixes. Substituiu o
  `NotaPrivacidade` (cartões tracejados one-shot), que deixou de ser usado.
  Todas as transformações usam `transform-origin` centralizado no grupo
  `translate(340, 170)` — a primeira versão posicionava os nós “fora do
  lugar” por misturar coordenadas absolutas com origens de animação em CSS.

Verificação: `tsc --noEmit` e `npm run build` passaram; ambos validados
visualmente pelo usuário no preview local.

## Cadastro real da lista de espera — API + Postgres — 2026-10-28

O formulário da lista de espera passou a persistir de verdade. Fluxo:
`navegador → Traefik → nginx (/api/) → api → Postgres (tabela waitlist)`.

**Novo serviço `api/` no repo do app** (versionado junto com o código):

- `api/server.js` — `node:http` + `pg` (8.23.1, sem framework). Rotas:
  `POST /api/waitlist` e `GET /api/health`.
- Validação server-side (nome ≥ 2, e-mail, telefone 10–11 dígitos,
  consentimento obrigatório) espelhando a validação do modal.
- Upsert por e-mail (`ON CONFLICT (email) DO UPDATE`): reenvio atualiza
  nome/telefone/`updated_at` e **preserva o `status`** — o fluxo de contato
  não repete o mesmo lead.
- Rate limit em memória: 5 envios válidos por IP a cada 10 min; erros de
  validação não contam. O IP é lido da **última** entrada do
  `X-Forwarded-For` (a primeira entrada é controlável pelo cliente — a
  versão inicial lia a primeira e permitia burlar o limite; o nginx passou a
  repassar o cabeçalho do Traefik sem anexar).
- Schema criado pela própria API na inicialização (idempotente, com retry
  de 30 tentativas): tabela `waitlist` (id, name, email único, phone, status
  default `novo`, consent_version, created_at, updated_at) + índice
  `(status, created_at DESC)`.
  **Revisão do modelo (2026-10-28, decisão do usuário):** os campos `ip`,
  `user_agent`, `consent_at` e `source` foram **removidos** — minimização
  de dados (LGPD). O endereço IP continua sendo usado **apenas em memória**
  para o rate limit, nunca persistido; o momento do consentimento fica
  documentado por `created_at`/`updated_at` (o aceite acontece junto com o
  envio) e a versão aceita segue em `consent_version`. A inicialização roda
  `ALTER TABLE waitlist DROP COLUMN IF EXISTS ip/user_agent/consent_at/source`,
  derrubando as colunas em bancos criados pela v0.1.6 (produção e teste).
- `api/Dockerfile` — node:22-alpine, sem root, healthcheck em `/api/health`.
  Imagem: `wallesonnn/heroguard-api`.

**Frontend:** `components/Waitlist.tsx` faz `fetch` real para
`/api/waitlist` (ou `NEXT_PUBLIC_WAITLIST_ENDPOINT` em dev, onde não existe
o proxy do nginx), com estado “Enviando...”, timeout de 15 s e mensagens de
erro vindas da API. A confirmação só aparece após 201.

**Stack (`heroguard-docker/docker-compose.yml`):**

- Novo serviço `api` (container `heroguard-api`), só na rede `default`,
  `traefik.enable=false`, `depends_on: db healthy`. A `DATABASE_URL`
  inútil do serviço `app` foi removida.
- `nginx.conf`: proxy de `/api/` para `api:3000` com `resolver 127.0.0.11`
  + variável no `proxy_pass` — sem isso o nginx morre no startup
  (“host not found in upstream”) se o container da API ainda não existir.
  `client_max_body_size 16k`.
- `db` também na rede `web` com alias `heroguard-db`: permite que o n8n
  (mesma VPS, mesma rede) consulte a tabela sem expor porta.
- `.env.example`: nova variável `API_IMAGE`.

**Correções de build/deploy nesta mesma entrega:**

- `heroguard-docker/.dockerignore` renomeado para
  `Dockerfile.dockerignore` — com o build `-f heroguard-docker/Dockerfile .`,
  só esse nome (ou `.dockerignore` na raiz do contexto) é aplicado; antes,
  `node_modules`, `.next` e `out` entravam no contexto da imagem do site.
  Agora também exclui `api/`.
- `build.sh` publica as duas imagens (`heroguard-app` e `heroguard-api`).

**Deploy v0.1.6 (2026-10-28):** produção (`heroguard.my`) e stack de teste
(`teste.heroguard.my`) reimplantadas com os três serviços. Validado:
`/api/health` 200 nos dois ambientes; POST de teste gravado e conferido na
tabela (upsert devolvendo o mesmo id); rate limit e validações verificados
nos testes locais de containers.

**Lições deste deploy (ver `heroguard-docker/README.md`):**

- `POSTGRES_USER`/`POSTGRES_PASSWORD` só valem na **primeira** criação do
  volume. A API ficou em loop `28P01` até a senha do banco ser alinhada à do
  stack (`ALTER USER`), e a stack de teste tinha um volume antigo com outro
  role (recriado com `docker volume rm`).
- `psql` local dentro do container funciona sem senha (`local all all
  trust`); conexões TCP exigem as credenciais do env.

**LGPD:** a página `/privacidade` foi reescrita — não afirma mais que “os
dados não são enviados nem armazenados”; agora descreve o armazenamento no
Postgres da VPS e a transferência futura para a Uazapi quando o envio
ativar. O cadastro **não** armazena IP nem user-agent (decisão de
minimização); a página menciona apenas os registros técnicos da própria
infraestrutura. Versão do aviso: `2026-10-28-v2`.

## Deploy v0.1.7 — aviso de privacidade v2 e revisão do modelo — 2026-10-28

`./build.sh v0.1.7` publicou `wallesonnn/heroguard-app:v0.1.7` e
`wallesonnn/heroguard-api:v0.1.7`. Redeploy aplicado em **produção** e
**stack de teste** (ambos confirmados servindo o novo aviso —
“Cadastro em operação”, versão `2026-10-28-v2`).

- A API v0.1.7 aplicou na inicialização a migração do modelo revisado:
  `DROP COLUMN IF EXISTS` de `ip`, `user_agent`, `consent_at` e `source`
  (decisões do usuário — minimização de dados). Verificação sugerida:
  `docker exec heroguard-db psql -U heroguard -d heroguard -c '\d waitlist'`.
- O formulário, a API e a página `/privacidade` estão consistentes entre si:
  o aviso declara exatamente o que é coletado e armazenado.

### Bug encontrado no deploy: `/privacidade` retornava 403

Ao validar a página do aviso, `https://heroguard.my/privacidade` terminava em
**403** após dois redirects (nginx 301 para `http://…/privacidade/`, Traefik
308 de volta para https, e então 403). O bug **existia desde o primeiro
deploy** (confirmado também na stack de teste com a imagem v0.1.6), não foi
introduzido pela v0.1.7 — só não tinha sido notado porque o link é pouco
acessado.

Causa: o export do Next gera `out/privacidade.html`, mas também cria o
diretório `out/privacidade/` (payloads RSC, **sem** `index.html`). Com
`try_files $uri $uri/ /index.html`, o nginx enxerga o diretório, emite 301
para a versão com barra e, sem `index.html` dentro, devolve 403.

Correção (em `heroguard-docker/nginx.conf`, exige build v0.1.8):

```nginx
location / {
    try_files $uri $uri.html /index.html;
}
```

`$uri.html` serve `privacidade.html` direto, sem redirect; `/` continua
servido pela diretiva `index`. Enquanto a v0.1.8 não sobe, o aviso segue
acessível por `https://heroguard.my/privacidade.html` (200) — mas o link do
modal (`/privacidade`) continua quebrado, por isso o rebuild é pendência
imediata.

### Nota de suporte (2026-10-28): “animações não funcionam no Windows”

Relato do usuário: os motion graphics funcionavam no Chrome do macOS e não no
Chrome do Windows. Diagnóstico: **não é bug do site** — o Windows estava com
*Efeitos de animação* desligado (Acessibilidade → Efeitos visuais), o que faz
o Chrome reportar `prefers-reduced-motion: reduce`, modo em que a página é
estática **por projeto** (conteúdo visível, sem digitação/loop/autoplay).
Confirmado pelo usuário e resolvido religando a configuração do sistema.
Checklist para próximos relatos: no DevTools,
`matchMedia('(prefers-reduced-motion: reduce)').matches` → `true` explica
tudo; se `false`, investigar Chrome desatualizado, aceleração de hardware
desligada, economia de bateria ou extensões.

## Plataforma (aplicação de produto) — 2026-11-02/03

Decisão de arquitetura tomada com o usuário: a landing **continua estática** e
a plataforma nasce como **aplicação separada**, em `platform/`, com runtime
Node (`next start`) e imagem própria. Isso evita acoplar o deploy da página de
conversão ao da aplicação.

| | Landing | Plataforma |
|---|---|---|
| Pasta | raiz (`app/`, `components/`) | `platform/` |
| Build | `output: 'export'` (estático) | `next start` |
| Imagem | `wallesonnn/heroguard-app` (nginx) | `wallesonnn/heroguard-platform` |
| Domínio | `heroguard.my` / `www` | `app.heroguard.my` |
| Banco | database `heroguard` (`waitlist`) | database `heroguard_app` |

**Stack (v0.1.10):** cinco serviços — `app`, `api`, `platform`, `db-init`
(one-shot) e `db`. O `build.sh` publica **três** imagens.

### Decisões técnicas e o porquê

- **Supabase** para autenticação; **Prisma** para migrações; **database
  dedicado** (`heroguard_app`) para isolamento de dados.
- **Prisma 6.19.3** (não o 7): o Prisma 7 exige Node 20.19+/22.12+/24 e o
  ambiente local roda Node 23.5 (linha ímpar, fora da matriz). A imagem usa
  `node:22-alpine`, que atende as duas linhas. Upgrade para o 7 fica para
  quando o ambiente local for Node 22 LTS/24 (muda generator e driver).
- **Sem `output: standalone`** na imagem da plataforma: ela precisa do Prisma
  CLI em runtime para rodar `prisma migrate deploy` no `CMD`. Se as migrações
  forem para um job separado, dá para voltar ao standalone e reduzir a imagem.
- **`db-init` (one-shot)** cria o database `heroguard_app` de forma
  idempotente; a plataforma tem `depends_on: service_completed_successfully`
  dele. Assim “apagar volumes e subir do zero” é determinístico.
- **Configuração do Supabase em runtime:** `SUPABASE_URL`/`SUPABASE_ANON_KEY`
  são lidas pelo servidor (com fallback para `NEXT_PUBLIC_*`), e o
  `layout.tsx` entrega as chaves ao `SupabaseBrowserProvider` por props. O
  `proxy.ts` (convenção do Next 16, que roda no **runtime Node**) também lê em
  runtime. Consequência: trocar de projeto/chave **não exige rebuild**, e a
  mesma imagem serve produção e teste apontando para projetos diferentes.
- **`/api/health`** valida banco (Prisma) e presença das variáveis do Supabase;
  é o healthcheck do container.

### Incidente P3005 e a correção definitiva

Primeira tentativa: isolamento por **schema** `app` dentro do banco da landing.
O `prisma migrate deploy` falhou com **P3005** ("database schema is not empty"),
porque o Prisma avalia o banco inteiro e o `public.waitlist` já existia. Além
disso, havia uma **corrida**: `api` e `platform` subiam em paralelo e, num
volume recém-criado, o resultado dependia de quem criasse objeto primeiro.

A solução adotada foi o **database dedicado** (`heroguard_app`), criado pelo
`db-init`: banco vazio → migração aplica sempre; `migrate reset` da plataforma
nunca alcança os leads; e a ordem de subida passou a ser explícita.

### Deploys

- **v0.1.7** — aviso de privacidade `2026-10-28-v2` no ar (produção e teste).
- **v0.1.8** — correção do `try_files` do nginx (o `/privacidade` respondia
  403) + primeira imagem da plataforma.
- **v0.1.9** — `proxy.ts` (substitui o `middleware` depreciado), `db-init` e
  banco dedicado.
- **v0.1.10** — Supabase em runtime (sem build args), imagem final da
  plataforma.

### Incidente de certificado (ACME)

O Traefik passou a servir o certificado padrão (`TRAEFIK DEFAULT CERT`) para
`app.heroguard.my`, com o log:

```
Unable to obtain ACME certificate for domains "app.heroguard.my":
acme: error: 500 :: new-order :: urn:ietf:params:acme:error:serverInternal
:: Unable to validate JWS
```

O roteamento estava correto (`heroguard-platform@docker` respondia 200) — era
só a emissão. A falha é do lado do Let's Encrypt (validação da assinatura da
conta) e passou numa nova tentativa, sem mudança de configuração. Verificado
depois: os três domínios respondem 200 com certificado `Let's Encrypt`.

### Estado verificado em 2026-11-03

```
https://heroguard.my/          200  Let's Encrypt
https://www.heroguard.my/      200  Let's Encrypt
https://app.heroguard.my/      200  Let's Encrypt
/api/health (landing)          {"ok":true,"database":"up"}
/api/health (plataforma)       {"ok":true, database:true, supabase:true}
/privacidade                   200 (o 403 foi corrigido)
```

### Pendências da plataforma

- **Advisory conhecido:** `npm audit` aponta 3 vulnerabilidades altas em
  `deepmerge-ts < 8`, puxada por `@prisma/config` ← `prisma` CLI (faixa
  afetada: 6.13.0-dev.1 até 7.10.0; estamos em 6.19.3). O CLI só roda
  `migrate deploy` com o nosso schema, sem entrada de usuário → risco prático
  nulo. Opções: aceitar e documentar (atual), mover o CLI para devDependencies
  e migrar num job separado, ou subir para Prisma 7.10.1 (exige Node 22.12+/24).
- Primeiro modelo de domínio no Prisma + primeira migração real.
- Login/cadastro no Supabase (a infraestrutura de sessão está pronta; falta a
  UI e as rotas protegidas).

## Renomeação de imagem e container — 2026-11-03

O nome `heroguard-app` passou a designar duas coisas diferentes (o repositório e
a imagem do site), o que confundia a leitura do dia a dia. A pedido do usuário,
a nomenclatura foi alinhada:

| Antes | Depois |
|---|---|
| imagem `wallesonnn/heroguard-app` | `wallesonnn/heroguard-landing` |
| container `heroguard-app` | `heroguard-landing` |
| label `service=heroguard-app` | `service=heroguard-landing` |
| variável de stack `DOCKER_IMAGE` | `LANDING_IMAGE` |
| pasta local `heroguard-app/` | `heroguard/` (igual ao repo no GitHub) |
| `heroguard-platform`, `heroguard-api`, `platform/`, `api/` | **sem mudança** |

**Transição sem corte:** o `build.sh` publica a imagem do site com **os dois
nomes** (`heroguard-landing:vX` e a tag legada `heroguard-app:vX`), para que o
Portainer possa ser trocado sem janela de falha. A tag legada sai quando o stack
apontar para `heroguard-landing`.

**Impacto:** nenhum no código das aplicações nem nos dados. O container do site
é recriado no `Update the stack` (segundos de indisponibilidade) e o Traefik
relê as labels sozinho; `container_name` e `image` mudam, o resto do compose
fica igual.

> Referências a `heroguard-app` **anteriores a esta data**, ao longo deste
> documento, descrevem o estado da época: significam a landing.

## Renomeação da aplicação: platform → app — 2026-11-05

Decisão do usuário: a aplicação de produto passa a se chamar **app**, e o nome
`platform` sai de vez. Ao mesmo tempo, **só uma imagem** se chama
`heroguard-app` — a tag legada da landing foi removida do `build.sh`.

| Antes | Depois |
|---|---|
| imagem `wallesonnn/heroguard-platform` | `wallesonnn/heroguard-app` |
| container `heroguard-platform` | `heroguard-app` |
| label `service=heroguard-platform` | `service=heroguard-app` |
| router/service do Traefik `heroguard-platform` | `heroguard-app` |
| serviço do compose `platform` | `app` |
| serviço do compose `app` (site) | `landing` |
| variável `PLATFORM_IMAGE` | `APP_IMAGE` |
| variável `PLATFORM_DB` | `APP_DB` (valor segue `heroguard_app`) |
| pasta `platform/` | `heroguard-app/` |
| `package.json` `name` / healthcheck | `heroguard-app` |
| tag legada `wallesonnn/heroguard-app` (site) | **removida** |

**Imagens publicadas agora (três, sem aliases):** `heroguard-landing`,
`heroguard-api` e `heroguard-app`. O banco dedicado continua `heroguard_app` —
nenhuma migração ou dado muda.

**Impacto no código:** nenhum em regra de negócio; só nomes de build, compose e
documentação. `tsconfig.json` da raiz passou a excluir `heroguard-app/`.

**Ordem do deploy (importante):** a imagem `heroguard-app` **mudou de
significado**. Antes de um `docker compose pull`, o stack no Portainer precisa
estar com `LANDING_IMAGE=wallesonnn/heroguard-landing` — senão o site puxaria a
imagem do app. Depois, atualizar as variáveis (`APP_IMAGE`/`APP_DB` no lugar de
`PLATFORM_IMAGE`/`PLATFORM_DB`) e fazer **Update the stack** (o compose cria os
serviços `landing` e `app` e remove os antigos).

> Referências a `platform`/`plataforma` **anteriores a esta data** descrevem o
> estado da época: significam o app. As imagens `wallesonnn/heroguard-platform`
> já publicadas podem ser apagadas do Docker Hub.

## Vídeo de abertura na landing — 2026-11-08

O espaço reservado (simulação de 10 s) foi substituído pelo **vídeo real**. O
`components/OpeningVideo.tsx` passou a controlar um elemento `<video>`,
mantendo a mecânica aprovada em `docs/landing-page.md` §8.2.

### Mídia

| Arquivo | Tamanho | Origem |
|---|---|---|
| `public/videos/hero-1080p.mp4` | 8,2 MB | master de 45 MB reencodado (CRF 23, sem áudio) |
| `public/videos/hero-720p.mp4` | 3,4 MB | 1280×720, CRF 24 |
| `public/videos/hero-poster.jpg` | 105 KB | frame de 0,5 s |

- O master original (45 MB, ~11,95 Mbps + AAC 320 kbps) **não** é servido nem
  versionado: `public/videos/` está no `.gitignore` e o arquivo foi removido da
  pasta. Redução de 82% sem perda perceptível (SSIM 0,9886).
- `public/videos/` continua **entrando na imagem** Docker (o
  `Dockerfile.dockerignore` não exclui a pasta); o build precisa rodar na
  máquina que tem os arquivos.
- O celular baixa o 720p: a escolha é feita no cliente por `matchMedia` em
  `(max-width: 650px)`.

### Comportamento

- Abertura em camada fixa, autoplay **mudo**, contador e barra de progresso
  ligados ao tempo real do vídeo (`duration`), não mais a 10 s fixos.
- Botão **“ativar som” / “desativar som”** ao lado de “ir para a pagina”:
  autoplay só é permitido mudo, então o áudio depende de gesto do visitante.
- `ended` libera a página; “assistir novamente” recomeça do zero.
- `prefers-reduced-motion` e URL com `#âncora` entram direto na página, sem
  tocar sozinho.
- Autoplay bloqueado pelo navegador não prende a navegação (libera como pular).

### Layout

- Caixa em **16:9** no desktop (hero até 880 px; abertura até 1060 px) e
  **4:3** no mobile, com `object-fit: cover`.
- O 4:3 foi escolhido após comparar 9:16, 4:5, 1:1 e 4:3: as proporções mais
  estreitas cortavam o pai no primeiro plano (o vídeo não respeita, na prática,
  a safe area 9:16 descrita na spec).
- A camada de abertura passou a ser renderizada no `<body>` (via `createPortal`):
  o `.hero` tem `isolation: isolate`, o que mantinha o cabeçalho acima do
  escurecimento.
- Textos sobre o vídeo (contador, legenda) usam paleta clara e um véu em
  gradiente — no tema claro original ficavam ilegíveis sobre a imagem escura.

### Verificação

Medido com Chrome via DevTools Protocol (viewport emulado):

- Desktop 1440×900: painel 1060×596 (16:9), centralizado, cabeçalho coberto
  pelo escurecimento, rolagem bloqueada.
- Mobile 390×844: painel 344×258 (4:3), sem overflow horizontal, servindo
  `hero-720p.mp4`.
- Clique real em “ativar som”: `muted` vai a `false` e o vídeo continua tocando.
- Fim do vídeo: camada fecha, rolagem libera, foco vai para “assistir novamente”.
- “assistir novamente”: camada volta e o vídeo toca do zero.

### Publicação

**v1.0.0 (2026-11-08)** — as três imagens foram publicadas no Docker Hub:

| Imagem | Digest |
|---|---|
| `wallesonnn/heroguard-landing:v1.0.0` | `sha256:bc4fce4a…` |
| `wallesonnn/heroguard-api:v1.0.0` | `sha256:1aae14ee…` |
| `wallesonnn/heroguard-app:v1.0.0` | `sha256:1ae88fad…` |

A imagem do site foi conferida rodando o container: `/usr/share/nginx/html/videos/`
tem `hero-1080p.mp4` (8,2 MB), `hero-720p.mp4` (3,4 MB) e `hero-poster.jpg`
(104,5 KB).

**No ar em 2026-11-08** após o *Update the stack* no Portainer:

| Verificação | Resultado |
|---|---|
| `https://heroguard.my/videos/hero-1080p.mp4` | `200` · `video/mp4` · `accept-ranges: bytes` · 8.615.798 bytes · `max-age=604800` |
| `https://heroguard.my/videos/hero-720p.mp4` | `200` · 3.589.693 bytes |
| `https://heroguard.my/videos/hero-poster.jpg` | `200` · `image/jpeg` · 107.040 bytes |
| HTML da home | 2 × `hero-video` + 2 × `hero-poster.jpg`; o texto “Espaço reservado para o vídeo” não existe mais |
| `https://app.heroguard.my/api/health` | `200` · `{"service":"heroguard-app"}` (banco e Supabase ok) |

## Deduplicação da waitlist por par (e-mail + WhatsApp) — 2026-11-09

Regras definidas pelo usuário para o cadastro (a identidade do lead passou a
ser o **par `(email, phone)`**, não mais o e-mail sozinho):

| Envio | Resultado |
|---|---|
| e-mail e WhatsApp inéditos | novo registro, `status = 'novo'` |
| e-mail **e** WhatsApp já existem juntos | **não grava** — `200 {ok, duplicate:true}` |
| só o e-mail é igual (WhatsApp diferente) | novo registro, `status = 'novo'` |
| só o WhatsApp é igual (e-mail diferente) | novo registro, `status = 'novo'` |

- `api/server.js`: índice único passa de `(email)` para `(email, phone)`
  (`waitlist_email_phone_key`), com migração idempotente que derruba o índice
  antigo; `INSERT … ON CONFLICT (email, phone) DO NOTHING`.
- `components/Waitlist.tsx`: envio duplicado mostra "Você já está na lista"
  em vez do "Dados recebidos" genérico.
- A comparação usa valores normalizados (e-mail minúsculo, telefone só
  dígitos) — normalização que a API já fazia.
- Testado contra um Postgres 17 descartável, incluindo a **migração de uma
  base antiga** (índice de e-mail puro + lead existente): o dado sobrevive e
  as 4 regras passam. Como o e-mail era único antes, não havia pares
  duplicados — a migração é sem perdas.

## Espelho da waitlist no Google Sheets (n8n) — 2026-11-10

O workflow `HeroGuard — Waitlist → Google Sheets (polling)`
(`bSD6pfqyJgBsZW3q`) foi configurado pelo usuário e testado com sucesso:

- Planilha **`HeroGuard_table`**, aba **`waitlist`**, cabeçalho
  `id | nome | email | whatsapp | status`.
- Correspondência por **`id`** (obrigatório com a regra do par: o mesmo
  e-mail pode existir em várias linhas).
- O polling escreve o `status` (decisão do usuário): leads novos chegam como
  `novo`; um reenvio do mesmo par não mexe em `updated_at`, então a linha não
  é reescrita e o status da prospecção não é sobrescrito.
- A planilha é a base de trabalho da **prospecção** (próximos passos pelo
  WhatsApp) — o fluxo de contato em si ainda está por construir.
- Contrato completo e schema atualizados em `docs/database.md` (seção 4).

## Espelho da waitlist sem marcador — status no banco — 2026-11-11

A pedido do usuário, o mecanismo de *polling* do workflow
`HeroGuard — Waitlist → Google Sheets (polling)` (`bSD6pfqyJgBsZW3q`) deixou
de usar marcador em *workflow static data* (`Ler Marcador` / `Avançar Marcador`
foram removidos). O **estado da sincronização passou a viver no próprio
`status` da tabela**:

```
A Cada 1 Minuto (nome do node; intervalo real: 5 min desde 2026-11-29)
  → Buscar Leads Novos   SELECT … WHERE status = 'novo'
  → Gravar na Planilha   upsert por id (HeroGuard_table, aba waitlist)
  → Marcar como Waitlist UPDATE waitlist SET status = 'waitlist',
                         updated_at = now() WHERE id IN (…)   [executeOnce]
```

- Sem leads novos, a query devolve 0 itens e o resto do fluxo é pulado.
- A planilha recebe `status = 'novo'` (valor no momento da consulta); o
  `waitlist` fica só no banco. Duas semânticas distintas: **banco** = estado
  de sincronização, **planilha** = funil de prospecção (`novo` → `contatado`…).
- Atualização aplicada via MCP do n8n (SDK), validada antes com
  `validate_workflow`. Credencial do Postgres: `Postgres FestaComIA` (o nome
  "Postgres Hero" não existia; o servidor auto-atribuiu) — Google Sheets:
  `Google Sheets account`.
- Testado e confirmado pelo usuário em 2026-11-11.

## Abertura sem controles + áudio no vídeo — 2026-11-11

### Abertura limpa (decisão do usuário)

Os controles sobrepostos atrapalhavam a visualização; a camada de abertura
passou a mostrar **apenas o vídeo**:

- Removidos da camada: botões "ativar som" e "ir para a pagina", contador,
  barra de progresso, legenda e vinheta (`.sim-controls` e as regras de
  contraste do overlay saíram do `intro.css`).
- **Clique/toque no vídeo** alterna o som; **clique/toque fora** (no fundo
  escurecido) ou **Esc** encerra a abertura.
- Paridade de teclado: o painel recebe o foco; Enter/Espaço alternam o som.
- O fim natural do vídeo, `prefers-reduced-motion`, URL com `#âncora`,
  foco-fora e âncora-interna continuam liberando a página como antes.

### Correção do áudio (falha minha na compressão de 2026-11-08)

O som "não ativava" porque **os MP4 publicados não tinham trilha de áudio**:
na compressão original usei `-an` para economizar ~1,2 MB e, ao implementar o
controle de som depois, esqueci disso. Correção:

- Trilha AAC 128 kbps do master mescleada nos dois arquivos **sem recodificar
  o vídeo** (`-c:v copy`), preservando a qualidade validada:
  `hero-1080p.mp4` 8,2 → **8,7 MB**; `hero-720p.mp4` 3,4 → **3,9 MB**.
  Faststart confirmado nos dois.
- Blindagem para iOS/Safari: o desmute agora acontece **dentro do gesto, de
  forma síncrona** (`video.muted` no handler do clique) — o caminho
  estado → efeito do React perde a janela de ativação. No replay, se o
  navegador bloquear vídeo com som fora do gesto, tenta de novo mudo em vez
  de fechar a abertura.
- Verificado via CDP: contador de áudio decodificado crescendo durante a
  reprodução; clique alterna `muted` sem pausar; toggle funciona nos dois
  sentidos.
- O master (45 MB) foi movido para **fora do repositório**
  (`~/Movies/HeroGuard/`) — em `public/videos/` ele entraria na imagem Docker.

## Stack de teste na topologia atual — 2026-11-15

A stack de teste estava parada na topologia da era v0.1.6/0.1.7 (3 serviços,
`app` = site, variável `DOCKER_IMAGE`, sem o app de produto nem `db-init`) e
deixou de ser prévia fiel da produção. Reescrita espelhando a produção atual:

| Item | Valor |
|---|---|
| Serviços | 5 — `landing`, `api`, `app`, `db-init`, `db` (containers `heroguard-teste-*`) |
| Landing | `teste.heroguard.my` (router `heroguard-teste`) |
| App | `app-teste.heroguard.my` (router `heroguard-teste-app`) — DNS criado no deploy |
| Bancos | `heroguard_teste` (waitlist) e `heroguard_app_teste` (app/Prisma, criado pelo `db-init`) |
| Usuário do banco | `heroguard_teste` |
| n8n | alcança o banco de teste pelo alias `heroguard-teste-db` (rede `web`) |
| Imagens | **obrigatórias** nas variáveis (`LANDING_IMAGE`, `API_IMAGE`, `APP_IMAGE`) — versão travada sob validação; a produção segue `latest` por padrão |

Decisões do usuário:

- O compose **não** entra no repositório: ele mantém colado no editor web do
  Portainer (o código foi entregue no chat para colar manualmente).
- Supabase da stack de teste: chaves em runtime, apontando para projeto de
  teste (ou vazio — nesse caso o healthcheck do app fica `unhealthy`, o que é
  esperado sem Supabase).

**Incidente do deploy (db-init exit 2):** o primeiro *Update the stack* falhou
com `service "db-init" didn't complete successfully: exit 2` — o `psql` de
criação do banco não autenticava. Causa: o volume `pgdata` de teste já existia
com a senha original, diferente da `POSTGRES_PASSWORD` das variáveis (o
healthcheck do `db` não denuncia, pois `pg_isready` não valida senha).
Correções possíveis documentadas: `ALTER USER` pelo socket `trust` dentro do
container, ou recriar o volume (dados de teste descartáveis). Resolvido pelo
usuário em 15/11; o `db-init` é idempotente e reexecutar é seguro.

## Ajustes manuais no n8n — 2026-11-29/30

Alterações feitas diretamente pelo usuário no n8n (MCP fora do ar na data,
portanto não conferidas via API):

- **Intervalo do polling** de produção: de 1 para **5 minutos**. Um lead novo
  agora leva até ~5 min para aparecer na planilha. O nome do node do workflow
  ("A Cada 1 Minuto") ficou desatualizado em relação ao intervalo.
- **Ramo de teste do espelho**: workflow paralelo criado manualmente, mesma
  lógica do de produção (`status = 'novo'` → upsert por `id` → marca
  `waitlist`), apontando para o banco de teste (host `heroguard-teste-db`,
  database `heroguard_teste`) e gravando na aba **`waitlist_teste`** do
  Google Sheets. Contrato e tabela comparativa em `docs/database.md`, seção 4
  ("Ambiente de teste").

## Rearranjo do hero: fim da camada de abertura, vídeo inline em loop — 2026-11-30

Decisão do usuário com três partes, implementada e verificada no mesmo dia:

1. **Remover o popup de primeiro plano** que tocava o vídeo ao entrar na
   página. Toda a mecânica da camada de abertura (overlay em tela cheia,
   página escurecida com blur, bloqueio de rolagem, Esc/clique fora, botão
   "assistir novamente", foco gerenciado) foi excluída.
2. **Vídeo sempre em execução, em loop infinito**, inline no hero. Começa
   mudo (exigência do autoplay); clique/toque no vídeo alterna o som, com o
   desmute síncrono dentro do gesto (iOS/Safari). Se o autoplay for bloqueado,
   o poster permanece e o primeiro clique inicia a reprodução.
3. **Nova ordem do hero**: pergunta inicial → botão de ação → vídeo. O botão
   ganhou cor de alto destaque (gradiente laranja `#e05e0e` → `#c2410c`), em
   substituição ao verde/mint suave, considerado apagado demais.

Mudanças de código:

- `components/OpeningVideo.tsx` → **`components/HeroVideo.tsx`**, reescrito
  como componente enxuto de vídeo inline (`autoPlay loop muted playsInline`,
  sem estado de abertura).
- `app/page.tsx`: import atualizado e hero reordenado (copy/CTA antes do
  vídeo).
- `app/intro.css` **excluído** (era inteiramente da camada de abertura) e
  import removido do `app/layout.tsx`.
- `app/warm-theme.css`: regras do hero-video ajustadas para uso inline;
  `.button-primary` com o gradiente laranja; limpeza do CSS morto dos
  controles antigos (contador, progresso, "ir para a pagina").

Verificação local (headless via CDP, desktop 1440px e mobile 390px):

- Nenhum overlay no primeiro carregamento; ordem do DOM: `hero-copy` →
  `hero-screen` (vídeo).
- Loop confirmado de fato: `currentTime` avançado para perto do fim reinicia
  e continua tocando; desktop baixa `hero-1080p.mp4`, mobile `hero-720p.mp4`.
- Mobile: caixa 4:3, sem overflow horizontal.
- `tsc --noEmit` e `npm run build` passaram.

**Publicação:** o usuário rodou `./build.sh v1.1.2` — imagens
`heroguard-landing:v1.1.2`, `heroguard-api:v1.1.2` e `heroguard-app:v1.1.2`
enviadas ao Docker Hub. (A numeração ficou em v1.1.2 por escolha do usuário,
não v1.2.0.)

## Pendências

- **Acessibilidade do vídeo do hero:** não há tratamento de
  `prefers-reduced-motion` — o loop roda sempre (decisão de 2026-11-30). Avaliar
  pausar o autoplay nesse modo, mantendo o clique para iniciar.
- **Next.js 16.4.3 com vulnerabilidade conhecida:** o build emite
  `SecurityFatalError` recomendando upgrade (`next upgrade --agent=security`).
  Oferecido ao usuário em 2026-11-30; decisão pendente. Afeta landing e app.
- Fluxo n8n de **prospecção**: ler a planilha `HeroGuard_table`
  (`status = 'novo'`), enviar os próximos passos pelo WhatsApp e marcar
  `contatado` na própria planilha. Ainda a construir. (No banco, o lead já
  espelhado fica com `status = 'waitlist'` — estado de sincronização, não de
  contato.)
- Verificar pós-v0.1.7 (quando conveniente): `\d waitlist` em produção e
  teste confirmando que `ip`, `user_agent`, `consent_at` e `source` saíram.
- Fallback do nginx: rotas inexistentes (ex.: `/wp-admin/...`) hoje devolvem
  `index.html` com 200; avaliar `404.html` para reduzir ruído e banda.
- Favicon próprio na landing (hoje `/favicon.ico` cai no `index.html`).
- Melhorias sugeridas na API (não críticas): retentativa com backoff em vez
  de exit após 30 tentativas, com mensagem específica para `28P01`; rota de
  leitura autenticada (`GET /api/waitlist` + token) para o n8n consumir por
  HTTP em vez de conexão direta ao banco; log de envios com o `id`
  (sem dados pessoais); backup periódico do volume `pgdata`.
- `www.heroguard.my` adicionado à regra do Traefik
  (`Host(\`heroguard.my\`) || Host(\`www.heroguard.my\`)`) — em vigor desde o
  **Update the stack** de 2026-10-23, com certificado reemitido com SAN para
  os dois hosts.
- Commits e pushes: feitos manualmente pelo usuário.
