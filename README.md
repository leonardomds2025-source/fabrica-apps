<p><img src="marca/logo-horizontal-cor.svg" alt="Leonardo Miguel — Direção que gera evolução" height="56"></p>

# Laboratório Leonardo Miguel · Fábrica de Apps

A maternidade das ferramentas Leonardo Miguel. Transforma painéis HTML autocontidos em **app Android (.apk)** e **instalador Windows (.exe / .msi)**, a partir do mesmo arquivo, e publica tudo na **vitrine do Laboratório**.

```
apps/<nome>/index.html + app.json + icon.png
        │
        ▼  GitHub Actions → "Fabricar App"
 ┌──────────────────┬──────────────────────┐
 │ Android          │ Windows              │
 │ Capacitor 9      │ Tauri 2 (WebView2)   │
 │ → .apk assinado  │ → setup.exe + .msi   │
 └──────────────────┴──────────────────────┘
        ▼
   Release com os arquivos para download
```

## Adicionar um app

1. Crie a pasta `apps/<nome-do-app>/` (minúsculas, sem espaço).
2. Coloque o `index.html` (e arquivos que ele usar), um `icon.png` quadrado (ideal 1024 px) e um `app.json`:

```json
{
  "nome": "Painel de Retenção",
  "id": "br.com.leonardomiguel.retencao",
  "versao": "1.0.0",
  "cor": "#0F1F3D",
  "icone": "icon.png",
  "entrada": "index.html",
  "descricao": "Diagnóstico de retenção",
  "autor": "Leonardo Miguel",
  "janela": { "largura": 1280, "altura": 800 }
}
```

| Campo | Regra |
|---|---|
| `id` | Único por app e **nunca muda** depois de publicado (é a identidade do app no aparelho) |
| `versao` | `X.Y.Z`. Suba a cada nova entrega para o app atualizar por cima |
| `cor` | Fundo do ícone adaptativo e da tela de abertura no Android |

## Fabricar

**Actions → Fabricar App → Run workflow**, informe a pasta do app e escolha `ambos`, `android` ou `windows`.
Pelo terminal: `gh workflow run fabricar.yml -f app=exemplo-painel -f alvos=ambos`

Ao final, os arquivos ficam em **Releases**.

## Chave de assinatura Android (uma vez)

Sem chave, a esteira gera um APK de **teste** (debug), que instala normalmente mas não serve para distribuição.
Para APKs definitivos: `bash fabrica/gerar-chave.sh usuario/fabrica-apps`
**Guarde o `.jks` e a senha fora do repositório.** Sem eles, não é possível atualizar apps já instalados.

## Checklist do painel antes de empacotar

- [ ] **Offline:** bibliotecas de CDN (Chart.js, SheetJS...) embutidas no HTML. O preparo avisa quando encontra links externos.
- [ ] **Responsivo:** tem `<meta name="viewport">` e o layout funciona em ~380 px de largura.
- [ ] **Downloads:** exportações via `<a download>`/blob funcionam no Android pela `ponte-download.js` (injetada automaticamente), que abre o menu Compartilhar.
- [ ] **Upload:** `<input type="file">` funciona nos dois alvos.
- [ ] **Dados:** `localStorage` persiste dentro do app (é separado do navegador).

## Instalação para o usuário final

- **Android:** abrir o `.apk` no celular → permitir "instalar apps desconhecidos" → Instalar.
- **Windows:** rodar o `-setup.exe` (instala só para o usuário, sem admin). Sem certificado, o SmartScreen avisa: *Mais informações → Executar assim mesmo*.

## Marca

Todos os apps nascem com a identidade Leonardo Miguel (modo pessoal do manual):

- Cores: índigo `#1F2550`, tinta `#14172E`, creme `#F7F5F0`, ardósia `#5D6690`, linha `#E6E1D6`.
- App sem `icon.png` próprio recebe o **ícone oficial** (`marca/icone-app-1024.png`).
- Assinatura colorida no rodapé (`marca/assinatura-rodape-cor.svg`).
- Regras do manual: nada de dourado na logo, não recriar o selo, não distorcer, não aplicar sobre fundo com pouco contraste.

## Vitrine

`site/` é a página do Laboratório, publicada na Vercel. A cada Release, a esteira roda `fabrica/catalogo.mjs`, atualiza `site/catalogo.json` e a Vercel republica sozinha.

Endereço: https://fabrica-apps-leonardomds2025-sources-projects.vercel.app (protegido por login na Vercel). O `vercel.json` da raiz chama `vercel-build.sh`, que copia `site/` para `dist/` com qualquer Root Directory configurado no painel.

## Estrutura

```
apps/                    painéis (um por pasta)
fabrica/preparar.mjs     valida app.json, monta www/, injeta a ponte, gera configs
fabrica/ponte-download.js
fabrica/capacitor/       modelo Android
fabrica/tauri/src-tauri/ modelo Windows
fabrica/gerar-chave.sh   cria a chave Android e grava nos Secrets
fabrica/catalogo.mjs     gera o catálogo da vitrine a partir de apps/ e Releases
marca/                   kit oficial Leonardo Miguel (logos, selo, ícone)
site/                    vitrine do Laboratório (Vercel)
vercel.json, vercel-build.sh  build da vitrine na Vercel
.github/workflows/fabricar.yml
```

## Custos

Repositório privado no plano gratuito: ~2.000 min/mês de Actions. Máquina Windows conta em dobro.
Uma fabricação completa leva por volta de 6–10 min de Android + 10–15 min de Windows (primeira vez mais lenta; depois há cache).
