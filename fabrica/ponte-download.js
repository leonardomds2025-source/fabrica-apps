// Fábrica de Apps — ponte de downloads.
// Dentro do app Android (Capacitor), links <a download> e blobs não baixam.
// Esta ponte intercepta o download, salva o arquivo e abre o menu "Compartilhar"
// (salvar no Drive, enviar por WhatsApp, abrir no Excel...).
// No navegador e no Windows (Tauri/WebView2) ela não faz nada.
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;

  function paraBase64(blob) {
    return new Promise(function (ok, erro) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(",")[1] || ""); };
      r.onerror = erro;
      r.readAsDataURL(blob);
    });
  }

  async function salvarECompartilhar(href, nome) {
    var P = C.Plugins || {};
    if (!P.Filesystem || !P.Share) { alert("Download indisponível neste app."); return; }
    var blob = await (await fetch(href)).blob();
    var arquivo = (nome || "arquivo").replace(/[\\/:*?"<>|]+/g, "_");
    var res = await P.Filesystem.writeFile({ path: arquivo, data: await paraBase64(blob), directory: "CACHE" });
    await P.Share.share({ title: arquivo, url: res.uri, dialogTitle: "Salvar ou enviar arquivo" });
  }

  function tratar(a) {
    if (!a || !a.hasAttribute || !a.hasAttribute("download")) return false;
    var href = a.href || "";
    if (!/^(blob:|data:)/.test(href)) return false;
    salvarECompartilhar(href, a.getAttribute("download")).catch(function (e) {
      console.error("[ponte-download]", e);
    });
    return true;
  }

  // Cliques reais em links de download
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[download]") : null;
    if (a && tratar(a)) { ev.preventDefault(); ev.stopPropagation(); }
  }, true);

  // Bibliotecas que chamam a.click() por código (SheetJS, FileSaver, jsPDF...)
  var clickOriginal = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (tratar(this)) return;
    return clickOriginal.apply(this, arguments);
  };
})();
