#!/usr/bin/env node
// Começa um painel novo a partir de um modelo da biblioteca.
// Uso: node fabrica/dashboard/novo.mjs <modelo> <pasta-cliente> [--tier demo|premium] [--tema lm|clt|cliente]
//      [--cor #RRGGBB] [--cliente "Nome"] [--nome "Nome do painel"] [--base privado/base.xlsx]
// Cria dashboards/<pasta-cliente>/planta.json; a base real vai em dashboards/<pasta-cliente>/privado/ (fora do Git).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const [, , modelo, pasta, ...resto] = process.argv;
if (!modelo || !pasta) { console.error("Uso: novo.mjs <modelo> <pasta-cliente> [--tier ...] [--tema ...] [--cor ...] [--cliente ...] [--nome ...] [--base ...]"); process.exit(1); }
if (!/^[a-z0-9][a-z0-9-]*$/.test(pasta)) { console.error("pasta-cliente: use minúsculas, números e hífen"); process.exit(1); }
const opt = {}; for (let i = 0; i < resto.length; i += 2) opt[resto[i].replace(/^--/, "")] = resto[i + 1];
const origem = path.join(RAIZ, "biblioteca", modelo, "planta.json");
if (!fs.existsSync(origem)) { console.error(`Modelo "${modelo}" não existe. Disponíveis: ${fs.readdirSync(path.join(RAIZ, "biblioteca")).filter((d) => fs.existsSync(path.join(RAIZ, "biblioteca", d, "planta.json"))).join(", ")}`); process.exit(1); }
const destino = path.join(RAIZ, "dashboards", pasta);
if (fs.existsSync(path.join(destino, "planta.json"))) { console.error(`dashboards/${pasta}/planta.json já existe`); process.exit(1); }
const p = JSON.parse(fs.readFileSync(origem, "utf8"));
const info = p.modelo; delete p.modelo; delete p.demo_dados;
p.modelo_origem = info.id;
p.tier = opt.tier || "demo";
p.tema = opt.tema || "lm";
if (opt.cor) p.cor = opt.cor;
if (opt.cliente) p.cliente = opt.cliente;
if (opt.nome) p.app.nome = opt.nome;
p.app.pasta = pasta; p.app.id = "br.com.leonardomiguel." + pasta.replace(/-/g, ""); p.app.versao = "1.0.0";
p.dados = { arquivo: opt.base || "privado/base.xlsx" };
if (!["demo", "premium"].includes(p.tier) || !["lm", "clt", "cliente"].includes(p.tema)) { console.error("tier ou tema inválido"); process.exit(1); }
fs.mkdirSync(path.join(destino, "privado"), { recursive: true });
fs.writeFileSync(path.join(destino, "planta.json"), JSON.stringify({ versao_motor: 2, ...p }, null, 2) + "\n");
console.log(`✔ dashboards/${pasta}/planta.json criado a partir de "${info.nome}" (${p.tier}, tema ${p.tema}).`);
console.log(`  1. Coloque a base em dashboards/${pasta}/${p.dados.arquivo}`);
console.log(`  2. Ajuste campos.*.origem para os nomes das colunas da base, se diferentes`);
console.log(`  3. node fabrica/dashboard/gerar2.mjs ${pasta}`);
