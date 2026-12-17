#!/bin/sh
# Laboratório Leonardo Miguel — build da vitrine na Vercel.
# Copia site/ para ./dist a partir de qualquer Root Directory configurado no painel.
set -e
RAIZ="$(cd "$(dirname "$0")" && pwd)"
rm -rf dist && mkdir dist
cp -R "$RAIZ/site/." dist/
rm -f dist/vercel.json
# Modelos de vitrine do Estúdio de Dashboards (apps/*-vitrine) viram páginas em /modelos/.
mkdir -p dist/modelos
printf '[' > dist/modelos/lista.json; SEP=''
for d in "$RAIZ"/apps/*-vitrine; do
  [ -f "$d/index.html" ] || continue
  n="$(basename "$d")"; mkdir -p "dist/modelos/$n"; cp "$d/index.html" "dist/modelos/$n/index.html"
  nome="$(node -e "console.log(JSON.stringify(require('$d/app.json').nome))")"
  printf '%s{"pasta":"%s","nome":%s}' "$SEP" "$n" "$nome" >> dist/modelos/lista.json; SEP=','
done
printf ']' >> dist/modelos/lista.json
# Biblioteca de modelos pré-configurados: prévias + catálogo.
if [ -f "$RAIZ/biblioteca/catalogo.json" ]; then
  mkdir -p dist/modelos/biblioteca && cp "$RAIZ/biblioteca/catalogo.json" dist/modelos/biblioteca/
  for d in "$RAIZ"/biblioteca/*/; do
    n="$(basename "$d")"; [ -f "$d/previa.html" ] || continue
    mkdir -p "dist/modelos/biblioteca/$n" && cp "$d/previa.html" "dist/modelos/biblioteca/$n/index.html"
  done
fi
echo "vitrine copiada de $RAIZ/site para $(pwd)/dist"
ls dist
