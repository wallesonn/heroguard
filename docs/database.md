# HeroGuard — Estrutura do banco de dados

Referência única do banco da stack: os **dois databases**, as tabelas, quem
escreve em cada uma, as integrações de leitura (n8n) e as regras de evolução.

**Atualizado em:** 2026-11-09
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
| `email` | `text` | NOT NULL, **único** |
| `phone` | `text` | NOT NULL |
| `status` | `text` | NOT NULL, default `'novo'` |
| `consent_version` | `text` | nullable — versão do aviso de privacidade aceita |
| `created_at` | `timestamptz` | NOT NULL, default `now()` |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` |

Índices:

| Nome | Colunas | Para quê |
|---|---|---|
| PK | `id` | identidade |
| `waitlist_email_key` | `email` (UNIQUE) | chave do upsert |
| `waitlist_status_created_idx` | `(status, created_at DESC)` | fila de contato (`status = 'novo'`) |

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

CREATE UNIQUE INDEX IF NOT EXISTS waitlist_email_key ON waitlist (email);
CREATE INDEX IF NOT EXISTS waitlist_status_created_idx ON waitlist (status, created_at DESC);
```

A inicialização é **idempotente** (com retry de 30 tentativas até o Postgres
subir), para o deploy no Portainer não depender de passo manual.

### 2.2 Regra de escrita (upsert por e-mail)

```sql
INSERT INTO waitlist (name, email, phone, consent_version)
VALUES ($1, $2, $3, $4)
ON CONFLICT (email) DO UPDATE SET
  name = EXCLUDED.name,
  phone = EXCLUDED.phone,
  consent_version = EXCLUDED.consent_version,
  updated_at = now()
RETURNING id, status;
```

Consequências que valem para qualquer integração:

- Reenvio do mesmo e-mail **atualiza a linha existente** e mexe em
  `updated_at` (não cria duplicata).
- O `status` **não é sobrescrito** por um reenvio — quem move o lead é o
  processo de contato (`novo` → `contatado` → …), não a landing.
- `created_at` nunca muda; é o momento do primeiro cadastro.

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

## 4. Integrações de leitura — n8n

O n8n (mesma VPS, rede `web`) **lê** a `waitlist` e **nunca escreve** no banco.

| Item | Valor |
|---|---|
| Workflow | `HeroGuard — Waitlist → Google Sheets (polling)` (`bSD6pfqyJgBsZW3q`) |
| Gatilho | Schedule, a cada 1 minuto |
| Conexão | host `heroguard-db`, porta `5432`, database `heroguard`, usuário `heroguard` |
| Consulta | `SELECT id, name, email, phone, status, consent_version, created_at, updated_at FROM waitlist WHERE updated_at > $1::timestamptz ORDER BY updated_at ASC` |
| Marcador | *workflow static data* (`since`), começa em `1970-01-01` (primeira execução sincroniza tudo) |
| Destino | Google Sheets, `appendOrUpdate` com correspondência por `email` |

### Contrato da planilha

A aba precisa de uma linha de cabeçalho **exatamente** com:

```
id | nome | email | telefone | status | versao_consentimento | criado_em | atualizado_em
```

| Coluna da planilha | Origem no banco |
|---|---|
| `id` | `id` |
| `nome` | `name` |
| `email` | `email` (chave de correspondência) |
| `telefone` | `phone` |
| `status` | `status` |
| `versao_consentimento` | `consent_version` |
| `criado_em` | `created_at` |
| `atualizado_em` | `updated_at` |

### Regras

- **Somente leitura.** Se algum dia o n8n precisar escrever `status`, isso deve
  virar uma rota autenticada na API (`PATCH /api/waitlist/:id`), não SQL direto
  — assim a validação e a auditoria ficam em um lugar só.
- **Mudou a `waitlist`?** Atualize, na mesma alteração: `api/server.js`, este
  documento, a query do workflow e o cabeçalho da planilha.
- O marcador só persiste em **execuções de produção**; execução manual repete a
  última janela, mas o upsert por e-mail não duplica linhas.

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
