# Fila de dashboards

Cada pedido enviado pelo **Estúdio** da Central (`/central` → "Enviar print") vira uma pasta aqui:

```
fila/AAAAMMDD-HHMM-<nome>/
  print.jpg      print de referência (reduzido para até 1800 px)
  dados.csv      planilha do cliente (opcional; sem ela, usa dados de demonstração)
  pedido.json    nome, marca, cliente, cor, objetivo, status
```

## Status do pedido (`pedido.json → status`)

| Status | Significado |
|---|---|
| `pendente` | Na fila, aguardando "processa a fila" no chat |
| `producao` | O Claude está lendo o print e montando a planta |
| `pronto` | Dashboard gerado e fabricado; `resultado` aponta para a Release |
| `recusado` | Precisa de ajuste; `observacao_claude` explica o motivo |

## Como processar (no chat com o Claude)

"processa a fila" → para cada pedido `pendente`:
1. Marcar `producao`, ler `print.jpg` e o `objetivo`.
2. Escrever `dashboards/<pasta>/planta.json` (resultado original na marca escolhida; o print é só referência de estrutura).
3. Usar `dados.csv` ou gerar dados de demonstração coerentes.
4. `node fabrica/dashboard/gerar.mjs <pasta>`, conferir prints, fabricar.
5. Marcar `pronto` com o link da Release e registrar no Notion.

A chave de acesso usada pelo Estúdio fica só no aparelho de quem envia (navegador), nunca no repositório.
