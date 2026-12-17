#!/usr/bin/env node
// Atualiza biblioteca/catalogo.json e as prévias de todos os modelos.
// Uso: node fabrica/dashboard/biblioteca.mjs [--sem-previas]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const BIB = path.join(RAIZ, "biblioteca");
const modelos = [];
for (const d of fs.readdirSync(BIB).sort()) {
  const f = path.join(BIB, d, "planta.json"); if (!fs.existsSync(f)) continue;
  const p = JSON.parse(fs.readFileSync(f, "utf8"));
  if (!p.modelo || p.modelo.id !== d) throw new Error(`${d}: planta.modelo.id deve ser "${d}"`);
  if (!process.argv.includes("--sem-previas")) execFileSync("node", [path.join(RAIZ, "fabrica/dashboard/gerar2.mjs"), `biblioteca/${d}`, "--previa"], { stdio: "inherit" });
  modelos.push({ ...p.modelo, titulo_painel: p.app.nome, campos: Object.entries(p.campos).map(([k, c]) => ({ campo: k, tipo: c.tipo, rotulo: c.rotulo, obrigatorio: !!c.obrigatorio })), kpis: p.blocos.filter((b) => b.tipo === "kpi").map((b) => b.titulo), blocos: p.blocos.length, previa: `modelos/biblioteca/${d}/` });
}
fs.writeFileSync(path.join(BIB, "catalogo.json"), JSON.stringify({ atualizado_em: new Date().toISOString(), modelos }, null, 2) + "\n");
console.log(`✔ biblioteca/catalogo.json: ${modelos.length} modelos`);
