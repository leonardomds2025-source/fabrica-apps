#!/usr/bin/env bash
# Fábrica de Apps — gera a chave de assinatura Android e grava nos Secrets do repositório.
# Rode UMA vez. Guarde o arquivo .jks e a senha num lugar seguro (sem eles, não dá para atualizar os apps).
# Requisitos: keytool (Java) e gh (GitHub CLI) logado.
set -euo pipefail

REPO="${1:?Uso: gerar-chave.sh <usuario/repositorio>}"
ALIAS="fabrica"
ARQ="fabrica-android.jks"
SENHA="$(openssl rand -base64 24 | tr -d '/+=' | cut -c1-24)"

[ -f "$ARQ" ] && { echo "✖ $ARQ já existe. Não sobrescrevo uma chave existente."; exit 1; }

keytool -genkeypair -v -keystore "$ARQ" -alias "$ALIAS" -keyalg RSA -keysize 4096 -validity 10000 \
  -storepass "$SENHA" -keypass "$SENHA" \
  -dname "CN=Leonardo Miguel, O=Leonardo Miguel, C=BR"

base64 -w0 "$ARQ" | gh secret set ANDROID_KEYSTORE_B64 --repo "$REPO"
printf '%s' "$SENHA" | gh secret set ANDROID_KEYSTORE_SENHA --repo "$REPO"
printf '%s' "$ALIAS" | gh secret set ANDROID_KEY_ALIAS --repo "$REPO"

echo "✔ Chave criada e gravada nos Secrets de $REPO"
echo "⚠ Guarde agora, fora do repositório: $ARQ  e a senha: $SENHA"
