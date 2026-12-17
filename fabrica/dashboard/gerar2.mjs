#!/usr/bin/env node
// Laboratório Leonardo Miguel — Estúdio de Dashboards, gerador v2.
// Uso: node fabrica/dashboard/gerar2.mjs <pasta-em-dashboards | biblioteca/<modelo>> [--sem-vitrine] [--previa]
//   --previa: grava só <pasta>/previa.html (tema e tier da planta), sem app e sem vitrine.
// Lê dashboards/<pasta>/planta.json (versao_motor: 2) + dados (CSV, XLSX ou JSON compacto) e gera:
//   apps/<app.pasta>/            painel oficial (tier demo ou premium, tema da planta)
//   apps/<app.pasta>-vitrine/    versão vitrine: marca Leonardo Miguel, tier demo, dados descaracterizados
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const BIB = path.join(RAIZ, "fabrica", "dashboard", "biblioteca");
const XLSX = require(path.join(BIB, "vendor", "xlsx.full.min.js"));

const [, , nome, ...flags] = process.argv;
if (!nome) { console.error("Uso: gerar2.mjs <pasta-em-dashboards> [--sem-vitrine]"); process.exit(1); }
const DIR = nome.includes("/") ? path.resolve(RAIZ, nome) : path.join(RAIZ, "dashboards", nome);
const planta = JSON.parse(fs.readFileSync(path.join(DIR, "planta.json"), "utf8"));
if (planta.versao_motor !== 2) throw new Error("planta.json precisa de versao_motor: 2");
const CAMPOS = planta.campos, NOMES = Object.keys(CAMPOS);

const semAcento = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const PESSOAIS = /(cpf|cnpj|rg|telefone|celular|fone|e ?mail|email|endereco|cep|nascimento|protocolo)/;

function converter(v, tipo) {
  if (v == null || v === "") return null;
  if (tipo === "numero") { if (typeof v === "number") return v; let s = String(v).replace(/[^\d,.-]/g, ""); if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); return parseFloat(s) || 0; }
  if (tipo === "flag") { if (typeof v === "number") return v > 0 ? 1 : 0; return /^(1|sim|s|true|verdadeiro|yes|ok|retido)$/i.test(String(v).trim()) ? 1 : 0; }
  if (tipo === "data") {
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    const t = String(v).trim(), m = t.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (m) return `${m[3]}-${m[2]}-${m[1]}`;
    if (/^\d{4}-\d{2}-\d{2}/.test(t)) return t.slice(0, 10);
    return null;
  }
  return String(v).trim();
}

// Lê a base e devolve objetos já no formato da planta (só os campos declarados).
function lerBase() {
  const arq = path.join(DIR, planta.dados.arquivo);
  let brutos;
  if (arq.endsWith(".json")) return JSON.parse(fs.readFileSync(arq, "utf8"));
  if (/\.(xlsx|xls)$/i.test(arq)) {
    const wb = XLSX.read(fs.readFileSync(arq), { type: "buffer", cellDates: true });
    brutos = XLSX.utils.sheet_to_json(wb.Sheets[planta.dados.aba || wb.SheetNames[0]], { defval: null, raw: true });
  } else {
    const wb = XLSX.read(fs.readFileSync(arq, "utf8").replace(/^\uFEFF/, ""), { type: "string", FS: planta.dados.separador || ";", raw: true });
    brutos = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: null, raw: true });
  }
  const colunas = Object.keys(brutos[0] || {});
  const mapa = {};
  for (const n of NOMES) {
    const alvo = [CAMPOS[n].origem, n, CAMPOS[n].rotulo, ...(CAMPOS[n].sinonimos || [])].filter(Boolean).map(semAcento);
    mapa[n] = colunas.find((c) => alvo.includes(semAcento(c)));
    if (!mapa[n] && CAMPOS[n].obrigatorio) throw new Error(`Coluna não encontrada para "${n}" (procurei: ${alvo.join(", ")})`);
    if (mapa[n] && PESSOAIS.test(semAcento(mapa[n]))) throw new Error(`Campo "${n}" aponta para coluna pessoal "${mapa[n]}": não permitido`);
  }
  const filtroLinha = planta.dados.filtrar ? new Function("r", `return (${planta.dados.filtrar});`) : null;
  const linhas = [];
  for (const r of brutos) {
    if (filtroLinha && !filtroLinha(r)) continue;
    const o = NOMES.map((n) => (mapa[n] ? converter(r[mapa[n]], CAMPOS[n].tipo) : null));
    linhas.push(o);
  }
  return { colunas: NOMES, linhas };
}

