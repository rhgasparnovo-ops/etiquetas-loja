/* ============================================================================
   components/drive-tools.js
   - Pesquisa instantânea com botão limpar (x)
   - Filtro por tipo (Fruta / Legume / Outro)
   - Secção "Usados hoje / Recentes"
   - Botão "Duplicar etiqueta"
   - Feedback visual + tátil ao adicionar produto
   ============================================================================ */
(function () {
  "use strict";

  var RECENT_KEY = "balcao_recent_items_v1";

  function vibrate(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms || 20); } catch (e) {}
  }

  /* 1. PESQUISA COM BOTÃO LIMPAR (x) */
  var busca = document.getElementById("dbBusca");
  var clearBtn = document.getElementById("dbBuscaClearBtn");
  function syncClearBtn() {
    if (!busca || !clearBtn) return;
    clearBtn.style.display = busca.value.trim() ? "flex" : "none";
  }
  if (busca) {
    busca.addEventListener("input", syncClearBtn);
    syncClearBtn();
  }
  if (clearBtn && busca) {
    clearBtn.addEventListener("click", function () {
      busca.value = "";
      syncClearBtn();
      busca.focus();
      if (typeof renderDb === "function") renderDb();
    });
  }

  /* 2. FILTRO POR TIPO (Fruta / Legume / Outro) */
  var tipoSel = document.getElementById("dbFiltroTipo");
  function inferProductType(p) {
    if (!p) return "outro";
    var fmt = String(p.formato || p.presetSizes || "").toLowerCase();
    var nome = String(p.nome || p.product || "").toUpperCase();
    if (typeof bancoFruta !== "undefined" && Array.isArray(bancoFruta)) {
      for (var i = 0; i < bancoFruta.length; i++) {
        var bf = bancoFruta[i];
        if (!bf) continue;
        if ((p.fotoId && bf.fotoId && String(p.fotoId) === String(bf.fotoId)) ||
            (nome && bf.nome && nome.indexOf(String(bf.nome).toUpperCase()) !== -1)) {
          return bf.tipo === "legume" ? "legume" : "fruta";
        }
      }
    }
    if (/ALFACE|TOMATE|CEBOLA|BATATA|CENOURA|COUVE|PEPINO|PIMENTO|ALHO|COURGETTE|BROCOL|ESPINAFRE|FEIJAO|ERVILHA|ABOBORA|NABO|BETERRABA|RUCULA|AGRI[AÃ]O/.test(nome)) return "legume";
    if (/MA[CÇ][AÃ]|PERA|BANANA|LARANJA|TANGERINA|LIM[AÃ]O|UVA|MORANGO|MEL[AÃ]O|MELANCIA|KIWI|ANANA|ABACAXI|MANGA|P[EÊ]SSEGO|AMEIXA|CEREJA|FIGO|ROM[AÃ]|DI[OÓ]SPIRO|ABACATE|CLEMENTINA/.test(nome) || fmt.indexOf("fruta") !== -1 || fmt === "125x80") return "fruta";
    return "outro";
  }

  function applyTypeFilterToDom() {
    if (!tipoSel) return;
    var val = tipoSel.value;
    var container = document.getElementById("dbListContainer");
    if (!container) return;
    var items = container.querySelectorAll(".db-item");
    if (!val) {
      items.forEach(function (el) { el.style.display = ""; });
      return;
    }
    items.forEach(function (el) {
      var cb = el.querySelector('input[data-action="select-db"]');
      var idx = cb ? parseInt(cb.dataset.index, 10) : -1;
      var prod = (typeof savedProducts !== "undefined" && idx >= 0) ? savedProducts[idx] : null;
      var t = inferProductType(prod);
      el.style.display = (t === val) ? "" : "none";
    });
  }

  if (tipoSel) {
    tipoSel.addEventListener("change", applyTypeFilterToDom);
  }
  var dbList = document.getElementById("dbListContainer");
  if (dbList) {
    new MutationObserver(function () {
      if (tipoSel && tipoSel.value) applyTypeFilterToDom();
    }).observe(dbList, { childList: true });
  }

  /* 3. SECÇÃO "USADOS HOJE / RECENTES" — desativada a pedido da loja */
  function saveRecent() {}
  function renderRecents() {
    var box = document.getElementById("recentHistoryStrip");
    if (box) { box.style.display = "none"; box.innerHTML = ""; }
  }
  renderRecents();

  // Registar automaticamente nos recentes quando adiciona à fila ou carrega do Drive
  var addBtn = document.getElementById("addToQueueBtn");
  if (addBtn) {
    addBtn.addEventListener("click", function () {
      vibrate(20);
      addBtn.classList.remove("pulse-added");
      void addBtn.offsetWidth;
      addBtn.classList.add("pulse-added");
      setTimeout(function () {
        if (typeof getFormData === "function") {
          var fd = getFormData();
          if (fd && fd.product && fd.price) saveRecent(fd);
        }
      }, 60);
    });
  }

  document.addEventListener("click", function (e) {
    var qBtn = e.target.closest('[data-action="queue-db"]');
    if (qBtn) {
      vibrate(20);
      var card = qBtn.closest(".db-item");
      if (card) {
        card.classList.remove("pulse-added");
        void card.offsetWidth;
        card.classList.add("pulse-added");
      }
      var idx = parseInt(qBtn.dataset.index, 10);
      if (isFinite(idx) && typeof savedProducts !== "undefined" && savedProducts[idx]) {
        var p = savedProducts[idx];
        saveRecent(typeof normalizarProdutoParaFila === "function" ? normalizarProdutoParaFila(p) : p);
      }
    }
  });

  /* 4. BOTÃO DUPLICAR ETIQUETA */
  var dupBtn = document.getElementById("duplicateLabelBtn");
  if (dupBtn) {
    dupBtn.addEventListener("click", function () {
      if (typeof getFormData !== "function" || typeof printQueue === "undefined") return;
      var data = getFormData();
      if (!data.product && !data.price) {
        if (typeof toast === "function") toast("Preenche primeiro uma etiqueta para duplicar.", "warning");
        return;
      }
      data._id = "";
      printQueue.push({
        qid: typeof gerarQid === "function" ? gerarQid() : String(Date.now()),
        data: JSON.parse(JSON.stringify(data)),
        copies: 1,
        selected: true,
        addedAt: Date.now()
      });
      if (typeof renderQueue === "function") renderQueue();
      saveRecent(data);
      vibrate(22);
      if (typeof toast === "function") toast("📋 Etiqueta duplicada na fila de impressão!", "success", 2600);
    });
  }
})();
