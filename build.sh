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

DOCKER_IMAGE="${DOCKER_IMAGE:-wallesonnn/heroguard-app}"
API_IMAGE="${API_IMAGE:-wallesonnn/heroguard-api}"
PLATFORM_IMAGE="${PLATFORM_IMAGE:-wallesonnn/heroguard-platform}"
DOCKER_PLATFORM="${DOCKER_PLATFORM:-linux/amd64}"

echo "🔨 Building: ${DOCKER_IMAGE}:${VERSION} (${DOCKER_PLATFORM})"
docker buildx build --platform "${DOCKER_PLATFORM}" --no-cache --progress=plain \
  -f heroguard-docker/Dockerfile \
  -t "${DOCKER_IMAGE}:${VERSION}" \
  -t "${DOCKER_IMAGE}:latest" \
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
# A plataforma lê o Supabase em RUNTIME — nada de credencial entra no build.
echo "🔨 Building: ${PLATFORM_IMAGE}:${VERSION} (${DOCKER_PLATFORM})"
docker buildx build --platform "${DOCKER_PLATFORM}" --no-cache --progress=plain \
  -f platform/Dockerfile \
  -t "${PLATFORM_IMAGE}:${VERSION}" \
  -t "${PLATFORM_IMAGE}:latest" \
  --push \
  platform

echo ""
echo "✅ Build + push concluídos com sucesso! As imagens foram enviadas para o registry sem erros."
echo "   📦 Site      : ${DOCKER_IMAGE}:${VERSION}"
echo "   📦 API       : ${API_IMAGE}:${VERSION}"
echo "   📦 Plataforma: ${PLATFORM_IMAGE}:${VERSION}"
echo "   🏷️  Latest   : ${DOCKER_IMAGE}:latest · ${API_IMAGE}:latest · ${PLATFORM_IMAGE}:latest"
echo "   🚀 No Portainer, use as três tags acima e faça Update the stack."