// Pseudoanonimização de um campo de texto (ex.: operador → OP-01, por volume).
function codificar(base, campo, prefixo) {
  const i = base.colunas.indexOf(campo); if (i < 0) return null;
  const vol = {}; base.linhas.forEach((r) => { vol[r[i]] = (vol[r[i]] || 0) + 1; });
  const ordem = Object.keys(vol).sort((a, b) => vol[b] - vol[a]);
  const cod = Object.fromEntries(ordem.map((v, k) => [v, `${prefixo}-${String(k + 1).padStart(2, "0")}`]));
  base.linhas.forEach((r) => { r[i] = cod[r[i]]; });
  return ordem.map((v) => [cod[v], v, vol[v]]);
}

// Versão vitrine: textos não públicos viram rótulos genéricos; números ganham ruído.
function descaracterizar(base) {
  let semente = 20261216; const rnd = () => ((semente = (semente * 1103515245 + 12345) % 2147483648) / 2147483648);
  // Amostra 60–85% das linhas e inverte ~6% das flags: volumes e taxas deixam de ser os reais.
  const fracao = 0.6 + rnd() * 0.25;
  const b = { colunas: base.colunas, linhas: base.linhas.filter(() => rnd() < fracao).map((r) => r.slice()) };
  b.colunas.forEach((c, i) => { if (CAMPOS[c].tipo === "flag") b.linhas.forEach((r) => { if (r[i] != null && rnd() < 0.06) r[i] = r[i] ? 0 : 1; }); });
  b.colunas.forEach((c, i) => {
    const def = CAMPOS[c];
    if (def.tipo === "texto" && !def.publico) {
      const vol = {}; b.linhas.forEach((r) => { vol[r[i]] = (vol[r[i]] || 0) + 1; });
      const ordem = Object.keys(vol).sort((x, y) => vol[y] - vol[x]);
      const prefixo = def.rotulo_vitrine || def.rotulo || c;
      const novo = Object.fromEntries(ordem.map((v, k) => [v, `${prefixo} ${k < 26 ? String.fromCharCode(65 + k) : k + 1}`]));
      b.linhas.forEach((r) => { if (r[i] != null) r[i] = novo[r[i]]; });
    }
    if (def.tipo === "numero") { const f = 0.75 + rnd() * 0.5; b.linhas.forEach((r) => { if (typeof r[i] === "number") r[i] = Math.round(r[i] * f * (0.9 + rnd() * 0.2) * 100) / 100; }); }
  });
  // Termos que identificam a empresa de origem saem também dos campos públicos.
  for (const [de, para] of Object.entries(planta.vitrine_trocar || {})) {
    const re = new RegExp(de, "gi");
    b.colunas.forEach((c, i) => { if (CAMPOS[c].tipo === "texto") b.linhas.forEach((r) => { if (typeof r[i] === "string") r[i] = r[i].replace(re, para); }); });
  }
  return b;
}

// Só o que o painel precisa vai embutido: caminhos, filtros de origem e trocas de vitrine ficam fora.
function plantaPublica(p) {
  const q = JSON.parse(JSON.stringify(p));
  delete q.dados; delete q.vitrine_trocar; delete q.vitrine_nome; delete q.vitrine;
  if (q.tier !== "premium") for (const c of Object.values(q.campos)) { delete c.origem; delete c.sinonimos; }
  return q;
}

