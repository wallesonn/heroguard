# AGENTS.md

Instruções para agentes que trabalham neste repositório.

## Marca e identificadores técnicos

- O produto e o projeto se chamam **HeroGuard** (antes ChatGuard). A migração
  de nome foi aplicada em 2026-10-23 em todo o código e na infraestrutura
  versionada.
- Identificadores atuais: domínios `heroguard.my`, `www.heroguard.my` e
  **`app.heroguard.my`** (app); imagens `wallesonnn/heroguard-landing`
  (site), `wallesonnn/heroguard-api` (API de cadastro) e
  `wallesonnn/heroguard-app` (app); containers
  `heroguard-landing`/`heroguard-api`/`heroguard-app`/`heroguard-db-init`/
  `heroguard-db`; routers do Traefik `heroguard` (landing) e
  `heroguard-app`; usuário `heroguard`; pastas
  `heroguard` (repo), `heroguard-docker` (deploy), `heroguard-app` e `api`.
- Dois databases no mesmo Postgres: **`heroguard`** (tabela `waitlist`, da
  landing, via `api`) e **`heroguard_app`** (dados de produto, via Prisma no
  app, criado pelo serviço one-shot `db-init`). Esquema completo, donos de cada
  tabela e contrato do n8n em `docs/database.md` — atualizar junto de qualquer
  mudança de schema.
- Domínio alterado de `heroguard.life` para `heroguard.my` em 2026-10-23
  (decisão do usuário). `heroguard.life` fica só como referência histórica na
  documentação; não voltar a usá-lo sem pedido explícito.
- Repositórios GitHub: app em `wallesonn/heroguard` e deploy em
  `wallesonn/heroguard-docker` (renomeados pelo usuário em 2026-10-23). Os
  remotes locais e a stack do Portainer (*Repository*) já usam as URLs novas.
- Artefatos antigos não usados pela configuração atual: domínio
  `chatguard.life`, imagem `wallesonnn/chatguard-app` e os PNGs
  `chatguard-sologo.png`/`chatguard-logo.png`.
- Wordmark: `components`/CSS usam as classes `brand-hero` e `brand-guard` e os
  tokens `--brand-hero`/`--brand-guard`.
- Identidade visual de `docs/visual-identity` (paleta azul/lilás,
  Manrope/Inter) **não** é aplicada à landing page — fica documentada para
  quando a aplicação de produto for implementada.
- Renomear novamente exige novo deploy, DNS e certificado — só com pedido
  explícito.

- **Nomenclatura (2026-11-05):** `heroguard-landing` = site estático;
  `heroguard-app` = aplicação de produto (antes `heroguard-platform`);
  `heroguard-api` = cadastro. O nome `heroguard-app` **não** é mais usado pela
  landing — o `build.sh` publica exatamente três imagens e a tag legada da
  landing foi removida.

## Controle de versão (regra do usuário)

- **Não fazer commits nem push** — nem no repo do app (`heroguard`) nem no
  repo aninhado `heroguard-docker/` (que tem remote próprio no GitHub).
  O usuário faz os commits manualmente. Exceção: somente quando ele pedir
  explicitamente.
- Preparar alterações (edições, `git rm --cached`, stage) é permitido;
  `git commit` e `git push` não.

## Verificação (regra do usuário)

- **Não verificar o funcionamento da página em produção** — nada de `curl`
  nos domínios, checagem de assets no ar ou de `/api/health` depois do deploy.
  O usuário faz essa conferência manualmente. Verificações **locais** (build,
  `tsc`, testes, render em headless) continuam valendo.

## Repo aninhado heroguard-docker/

- Remote próprio: `github.com/wallesonn/heroguard-docker` — padrão igual ao
  inlaudo (`inlaudo-web/inlaudo-docker`).
- O GitHub rastreia **somente** `README.md` e `docker-compose.yml`. Os demais
  arquivos (Dockerfile, nginx.conf, Dockerfile.dockerignore, .env.example)
  são apenas locais, ignorados pelo `.gitignore` da pasta.
- Não usar `git add .` no repo do app: a pasta `heroguard-docker/` é um repo
  aninhado e seria adicionada como "embedded repo" (gitlink).
- O código da API de cadastro fica em `api/` **no repo do app** (versionado
  lá, junto do `build.sh` que a compila); a pasta `heroguard-docker/` segue
  sendo só infraestrutura de deploy.

## Produção / deploy

