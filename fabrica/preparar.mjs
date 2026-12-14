#!/usr/bin/env node
// Fábrica de Apps — prepara um painel HTML para empacotamento.
// Uso: node fabrica/preparar.mjs <pasta-do-app> <android|windows>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [, , app, alvo] = process.argv;
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ORIGEM = path.join(RAIZ, "apps", app || "");
const DESTINO = path.join(RAIZ, "build", app || "", alvo || "");

function falhar(msg) { console.error(`✖ ${msg}`); process.exit(1); }
if (!app || !["android", "windows"].includes(alvo)) falhar("Uso: preparar.mjs <app> <android|windows>");
if (!fs.existsSync(ORIGEM)) falhar(`Pasta apps/${app} não existe`);

const cfg = JSON.parse(fs.readFileSync(path.join(ORIGEM, "app.json"), "utf8"));
const obrig = ["nome", "id", "versao"];
for (const k of obrig) if (!cfg[k]) falhar(`app.json sem o campo "${k}"`);
if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*){2,}$/.test(cfg.id)) falhar(`id inválido: ${cfg.id} (ex.: br.com.marca.painel)`);
if (!/^\d+\.\d+\.\d+$/.test(cfg.versao)) falhar(`versao deve ser X.Y.Z (recebido ${cfg.versao})`);
const cor = cfg.cor || "#1F2550"; // índigo da marca Leonardo Miguel
const entrada = cfg.entrada || "index.html";
// Sem ícone próprio, o app usa o ícone oficial da marca (marca/icone-app-1024.png)
const iconeApp = path.join(ORIGEM, cfg.icone || "icon.png");
const icone = fs.existsSync(iconeApp) ? iconeApp : path.join(RAIZ, "marca", "icone-app-1024.png");
if (!fs.existsSync(path.join(ORIGEM, entrada))) falhar(`Arquivo de entrada ${entrada} não encontrado`);
if (!fs.existsSync(icone)) falhar("Ícone não encontrado e marca/icone-app-1024.png ausente");
if (icone !== iconeApp) console.log("ℹ Usando o ícone oficial da marca");

fs.rmSync(DESTINO, { recursive: true, force: true });
fs.mkdirSync(DESTINO, { recursive: true });

// 1) Copia os arquivos web do app para www/ (sem app.json)
const www = path.join(DESTINO, "www");
fs.cpSync(ORIGEM, www, { recursive: true, filter: (p) => path.basename(p) !== "app.json" });
if (entrada !== "index.html") fs.renameSync(path.join(www, entrada), path.join(www, "index.html"));

// 2) Injeta a ponte de downloads (faz "baixar arquivo" funcionar dentro do app)
fs.copyFileSync(path.join(RAIZ, "fabrica", "ponte-download.js"), path.join(www, "ponte-download.js"));
const idx = path.join(www, "index.html");
let html = fs.readFileSync(idx, "utf8");
const tag = '<script src="ponte-download.js"></script>';
if (!html.includes(tag)) {
  html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => `${m}\n${tag}`) : `${tag}\n${html}`;
  fs.writeFileSync(idx, html);
}

// Avisa sobre dependências externas (app deve funcionar offline)
const externos = [...html.matchAll(/(?:src|href)=["'](https?:\/\/[^"']+)["']/gi)].map((m) => m[1]);
if (externos.length) console.warn(`⚠ Recursos externos (exigem internet no app):\n  - ${externos.join("\n  - ")}`);

const tpl = (rel) => path.join(RAIZ, "fabrica", rel);
const escrever = (rel, obj) => fs.writeFileSync(path.join(DESTINO, rel), typeof obj === "string" ? obj : JSON.stringify(obj, null, 2));

if (alvo === "android") {
  fs.copyFileSync(tpl("capacitor/package.json"), path.join(DESTINO, "package.json"));
  escrever("capacitor.config.json", {
    appId: cfg.id,
    appName: cfg.nome,
    webDir: "www",
    android: { backgroundColor: cor, allowMixedContent: false },
  });
  fs.mkdirSync(path.join(DESTINO, "assets"));
  fs.copyFileSync(icone, path.join(DESTINO, "assets", "logo.png"));
} else {
  fs.cpSync(tpl("tauri/src-tauri"), path.join(DESTINO, "src-tauri"), { recursive: true });
  escrever("package.json", {
    name: app, private: true, version: cfg.versao,
    devDependencies: { "@tauri-apps/cli": "^2.13.0" },
  });
  const j = cfg.janela || {};
  escrever("src-tauri/tauri.conf.json", {
    $schema: "https://schema.tauri.app/config/2",
    productName: cfg.nome,
    version: cfg.versao,
    identifier: cfg.id,
    build: { frontendDist: "../www" },
    app: {
      windows: [{ title: cfg.nome, width: j.largura || 1280, height: j.altura || 800, minWidth: 800, minHeight: 600, resizable: true, center: true }],
      security: { csp: null },
    },
    bundle: {
      active: true,
      targets: ["nsis", "msi"],
      publisher: cfg.autor || "Leonardo Miguel",
      shortDescription: cfg.descricao || cfg.nome,
      icon: ["icons/32x32.png", "icons/128x128.png", "icons/128x128@2x.png", "icons/icon.ico"],
      windows: {
        webviewInstallMode: { type: "downloadBootstrapper" },
        nsis: { languages: ["PortugueseBR"], installMode: "currentUser" },
      },
    },
  });
  fs.copyFileSync(icone, path.join(DESTINO, "app-icon.png"));
}

// Saídas para o GitHub Actions
const saida = { nome: cfg.nome, versao: cfg.versao, id: cfg.id, cor, pasta: path.relative(RAIZ, DESTINO) };
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(saida).map(([k, v]) => `${k}=${v}`).join("\n") + "\n");
}
console.log(`✔ ${cfg.nome} v${cfg.versao} preparado para ${alvo} em ${saida.pasta}`);
