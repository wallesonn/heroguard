# HeroGuard

Landing page institucional do **HeroGuard** — plataforma de inteligência e
proteção digital para pais e responsáveis ("Menos ruído. Mais contexto.").

**Status:** v1.0.0 em produção — <https://heroguard.my> (landing com o vídeo de
abertura; app em <https://app.heroguard.my>)

> **Migração de nome (2026-10-23):** o projeto passou de ChatGuard para
> **HeroGuard** em todo o código e na infraestrutura versionada — imagem
> Docker `wallesonnn/heroguard-landing`, containers `heroguard-landing`/`heroguard-db`,
> routers e services do Traefik, labels, usuário/banco `heroguard` e domínio
> `heroguard.my` (alterado de `heroguard.life` em 2026-10-23). Artefatos
> antigos (domínio `chatguard.life`, imagem
> `wallesonnn/chatguard-app`) não são mais usados por esta configuração.
> Repositórios: [`wallesonn/heroguard`](https://github.com/wallesonn/heroguard)
> (app) e
> [`wallesonn/heroguard-docker`](https://github.com/wallesonn/heroguard-docker)
> (deploy).

O repositório tem **duas aplicações**:

| | Landing (`./`) | App (`heroguard-app/`) |
|---|---|---|
| Papel | apresentação e conversão | aplicação de produto |
| Build | `output: 'export'` (HTML estático) | `next start` (servidor Node) |
| Imagem | `wallesonnn/heroguard-landing` (nginx) | `wallesonnn/heroguard-app` |
| Domínio | `heroguard.my` / `www` | `app.heroguard.my` |
| Banco | database `heroguard` (`waitlist`) | database `heroguard_app` (Prisma) |

### Glossário de nomenclatura

| Termo | O que é | Identificador |
|---|---|---|
| **landing** / site | página de conversão, HTML estático servido por nginx | imagem/container `heroguard-landing` |
| **app** | aplicação de produto (Next dinâmico + Prisma) | imagem/container `heroguard-app`, em `app.heroguard.my` |
| **api** | serviço de cadastro da lista de espera | imagem/container `heroguard-api` |
| **repo** | repositório com as duas aplicações | `wallesonn/heroguard` (pasta local `heroguard/`) |

> Até 2026-11-03 a imagem do site se chamava `heroguard-app`; desde 2026-11-05
> esse nome pertence ao **app** de produto. A imagem do site é sempre
> `heroguard-landing`.

A landing é uma página de apresentação e conversão com **cadastro real**:
o modal da lista de espera envia nome, e-mail e telefone para a API
(`POST /api/waitlist`), que grava na tabela `waitlist` do Postgres da própria
stack (validação, consentimento com versão do aviso e limite por IP). O
**par e-mail + WhatsApp** identifica o lead: os dois já cadastrados juntos
não gravam de novo; só um dos dois iguais cria registro novo. O contato pelos
leads será feito por fluxo n8n que consulta essa tabela.
Funcionalidades de produto (monitoramento, classificação, integrações)
permanecem conceituais e todas as demonstrações usam dados fictícios.

## Stack

- **Next.js 16.4.3** (App Router, `output: 'export'`), React 19.1.0,
  TypeScript — a página é pré-renderizada como HTML estático em `out/`.
- **Fontes:** Fraunces (títulos) e DM Sans (interface) via `next/font`
  (arquivos locais, sem chamada ao Google Fonts).
- **Docker (site):** imagem multi-stage (`node:22-alpine` → `nginx:1.27-alpine`)
  servindo o estático; publicada como `wallesonnn/heroguard-landing`.
- **API de cadastro:** `api/server.js` — `node:http` + `pg`, sem framework;
  publicada como `wallesonnn/heroguard-api`. O nginx faz proxy de `/api/`.
- **App:** `heroguard-app/` — Next.js dinâmico (`next start`) com
  **Prisma 6.19.3** (migrações) e **Supabase** (autenticação, lido em
  runtime); imagem `wallesonnn/heroguard-app`, servida em
  `app.heroguard.my`. Detalhes em
  [`heroguard-app/README.md`](heroguard-app/README.md).
- **Deploy:** VPS com Traefik externo (rede `web`, entrypoint `websecure`,
  certresolver `lets-encrypt`) via stack no **Portainer** — config no repo
  aninhado [`heroguard-docker/`](heroguard-docker/) (remote próprio:
  `github.com/wallesonn/heroguard-docker`). Stack: `landing` + `api` + `app` +
  `db-init` + `db`.
- **Postgres 17** na stack (rede interna `db:5432`, volume `pgdata`), com dois
  databases: `heroguard` (tabela `waitlist`, da landing) e `heroguard_app`
  (dados de produto, criado pelo serviço one-shot `db-init`). Também na rede
  `web` (alias `heroguard-db`) para o n8n consultar.

## Comandos

```bash
npm run dev                 # desenvolvimento em http://localhost:3000
                            # (sem /api — use NEXT_PUBLIC_WAITLIST_ENDPOINT p/ testar o modal)
npm run build               # export estático em out/
./build.sh vX.Y.Z           # build + push das imagens landing, api e app
node api/server.js          # API local (requer DATABASE_URL; cria o schema)
cd heroguard-app && npm run dev  # app em http://localhost:3001
node scripts/generate-mundo-em-movimento.mjs   # regenera o infográfico animado
```

Após publicar as imagens, a atualização em produção é manual no Portainer:
**Pull and redeploy** (seguindo `latest`) ou `LANDING_IMAGE`/`API_IMAGE`/
`APP_IMAGE` travadas + **Update the stack**.

## Documentação

- [`docs/landing-page.md`](docs/landing-page.md) — especificação da página
- [`docs/product-concept.md`](docs/product-concept.md) — conceito do produto
- [`docs/database.md`](docs/database.md) — estrutura do banco: `waitlist`, banco
  do app (Prisma), integrações de leitura do n8n e regras de evolução
- [`docs/implementation-progress.md`](docs/implementation-progress.md) —
  registro de implementação, verificações e do deploy de 2026-10-19
- [`heroguard-app/README.md`](heroguard-app/README.md) — app: Prisma, Supabase,
  banco dedicado e comandos
- [`heroguard-docker/README.md`](heroguard-docker/README.md) — stack Docker,
  deploy no Portainer e lições de deploy
- [`AGENTS.md`](AGENTS.md) — regras de trabalho (commits são manuais, feitos
  pelo usuário)

## Observações

- `public/videos/` fica fora do Git mas **entra na imagem** quando presente
  no build local (ver `.gitignore` vs `heroguard-docker/Dockerfile.dockerignore`).
- Vídeo do hero (desde 2026-11-30): `hero-1080p.mp4` (8,7 MB, com áudio
  AAC), `hero-720p.mp4` (3,9 MB, usado no mobile) e `hero-poster.jpg`, todos
  em `public/videos/`. O vídeo roda inline no hero, em loop infinito e mudo;
  clique/toque no vídeo alterna o som. Não há mais camada de abertura em
  primeiro plano. Componente: `components/HeroVideo.tsx`; comportamento em
  `docs/landing-page.md` §8.2. O master não fica no repositório (entraria na
  imagem).
