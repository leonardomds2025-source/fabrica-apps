#!/usr/bin/env node
// Laboratório Leonardo Miguel — gera o catálogo da vitrine (site/catalogo.json).
// Lê apps/*/app.json e, quando há GITHUB_TOKEN, a última Release de cada app.
// Uso: node fabrica/catalogo.mjs   (no Actions: GITHUB_TOKEN e GITHUB_REPOSITORY já existem)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(RAIZ, "site");
const REPO = process.env.GITHUB_REPOSITORY || "leonardomds2025-source/fabrica-apps";
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";

async function releases() {
  if (!TOKEN) return [];
  const todas = [];
  for (let pag = 1; pag <= 5; pag++) {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100&page=${pag}`, {
      headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/vnd.github+json" },
    });
    if (!r.ok) { console.warn(`⚠ Releases indisponíveis (${r.status})`); return todas; }
    const lote = await r.json();
    todas.push(...lote);
    if (lote.length < 100) break;
  }
  return todas;
}

const plataforma = (nome) =>
  nome.endsWith(".apk") ? "android" : nome.endsWith("-setup.exe") ? "windows" : nome.endsWith(".msi") ? "windows-msi" : null;

const lista = await releases();
fs.mkdirSync(path.join(SITE, "icones"), { recursive: true });

const apps = [];
for (const pasta of fs.readdirSync(path.join(RAIZ, "apps")).sort()) {
  const arq = path.join(RAIZ, "apps", pasta, "app.json");
  if (!fs.existsSync(arq)) continue;
  const cfg = JSON.parse(fs.readFileSync(arq, "utf8"));

  const iconeApp = path.join(RAIZ, "apps", pasta, cfg.icone || "icon.png");
  const icone = fs.existsSync(iconeApp) ? iconeApp : path.join(RAIZ, "marca", "icone-app-1024.png");
  fs.copyFileSync(icone, path.join(SITE, "icones", `${pasta}.png`));

  const rel = lista
    .filter((r) => !r.draft && r.tag_name.startsWith(`${pasta}-v`))
    .sort((a, b) => new Date(b.published_at) - new Date(a.published_at))[0];

  const downloads = {};
  for (const a of rel?.assets || []) {
    const p = plataforma(a.name);
    if (p) downloads[p] = { arquivo: a.name, url: a.browser_download_url, mb: +(a.size / 1048576).toFixed(1) };
  }

  apps.push({
    pasta,
    nome: cfg.nome,
    descricao: cfg.descricao || "",
    versao: cfg.versao,
    cor: cfg.cor || "#1F2550",
    icone: `icones/${pasta}.png`,
    status: rel ? "publicado" : "em preparo",
    publicado_em: rel?.published_at || null,
    versao_publicada: rel ? (rel.tag_name.match(/-v([\d.]+)/) || [])[1] || null : null,
    release: rel?.html_url || null,
    downloads,
  });
}

// Histórico de todas as versões publicadas (para a central)
const pastas = new Set(apps.map((a) => a.pasta));
const historico = lista
  .filter((r) => !r.draft)
  .map((r) => {
    const m = r.tag_name.match(/^(.+)-v([\d.]+)-b(\d+)$/) || [];
    return {
      app: m[1] || r.tag_name,
      versao: m[2] || null,
      build: m[3] ? Number(m[3]) : null,
      publicado_em: r.published_at,
      release: r.html_url,
      arquivos: (r.assets || []).map((a) => ({ nome: a.name, mb: +(a.size / 1048576).toFixed(1), url: a.browser_download_url })),
    };
  })
  .filter((h) => pastas.has(h.app))
  .sort((a, b) => new Date(b.publicado_em) - new Date(a.publicado_em))
  .slice(0, 50);

// Últimas execuções da esteira
async function esteira() {
  if (!TOKEN) return [];
  const r = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/fabricar.yml/runs?per_page=10`, {
    headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/vnd.github+json" },
  });
  if (!r.ok) { console.warn(`⚠ Execuções indisponíveis (${r.status})`); return []; }
  const j = await r.json();
  const atual = String(process.env.GITHUB_RUN_ID || "");
  return (j.workflow_runs || []).map((w) => {
    // A execução que está gerando este catálogo chegou à publicação: registra como concluída com sucesso.
    const esta = atual && String(w.id) === atual;
    return {
      numero: w.run_number,
      status: esta ? "completed" : w.status,
      resultado: esta ? "success" : w.conclusion,
      inicio: w.run_started_at || w.created_at,
      fim: esta ? new Date().toISOString() : w.updated_at,
      url: w.html_url,
    };
  });
}

const catalogo = {
  laboratorio: "Laboratório Leonardo Miguel",
  repositorio: REPO,
  gerado_em: new Date().toISOString(),
  apps,
  historico,
  esteira: await esteira(),
};
fs.writeFileSync(path.join(SITE, "catalogo.json"), JSON.stringify(catalogo, null, 2) + "\n");
console.log(`✔ Catálogo: ${apps.length} app(s), ${apps.filter((a) => a.release).length} publicado(s)`);
