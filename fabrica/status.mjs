#!/usr/bin/env node
// Laboratório Leonardo Miguel — status ao vivo da esteira (site/status.json).
// Uso no GitHub Actions: node fabrica/status.mjs <fabricando|sucesso|falha>
// Lê APP do ambiente e a versão do app.json; usa GITHUB_RUN_NUMBER/ID para o build.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ARQ = path.join(RAIZ, "site", "status.json");
const [, , estado] = process.argv;
const VALIDOS = ["fabricando", "sucesso", "falha"];
if (!VALIDOS.includes(estado)) { console.error(`✖ Estado inválido: ${estado} (use ${VALIDOS.join(", ")})`); process.exit(1); }

const app = process.env.APP || "";
let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(path.join(RAIZ, "apps", app, "app.json"), "utf8")); } catch { /* app inexistente: segue sem nome/versão */ }

let anterior = {};
try { anterior = JSON.parse(fs.readFileSync(ARQ, "utf8")); } catch { /* primeiro status */ }

const build = Number(process.env.GITHUB_RUN_NUMBER) || null;
const agora = new Date().toISOString();
const mesmoBuild = anterior.build === build;
const url = process.env.GITHUB_RUN_ID
  ? `${process.env.GITHUB_SERVER_URL || "https://github.com"}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
  : null;

const status = {
  estado,
  app,
  nome: cfg.nome || app,
  versao: cfg.versao || null,
  build,
  inicio: estado === "fabricando" ? agora : (mesmoBuild && anterior.inicio) || agora,
  fim: estado === "fabricando" ? null : agora,
  url,
  atualizado_em: agora,
};

fs.writeFileSync(ARQ, JSON.stringify(status, null, 2) + "\n");
console.log(`✔ Status: ${estado} · ${status.nome} v${status.versao} · build ${build}`);
