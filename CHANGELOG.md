# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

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
