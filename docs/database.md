# HeroGuard — Estrutura do banco de dados

Referência única do banco da stack: os **dois databases**, as tabelas, quem
escreve em cada uma, as integrações de leitura (n8n) e as regras de evolução.

**Atualizado em:** 2026-11-11
**Fonte de verdade:** `api/server.js` (banco da landing) e
`heroguard-app/prisma/schema.prisma` (banco do app). Este documento descreve o
que está no código — se divergir, o código vence.

---

## 1. Topologia

Um único container Postgres 17 (`heroguard-db`, volume `pgdata`) hospeda **dois
databases independentes**:

```
VPS
└── stack Portainer "heroguard"
    ├── landing (nginx) ── proxy /api/ ──► api (Node + pg)
    │                                        │
    ├── app (Next + Prisma) ─────────────────┤
    │                                        ▼
    ├── db-init (one-shot: cria heroguard_app)   db  ── volume pgdata
    │                                             ├── database heroguard      (landing)
    │                                             └── database heroguard_app  (app)
    │                                                  ▲
    └── rede web (alias heroguard-db) ─────────────────┘
                                        n8n (mesma VPS, fora da stack)
```

| Propriedade | Valor |
|---|---|
| Imagem | `postgres:17-alpine` |
| Container | `heroguard-db` |
| Volume | `pgdata` → `/var/lib/postgresql/data` |
| Porta no host | **nenhuma** (a VPS já tem outro Postgres na 5432) |
| Redes | `default` (serviços da stack) e `web` (alias `heroguard-db`) |
| Usuário | `heroguard` (variável `POSTGRES_USER`) |
| Senha | `POSTGRES_PASSWORD` — **só vale na primeira criação do volume** |
| Healthcheck | `pg_isready -U heroguard -d heroguard` |

### Quem acessa o quê

| Serviço | Database | Host interno | Uso |
|---|---|---|---|
| `api` | `heroguard` | `db:5432` | cria/garante o schema e grava a `waitlist` |
| `app` | `heroguard_app` | `db:5432` | Prisma (`migrate deploy` no start) |
| `db-init` | — (conecta em `postgres`) | `db:5432` | cria o database `heroguard_app` |
| n8n | `heroguard` | `heroguard-db:5432` | **somente leitura** (polling da `waitlist`) |

> A separação por database é deliberada: as migrações do Prisma avaliam o banco
> inteiro, então compartilhar `heroguard` fazia o `migrate deploy` falhar com
> **P3005** ("database schema is not empty") por causa do `public.waitlist`.

---

## 2. Database `heroguard` (landing)

Dono do schema: **a API** (`api/server.js`). Nada mais cria ou altera tabelas
aqui — nem Prisma, nem n8n.

### 2.1 Tabela `waitlist`

Leads capturados pelo modal da landing.