- Produção anterior no ar desde 2026-10-19 em `https://chatguard.life`
  (stack `chatguard`, certificado Let's Encrypt). Em 2026-10-23 o projeto foi
  renomeado para HeroGuard e a nova stack entrou no ar em
  `https://heroguard.my` (domínio trocado e deploy feitos em 2026-10-23;
  certificado Let's Encrypt com SAN para `heroguard.my` e
  `www.heroguard.my`).
- Deploy manual via **Portainer**, método *Repository* apontando para
  `wallesonn/heroguard-docker`.
- Fluxo de atualização: `./build.sh vX.Y.Z` (build + push das **três**
  imagens: `heroguard-landing`, `heroguard-api` e `heroguard-app`) →
  **Pull and redeploy** ou `LANDING_IMAGE`/`API_IMAGE`/`APP_IMAGE` +
  **Update the stack** no Portainer.
- Stack desde 2026-11-02 (nomes revistos em 2026-11-05): cinco serviços —
  `landing` (nginx estático), `api` (Node + pg, grava a `waitlist`), `app`
  (Next dinâmico + Prisma, em `app.heroguard.my`), `db-init` (one-shot que
  cria o database `heroguard_app`) e `db` (Postgres). O nginx faz proxy de
  `/api/` para `api:3000` (com `resolver` interno, para não morrer se a API
  ainda não existir). O `app` depende de `db` healthy **e** de `db-init`
  concluído (`service_completed_successfully`).
- **App (`heroguard-app/`):** Next dinâmico (`next start`), sem
  `output: 'export'`. Autenticação no **Supabase**, migrações no **Prisma
  6.19.3** (o 7 exige Node 22.12+/24; o local é 23.5). As chaves do Supabase
  são lidas em **runtime** (`SUPABASE_URL`/`SUPABASE_ANON_KEY`, com fallback
  `NEXT_PUBLIC_*`) — trocar de projeto não exige rebuild. O container roda
  `prisma migrate deploy` no `CMD`. Convenção `proxy.ts` (no Next 16
  substituiu `middleware.ts`).
- Postgres da stack: `db:5432` sem porta no host (a VPS já tem outro
  Postgres na 5432). Também está na rede `web` com alias `heroguard-db`
  para o n8n (mesma VPS) consultar a tabela `waitlist` e marcar o status de
  sincronização (`novo` → `waitlist`) — detalhes em `docs/database.md`, seção 4.
- `POSTGRES_USER`/`POSTGRES_PASSWORD` só valem na **primeira criação** do
  volume `pgdata`; depois disso, trocar a variável no stack NÃO muda a senha
  do banco — use `ALTER USER` dentro do container ou recrie o volume.
- Traefik com `exposedByDefault`: serviços não-públicos precisam da label
  `traefik.enable=false` (o `db` e a `api` têm) ou geram spam de erros no log.
- Let's Encrypt: rate limit de 5 validações falhas/hora por domínio —
  garanta o DNS propagado (`dig +short dominio`) antes de subir a stack.
- Stack de TESTE (`teste.heroguard.my` + `app-teste.heroguard.my`, containers
  `heroguard-teste-*`), mesma topologia da produção (5 serviços) e bancos
  próprios (`heroguard_teste` e `heroguard_app_teste`, alias `heroguard-teste-db`
  para o n8n — que espelha a waitlist de teste para a aba `waitlist_teste` do
  Sheets, mesma lógica do de produção). **O compose de teste NÃO fica no
  repositório** — o usuário mantém colado no editor web do Portainer; não
  criar arquivo para ele sem pedido. Diferença intencional: as imagens são
  **obrigatórias** nas variáveis (versão travada sob teste), enquanto a
  produção segue `latest` por padrão.

## Comandos úteis

- Dev da landing: `npm run dev` na raiz (porta 3000; fallback:
  `node node_modules/next/dist/bin/next dev`). O dev server **não tem `/api`**
  (o proxy vive no nginx da imagem) — para testar o formulário localmente,
  defina `NEXT_PUBLIC_WAITLIST_ENDPOINT` no `.env.local` apontando para uma
  API em execução (ex.: `DATABASE_URL=... node api/server.js`).
- Dev do app: `cd heroguard-app && npm run dev` (porta **3001**).
  Requer `DATABASE_URL` (banco `heroguard_app`) e `SUPABASE_URL`/
  `SUPABASE_ANON_KEY` no `heroguard-app/.env.local`.
- Build: `npm run build` (Next.js 16.4.3, export estático em `out/`).
- Imagens Docker: `./build.sh vX.Y.Z` (build + push no Docker Hub,
  plataforma `linux/amd64`, publica `heroguard-landing`, `heroguard-api` e
  `heroguard-app`; vídeo de `public/videos/` entra na imagem do site).
  O script faz `source` do `.env` da raiz, se existir.
- Vídeo do hero: `public/videos/hero-1080p.mp4` (8,7 MB, com áudio) no
  desktop, `hero-720p.mp4` (3,9 MB) no mobile (≤650px) e `hero-poster.jpg`. A
  pasta é ignorada pelo Git, mas entra na imagem — o build precisa rodar na
  máquina que tem os arquivos, e o **master (45 MB) fica fora do repo**
  (entraria na imagem). Desde 2026-11-30 o vídeo roda **inline no hero, em
  loop infinito e mudo** (clique/toque alterna o som) — a antiga camada de
  abertura em primeiro plano foi removida. Ordem do hero: pergunta → CTA
  laranja → vídeo. Componente: `components/HeroVideo.tsx`; comportamento em
  `docs/landing-page.md` §8.2.
- Prisma (app): `npm run db:generate` · `db:migrate` (dev) ·
  `db:deploy` (produção/CI) · `db:studio`, sempre dentro de `heroguard-app/`.
- API local: `DATABASE_URL='postgresql://...' node api/server.js` —
  cria/garante o schema da `waitlist` na inicialização.
- Infográfico animado: `node scripts/generate-mundo-em-movimento.mjs` após
  editar o script ou o SVG-mestre — nunca editar os arquivos gerados à mão.
- Verificação de tipos: `node node_modules/typescript/bin/tsc --noEmit`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
