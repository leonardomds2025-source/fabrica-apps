# Biblioteca de modelos — Laboratório Leonardo Miguel

Modelos de painel prontos para reaproveitar. Cada pasta tem:

- `planta.json` — estrutura do painel (motor v2), com `modelo` (id, nome, modo, segmento, descrição);
- `dados-demo.csv` — base **fictícia** gerada por `fabrica/dashboard/sintetico.mjs` (nunca dados reais);
- `previa.html` — o painel de demonstração, publicado em `/modelos/biblioteca/<id>/` no site.

Espelho no Google Drive: pasta "Laboratório Leonardo Miguel · Biblioteca de Modelos" (IDs em `drive.json`), com a planilha "Catálogo de modelos".

## Usar um modelo para um cliente
```bash
node fabrica/dashboard/novo.mjs <modelo> <pasta-cliente> --tier demo|premium --tema lm|clt|cliente [--cor #hex] [--cliente "Nome"] [--nome "Título"]
# coloque a base em dashboards/<pasta-cliente>/privado/ e ajuste campos.*.origem
node fabrica/dashboard/gerar2.mjs <pasta-cliente>
```

## Adicionar ou atualizar um modelo
1. Crie `biblioteca/<id>/planta.json` com `modelo.id` igual ao nome da pasta e uma base fictícia.
2. `node fabrica/dashboard/biblioteca.mjs` (regera prévias e `catalogo.json`).
3. Suba os três arquivos para a pasta do modelo no Drive e acrescente a linha no Catálogo.
