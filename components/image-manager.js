/* === REMOVER IMAGEM DA ETIQUETA & GESTOR/EDITOR DE IMAGENS DO DRIVE === */
(function(){
  function removerImagemDaEtiqueta(){
    globalOriginalPhoto = "";
    globalProcessedPhoto = "";
    var inp = document.getElementById("photo");
    if(inp) inp.value = "";
    updateCard();
    try{ markFormDirty(); }catch(e){}
    toast("Imagem removida da etiqueta","info",2600);
  }
  var r1 = document.getElementById("removePhotoEditorBtn");
  var r2 = document.getElementById("removePhotoDriveBtn");
  if(r1) r1.addEventListener("click", removerImagemDaEtiqueta);
  if(r2) r2.addEventListener("click", removerImagemDaEtiqueta);

  var modal = document.getElementById("imgManagerModal");
  var grid = document.getElementById("imgMgrGrid");
  var editPanel = document.getElementById("imgEditPanel");
  var editTitle = document.getElementById("imgEditTitle");
  var editPreview = document.getElementById("imgEditPreview");
  var editSizeHint = document.getElementById("imgEditSizeHint");
  var slB = document.getElementById("imBright"), slC = document.getElementById("imContrast"), slS = document.getElementById("imSat");
  var vB = document.getElementById("imBrightVal"), vC = document.getElementById("imContrastVal"), vS = document.getElementById("imSatVal");
  var cbBg = document.getElementById("imRemoveBg");
  var inpSearch = document.getElementById("imSearch"), selTipo = document.getElementById("imFilterTipo");

  var _curEditItem = null, _curEditSource = "", _curEditOutput = "", _previewDebounce = null;

  async function _carregarDataUrlImagemBanco(item){
    var url = item.fotoId ? thumbUrlApply(item.fotoId) : item.fotoUrl;
    var du = await _urlToDataUrl(url);
    if(du && du.indexOf("data:") === 0) return du;
    if(item.fotoId){
      var r = await api("obterFotoBase64", { fotoId: item.fotoId });
      if(r && r.base64) return r.base64;
    }
    throw new Error("Não foi possível carregar a imagem do Drive.");
  }

  async function _atualizarPreviewEdicao(){
    if(!_curEditSource) return;
    var b = parseInt(slB.value,10)||100, c = parseInt(slC.value,10)||100, s = parseInt(slS.value,10)||100;
    if(vB) vB.textContent = b + "%";
    if(vC) vC.textContent = c + "%";
    if(vS) vS.textContent = s + "%";
    if(editSizeHint) editSizeHint.textContent = "A processar…";
    try{
      var out = await enhanceAndOptimizeImage(_curEditSource, { bright:b, contrast:c, sat:s, removeBg:!!(cbBg && cbBg.checked), maxSize:IMG_MAX_SIZE, quality:IMG_QUALITY });
      _curEditOutput = out;
      if(editPreview) editPreview.src = out;
      var kb = Math.max(1, Math.round((out.length * 0.75) / 1024));
      if(editSizeHint) editSizeHint.textContent = "WebP otimizado · ~" + kb + " KB";
    }catch(e){
      if(editSizeHint) editSizeHint.textContent = "Erro ao processar";
    }
  }

  function renderImgManager(){
    if(!grid) return;
    var q = (inpSearch && inpSearch.value || "").trim().toUpperCase();
    var tp = (selTipo && selTipo.value || "").trim();
    var lista = dedupeBancoFruta(bancoFruta).filter(function(f){
      if(tp && (f.tipo||"fruta") !== tp) return false;
      if(q && String(f.nome||"").toUpperCase().indexOf(q) < 0) return false;
      return true;
    });
    if(!lista.length){
      grid.innerHTML = '<div class="empty-msg" style="grid-column:1/-1">Sem imagens encontradas no Drive.</div>';
      return;
    }
    var frag = document.createDocumentFragment();
    lista.forEach(function(item){
      var card = document.createElement("div");
      card.className = "img-mgr-card";
      var src = item.fotoId ? thumbUrl(item.fotoId, 240) : (item.fotoUrl || "");
      card.innerHTML =
        '<div class="img-mgr-thumb"><img loading="lazy" alt="" src="' + escapeAttr(src) + '"></div>' +
        '<div class="img-mgr-body">' +
          '<div class="img-mgr-name" title="' + escapeAttr(item.nome||"") + '">' + escapeHTML(item.nome||"Sem nome") + '</div>' +
          '<div class="img-mgr-actions">' +
            '<button type="button" class="im-edit">✏️ Editar</button>' +
            '<button type="button" class="im-opt">✨ Otimizar</button>' +
          '</div>' +
        '</div>';
      card.querySelector(".im-edit").addEventListener("click", async function(){
        _curEditItem = item;
        if(editTitle) editTitle.textContent = "✏️ Editar: " + (item.nome || "Imagem");
        if(slB) slB.value = 103; if(slC) slC.value = 106; if(slS) slS.value = 108;
        if(cbBg) cbBg.checked = true;
        if(editPanel) editPanel.classList.add("show");
        if(editSizeHint) editSizeHint.textContent = "A carregar do Drive…";
        if(editPreview) editPreview.src = src;
        try{
          _curEditSource = await _carregarDataUrlImagemBanco(item);
          await _atualizarPreviewEdicao();
        }catch(err){
          toast("Erro ao carregar imagem: " + err.message, "error");
        }
      });
      card.querySelector(".im-opt").addEventListener("click", async function(){
        var btn = this, orig = btn.textContent;
        btn.disabled = true; btn.textContent = "⏳…";
        try{
          var raw = await _carregarDataUrlImagemBanco(item);
          var opt = await enhanceAndOptimizeImage(raw, { bright:103, contrast:106, sat:106, removeBg:true, maxSize:IMG_MAX_SIZE, quality:IMG_QUALITY });
          var r2 = await api("uploadBancoFruta", { base64: opt, nome: item.nome, tipo: item.tipo || "fruta" });
          item.fotoId = r2.id; item.fotoUrl = r2.url; item.atualizadoEm = new Date().toISOString();
          try{ delete _thumbMemCache[r2.id + "_" + THUMB_GRID_2X]; }catch(e){}
          try{ await localforage.setItem(CACHE_KEY,{schemaVersion:CACHE_SCHEMA_VERSION,produtos:savedProducts,banco:bancoFruta,t:Date.now()}); }catch(e){}
          var kb = Math.max(1, Math.round((opt.length * 0.75) / 1024));
          toast("✨ \"" + item.nome + "\" otimizada (~" + kb + " KB) no Drive", "success", 3600);
          renderImgManager();
          renderBancoFruta($("buscaBancoFruta") ? $("buscaBancoFruta").value : "");
        }catch(err){
          toast("Erro ao otimizar: " + err.message, "error");
        }finally{
          btn.disabled = false; btn.textContent = orig;
        }
      });
      frag.appendChild(card);
    });
    grid.innerHTML = "";
    grid.appendChild(frag);
  }

  var openBtn = document.getElementById("openImgManagerBtn");
  if(openBtn) openBtn.addEventListener("click", function(){
    if(editPanel) editPanel.classList.remove("show");
    _curEditItem = null; _curEditSource = ""; _curEditOutput = "";
    if(modal) modal.classList.add("show");
    renderImgManager();
  });
  var closeBtn = document.getElementById("fecharImgManagerBtn");
  if(closeBtn) closeBtn.addEventListener("click", function(){ if(modal) modal.classList.remove("show"); });
  if(modal) modal.addEventListener("click", function(e){ if(e.target === modal) modal.classList.remove("show"); });
  if(inpSearch) inpSearch.addEventListener("input", renderImgManager);
  if(selTipo) selTipo.addEventListener("change", renderImgManager);

  [slB, slC, slS, cbBg].forEach(function(el){
    if(!el) return;
    el.addEventListener("input", function(){
      if(_previewDebounce) clearTimeout(_previewDebounce);
      _previewDebounce = setTimeout(_atualizarPreviewEdicao, 120);
    });
    el.addEventListener("change", _atualizarPreviewEdicao);
  });

  var resetSl = document.getElementById("imResetSlidersBtn");
  if(resetSl) resetSl.addEventListener("click", function(){
    if(slB) slB.value = 100; if(slC) slC.value = 100; if(slS) slS.value = 100;
    if(cbBg) cbBg.checked = true;
    _atualizarPreviewEdicao();
  });
  var cancelEdit = document.getElementById("imCancelEditBtn");
  if(cancelEdit) cancelEdit.addEventListener("click", function(){
    if(editPanel) editPanel.classList.remove("show");
    _curEditItem = null; _curEditSource = ""; _curEditOutput = "";
  });
  var saveEdit = document.getElementById("imSaveDriveBtn");
  if(saveEdit) saveEdit.addEventListener("click", async function(){
    if(!_curEditItem || !_curEditOutput) return;
    var orig = saveEdit.textContent;
    saveEdit.disabled = true; saveEdit.textContent = "⏳ A guardar no Drive…";
    try{
      var r2 = await api("uploadBancoFruta", { base64: _curEditOutput, nome: _curEditItem.nome, tipo: _curEditItem.tipo || "fruta" });
      _curEditItem.fotoId = r2.id; _curEditItem.fotoUrl = r2.url; _curEditItem.atualizadoEm = new Date().toISOString();
      try{ delete _thumbMemCache[r2.id + "_" + THUMB_GRID_2X]; }catch(e){}
      try{ await localforage.setItem(CACHE_KEY,{schemaVersion:CACHE_SCHEMA_VERSION,produtos:savedProducts,banco:bancoFruta,t:Date.now()}); }catch(e){}
      toast("✅ \"" + _curEditItem.nome + "\" atualizada e otimizada no Drive!", "success", 4000);
      if(editPanel) editPanel.classList.remove("show");
      renderImgManager();
      renderBancoFruta($("buscaBancoFruta") ? $("buscaBancoFruta").value : "");
    }catch(err){
      toast("Erro ao guardar no Drive: " + err.message, "error");
    }finally{
      saveEdit.disabled = false; saveEdit.textContent = orig;
    }
  });

  var optAllBtn = document.getElementById("optAllDriveImgsBtn");
  if(optAllBtn) optAllBtn.addEventListener("click", function(){ otimizarImagensDrive(); });
})();
