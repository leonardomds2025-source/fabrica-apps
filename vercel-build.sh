#!/bin/sh
# Laboratório Leonardo Miguel — build da vitrine na Vercel.
# Copia site/ para ./dist a partir de qualquer Root Directory configurado no painel.
set -e
RAIZ="$(cd "$(dirname "$0")" && pwd)"
rm -rf dist && mkdir dist
cp -R "$RAIZ/site/." dist/
rm -f dist/vercel.json
echo "vitrine copiada de $RAIZ/site para $(pwd)/dist"
ls dist
