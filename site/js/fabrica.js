/* Laboratório Leonardo Miguel — cena animada da Fábrica de Apps.
 * Uso: FabricaCena.render(elemento, "parada" | "fabricando" | "sucesso" | "falha")
 * Robôs e cenário originais, nas cores da marca. Sem dependências. */
(function () {
  var C = { indigo: "#1F2550", tinta: "#14172E", creme: "#F7F5F0", ardosia: "#5D6690", nevoa: "#A9AEC0", linha: "#E6E1D6", branco: "#FFFFFF" };

  function engrenagem(cx, cy, r, dentes, cor, cls) {
    var s = '<g class="' + cls + '" style="transform-origin:' + cx + "px " + cy + 'px">';
    for (var i = 0; i < dentes; i++) {
      var a = (360 / dentes) * i;
      s += '<rect x="' + (cx - 3) + '" y="' + (cy - r - 5) + '" width="6" height="8" rx="1.5" fill="' + cor + '" transform="rotate(' + a + " " + cx + " " + cy + ')"/>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + cor + '"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.38) + '" fill="' + C.creme + '"/>';
    return s + "</g>";
  }

  // Robô: corpo, cabeça com visor e antena. O braço é desenhado à parte.
  function robo(bx, id) {
    var cx = bx + 30;
    return (
      '<g class="robo robo-' + id + '">' +
        '<rect x="' + (bx + 24) + '" y="80" width="12" height="10" fill="' + C.ardosia + '"/>' +
        '<rect x="' + bx + '" y="88" width="60" height="66" rx="12" fill="' + C.indigo + '"/>' +
        '<rect x="' + (bx + 13) + '" y="100" width="34" height="20" rx="5" fill="' + C.ardosia + '"/>' +
        '<circle class="led led1" cx="' + (bx + 21) + '" cy="110" r="2.6" fill="' + C.creme + '"/>' +
        '<circle class="led led2" cx="' + (bx + 30) + '" cy="110" r="2.6" fill="' + C.creme + '"/>' +
        '<circle class="led led3" cx="' + (bx + 39) + '" cy="110" r="2.6" fill="' + C.creme + '"/>' +
        '<g class="cabeca" style="transform-origin:' + cx + 'px 82px">' +
          '<line x1="' + cx + '" y1="48" x2="' + cx + '" y2="36" stroke="' + C.ardosia + '" stroke-width="3" stroke-linecap="round"/>' +
          '<circle class="antena" cx="' + cx + '" cy="32" r="4.5"/>' +
          '<rect x="' + (bx + 5) + '" y="46" width="50" height="36" rx="12" fill="' + C.indigo + '"/>' +
          '<rect x="' + (bx + 12) + '" y="55" width="36" height="16" rx="8" fill="' + C.tinta + '"/>' +
          '<g class="olhos" style="transform-origin:' + cx + 'px 63px">' +
            '<circle cx="' + (bx + 22) + '" cy="63" r="3.4" fill="' + C.creme + '"/>' +
            '<circle cx="' + (bx + 38) + '" cy="63" r="3.4" fill="' + C.creme + '"/>' +
          "</g>" +
          '<path class="boca" d="M' + (bx + 24) + " 76 Q" + cx + " 79 " + (bx + 36) + ' 76" stroke="' + C.ardosia + '" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        "</g>" +
      "</g>"
    );
  }

  // Braço do montador: garra que desce até a caixa.
  function bracoMontador(sx, sy) {
    return (
      '<g transform="translate(' + sx + " " + sy + ')"><g class="braco braco-montador">' +
        '<path d="M0 0 L26 -6 L40 12" stroke="' + C.ardosia + '" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="0" cy="0" r="6" fill="' + C.tinta + '"/>' +
        '<circle cx="26" cy="-6" r="5" fill="' + C.tinta + '"/>' +
        '<rect x="33" y="12" width="4" height="9" rx="2" fill="' + C.tinta + '"/>' +
        '<rect x="43" y="12" width="4" height="9" rx="2" fill="' + C.tinta + '"/>' +
        '<rect x="32" y="10" width="16" height="4" rx="2" fill="' + C.tinta + '"/>' +
      "</g></g>"
    );
  }

  // Braço do carimbador: carimbo que bate na caixa.
  function bracoCarimbador(sx, sy) {
    return (
      '<g transform="translate(' + sx + " " + sy + ')"><g class="braco braco-carimbador">' +
        '<path d="M0 0 L28 -8 L34 4" stroke="' + C.ardosia + '" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="0" cy="0" r="6" fill="' + C.tinta + '"/>' +
        '<circle cx="28" cy="-8" r="5" fill="' + C.tinta + '"/>' +
        '<rect x="31" y="2" width="6" height="7" fill="' + C.tinta + '"/>' +
        '<rect x="23" y="8" width="22" height="9" rx="2" fill="' + C.tinta + '"/>' +
        '<rect x="25" y="16" width="18" height="3" rx="1" fill="' + C.ardosia + '"/>' +
      "</g></g>"
    );
  }

  function caixa(rotulo, atraso, cls) {
    return (
      '<g class="' + cls + '" style="animation-delay:' + atraso + 's">' +
        '<rect x="74" y="124" width="34" height="24" rx="3" fill="' + C.creme + '" stroke="' + C.indigo + '" stroke-width="2"/>' +
        '<rect x="75" y="125" width="32" height="5" rx="1" fill="' + C.linha + '"/>' +
        '<text x="91" y="142" text-anchor="middle" font-size="8" font-weight="700" fill="' + C.indigo + '" font-family="system-ui, sans-serif">' + rotulo + "</text>" +
      "</g>"
    );
  }

  function svg() {
    var rolos = "";
    for (var x = 88; x <= 524; x += 48) {
      rolos += '<g class="rolo" style="transform-origin:' + x + 'px 157px"><circle cx="' + x + '" cy="157" r="6" fill="' + C.ardosia + '"/><line x1="' + (x - 4) + '" y1="157" x2="' + (x + 4) + '" y2="157" stroke="' + C.tinta + '" stroke-width="1.5"/></g>';
    }
    return (
      '<svg viewBox="0 0 640 230" role="img" aria-labelledby="fab-titulo" xmlns="http://www.w3.org/2000/svg">' +
        '<title id="fab-titulo">Fábrica de apps do Laboratório</title>' +
        // parede e chão
        '<rect x="0" y="0" width="640" height="206" fill="' + C.creme + '"/>' +
        '<g stroke="' + C.linha + '" stroke-width="1">' +
          '<line x1="0" y1="40" x2="640" y2="40"/><line x1="0" y1="90" x2="640" y2="90"/>' +
        "</g>" +
        '<rect x="0" y="206" width="640" height="24" fill="' + C.linha + '"/>' +
        // engrenagens decorativas
        engrenagem(150, 34, 16, 11, C.nevoa, "engrenagem gira") +
        engrenagem(178, 56, 10, 8, C.nevoa, "engrenagem gira-inv") +
        engrenagem(470, 30, 12, 9, C.nevoa, "engrenagem gira-inv") +
        // máquina de entrada
        '<rect x="8" y="76" width="72" height="130" rx="8" fill="' + C.ardosia + '"/>' +
        '<rect x="18" y="88" width="52" height="34" rx="5" fill="' + C.tinta + '"/>' +
        '<text x="44" y="102" text-anchor="middle" font-size="7.5" fill="' + C.nevoa + '" font-family="ui-monospace, monospace">&lt;html&gt;</text>' +
        '<rect class="barra" x="24" y="110" width="40" height="5" rx="2.5" fill="' + C.indigo + '"/>' +
        engrenagem(44, 168, 13, 9, C.indigo, "engrenagem gira") +
        '<rect x="68" y="122" width="12" height="28" fill="' + C.tinta + '"/>' +
        // fumaça (falha)
        '<g class="so-falha fumaca">' +
          '<circle class="puff p1" cx="30" cy="66" r="9" fill="' + C.nevoa + '"/>' +
          '<circle class="puff p2" cx="46" cy="62" r="11" fill="' + C.nevoa + '"/>' +
          '<circle class="puff p3" cx="58" cy="68" r="8" fill="' + C.nevoa + '"/>' +
        "</g>" +
        // robôs atrás da esteira
        robo(178, "a") + robo(350, "b") +
        // porta de entrega
        '<rect x="550" y="60" width="84" height="146" rx="8" fill="' + C.indigo + '"/>' +
        '<path d="M564 206 V104 a28 28 0 0 1 56 0 V206 Z" fill="' + C.tinta + '"/>' +
        '<text x="592" y="88" text-anchor="middle" font-size="8" letter-spacing="1.5" fill="' + C.creme + '" font-family="system-ui, sans-serif">ENTREGA</text>' +
        '<circle class="lampada" cx="592" cy="46" r="9"/>' +
        '<rect x="586" y="52" width="12" height="8" fill="' + C.indigo + '"/>' +
        // esteira
        '<rect x="70" y="148" width="474" height="18" rx="9" fill="' + C.tinta + '"/>' +
        '<line class="faixa" x1="80" y1="150.5" x2="534" y2="150.5" stroke="' + C.ardosia + '" stroke-width="3" stroke-dasharray="12 10"/>' +
        rolos +
        '<rect x="104" y="166" width="8" height="40" fill="' + C.ardosia + '"/>' +
        '<rect x="304" y="166" width="8" height="40" fill="' + C.ardosia + '"/>' +
        '<rect x="504" y="166" width="8" height="40" fill="' + C.ardosia + '"/>' +
        // caixas em movimento (fabricando)
        '<g class="so-fab">' + caixa("APK", 0, "caixa") + caixa("EXE", -2.6, "caixa") + caixa("MSI", -5.2, "caixa") + "</g>" +
        // caixa parada (parada)
        '<g class="so-parada" transform="translate(-4 0)">' + caixa("APK", 0, "caixa-fixa") + "</g>" +
        // caixa travada (falha)
        '<g class="so-falha" transform="translate(150 0)">' + caixa("APK", 0, "caixa-fixa") +
          '<text x="91" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#B4443B" font-family="system-ui, sans-serif">!</text></g>' +
        // braços por cima da esteira
        bracoMontador(236, 104) + bracoCarimbador(408, 104) +
        // entregue (sucesso)
        '<g class="so-ok entregue">' +
          '<rect x="602" y="182" width="28" height="22" rx="3" fill="' + C.creme + '" stroke="' + C.indigo + '" stroke-width="2"/>' +
          '<circle cx="626" cy="180" r="9" fill="#2E7D5B"/>' +
          '<path d="M621.5 180 l3 3 l5.5 -6" stroke="' + C.branco + '" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<g class="confete">' +
            '<rect x="520" y="70" width="5" height="9" rx="1" fill="' + C.ardosia + '"/>' +
            '<rect x="540" y="58" width="5" height="9" rx="1" fill="#2E7D5B"/>' +
            '<rect x="500" y="62" width="5" height="9" rx="1" fill="' + C.indigo + '"/>' +
          "</g>" +
        "</g>" +
      "</svg>"
    );
  }

  var css =
    ".fab-cena{position:relative;border-radius:14px;overflow:hidden;background:" + C.creme + ";border:1px solid " + C.linha + "}" +
    ".fab-cena svg{display:block;width:100%;height:auto}" +
    ".fab-cena *{transform-box:view-box}" +
    ".fab-cena .so-fab,.fab-cena .so-ok,.fab-cena .so-falha,.fab-cena .so-parada{display:none}" +
    ".fab-cena[data-estado=fabricando] .so-fab,.fab-cena[data-estado=sucesso] .so-ok,.fab-cena[data-estado=falha] .so-falha,.fab-cena[data-estado=parada] .so-parada,.fab-cena[data-estado=sucesso] .so-parada{display:inline}" +
    // lâmpada e antenas por estado
    ".fab-cena .lampada,.fab-cena .antena{fill:" + C.nevoa + "}" +
    ".fab-cena[data-estado=fabricando] .lampada,.fab-cena[data-estado=fabricando] .antena{fill:#D9A441}" +
    ".fab-cena[data-estado=sucesso] .lampada,.fab-cena[data-estado=sucesso] .antena{fill:#2E7D5B}" +
    ".fab-cena[data-estado=falha] .lampada,.fab-cena[data-estado=falha] .antena{fill:#B4443B}" +
    // animações (keyframes)
    "@keyframes fab-gira{to{transform:rotate(360deg)}}" +
    "@keyframes fab-gira-inv{to{transform:rotate(-360deg)}}" +
    "@keyframes fab-faixa{to{stroke-dashoffset:-44}}" +
    "@keyframes fab-caixa{0%{transform:translateX(0);opacity:0}6%{opacity:1}90%{opacity:1}100%{transform:translateX(456px);opacity:0}}" +
    "@keyframes fab-montar{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(8deg)}}" +
    "@keyframes fab-carimbar{0%,55%,100%{transform:translateY(-6px)}70%{transform:translateY(10px)}}" +
    "@keyframes fab-piscar{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}" +
    "@keyframes fab-pulso{0%,100%{opacity:1}50%{opacity:.35}}" +
    "@keyframes fab-led{0%,100%{fill:" + C.creme + "}50%{fill:#D9A441}}" +
    "@keyframes fab-acenar{0%,100%{transform:rotate(-40deg)}50%{transform:rotate(-70deg)}}" +
    "@keyframes fab-pular{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}" +
    "@keyframes fab-fumaca{0%{transform:translateY(0) scale(.6);opacity:0}30%{opacity:.8}100%{transform:translateY(-36px) scale(1.4);opacity:0}}" +
    "@keyframes fab-cocar{0%,100%{transform:rotate(10deg)}50%{transform:rotate(16deg)}}" +
    "@keyframes fab-confete{0%{transform:translateY(-10px);opacity:0}20%{opacity:1}100%{transform:translateY(40px) rotate(160deg);opacity:0}}" +
    "@keyframes fab-barra{0%{transform:scaleX(.15)}100%{transform:scaleX(1)}}" +
    // sempre: piscar dos olhos
    ".fab-cena .olhos{animation:fab-piscar 4.5s infinite}" +
    ".fab-cena .robo-b .olhos{animation-delay:-2s}" +
    // parada: antena respirando
    ".fab-cena[data-estado=parada] .antena{animation:fab-pulso 3s ease-in-out infinite}" +
    // fabricando
    ".fab-cena[data-estado=fabricando] .gira{animation:fab-gira 6s linear infinite}" +
    ".fab-cena[data-estado=fabricando] .gira-inv{animation:fab-gira-inv 4s linear infinite}" +
    ".fab-cena[data-estado=fabricando] .rolo{animation:fab-gira 1.2s linear infinite}" +
    ".fab-cena[data-estado=fabricando] .faixa{animation:fab-faixa 1.1s linear infinite}" +
    ".fab-cena[data-estado=fabricando] .caixa{animation:fab-caixa 7.8s linear infinite}" +
    ".fab-cena[data-estado=fabricando] .braco-montador{animation:fab-montar 1.6s ease-in-out infinite}" +
    ".fab-cena[data-estado=fabricando] .braco-carimbador{animation:fab-carimbar 1.3s ease-in infinite}" +
    ".fab-cena[data-estado=fabricando] .lampada{animation:fab-pulso 1s ease-in-out infinite}" +
    ".fab-cena[data-estado=fabricando] .led1{animation:fab-led 1.2s infinite}" +
    ".fab-cena[data-estado=fabricando] .led2{animation:fab-led 1.2s .4s infinite}" +
    ".fab-cena[data-estado=fabricando] .led3{animation:fab-led 1.2s .8s infinite}" +
    ".fab-cena[data-estado=fabricando] .barra{transform-box:fill-box;transform-origin:left center;animation:fab-barra 2.4s ease-in-out infinite alternate}" +
    // sucesso: acenam e pulam
    ".fab-cena[data-estado=sucesso] .braco{animation:fab-acenar .9s ease-in-out infinite}" +
    ".fab-cena[data-estado=sucesso] .robo{animation:fab-pular .9s ease-in-out infinite}" +
    ".fab-cena[data-estado=sucesso] .robo-b{animation-delay:-.45s}" +
    ".fab-cena[data-estado=sucesso] .braco-carimbador{animation-delay:-.45s}" +
    ".fab-cena[data-estado=sucesso] .confete rect{animation:fab-confete 1.8s ease-in infinite}" +
    ".fab-cena[data-estado=sucesso] .confete rect:nth-child(2){animation-delay:.5s}" +
    ".fab-cena[data-estado=sucesso] .confete rect:nth-child(3){animation-delay:1s}" +
    // falha: alarme, fumaça e cabeça inclinada
    ".fab-cena[data-estado=falha] .lampada{animation:fab-pulso .6s steps(2) infinite}" +
    ".fab-cena[data-estado=falha] .puff{animation:fab-fumaca 2.4s ease-out infinite}" +
    ".fab-cena[data-estado=falha] .p2{animation-delay:.8s}" +
    ".fab-cena[data-estado=falha] .p3{animation-delay:1.6s}" +
    ".fab-cena[data-estado=falha] .cabeca{animation:fab-cocar 1.6s ease-in-out infinite}" +
    ".fab-cena[data-estado=falha] .braco-montador{transform:rotate(-30deg)}" +
    ".fab-cena[data-estado=falha] .boca{transform-box:fill-box;transform-origin:center;transform:scaleY(-1)}" +
    "@media (prefers-reduced-motion: reduce){.fab-cena *,.fab-cena *::before{animation:none!important}}";

  function garantirEstilo() {
    if (document.getElementById("fab-cena-css")) return;
    var st = document.createElement("style");
    st.id = "fab-cena-css";
    st.textContent = css;
    document.head.appendChild(st);
  }

  window.FabricaCena = {
    estados: ["parada", "fabricando", "sucesso", "falha"],
    render: function (el, estado) {
      garantirEstilo();
      if (!el.querySelector("svg")) { el.classList.add("fab-cena"); el.innerHTML = svg(); }
      el.setAttribute("data-estado", this.estados.indexOf(estado) >= 0 ? estado : "parada");
    },
  };
})();
