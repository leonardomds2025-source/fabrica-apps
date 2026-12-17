# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [0.7.0] - 2026-12-16
### Adicionado
- Biblioteca de modelos de dashboard (`fabrica/dashboard/modelos/`); o gerador aceita `planta.modelo`, dados em JSON e modo de marca CLT.
- Modelo `retencao`: medidores, motivos em espelho (% retido × % cancelado), alavancas, ritmo diário, linha de negócio, supervisores, regionais, operadores codificados, leitura automática; filtros por linha e supervisor.
- `dashboards/retencao/preparar_dados.py`: anonimiza a exportação (remove cliente, CPF, telefone, protocolo; operadores viram OP-xx).
- App `retencao-em-foco` 1.0.0 (pedido da fila).
### Segurança
- Planilhas com dados pessoais removidas do histórico do repositório.

## [0.6.2] - 2026-12-16
### Corrigido
- Scripts da Central e da vitrine com versão no endereço, para o navegador sempre buscar a versão mais nova após cada atualização.

## [0.6.1] - 2026-12-16
### Corrigido
- Estúdio: planilhas Excel (.xlsx) chegavam corrompidas porque eram lidas como texto; agora o envio preserva os bytes originais (CSV e Excel).

## [0.6.0] - 2026-12-16
### Adicionado
- Estúdio de dashboards na Central: enviar print (escolher, arrastar ou colar), planilha opcional, marca própria ou do cliente e objetivo; o pedido entra em `fila/`.
- Fila com status (na fila, em produção, pronto, precisa de ajuste) visível na Central.
- Acesso por chave do GitHub guardada só no aparelho, com teste de permissão.

## [0.5.0] - 2026-12-15
### Adicionado
- App `estudio-3d` (Estúdio de Logo 3D) v1.0.0: vinhetas 3D offline com three.js, fontes e modelos da marca embutidos; modo sem marca para clientes.

## [0.5.0] - 2026-12-16
### Adicionado
- Motor print → dashboard: `dashboards/<nome>/planta.json` + CSV → `fabrica/dashboard/gerar.mjs` → app pronto em `apps/`.
- Componentes SVG próprios (KPI, barras mensais, rosca, pontualidade, barras horizontais, tendência, ranking, oportunidade, leitura automática), filtro por mês e importação de CSV.
- Piloto `painel-logistica` 1.0.0 com dados de demonstração.

## [0.4.0] - 2026-12-13
### Adicionado
- Fábrica animada na central: robôs originais com 4 estados (parada, fabricando, sucesso, falha).
- Status ao vivo: a esteira publica `site/status.json` no início e no fim; a central se atualiza sozinha durante o build.
- Transições: entrada em sequência, contagem dos números, ícones que nascem, resposta ao toque; respeita "reduzir movimento".
### Corrigido
- Catálogo registra a própria execução como concluída (antes aparecia "em andamento").

## [0.3.0] - 2026-12-13
### Adicionado
- Central do Laboratório (`/central`): indicadores, ferramentas, histórico de versões, execuções da esteira, atalhos e comando para nascer um novo app.
- Catálogo com histórico de Releases e últimas execuções da esteira.
- Vitrine na Vercel com build independente do Root Directory (`vercel.json` + `vercel-build.sh`).

## [0.2.0] - 2026-12-13
### Adicionado
- Marca Leonardo Miguel: kit oficial em `marca/`, ícone padrão para apps sem ícone, cor índigo padrão.
- Vitrine do Laboratório (`site/`) com catálogo gerado automaticamente a cada Release.
### Alterado
- `exemplo-painel` 1.1.0 com as cores, o ícone e a assinatura da marca.
### Corrigido
- Android: SDK pré-instalado do runner no lugar de `setup-android`.
- Windows: caminho do preparo compatível com Windows.

## [0.1.0] - 2026-12-11
### Adicionado
- Esteira "Fabricar App": Android (Capacitor 9) e Windows (Tauri 2) a partir do mesmo HTML.
- Validação automática de todos os apps a cada envio.
- Ponte de downloads para exportações dentro do app Android.
- App de exemplo `exemplo-painel`.
