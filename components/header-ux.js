/* ============================================================================
   components/header-ux.js
   - Modo Balcão (+30%) e Modo Escuro
   - Banner Offline + Instalação PWA
   - Stepper 3 passos + Botão Mais (⚙️)
   - Login Oficial Google (loading, última conta, sessão expirada, confirmar saída)
   - Validação rigorosa de preço + Impressão Mobile fixa
   ============================================================================ */
(function () {
  "use strict";

  var BALCAO_KEY = "balcao_mode_big";
  var DARK_KEY = "balcao_mode_dark";
  var LAST_EMAIL_KEY = "balcao_last_email";

  function vibrate(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms || 18); } catch (e) {}
  }

  /* 1. MODO BALCÃO (+30%) & MODO ESCURO */
  var balcaoBtn = document.getElementById("balcaoModeBtn");
  var darkBtn = document.getElementById("darkModeBtn");

  function applyModes() {
    var isBalcao = false, isDark = false;
    try {
      isBalcao = localStorage.getItem(BALCAO_KEY) === "1";
      isDark = localStorage.getItem(DARK_KEY) === "1";
    } catch (e) {}
    document.body.classList.toggle("mode-balcao", isBalcao);
    document.body.classList.toggle("mode-dark", isDark);
    if (balcaoBtn) balcaoBtn.classList.toggle("active", isBalcao);
    if (darkBtn) darkBtn.classList.toggle("active", isDark);
  }
  applyModes();

  if (balcaoBtn) {
    balcaoBtn.addEventListener("click", function () {
      var next = !document.body.classList.contains("mode-balcao");
      try { localStorage.setItem(BALCAO_KEY, next ? "1" : "0"); } catch (e) {}
      applyModes();
      vibrate(15);
      if (typeof toast === "function") toast(next ? "Modo Balcão ativado (+30%)" : "Modo Balcão desativado", "info", 2200);
    });
  }
  if (darkBtn) {
    darkBtn.addEventListener("click", function () {
      var next = !document.body.classList.contains("mode-dark");
      try { localStorage.setItem(DARK_KEY, next ? "1" : "0"); } catch (e) {}
      applyModes();
      vibrate(15);
      if (typeof toast === "function") toast(next ? "Modo Escuro ativado" : "Modo Claro ativado", "info", 2200);
    });
  }

  /* 2. BANNER OFFLINE */
  var offlineBanner = document.getElementById("offlineBanner");
  function syncOnlineState() {
    var off = (typeof navigator !== "undefined" && navigator.onLine === false);
    if (offlineBanner) offlineBanner.classList.toggle("show", off);
  }
  syncOnlineState();
  window.addEventListener("online", function () {
    syncOnlineState();
    if (typeof toast === "function") toast("Ligação à internet restabelecida", "success", 2600);
  });
  window.addEventListener("offline", function () {
    syncOnlineState();
    if (typeof toast === "function") toast("Estás offline — a usar dados guardados", "warning", 4000);
  });

  /* 3. INSTALAR APP (PWA) */
  var installBtn = document.getElementById("installPwaBtn");
  var deferredPrompt = null;
  var isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  var isIos = /iphone|ipad|ipod/i.test(navigator.userAgent || "");

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn && !isStandalone) installBtn.style.display = "inline-flex";
  });
  if (installBtn && isIos && !isStandalone) {
    installBtn.style.display = "inline-flex";
  }
  if (installBtn) {
    installBtn.addEventListener("click", async function () {
      if (deferredPrompt) {
        try {
          deferredPrompt.prompt();
          var res = await deferredPrompt.userChoice;
          if (res && res.outcome === "accepted") {
            installBtn.style.display = "none";
            if (typeof toast === "function") toast("App instalada com sucesso!", "success");
          }
          deferredPrompt = null;
        } catch (e) {}
      } else if (isIos) {
        if (typeof toast === "function") {
          toast("No iPhone/iPad: toca em Partilhar (↑) e depois 'Adicionar ao ecrã principal'.", "info", 6500);
        }
      }
    });
  }
  window.addEventListener("appinstalled", function () {
    if (installBtn) installBtn.style.display = "none";
  });

  /* 4. STEPPER 3 PASSOS + BOTÃO MAIS (⚙️) */
  function switchToView(view) {
    if (!view) return;
    document.body.dataset.view = view;
    document.querySelectorAll(".bnav button[data-view]").forEach(function (b) {
      b.classList.toggle("active", b.dataset.view === view);
    });
    document.querySelectorAll("#workflowStepper .wf-step").forEach(function (s) {
      s.classList.toggle("active", s.dataset.wfStep === view);
    });
    var maisBtn = document.getElementById("openMaisBtn");
    if (maisBtn) maisBtn.classList.toggle("active", view === "mais");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (view === "editor" && typeof fitPreviewCard === "function") {
      setTimeout(fitPreviewCard, 80);
    }
  }
  window.switchToView = switchToView;

  document.querySelectorAll("#workflowStepper .wf-step").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchToView(btn.dataset.wfStep);
    });
  });
  var openMaisBtn = document.getElementById("openMaisBtn");
  if (openMaisBtn) {
    openMaisBtn.addEventListener("click", function () {
      switchToView(document.body.dataset.view === "mais" ? "editor" : "mais");
    });
  }

  // Sincronizar stepper quando o utilizador clica na .bnav
  var obs = new MutationObserver(function () {
    var v = document.body.dataset.view || "editor";
    document.querySelectorAll("#workflowStepper .wf-step").forEach(function (s) {
      s.classList.toggle("active", s.dataset.wfStep === v);
    });
    if (openMaisBtn) openMaisBtn.classList.toggle("active", v === "mais");
    var qBadge = document.getElementById("queueBadge");
    var wfCount = document.getElementById("wfQueueCount");
    if (qBadge && wfCount) {
      var n = parseInt(qBadge.textContent || "0", 10) || 0;
      wfCount.textContent = n > 0 ? String(n) : "";
    }
  });
  obs.observe(document.body, { attributes: true, attributeFilter: ["data-view"] });

  // Manter contador do stepper sincronizado com #queueBadge
  var qb = document.getElementById("queueBadge");
  if (qb) {
    new MutationObserver(function () {
      var wfCount = document.getElementById("wfQueueCount");
      if (wfCount) {
        var n = parseInt(qb.textContent || "0", 10) || 0;
        wfCount.textContent = n > 0 ? String(n) : "";
      }
    }).observe(qb, { childList: true, characterData: true, subtree: true });
  }

  /* 5. LOGIN OFICIAL GOOGLE UX (Última conta, loading sem duplo clique, sessão expirada, confirmar saída) */
  function refreshLastAccountHint() {
    var lastEl = document.getElementById("authLastAccount");
    if (!lastEl) return;
    try {
      var uRaw = localStorage.getItem("balcao_auth_user");
      if (uRaw) {
        var u = JSON.parse(uRaw);
        if (u && u.email) localStorage.setItem(LAST_EMAIL_KEY, u.email);
      }
      var last = localStorage.getItem(LAST_EMAIL_KEY);
      if (last) {
        lastEl.textContent = "Última conta: " + last;
        lastEl.style.display = "inline-block";
      } else {
        lastEl.style.display = "none";
      }
    } catch (e) {}
  }
  refreshLastAccountHint();

  var authCard = document.getElementById("authCard");
  var gBtn = document.getElementById("googleLoginBtn");
  if (authCard) {
    new MutationObserver(function () {
      var logged = authCard.classList.contains("logged-in");
      var expBanner = document.getElementById("authExpiredBanner");
      if (logged) {
        if (expBanner) expBanner.style.display = "none";
        if (gBtn) {
          gBtn.classList.remove("is-loading");
          gBtn.disabled = false;
          var t = gBtn.querySelector(".g-btn-text");
          if (t) t.textContent = "Continuar com Google";
        }
        refreshLastAccountHint();
      }
    }).observe(authCard, { attributes: true, attributeFilter: ["class"] });
  }

  if (gBtn) {
    gBtn.addEventListener("click", function () {
      if (gBtn.classList.contains("is-loading")) return;
      gBtn.classList.add("is-loading");
      gBtn.disabled = true;
      var t = gBtn.querySelector(".g-btn-text");
      if (t) t.textContent = "A entrar…";
      setTimeout(function () {
        if (gBtn.classList.contains("is-loading")) {
          gBtn.classList.remove("is-loading");
          gBtn.disabled = false;
          if (t) t.textContent = "Continuar com Google";
        }
      }, 15000);
    }, true);
  }

  // Confirmação antes de sair da conta Google
  var logoutBtn = document.getElementById("authLogoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async function (e) {
      if (logoutBtn.dataset.confirmedLogout === "1") {
        logoutBtn.dataset.confirmedLogout = "";
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
      var ok = typeof confirmDialog === "function"
        ? await confirmDialog("Tens a certeza que queres terminar a sessão Google?", "Terminar sessão")
        : window.confirm("Tens a certeza que queres terminar a sessão Google?");
      if (ok) {
        logoutBtn.dataset.confirmedLogout = "1";
        logoutBtn.click();
      }
    }, true);
  }

  // Expor helper para quando a sessão expira
  window.mostrarAvisoSessaoExpirada = function () {
    var b = document.getElementById("authExpiredBanner");
    if (b) b.style.display = "block";
    refreshLastAccountHint();
  };

  /* 6. VALIDAÇÃO RIGOROSA DE PREÇO + TECLADO NUMÉRICO + BOTÃO IMPRIMIR MOBILE */
  function isValidPriceStr(raw) {
    var s = String(raw || "").trim().replace(/\s*€\s*$/g, "").trim();
    if (!s) return false;
    // Aceita apenas dígitos com no máximo uma vírgula ou ponto decimal (ex: 1,99 ou 1.99 ou 2)
    if (!/^\d+([.,]\d{1,2})?$/.test(s)) return false;
    var n = parseFloat(s.replace(",", "."));
    return isFinite(n) && n > 0;
  }

  var priceInp = document.getElementById("price");
  var oldPriceInp = document.getElementById("oldPrice");
  var promoPriceInp = document.getElementById("promoPrice");
  [priceInp, oldPriceInp, promoPriceInp].forEach(function (inp) {
    if (!inp) return;
    inp.setAttribute("inputmode", "decimal");
    inp.setAttribute("pattern", "[0-9.,]*");
    inp.addEventListener("focus", function () {
      if (window.innerWidth <= 767) {
        setTimeout(function () {
          try { inp.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
        }, 250);
      }
    });
  });

  var mobilePrintBtn = document.getElementById("mobileQuickPrintBtn");
  function syncMobilePrintState() {
    if (!priceInp) return;
    var raw = priceInp.value.trim();
    var valid = isValidPriceStr(raw);
    if (raw && !valid) {
      priceInp.classList.add("input-error");
    } else if (valid) {
      priceInp.classList.remove("input-error");
    }
    if (mobilePrintBtn) {
      mobilePrintBtn.disabled = !valid;
    }
  }
  if (priceInp) {
    priceInp.addEventListener("input", syncMobilePrintState);
    priceInp.addEventListener("change", syncMobilePrintState);
    priceInp.addEventListener("blur", syncMobilePrintState);
    setTimeout(syncMobilePrintState, 400);
  }

  if (mobilePrintBtn) {
    mobilePrintBtn.addEventListener("click", function () {
      if (!priceInp || !isValidPriceStr(priceInp.value)) {
        if (priceInp) { priceInp.classList.add("input-error"); priceInp.focus(); }
        if (typeof toast === "function") toast("Introduza um preço válido (ex.: 1,99) antes de imprimir.", "error", 4000);
        return;
      }
      vibrate(20);
      if (typeof addToQueue === "function") {
        addToQueue();
        switchToView("fila");
      }
    });
  }
})();