function montar(p, dados, destino, arquivoPrevia) {
  const limpa = (f) => fs.readFileSync(path.join(RAIZ, "marca", f), "utf8").replace(/<\?xml[^>]*\?>/, "").trim();
  const lm = p.tema === "lm";
  const topo = lm ? limpa("logo-horizontal-negativo.svg") : p.tema === "cliente" ? `<b>${(p.cliente || "").replace(/</g, "&lt;")}</b>` : "";
  const assinatura = lm ? limpa("assinatura-rodape-cor.svg") : "Desenvolvido por Leo Miguel";
  let html = fs.readFileSync(path.join(BIB, "painel.html"), "utf8");
  const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
  const subs = {
    "__TITULO__": lm ? `${p.app.nome} · Laboratório Leonardo Miguel` : p.app.nome,
    "__COR_TOPO__": p.tema === "clt" ? "#12141C" : p.tema === "cliente" ? (p.cor || "#1F2550") : "#1F2550",
    "__MARCA_TOPO__": topo,
    "__ASSINATURA__": assinatura,
    "/*__MOVIMENTO__*/": fs.readFileSync(path.join(RAIZ, "site", "js", "movimento.js"), "utf8"),
    "/*__XLSX__*/": p.tier === "premium" ? fs.readFileSync(path.join(BIB, "vendor", "xlsx.full.min.js"), "utf8") : "",
    "/*__PLANTA__*/null": json(plantaPublica(p)),
    "/*__DADOS__*/null": json(dados),
  };
  for (const [k, v] of Object.entries(subs)) { if (!html.includes(k)) throw new Error(`Modelo sem ${k}`); html = html.split(k).join(v); }
  if (arquivoPrevia) { fs.writeFileSync(arquivoPrevia, html); return `${path.relative(RAIZ, arquivoPrevia)} (${(html.length / 1024).toFixed(0)} KB, ${p.tier}, tema ${p.tema})`; }
  const saida = path.join(RAIZ, "apps", destino);
  fs.mkdirSync(saida, { recursive: true });
  fs.writeFileSync(path.join(saida, "index.html"), html);
  fs.writeFileSync(path.join(saida, "app.json"), JSON.stringify({
    nome: p.app.nome, id: p.app.id, versao: p.app.versao, cor: subs["__COR_TOPO__"], entrada: "index.html",
    descricao: p.app.descricao || p.app.subtitulo || p.app.nome, autor: "Leonardo Miguel", janela: { largura: 1320, altura: 880 },
  }, null, 2) + "\n");
  const icone = path.join(DIR, "icon.png");
  if (fs.existsSync(icone) && !lm) fs.copyFileSync(icone, path.join(saida, "icon.png"));
  return `apps/${destino}/index.html (${(fs.statSync(path.join(saida, "index.html")).size / 1024).toFixed(0)} KB, ${p.tier}, tema ${p.tema})`;
}

const base = lerBase();
let mapaCodigos = null;
for (const [campo, prefixo] of Object.entries(planta.dados.codificar || {})) {
  mapaCodigos = codificar(base, campo, prefixo);
  if (mapaCodigos && planta.dados.mapa_codigos_fora) {
    const destinoMapa = path.resolve(planta.dados.mapa_codigos_fora);
    fs.writeFileSync(destinoMapa, "\uFEFFcodigo;valor;registros\n" + mapaCodigos.map((l) => l.join(";")).join("\n"));
    console.log(`ℹ Mapa de códigos de "${campo}" salvo FORA do repositório: ${destinoMapa}`);
  }
}
if (flags.includes("--previa")) { console.log(`✔ Prévia: ${montar(planta, base, null, path.join(DIR, "previa.html"))} · ${base.linhas.length} registros`); process.exit(0); }
console.log(`✔ Oficial: ${montar(planta, base, planta.app.pasta)} · ${base.linhas.length} registros`);

if (!flags.includes("--sem-vitrine") && planta.vitrine !== false) {
  const pv = JSON.parse(JSON.stringify(planta));
  pv.tema = "lm"; pv.tier = "demo"; pv.demo_dados = true;
  pv.app.nome = planta.vitrine_nome || planta.app.nome;
  pv.app.subtitulo = (planta.app.subtitulo || "") + " · modelo de demonstração";
  pv.app.id = planta.app.id + ".vitrine"; pv.app.pasta = planta.app.pasta + "-vitrine";
  pv.app.descricao = "Modelo de vitrine do Estúdio de Dashboards";
  pv.nota_rodape = "dados fictícios";
  console.log(`✔ Vitrine: ${montar(pv, descaracterizar(base), pv.app.pasta)}`);
}
