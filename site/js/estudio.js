/* Laboratório Leonardo Miguel — Estúdio de dashboards (print → fila).
 * Envia o print (e a planilha opcional) para fila/<pedido>/ no repositório da fábrica,
 * direto pela API do GitHub, com uma chave de acesso guardada SÓ neste aparelho.
 * Depois, no chat com o Claude: "processa a fila". */
(function () {
  var CHAVE_LS = "lab.github.token";
  var REPO = "leonardomds2025-source/fabrica-apps";
  var API = "https://api.github.com/repos/" + REPO;
  var STATUS = { pendente: ["Na fila", "andamento"], producao: ["Em produção", "andamento"], pronto: ["Pronto", "ok"], recusado: ["Precisa de ajuste", "falha"] };

  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function token() { try { return localStorage.getItem(CHAVE_LS) || ""; } catch (e) { return ""; } }
  function salvarToken(t) { try { if (t) localStorage.setItem(CHAVE_LS, t); else localStorage.removeItem(CHAVE_LS); return true; } catch (e) { return false; } }
  function slug(t) { return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "dashboard"; }

  function gh(caminho, opcoes) {
    opcoes = opcoes || {};
    var h = { Accept: "application/vnd.github+json", Authorization: "Bearer " + token(), "X-GitHub-Api-Version": "2022-11-28" };
    if (opcoes.body) h["Content-Type"] = "application/json";
    return fetch(API + caminho, { method: opcoes.method || "GET", headers: h, body: opcoes.body ? JSON.stringify(opcoes.body) : undefined })
      .then(function (r) {
        if (r.status === 401) throw new Error("Chave inválida ou expirada. Configure o acesso de novo.");
        if (r.status === 403) throw new Error("A chave não tem permissão de escrita no repositório.");
        if (r.status === 404 && opcoes.permitir404) return null;
        if (!r.ok) throw new Error("GitHub respondeu " + r.status + ".");
        return r.status === 204 ? null : r.json();
      });
  }

  function b64Texto(txt) { return btoa(unescape(encodeURIComponent(txt))); }
  function lerArquivo(f, comoDataURL) {
    return new Promise(function (ok, erro) {
      var rd = new FileReader();
      rd.onload = function () { ok(rd.result); };
      rd.onerror = function () { erro(new Error("Não foi possível ler " + f.name)); };
      if (comoDataURL) rd.readAsDataURL(f); else rd.readAsText(f, "utf-8");
    });
  }

  // Reduz o print para no máximo 1800 px no lado maior (JPEG 0,86): legível e leve para enviar pelo celular.
  function comprimir(f) {
    return lerArquivo(f, true).then(function (url) {
      return new Promise(function (ok, erro) {
        var img = new Image();
        img.onload = function () {
          var max = 1800, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
          var c = document.createElement("canvas");
          c.width = Math.round(w * k); c.height = Math.round(h * k);
          var ctx = c.getContext("2d");
          ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          ok({ base64: c.toDataURL("image/jpeg", 0.86).split(",")[1], largura: c.width, altura: c.height });
        };
        img.onerror = function () { erro(new Error("O arquivo não parece ser uma imagem.")); };
        img.src = url;
      });
    });
  }

  // ---------- fila ----------
  function listarFila() {
    var alvo = $("fila-lista");
    if (!token()) {
      alvo.innerHTML = '<p class="vazio">Para enviar prints e ver a fila, configure o acesso uma vez neste aparelho.</p>';
      $("estudio-acesso-txt").textContent = "Acesso não configurado";
      return Promise.resolve();
    }
    $("estudio-acesso-txt").textContent = "Acesso configurado neste aparelho";
    alvo.innerHTML = '<p class="vazio carregando">Carregando a fila…</p>';
    return gh("/contents/fila", { permitir404: true }).then(function (itens) {
      var pastas = (itens || []).filter(function (i) { return i.type === "dir"; }).sort(function (a, b) { return b.name.localeCompare(a.name); }).slice(0, 10);
      if (!pastas.length) { alvo.innerHTML = '<p class="vazio">A fila está vazia. Envie o primeiro print.</p>'; return; }
      return Promise.all(pastas.map(function (p) {
        return gh("/contents/fila/" + p.name + "/pedido.json", { permitir404: true }).then(function (r) {
          if (!r) return { pasta: p.name, nome: p.name, status: "pendente" };
          try { var o = JSON.parse(decodeURIComponent(escape(atob(r.content.replace(/\n/g, ""))))); o.pasta = p.name; return o; } catch (e) { return { pasta: p.name, nome: p.name, status: "pendente" }; }
        });
      })).then(function (pedidos) {
        alvo.innerHTML = pedidos.map(function (p) {
          var st = STATUS[p.status] || STATUS.pendente;
          return '<div class="item"><span class="chip ' + st[1] + '">' + st[0] + '</span><div><b>' + esc(p.nome) + '</b><div class="sub">' +
            esc(p.marca === "cliente" ? "Marca do cliente: " + (p.cliente || "—") : "Marca Leonardo Miguel") + (p.planilha ? " · com planilha" : " · dados de demonstração") +
            (p.resultado ? ' · <a href="' + esc(p.resultado) + '" rel="noopener">ver resultado</a>' : "") + (p.observacao_claude ? " · " + esc(p.observacao_claude) : "") +
            '</div></div><span class="quando">' + (p.enviado_em ? new Date(p.enviado_em).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "") + "</span></div>";
        }).join("");
      });
    }).catch(function (e) { alvo.innerHTML = '<p class="vazio">' + esc(e.message) + "</p>"; });
  }

  // ---------- janela de envio ----------
  var printSel = null, csvSel = null;
  function mostrarPrint(f) {
    printSel = f;
    var url = URL.createObjectURL(f);
    $("est-previa").innerHTML = '<img src="' + url + '" alt="Prévia do print">';
    $("est-alvo").classList.add("com-imagem");
  }
  function msg(t, tipo) { var m = $("est-msg"); m.textContent = t || ""; m.className = "est-msg " + (tipo || ""); }

  function enviar(ev) {
    ev.preventDefault();
    var nome = $("est-nome").value.trim();
    if (!printSel) return msg("Escolha o print de referência.", "erro");
    if (!nome) return msg("Dê um nome ao dashboard.", "erro");
    if (!token()) return msg("Configure o acesso primeiro.", "erro");
    var marca = $("est-marca").value, cliente = $("est-cliente").value.trim(), cor = $("est-cor").value;
    var agora = new Date(), pasta = agora.toISOString().slice(0, 16).replace(/[-:T]/g, "").replace(/^(\d{8})(\d{4})$/, "$1-$2") + "-" + slug(nome);
    var botao = $("est-enviar");
    botao.disabled = true; botao.textContent = "Enviando…"; msg("Preparando o print…");

    comprimir(printSel).then(function (img) {
      msg("Enviando o print (" + img.largura + "×" + img.altura + ")…");
      return gh("/contents/fila/" + pasta + "/print.jpg", { method: "PUT", body: { message: "fila: print de " + nome, content: img.base64, branch: "main" } }).then(function () { return img; });
    }).then(function (img) {
      if (!csvSel) return { img: img, planilha: null };
      msg("Enviando a planilha…");
      // Lê os bytes originais (dataURL → base64): preserva Excel (.xlsx) e CSV em qualquer codificação.
      return lerArquivo(csvSel, true).then(function (url) {
        var nomeArq = "dados" + ((csvSel.name.match(/\.[a-z0-9]+$/i) || [".csv"])[0]).toLowerCase();
        var conteudo = String(url).split(",")[1] || "";
        if (!conteudo) throw new Error("A planilha está vazia.");
        if (conteudo.length > 34 * 1024 * 1024) throw new Error("Planilha grande demais para enviar pelo navegador (máx. ~25 MB).");
        return gh("/contents/fila/" + pasta + "/" + nomeArq, { method: "PUT", body: { message: "fila: planilha de " + nome, content: conteudo, branch: "main" } })
          .then(function () { return { img: img, planilha: nomeArq }; });
      });
    }).then(function (r) {
      msg("Registrando o pedido…");
      var pedido = {
        nome: nome, status: "pendente", marca: marca, cliente: marca === "cliente" ? cliente : null, cor: marca === "cliente" ? cor : "#1F2550",
        objetivo: $("est-obs").value.trim(), print: "print.jpg", planilha: r.planilha, enviado_em: agora.toISOString(), origem: "estudio-central",
      };
      return gh("/contents/fila/" + pasta + "/pedido.json", { method: "PUT", body: { message: "fila: pedido " + nome, content: b64Texto(JSON.stringify(pedido, null, 2) + "\n"), branch: "main" } });
    }).then(function () {
      msg("Na fila! Agora é só me dizer no chat: “processa a fila”.", "ok");
      $("est-form").reset(); printSel = null; csvSel = null; $("est-previa").innerHTML = ""; $("est-alvo").classList.remove("com-imagem"); $("est-csv-nome").textContent = "nenhuma (usa dados de demonstração)";
      alternarCliente();
      listarFila();
    }).catch(function (e) { msg(e.message, "erro"); })
      .finally(function () { botao.disabled = false; botao.textContent = "Enviar para a fila"; });
  }

  function alternarCliente() { var c = $("est-marca").value === "cliente"; $("est-cliente-campos").hidden = !c; }

  function abrir(id) { var d = $(id); if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }
  function fechar(id) { var d = $(id); if (d.close) d.close(); else d.removeAttribute("open"); }

  function iniciar() {
    if (!$("estudio")) return;
    $("est-abrir").addEventListener("click", function () { if (!token()) { abrir("dlg-acesso"); return; } msg(""); abrir("dlg-estudio"); });
    $("est-acesso").addEventListener("click", function () { $("acesso-token").value = ""; $("acesso-msg").textContent = token() ? "Já existe uma chave salva neste aparelho." : ""; abrir("dlg-acesso"); });
    document.querySelectorAll("[data-fechar]").forEach(function (b) { b.addEventListener("click", function () { fechar(b.getAttribute("data-fechar")); }); });

    var alvo = $("est-alvo"), entrada = $("est-print");
    alvo.addEventListener("click", function () { entrada.click(); });
    alvo.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); entrada.click(); } });
    entrada.addEventListener("change", function () { if (this.files[0]) mostrarPrint(this.files[0]); });
    ["dragenter", "dragover"].forEach(function (t) { alvo.addEventListener(t, function (e) { e.preventDefault(); alvo.classList.add("arrastando"); }); });
    ["dragleave", "drop"].forEach(function (t) { alvo.addEventListener(t, function (e) { e.preventDefault(); alvo.classList.remove("arrastando"); }); });
    alvo.addEventListener("drop", function (e) { var f = e.dataTransfer.files[0]; if (f && /^image\//.test(f.type)) mostrarPrint(f); else msg("Solte uma imagem (PNG ou JPG).", "erro"); });
    document.addEventListener("paste", function (e) {
      if (!$("dlg-estudio").open) return;
      var it = Array.prototype.find.call(e.clipboardData.items || [], function (i) { return /^image\//.test(i.type); });
      if (it) mostrarPrint(it.getAsFile());
    });
    $("est-csv").addEventListener("change", function () { csvSel = this.files[0] || null; $("est-csv-nome").textContent = csvSel ? csvSel.name : "nenhuma (usa dados de demonstração)"; });
    $("est-marca").addEventListener("change", alternarCliente);
    $("est-form").addEventListener("submit", enviar);

    $("acesso-salvar").addEventListener("click", function () {
      var t = $("acesso-token").value.trim();
      if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(t)) { $("acesso-msg").textContent = "Isso não parece uma chave do GitHub (começa com github_pat_)."; return; }
      if (!salvarToken(t)) { $("acesso-msg").textContent = "Este navegador não permite guardar a chave."; return; }
      $("acesso-msg").textContent = "Testando…";
      gh("").then(function (r) {
        if (!r.permissions || !r.permissions.push) throw new Error("A chave lê o repositório, mas não tem permissão de escrita (Contents: Read and write).");
        $("acesso-msg").textContent = "Acesso confirmado ✓"; listarFila();
        setTimeout(function () { fechar("dlg-acesso"); }, 900);
      }).catch(function (e) { salvarToken(""); $("acesso-msg").textContent = e.message; });
    });
    $("acesso-remover").addEventListener("click", function () { salvarToken(""); $("acesso-msg").textContent = "Chave removida deste aparelho."; listarFila(); });
    $("fila-atualizar").addEventListener("click", listarFila);
    alternarCliente();
    listarFila();
  }

  window.Estudio = { listarFila: listarFila };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
