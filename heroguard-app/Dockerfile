# syntax=docker/dockerfile:1

# ---------- App HeroGuard (Next dinâmico + Prisma) ----------
# Build a partir da pasta heroguard-app/:  docker build -f heroguard-app/Dockerfile heroguard-app
#
# Runtime é Node (`next start`), diferente da landing (nginx estático).
# As credenciais do Supabase são lidas em RUNTIME (variáveis do container):
# a mesma imagem serve produção e teste, e trocar de projeto não exige rebuild.
# O Prisma CLI fica na imagem porque o container roda `prisma migrate deploy`
# antes de subir — as migrações do schema "app" são aplicadas no deploy.

# ---------- Dependências ----------
FROM node:22-alpine AS deps
WORKDIR /app
# Prisma precisa de openssl para os query engines no Alpine
RUN apk add --no-cache openssl
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

# ---------- Build ----------
FROM node:22-alpine AS builder
WORKDIR /app
RUN apk add --no-cache openssl

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate && npm run build
# Remove devDependencies (typescript, @types) mantendo o que o runtime usa
RUN npm prune --omit=dev

# ---------- Runtime ----------
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN apk add --no-cache openssl \
  && addgroup -S nodejs -g 1001 \
  && adduser -S nextjs -u 1001

COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/next.config.ts ./next.config.ts

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health > /dev/null || exit 1

# Migrações idempotentes do Prisma antes de servir (schema "app")
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start"]
