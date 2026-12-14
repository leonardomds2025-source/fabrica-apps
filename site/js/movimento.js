/* Laboratório Leonardo Miguel — transições compartilhadas (vitrine e central).
 * - [data-revelar]: entra em sequência quando aparece na tela (use style="--i:N" para a ordem)
 * - Movimento.contar(el, valor, sufixo): números contam até o valor
 * Respeita "reduzir movimento" do sistema. */
(function () {
  var reduzir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css =
    "@keyframes mov-entrar{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}" +
    "@keyframes mov-nascer{0%{transform:scale(.6);opacity:0;box-shadow:0 0 0 0 rgba(93,102,144,.5)}60%{transform:scale(1.06);opacity:1;box-shadow:0 0 0 10px rgba(93,102,144,0)}100%{transform:scale(1)}}" +
    "@keyframes mov-brilho{0%{background-position:-160% 0}100%{background-position:260% 0}}" +
    ".mov [data-revelar]{opacity:0}" +
    ".mov [data-revelar].revelado{animation:mov-entrar .55s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--i,0) * 70ms)}" +
    ".mov .nascer{animation:mov-nascer .7s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 70ms + .15s)}" +
    ".mov a,.mov button{transition:transform .15s ease, background-color .2s ease, color .2s ease, border-color .2s ease, box-shadow .2s ease}" +
    ".mov a:active,.mov button:active{transform:scale(.97)}" +
    ".mov .btn:hover,.mov .atalho:hover{box-shadow:0 6px 18px rgba(31,37,80,.12)}" +
    ".mov .carregando{background:linear-gradient(90deg,transparent 0%,rgba(169,174,192,.25) 50%,transparent 100%) no-repeat;background-size:60% 100%;animation:mov-brilho 1.4s linear infinite}" +
    "@media (prefers-reduced-motion: reduce){.mov [data-revelar]{opacity:1}.mov [data-revelar].revelado,.mov .nascer,.mov .carregando{animation:none!important}.mov a:active,.mov button:active{transform:none}}";

  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);
  document.documentElement.classList.add("mov");

  var obs = "IntersectionObserver" in window && !reduzir
    ? new IntersectionObserver(function (itens) {
        itens.forEach(function (it) {
          if (it.isIntersecting) { it.target.classList.add("revelado"); obs.unobserve(it.target); }
        });
      }, { rootMargin: "0px 0px -6% 0px" })
    : null;

  function revelar(raiz) {
    (raiz || document).querySelectorAll("[data-revelar]:not(.revelado)").forEach(function (el) {
      if (obs) obs.observe(el); else el.classList.add("revelado");
    });
  }

  function contar(el, valor, sufixo) {
    sufixo = sufixo || "";
    var alvo = Number(valor);
    if (!isFinite(alvo) || reduzir || alvo === 0) { el.textContent = (isFinite(alvo) ? alvo : valor) + sufixo; return; }
    var inicio = null, dur = Math.min(1200, 500 + alvo * 25);
    function passo(t) {
      if (inicio === null) inicio = t;
      var p = Math.min(1, (t - inicio) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(alvo * e) + sufixo;
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  window.Movimento = { revelar: revelar, contar: contar, reduzir: reduzir };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { revelar(); });
  else revelar();
})();
