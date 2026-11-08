#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ] || [ -z "${1:-}" ]; then
  echo "❌ Uso: ./build.sh <version>"
  echo "   Exemplo: ./build.sh v1.0.0"
  exit 1
fi

VERSION=$1

# Variáveis locais (SUPABASE_URL, SUPABASE_ANON_KEY, senhas…) — o .env não sobe
if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
fi

LANDING_IMAGE="${LANDING_IMAGE:-wallesonnn/heroguard-landing}"
API_IMAGE="${API_IMAGE:-wallesonnn/heroguard-api}"
# Aplicação de produto (antes publicada como heroguard-platform).
APP_IMAGE="${APP_IMAGE:-wallesonnn/heroguard-app}"
DOCKER_PLATFORM="${DOCKER_PLATFORM:-linux/amd64}"

echo "🔨 Building: ${LANDING_IMAGE}:${VERSION} (${DOCKER_PLATFORM})"
docker buildx build --platform "${DOCKER_PLATFORM}" --no-cache --progress=plain \
  -f heroguard-docker/Dockerfile \
  -t "${LANDING_IMAGE}:${VERSION}" \
  -t "${LANDING_IMAGE}:latest" \
  --push \
  .

echo ""
echo "🔨 Building: ${API_IMAGE}:${VERSION} (${DOCKER_PLATFORM})"
docker buildx build --platform "${DOCKER_PLATFORM}" --no-cache --progress=plain \
  -f api/Dockerfile \
  -t "${API_IMAGE}:${VERSION}" \
  -t "${API_IMAGE}:latest" \
  --push \
  api

echo ""
# O app lê o Supabase em RUNTIME — nada de credencial entra no build.
echo "🔨 Building: ${APP_IMAGE}:${VERSION} (${DOCKER_PLATFORM})"
docker buildx build --platform "${DOCKER_PLATFORM}" --no-cache --progress=plain \
  -f heroguard-app/Dockerfile \
  -t "${APP_IMAGE}:${VERSION}" \
  -t "${APP_IMAGE}:latest" \
  --push \
  heroguard-app

echo ""
echo "✅ Build + push concluídos com sucesso! As imagens foram enviadas para o registry sem erros."
echo "   📦 Site      : ${LANDING_IMAGE}:${VERSION}"
echo "   📦 API       : ${API_IMAGE}:${VERSION}"
echo "   📦 App       : ${APP_IMAGE}:${VERSION}"
echo "   🏷️  Latest   : ${LANDING_IMAGE}:latest · ${API_IMAGE}:latest · ${APP_IMAGE}:latest"
echo "   🚀 No Portainer, use as três tags acima e faça Update the stack."