| Coluna | Tipo | Regras |
|---|---|---|
| `id` | `bigint` | `GENERATED ALWAYS AS IDENTITY`, PK |
| `name` | `text` | NOT NULL |
| `email` | `text` | NOT NULL — único **em par com `phone`** |
| `phone` | `text` | NOT NULL — dígitos apenas; completa a chave de deduplicação |
| `status` | `text` | NOT NULL, default `'novo'` — **estado de sincronização**: `novo` (aguardando espelho na planilha) ou `waitlist` (já está na planilha) |
| `consent_version` | `text` | nullable — versão do aviso de privacidade aceita |
| `created_at` | `timestamptz` | NOT NULL, default `now()` |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` |

Índices:

| Nome | Colunas | Para quê |
|---|---|---|
| PK | `id` | identidade |
| `waitlist_email_phone_key` | `(email, phone)` (UNIQUE) | deduplicação: o par identifica o lead |
| `waitlist_status_created_idx` | `(status, created_at DESC)` | busca dos leads pendentes de sincronização (`status = 'novo'`) |

DDL efetivo (`api/server.js`, executado na inicialização do container):

```sql
CREATE TABLE IF NOT EXISTS waitlist (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  status text NOT NULL DEFAULT 'novo',
  consent_version text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

/* Identidade do lead (2026-11-09, decisão do usuário): o PAR (email, phone). */
CREATE UNIQUE INDEX IF NOT EXISTS waitlist_email_phone_key ON waitlist (email, phone);
CREATE INDEX IF NOT EXISTS waitlist_status_created_idx ON waitlist (status, created_at DESC);

/* Migração idempotente: derruba o índice único de e-mail puro (até 2026-11-08). */
DROP INDEX IF EXISTS waitlist_email_key;
```

A inicialização é **idempotente** (com retry de 30 tentativas até o Postgres
subir), para o deploy no Portainer não depender de passo manual. Como o e-mail
era único antes de 2026-11-09, não existem pares `(email, phone)` duplicados na
base antiga — a troca de índice não perde nem rejeita dado.

### 2.2 Regra de escrita (deduplicação por par e-mail + WhatsApp)

```sql
INSERT INTO waitlist (name, email, phone, consent_version)
VALUES ($1, $2, $3, $4)
ON CONFLICT (email, phone) DO NOTHING
RETURNING id;
```

Regras (decididas com o usuário em 2026-11-09):

| Envio | Resultado |
|---|---|
| e-mail e WhatsApp inéditos | **novo registro**, `status = 'novo'` → API responde `201 {ok, id}` |
| e-mail **e** WhatsApp já existem **juntos** | **não grava nada** → API responde `200 {ok, duplicate: true}` e a landing mostra "Você já está na lista" |
| só o e-mail é igual (WhatsApp diferente) | novo registro com `status = 'novo'` |
| só o WhatsApp é igual (e-mail diferente) | novo registro com `status = 'novo'` |

A comparação usa os valores **normalizados**: e-mail em minúsculas e telefone
apenas dígitos (`(11) 98888-7777` = `11988887777`).

Consequências que valem para qualquer integração:

- O mesmo e-mail pode aparecer em **várias linhas** (com WhatsApps diferentes),
  e o mesmo WhatsApp em várias linhas (com e-mails diferentes) — por isso o
  espelho do n8n casa por **`id`**, nunca por e-mail.
- Reenvio do par já cadastrado **não mexe em nada**: nem `updated_at`, nem
  `status`, nem os dados. O `updated_at` só muda se um dia houver atualização
  de registro.
- `created_at` nunca muda; é o momento do primeiro cadastro daquele par.

### 2.3 Colunas removidas (LGPD, 2026-10-28)

`ip`, `user_agent`, `consent_at` e `source` existiram até a v0.1.6 e foram
removidas por minimização de dados. A inicialização roda, de forma idempotente:

```sql
ALTER TABLE waitlist DROP COLUMN IF EXISTS ip;
ALTER TABLE waitlist DROP COLUMN IF EXISTS user_agent;
ALTER TABLE waitlist DROP COLUMN IF EXISTS consent_at;
ALTER TABLE waitlist DROP COLUMN IF EXISTS source;
```

O IP continua sendo usado **apenas em memória** para o rate limit (5 envios por
IP a cada 10 minutos, `RATE_LIMIT_MAX`/`RATE_LIMIT_WINDOW_MS` em
`api/server.js`) e nunca é persistido. O momento do aceite é o `created_at` (o
consentimento acontece junto com o envio); a versão aceita fica em
`consent_version`.

### 2.4 Como consultar

```bash
# dentro do container (socket local é trust, não pede senha)
docker exec -it heroguard-db psql -U heroguard -d heroguard -c '\d waitlist'
docker exec -it heroguard-db psql -U heroguard -d heroguard \
  -c "SELECT id, name, email, phone, status, created_at FROM waitlist ORDER BY id DESC LIMIT 10;"

# fila de contato
docker exec -it heroguard-db psql -U heroguard -d heroguard \
  -c "SELECT id, name, email, phone FROM waitlist WHERE status = 'novo' ORDER BY created_at;"
```

De fora da VPS: só pelo n8n (host `heroguard-db`, rede `web`) ou reabilitando o
bloco `ports:` comentado no compose (ex.: `127.0.0.1:5433`).

---

## 3. Database `heroguard_app` (aplicação)

Criado pelo serviço one-shot **`db-init`** (idempotente), antes do container
`app` subir. O schema é propriedade do **Prisma**.

| Item | Estado em 2026-11-09 |
|---|---|
| Modelos de domínio | **nenhum** ainda — `schema.prisma` só tem `generator` e `datasource` |
| Migrações | `heroguard-app/prisma/migrations/` só com `migration_lock.toml` |
| Tabela de controle | `_prisma_migrations` (criada pelo Prisma no primeiro `migrate deploy`) |
| Schema padrão | `public` (sem `multiSchema` nem `@@schema`) |

Como as migrações rodam:

- **Produção:** o `CMD` do container executa `npx prisma migrate deploy` e só
  depois sobe o servidor (`next start`). Não há passo manual no deploy.
- **Desenvolvimento:** `cd heroguard-app && npm run db:migrate` (cria a migração
  e aplica no banco de dev).
- O Prisma CLI fica na imagem justamente por causa disso — por isso **não** se
  usa `output: "standalone"` no Dockerfile.

### Convenções para as próximas tabelas

Ainda não há modelos, então estas são as decisões a tomar (e registrar aqui)
quando o primeiro entrar:

- **Chave primária:** `String @id @default(uuid())` ou `cuid()` — preferir UUID
  para não expor contagem de registros.
- **Auditoria:** `createdAt` / `updatedAt` (`@default(now())` e `@updatedAt`) em
  toda tabela de domínio.
- **Nomes no banco:** `@@map("nome_da_tabela")` em `snake_case` e
  `@map("coluna")`, mantendo o código em `camelCase`.
- **Isolamento:** toda tabela de produto entra **aqui**, nunca em `heroguard`.
- **Dados pessoais:** mesma política da landing — só o necessário para o
  produto, com versão de consentimento quando aplicável.
- **Identidade do usuário:** autenticação é do **Supabase Auth**; este banco
  guarda apenas dados de domínio (referência ao `sub`/id do Supabase).

---

## 4. Integração com o n8n — espelho no Google Sheets

O n8n (mesma VPS, rede `web`) **lê** a `waitlist` e **escreve somente o estado
de sincronização** (`status: 'novo' → 'waitlist'`). Nenhum outro campo é
alterado pelo n8n.

| Item | Valor |
|---|---|
| Workflow | `HeroGuard — Waitlist → Google Sheets (polling)` (`bSD6pfqyJgBsZW3q`) |
| Gatilho | Schedule, a cada 5 minutos (alterado de 1 min em 2026-11-29) |
| Conexão | host `heroguard-db`, porta `5432`, database `heroguard`, usuário `heroguard` (credencial `Postgres FestaComIA`) |
| Consulta | `SELECT id, name, email, phone, status FROM waitlist WHERE status = 'novo' ORDER BY created_at ASC` |
| Atualização | `UPDATE waitlist SET status = 'waitlist', updated_at = now() WHERE id IN (…)` (após gravar na planilha) |
| Destino | planilha **`HeroGuard_table`**, aba **`waitlist`**, `appendOrUpdate` com correspondência por **`id`** |

Sem marcador (*static data*): o **próprio `status` do banco** é o estado da
sincronização. Um lead entra como `'novo'` (a API sempre grava assim), é
espelhado na planilha e vira `'waitlist'` — nunca mais é reprocessado.

A correspondência na planilha é por **`id`** (nunca por e-mail): com a regra do
par `(email, phone)`, o mesmo e-mail pode existir em várias linhas — casar por
e-mail mesclaria leads distintos numa linha só.

### Contrato da planilha

Cabeçalho da aba `waitlist` (linha 1):

```
id | nome | email | whatsapp | status
```

| Coluna da planilha | Origem no banco |
|---|---|
| `id` | `id` (chave de correspondência) |
| `nome` | `name` |
| `email` | `email` |
| `whatsapp` | `phone` |
| `status` | `status` — gravado com o valor `'novo'` no momento da sincronização |

### Duas semânticas de `status` (não confundir)

| Onde | Valores | Quem controla |
|---|---|---|
| **Banco** (`waitlist.status`) | `novo` → `waitlist` | o workflow de espelho (estado da sincronização) |
| **Planilha** (coluna `status`) | `novo` → `contatado` → … | o fluxo de **prospecção** (aqui está o funil de contato) |

O workflow só escreve na linha quando o lead sai de `novo`; depois disso a
linha da planilha pertence à prospecção — nada do n8n sobrescreve.

### Regras

- O n8n só altera `status` (e `updated_at`) no banco. Qualquer outra escrita
  de domínio deve virar rota autenticada na API, não SQL no workflow.
- **Mudou a `waitlist`?** Atualize, na mesma alteração: `api/server.js`, este
  documento, as queries do workflow e o cabeçalho da planilha.
- Sem leads com `status = 'novo'`, a query retorna 0 itens e o resto do fluxo
  é pulado — nada acontece.

### Ambiente de teste (2026-11-30)

Existe um **ramo de teste** do espelho, criado manualmente pelo usuário, com a
mesma lógica apontando para o banco e a aba de teste:

| Item | Produção | Teste |
|---|---|---|
| Conexão | host `heroguard-db`, database `heroguard` | host `heroguard-teste-db`, database `heroguard_teste` |
| Planilha / aba | `HeroGuard_table`, aba `waitlist` | aba `waitlist_teste` |
| Lógica | `status = 'novo'` → upsert por `id` → marca `waitlist` | idêntica |

- A aba `waitlist_teste` usa o mesmo cabeçalho (`id | nome | email | whatsapp | status`).
- O cadastro em teste nasce em `https://teste.heroguard.my` e segue o mesmo
  caminho: API (stack de teste) → `heroguard_teste.waitlist` → aba
  `waitlist_teste`, com o `status` virando `waitlist` no banco de teste.
- Detalhes do workflow de teste (nome, id, intervalo) não conferidos via API —
  o MCP do n8n estava fora do ar em 2026-11-30; atualizar aqui quando voltar.

---

## 5. Operação

- **Senha:** `POSTGRES_USER`/`POSTGRES_PASSWORD` só valem na **primeira
  criação** do volume `pgdata`. Depois disso, trocar a variável no stack não
  muda a senha do banco — use `ALTER USER heroguard WITH PASSWORD '...'` dentro
  do container ou recrie o volume.
- **Caracteres na senha:** evite `@ : / # ?` — eles quebram o parse da
  `DATABASE_URL` montada no compose.
- **Backup:** `docker exec heroguard-db pg_dump -U heroguard -d heroguard > backup.sql`
  (e o mesmo para `heroguard_app`). O volume `pgdata` sobrevive a `down`/`up`;
  `docker compose down -v` **apaga** os dados.
- **Healthchecks:** o `db` usa `pg_isready`; a `api` e o `app` consultam o banco
  (`/api/health`); o `app` depende de `db` healthy **e** de `db-init` concluído.
- **Traefik:** o `db` tem `traefik.enable=false` — sem isso o Traefik
  (`exposedByDefault`) tentaria rotear o Postgres e poluiria o log.

---

## 6. Regras de evolução

1. **Tabela de produto** → modelo no `heroguard-app/prisma/schema.prisma` +
   migração. Nunca no database `heroguard`.
2. **Tabela da landing** → `api/server.js` (DDL idempotente na inicialização).
3. **DDL manual em produção** não é o caminho: se rodou SQL na mão para
   resolver um incidente, traga a alteração para o código no mesmo dia.
4. **Qualquer mudança de schema** atualiza este documento, o
   `docs/implementation-progress.md` e, se a `waitlist` for afetada, o contrato
   do n8n/planilha da seção 4.
5. **Nunca** apontar o Prisma para o database `heroguard` — o `migrate deploy`
   falha com P3005 por causa do `public.waitlist`.

---

## 7. Pendências conhecidas

- Primeiro modelo de domínio do app (responsáveis, crianças, dispositivos,
  sinais) e a primeira migração real — hoje o banco `heroguard_app` está vazio.
- Rota de leitura autenticada (`GET /api/waitlist` + token) para o n8n consumir
  por HTTP em vez de conexão direta ao banco.
- Backup periódico do volume `pgdata` (hoje é manual).
