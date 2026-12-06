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

  /* 1. LIMPAR MODOS ANTIGOS */
  try {
    localStorage.removeItem(DARK_KEY);
    localStorage.removeItem(BALCAO_KEY);
  } catch (e) {}
  document.body.classList.remove("mode-dark", "mode-balcao");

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

  function syncPriceValidState() {
    if (!priceInp) return;
    var raw = priceInp.value.trim();
    var valid = isValidPriceStr(raw);
    if (raw && !valid) {
      priceInp.classList.add("input-error");
    } else if (valid) {
      priceInp.classList.remove("input-error");
    }
  }
  if (priceInp) {
    priceInp.addEventListener("input", syncPriceValidState);
    priceInp.addEventListener("change", syncPriceValidState);
    priceInp.addEventListener("blur", syncPriceValidState);
    setTimeout(syncPriceValidState, 400);
  }
})();


/* === ECRÃ FECHADO (LOCK SCREEN) + GESTÃO DE EQUIPA AUTORIZADA === */
(function () {
  "use strict";

  var lockBtn = document.getElementById("lockGoogleLoginBtn");
  if (lockBtn) {
    lockBtn.addEventListener("click", function () {
      if (lockBtn.classList.contains("is-loading")) return;
      lockBtn.classList.add("is-loading");
      lockBtn.disabled = true;
      var t = lockBtn.querySelector(".g-btn-text");
      if (t) t.textContent = "A entrar…";
      var errEl = document.getElementById("lockErrorMsg");
      if (errEl) { errEl.style.display = "none"; errEl.textContent = ""; }
      if (typeof iniciarLoginGoogleReal === "function") iniciarLoginGoogleReal();
      setTimeout(function () {
        if (lockBtn.classList.contains("is-loading")) {
          lockBtn.classList.remove("is-loading");
          lockBtn.disabled = false;
          if (t) t.textContent = "Continuar com Google";
        }
      }, 15000);
    });
  }

  function renderTeamUsers(list) {
    var box = document.getElementById("teamUsersList");
    if (!box) return;
    if (!Array.isArray(list) || !list.length) {
      box.innerHTML = '<div class="empty-msg" style="padding:12px">Sem utilizadores carregados.</div>';
      return;
    }
    var frag = document.createDocumentFragment();
    list.forEach(function (u) {
      var row = document.createElement("div");
      row.className = "team-user-row";
      var safeEmail = String(u.email || "").replace(/</g, "&lt;");
      var safeName = String(u.nome || (u.admin ? "Administrador Loja" : "Colaborador")).replace(/</g, "&lt;");
      row.innerHTML =
        '<div class="team-user-info"><span class="team-user-email">' + safeEmail + '</span><span class="team-user-name">' + safeName + '</span></div>' +
        (u.admin
          ? '<span class="team-admin-pill">✓ Admin</span>'
          : '<button type="button" class="team-del-btn" data-del-email="' + safeEmail + '">🗑️ Remover</button>');
      var del = row.querySelector(".team-del-btn");
      if (del) {
        del.addEventListener("click", async function () {
          var ok = typeof confirmDialog === "function"
            ? await confirmDialog("Remover o acesso de " + u.email + "?", "Remover colaborador")
            : window.confirm("Remover o acesso de " + u.email + "?");
          if (!ok) return;
          del.disabled = true; del.textContent = "⏳…";
          try {
            var r = await api("removerUtilizador", { alvoEmail: u.email });
            renderTeamUsers(r && r.utilizadores ? r.utilizadores : []);
            if (typeof toast === "function") toast("Acesso removido: " + u.email, "success", 3200);
          } catch (e) {
            if (typeof toast === "function") toast("Erro: " + e.message, "error", 4500);
            del.disabled = false; del.textContent = "🗑️ Remover";
          }
        });
      }
      frag.appendChild(row);
    });
    box.innerHTML = "";
    box.appendChild(frag);
  }

  async function carregarEquipa() {
    var box = document.getElementById("teamUsersList");
    if (!box || typeof getStoredToken !== "function" || !getStoredToken()) return;
    try {
      var list = await api("listarUtilizadores", {});
      renderTeamUsers(list);
    } catch (e) {
      box.innerHTML = '<div class="empty-msg" style="padding:12px">Não foi possível carregar a lista (' + String(e.message || "").replace(/</g, "&lt;") + ').</div>';
    }
  }

  var addBtn = document.getElementById("addUserBtn");
  var inpEmail = document.getElementById("newUserEmail");
  var inpName = document.getElementById("newUserName");
  if (addBtn && inpEmail) {
    addBtn.addEventListener("click", async function () {
      var em = (inpEmail.value || "").trim().toLowerCase();
      var nm = (inpName && inpName.value || "").trim();
      if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) {
        if (typeof toast === "function") toast("Introduza um email Google válido.", "warning");
        inpEmail.focus();
        return;
      }
      var orig = addBtn.textContent;
      addBtn.disabled = true; addBtn.textContent = "⏳…";
      try {
        var r = await api("adicionarUtilizador", { novoEmail: em, nome: nm });
        inpEmail.value = ""; if (inpName) inpName.value = "";
        renderTeamUsers(r && r.utilizadores ? r.utilizadores : []);
        if (typeof toast === "function") toast("✓ Email autorizado: " + em, "success", 3500);
      } catch (e) {
        if (typeof toast === "function") toast("Erro ao autorizar: " + e.message, "error", 5000);
      } finally {
        addBtn.disabled = false; addBtn.textContent = orig;
      }
    });
  }

  // Carregar lista de equipa automaticamente quando abre a vista Mais
  new MutationObserver(function () {
    if (document.body.dataset.view === "mais") carregarEquipa();
  }).observe(document.body, { attributes: true, attributeFilter: ["data-view"] });
})();
