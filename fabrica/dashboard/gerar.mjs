#!/usr/bin/env node
// Laboratório Leonardo Miguel — gerador de dashboards (print → planta → app).
// Uso: node fabrica/dashboard/gerar.mjs <pasta-em-dashboards>
// Lê dashboards/<pasta>/planta.json e o CSV indicado, monta apps/<app.pasta>/ (index.html + app.json).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const [, , nome] = process.argv;
if (!nome) { console.error("Uso: gerar.mjs <pasta-em-dashboards>"); process.exit(1); }
const DIR = path.join(RAIZ, "dashboards", nome);
const planta = JSON.parse(fs.readFileSync(path.join(DIR, "planta.json"), "utf8"));
const app = planta.app;

// CSV → objetos com tipos
function lerCSV(txt) {
  txt = txt.replace(/^\uFEFF/, "");
  const ls = txt.split(/\r?\n/).filter((l) => l.trim());
  const sep = (ls[0].match(/;/g) || []).length >= (ls[0].match(/,/g) || []).length ? ";" : ",";
  const cab = ls[0].split(sep).map((c) => c.trim().toLowerCase());
  const faltam = Object.keys(planta.dados.colunas).filter((c) => !cab.includes(c));
  if (faltam.length) throw new Error(`CSV sem as colunas: ${faltam.join(", ")}`);
  return ls.slice(1).map((l) => {
    const v = l.split(sep), o = {};
    cab.forEach((c, i) => { o[c] = (v[i] || "").trim(); });
    for (const c of ["faturamento", "frete"]) o[c] = Math.round(parseFloat(o[c]) * 100) / 100 || 0;
    for (const c of ["no_prazo", "completa", "devolvida"]) o[c] = o[c] === "1" ? 1 : 0;
    return o;
  });
}

const arqDados = path.join(DIR, planta.dados.arquivo);
const dados = arqDados.endsWith(".json") ? JSON.parse(fs.readFileSync(arqDados, "utf8")) : lerCSV(fs.readFileSync(arqDados, "utf8"));
const limpaSvg = (f) => fs.readFileSync(path.join(RAIZ, "marca", f), "utf8").replace(/<\?xml[^>]*\?>/, "").trim();
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");

// Modelo: padrão (logística) ou um da biblioteca em fabrica/dashboard/modelos/<nome>.html
const modelo = planta.modelo ? path.join(RAIZ, "fabrica", "dashboard", "modelos", `${planta.modelo}.html`) : path.join(RAIZ, "fabrica", "dashboard", "modelo.html");
let html = fs.readFileSync(modelo, "utf8");
const trocar = (marca, valor, opcional) => {
  if (!html.includes(marca)) { if (opcional) return; throw new Error(`Modelo sem o marcador ${marca}`); }
  html = html.split(marca).join(valor);
};
trocar("__TITULO__", planta.modo_marca === "clt" ? app.nome : `${app.nome} · Laboratório Leonardo Miguel`);
trocar("__LOGO__", limpaSvg("logo-horizontal-negativo.svg"), true);
trocar("__ASSINATURA__", limpaSvg("assinatura-rodape-cor.svg"), true);
trocar("/*__MOVIMENTO__*/", fs.readFileSync(path.join(RAIZ, "site", "js", "movimento.js"), "utf8"));
trocar("/*__PLANTA__*/null", json(planta));
trocar("/*__DADOS__*/null", json(dados));

const saida = path.join(RAIZ, "apps", app.pasta);
fs.mkdirSync(saida, { recursive: true });
fs.writeFileSync(path.join(saida, "index.html"), html);
fs.writeFileSync(path.join(saida, "app.json"), JSON.stringify({
  nome: app.nome, id: app.id, versao: app.versao, cor: app.cor || "#1F2550", entrada: "index.html",
  descricao: app.descricao, autor: "Leonardo Miguel", janela: { largura: 1320, altura: 860 },
}, null, 2) + "\n");

const kb = (fs.statSync(path.join(saida, "index.html")).size / 1024).toFixed(0);
const nLinhas = Array.isArray(dados) ? dados.length : (dados.linhas || []).length;
console.log(`✔ ${app.nome}: ${nLinhas} linhas, ${(planta.blocos || []).length} blocos → apps/${app.pasta}/index.html (${kb} KB)`);
