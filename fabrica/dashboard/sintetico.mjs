#!/usr/bin/env node
// Gera bases fictícias e determinísticas para os modelos da biblioteca.
// Uso: node fabrica/dashboard/sintetico.mjs <vendas|retencao|atendimento> <saida.csv> [linhas]
import fs from "node:fs";
const [, , tipo, saida, nArg] = process.argv;
let s = 424242; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = (arr, pesos) => { if (!pesos) return arr[Math.floor(rnd() * arr.length)]; const t = pesos.reduce((a, b) => a + b, 0); let x = rnd() * t; for (let i = 0; i < arr.length; i++) { x -= pesos[i]; if (x <= 0) return arr[i]; } return arr[arr.length - 1]; };
const dia = (i, total, inicio = Date.UTC(2026, 7, 1), dias = 122) => new Date(inicio + Math.floor((i / total) * dias) * 864e5).toISOString().slice(0, 10);
const N = +nArg || 2400, linhas = [];
if (tipo === "vendas") {
  linhas.push("data;vendedor;regiao;produto;canal;valor;custo;cliente_novo");
  const vend = ["Ana Prado", "Bruno Leal", "Carla Dias", "Diego Faria", "Elisa Rocha", "Fábio Nunes", "Gabi Torres", "Hugo Pires"];
  const prod = [["Linha Essencial", 180], ["Linha Plus", 420], ["Linha Pro", 890], ["Serviço de Instalação", 260], ["Assinatura Anual", 1200]];
  for (let i = 0; i < N; i++) {
    const p = pick(prod, [30, 25, 15, 18, 12]), v = Math.round(p[1] * (0.8 + rnd() * 0.5) * (1 + i / N * 0.15));
    linhas.push([dia(i, N), pick(vend, [16, 14, 13, 12, 12, 11, 11, 11]), pick(["Norte", "Sul", "Leste", "Oeste", "Centro"], [18, 26, 22, 14, 20]), p[0], pick(["Loja", "Online", "Representante", "Telefone"], [35, 30, 20, 15]), v, Math.round(v * (0.45 + rnd() * 0.2)), rnd() < 0.32 ? 1 : 0].join(";"));
  }
} else if (tipo === "retencao") {
  linhas.push("data;retido;linha;motivo;como;supervisor;operador;regional");
  const motivos = [["Redução de gastos", 0.85], ["Não utiliza o serviço", 0.2], ["Mudou para concorrência", 0.12], ["Mudança de endereço", 0.08], ["Insatisfação com desempenho", 0.3], ["Reajuste de preço", 0.9], ["Oferta inadequada", 0.8], ["Venda incorreta", 0.1]];
  for (let i = 0; i < N; i++) {
    const m = pick(motivos, [40, 12, 8, 6, 9, 10, 9, 6]), ok = rnd() < m[1] ? 1 : 0, sup = pick(["Equipe Aurora", "Equipe Brisa", "Equipe Cume", "Equipe Delta"], [32, 30, 22, 16]);
    linhas.push([dia(i, N, Date.UTC(2026, 10, 1), 22), ok, pick(["Internet", "Telefonia móvel", "Telefonia fixa", "TV"], [48, 28, 16, 8]), m[0], ok ? pick(["Desconto temporário", "Troca de plano", "Benefício extra", "Ajuste de fatura"], [45, 30, 15, 10]) : "", sup, "Atendente " + String(1 + Math.floor(rnd() * 40)).padStart(2, "0"), pick(["Capital", "Interior", "Litoral", "Serra"], [40, 30, 18, 12])].join(";"));
  }
} else if (tipo === "atendimento") {
  linhas.push("data;canal;assunto;resolvido;tempo_min;nota;atendente");
  for (let i = 0; i < N; i++) {
    const c = pick(["WhatsApp", "Telefone", "E-mail", "Chat do site"], [40, 25, 15, 20]);
    linhas.push([dia(i, N), c, pick(["Dúvida de produto", "Pedido e entrega", "Troca e devolução", "Pagamento", "Suporte técnico"], [28, 26, 14, 16, 16]), rnd() < (c === "E-mail" ? 0.72 : 0.86) ? 1 : 0, Math.round((c === "Telefone" ? 7 : c === "E-mail" ? 40 : 12) * (0.5 + rnd())), 1 + Math.min(4, Math.floor(rnd() * 5.6)), pick(["Iara", "João", "Kátia", "Luan", "Mara", "Nina"])].join(";"));
  }
} else { console.error("tipo desconhecido"); process.exit(1); }
fs.writeFileSync(saida, linhas.join("\n") + "\n");
console.log(`✔ ${saida}: ${linhas.length - 1} linhas fictícias`);
