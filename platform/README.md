# HeroGuard — Plataforma

Aplicação de produto do HeroGuard, separada da landing page. Runtime **Node**
(`next start`), banco **dedicado** (`heroguard_app`) no Postgres da stack e
autenticação pelo **Supabase**.

| | Landing (`../`) | Plataforma (`./`) |
|---|---|---|
| Build | `output: 'export'` (HTML estático) | `next start` (servidor Node) |
| Imagem | `wallesonnn/heroguard-app` (nginx) | `wallesonnn/heroguard-platform` |
| Domínio | `heroguard.my` / `www` | `app.heroguard.my` |
| Banco | database `heroguard` (`waitlist`) | database `heroguard_app` |

## Desenvolvimento

```bash
cp .env.example .env.local     # DATABASE_URL + SUPABASE_URL/SUPABASE_ANON_KEY
npm install
npm run dev                    # http://localhost:3001
```

O `npm run dev` sobe na porta **3001** para não conflitar com a landing (3000).
O `DATABASE_URL` de desenvolvimento precisa apontar para um Postgres acessível
da sua máquina (o `db` da stack não publica porta no host).

## Banco de dados (Prisma)

```bash
npm run db:generate     # gera o client a partir do schema
npm run db:migrate      # cria/aplica migração em desenvolvimento (migrate dev)
npm run db:deploy       # aplica migrações pendentes (produção/CI)
npm run db:studio       # abre o Prisma Studio
```

- O database **`heroguard_app`** é criado pelo serviço one-shot `db-init` da
  stack (idempotente), antes do container da plataforma subir. Por nascer
  vazio, o `prisma migrate deploy` roda sem o erro P3005 (que acontecia ao
  compartilhar o banco da landing).
- As tabelas da plataforma vivem no schema padrão (`public`) **deste database
  dedicado** — não há `multiSchema` nem `@@schema`.
- No container, o `CMD` roda `prisma migrate deploy` antes de iniciar o
  servidor — migrações são aplicadas no deploy, sem passo manual.

### Versão do Prisma

Fixado em **6.19.3** de propósito: o Prisma 7 exige Node 20.19+/22.12+/24, e o
ambiente local roda Node 23.5 (linha ímpar, não suportada). A imagem Docker usa
`node:22-alpine`, que atende as duas versões. Ao migrar para Node 22 LTS/24,
avaliar a atualização para o Prisma 7 (muda o generator e usa driver adapter).

## Autenticação (Supabase)

- `lib/supabase/env.ts` — lê `SUPABASE_URL`/`SUPABASE_ANON_KEY` **em runtime**
  (com fallback para os nomes `NEXT_PUBLIC_*`).
- `lib/supabase/server.ts` — cliente para Server Components, Route Handlers e
  Server Actions (cookies httpOnly).
- `app/supabase-provider.tsx` — recebe as chaves por props do layout (servidor)
  e expõe `useSupabaseBrowserClient()` aos Client Components.
- `proxy.ts` — renova a sessão a cada navegação (padrão `@supabase/ssr`; no
  Next 16 a convenção se chama `proxy` e roda no runtime Node.js). Sem as
  variáveis configuradas, apenas segue adiante.

> **Configuração em runtime:** as chaves ficam nas **Environment variables do
> container** (Portainer), não no build. Trocar de projeto/chave exige apenas
> reiniciar o container — a mesma imagem serve produção e teste, apontando
> para projetos Supabase diferentes.

## Healthcheck

`GET /api/health` → `200` quando banco e Supabase estão ok; `503` caso
contrário, com detalhe por verificação. É o healthcheck do container:

```json
{"ok":true,"service":"heroguard-platform",
 "checks":[{"name":"database","ok":true},{"name":"supabase","ok":true,"detail":"https://…supabase.co"}]}
```

## Estado atual

Esqueleto verificável em produção (`https://app.heroguard.my`): página de
status, healthcheck e toda a infraestrutura de banco/autenticação prontos.
Ainda **não** há login, rotas protegidas nem modelos de domínio — esses são os
próximos passos.

## Docker

```bash
# na raiz do repo do app
./build.sh vX.Y.Z    # publica app, api e platform
```

O Dockerfile não usa `output: "standalone"` porque a imagem precisa do Prisma
CLI em runtime para as migrações. Se as migrações forem para um job separado,
dá para voltar ao standalone e reduzir a imagem.
