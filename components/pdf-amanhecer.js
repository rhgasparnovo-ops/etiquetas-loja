/**
 * Importador Inteligente de PDF Oficial Amanhecer (3x7 = 21 etiquetas/página)
 * - Carrega pdf.js sob demanda (não pesa no arranque da app)
 * - Extrai 100% dos campos: Nome, Preço, Antes, Preço/Unidade, IVA, EAN, Datas, +0,10 € Depósito
 * - Sinaliza artigos com "Antes: -" ou "Antes <= Preço" para revisão/edição manual inline
 * - Permite escolher Formato, Selo Promocional (ex. EM FOLHETO), pesquisar, desmarcar e enviar direto para a Fila
 */
(function () {
  "use strict";

  var PDFJS_URL = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js";
  var PDFJS_WORKER = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
  var _pdfjsPromise = null;
  var _items = [];
  var _onlyMissingBefore = false;
  var _searchTerm = "";

  function loadPdfJs() {
    if (window.pdfjsLib && window.pdfjsLib.getDocument) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      return Promise.resolve(window.pdfjsLib);
    }
    if (_pdfjsPromise) return _pdfjsPromise;
    _pdfjsPromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = PDFJS_URL;
      s.async = true;
      s.onload = function () {
        if (window.pdfjsLib && window.pdfjsLib.getDocument) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
          resolve(window.pdfjsLib);
        } else {
          _pdfjsPromise = null;
          reject(new Error("Falha ao inicializar leitor de PDF."));
        }
      };
      s.onerror = function () {
        _pdfjsPromise = null;
        reject(new Error("Não foi possível carregar o leitor de PDF (verifique a ligação à internet)."));
      };
      document.head.appendChild(s);
    });
    return _pdfjsPromise;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function parsePtNum(str) {
    if (!str) return null;
    var clean = String(str).replace(/[^\d.,]/g, "").replace(",", ".");
    var n = parseFloat(clean);
    return isFinite(n) ? n : null;
  }

  function fmtPtPrice(n) {
    if (n === null || n === undefined || !isFinite(n)) return "";
    return n.toFixed(2).replace(".", ",");
  }

  function parseCellTokens(tokens, colLeft, colWidth) {
    if (!tokens || !tokens.length) return null;

    // Ordenar de cima para baixo (y decrescente), depois esquerda para direita (x crescente)
    tokens.sort(function (a, b) {
      if (Math.abs(b.y - a.y) > 2.5) return b.y - a.y;
      return a.x - b.x;
    });

    var fullText = tokens.map(function (t) { return t.str; }).join(" ").replace(/\s+/g, " ").trim();
    if (!fullText || fullText.length < 4) return null;

    // 1. Datas: Válido de YYYY-MM-DD a YYYY-MM-DD
    var mDates = fullText.match(/V[áa]lido\s+de\s+(\d{4}-\d{2}-\d{2})\s+a\s+(\d{4}-\d{2}-\d{2})/i);
    var promoStart = mDates ? mDates[1] : "";
    var promoEnd = mDates ? mDates[2] : "";

    // 2. IVA
    var mIva = fullText.match(/IVA:\s*(\d{1,2})\s*%/i);
    var iva = mIva ? mIva[1] : "23";

    // 3. Depósito (+0,10 € DEPÓSITO ou código SDR no nome -> sempre "Acresce 0,10 € Volta")
    var hasDepositText = /(?:0[.,]10\s*€?\s*DEP[ÓO]SITO|\bDEP[ÓO]SITO\b)/i.test(fullText);

    // 4. Preço "Antes"
    var oldPriceNum = null;
    var hasAntesDash = /Antes:\s*[-–—]/i.test(fullText);
    var mAntes = fullText.match(/Antes:\s*€?\s*(\d+[.,]\d{2})/i);
    if (mAntes) {
      oldPriceNum = parsePtNum(mAntes[1]);
    }

    // 5. Preço por unidade (KG / L / UN / DOS / CL / G)
    var unitKind = "";
    var unitPriceNum = null;
    var mUnit = fullText.match(/Pre[çc]o\s+por\s+([A-ZÇ]{1,4})?\s*:?\s*(?:\d{4}-\d{2}-\d{2}\s*)?(?:IVA:\s*\d+%\s*)?(?:\+0[.,]10\s*€?\s*DEP[ÓO]SITO\s*)?€\s*(\d+[.,]\d{2})/i);
    if (!mUnit) {
      // Caso em que "Preço por KG:" e "€ 7,96" estão separados por outras linhas
      var mUnitLabel = fullText.match(/Pre[çc]o\s+por\s+([A-ZÇ]{1,4})/i);
      if (mUnitLabel) unitKind = String(mUnitLabel[1] || "").toUpperCase();
    } else {
      unitKind = String(mUnit[1] || "").toUpperCase();
      unitPriceNum = parsePtNum(mUnit[2]);
    }
    if (unitPriceNum === null) {
      // Procurar € X,XX após "Preço por"
      var idxPor = fullText.search(/Pre[çc]o\s+por/i);
      if (idxPor >= 0) {
        var subAfter = fullText.slice(idxPor);
        var mEuroAfter = subAfter.match(/€\s*(\d+[.,]\d{2})/);
        if (mEuroAfter) unitPriceNum = parsePtNum(mEuroAfter[1]);
      }
    }

    // 6. Preço principal (maior fonte na metade direita da célula!)
    var rightStart = colLeft + colWidth * 0.45;
    var bigTokens = tokens.filter(function (t) {
      return t.x >= rightStart - 15 && t.h >= 12 && /^[\d.,€\s]+$/.test(t.str.trim());
    });
    bigTokens.sort(function (a, b) { return a.x - b.x; });
    var priceStr = bigTokens.map(function (t) { return t.str.trim(); }).join("");
    var mMainP = priceStr.match(/(\d+)[.,](\d{2})/);
    var priceNum = mMainP ? parseFloat(mMainP[1] + "." + mMainP[2]) : null;
    if (priceNum === null) {
      // Fallback: procurar números grandes mesmo que a fonte seja reportada diferente
      var rightNums = tokens.filter(function (t) {
        return t.x >= rightStart - 10 && /^-?\d+([.,]\d{2})?$/.test(t.str.trim().replace(/^,/, "0,"));
      });
      var joined = rightNums.map(function (t) { return t.str.trim(); }).join("");
      var mFb = joined.match(/(\d+)[.,](\d{2})/);
      if (mFb) priceNum = parseFloat(mFb[1] + "." + mFb[2]);
    }

    // 7. Código de barras (EAN-13 / EAN-8 / código interno de 6-14 dígitos)
    var ean = "";
    var internalCode = "";
    var mEan13 = fullText.match(/\b(\d)\s+(\d{6})\s+(\d{6})\b/);
    if (mEan13) {
      ean = mEan13[1] + mEan13[2] + mEan13[3];
    } else {
      var mEan8 = fullText.match(/\b(\d{4})\s+(\d{4})\b/);
      if (mEan8 && !/^\d{4}$/.test(mEan8[1]) === false) {
        // Garantir que não é ano 2026
        if (mEan8[1] !== "2026" && mEan8[1] !== "2027") {
          ean = mEan8[1] + mEan8[2];
        }
      }
    }
    if (!ean) {
      var mShort = fullText.match(/\b(\d{7,14})\b/);
      if (mShort) {
        ean = mShort[1];
        if (ean.length <= 8) internalCode = ean;
      }
    }

    // 8. Nome do produto (metade esquerda da célula, acima do código de barras e da linha "Válido de")
    var minY = tokens[tokens.length - 1].y;
    var leftLimit = colLeft + colWidth * 0.56;
    var nameTokens = tokens.filter(function (t) {
      var s = t.str.trim();
      if (!s) return false;
      if (t.x > leftLimit) return false;
      if (t.y <= minY + 10) return false; // ignora toda a linha inferior ("Válido de ... a ...")
      if (/^V[áa]lido\s+de/i.test(s)) return false;
      if (/^Antes:/i.test(s)) return false;
      if (/^Pre[çc]o\s+por/i.test(s)) return false;
      if (/^IVA:/i.test(s)) return false;
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
      if (/^[\d\s]{5,}$/.test(s)) return false; // dígitos do código de barras
      if (/^\d$/.test(s) && t.y < (minY + 30)) return false; // primeiro dígito isolado do EAN
      if (/^\+0[.,]10/i.test(s)) return false;
      if (/^€$/.test(s) || /^[\d.,]+€?$/.test(s)) return false;
      return true;
    });
    // Agrupar linhas do nome de cima para baixo
    nameTokens.sort(function (a, b) {
      if (Math.abs(b.y - a.y) > 2.5) return b.y - a.y;
      return a.x - b.x;
    });
    var product = nameTokens.map(function (t) { return t.str.trim(); }).join(" ").replace(/\s+/g, " ").trim().toUpperCase();
    // Limpar eventuais dígitos de EAN soltos no final do nome
    product = product.replace(/\s+\d\s+\d{6}\s+\d{6}$/, "").trim();

    if (!product || priceNum === null) return null;

    // Deteção dupla e infalível de Taxa Volta: "+0,10 € DEPÓSITO" OU "SDR" no nome (ex: 50CSDR, 1L SDR, 1,5L SDR, 2L SDR, 33C SDR)
    var hasDeposit = hasDepositText || /\bSDR\b|\d+C\s*SDR|\d+[.,]?\d*\s*L\s*SDR|50CSDR/i.test(product);

    // 9. Calcular capacity & capacityUnit para o preço principal e preço/unidade ficarem 100% iguais ao PDF oficial
    // Regra de ouro: NUNCA mostrar €/DOSE junto ao preço principal (apenas €/UN no preço principal e €/DOSE na referência).
    // Artigos embalados (EAN > 8 dígitos) mostram sempre €/UN no preço principal; apenas artigos a granel/balança (PLU <= 8 dígitos) mostram €/KG no preço principal.
    var isLooseWeightPlu = Boolean(ean && ean.length <= 8);
    var capacityUnit = isLooseWeightPlu ? "peso" : "un";
    var capacity = "";

    if (unitKind === "KG" && unitPriceNum && unitPriceNum > 0) {
      if (Math.abs(unitPriceNum - priceNum) < 0.02) {
        if (isLooseWeightPlu) {
          capacityUnit = "peso";
          capacity = "1";
        } else {
          // Embalagem fixa de 1 KG (ex: Arroz 1KG, Iogurte 8x125G, Farinha 1KG): preço principal em €/UN e referência em €/KG
          capacityUnit = "g";
          capacity = "1000";
        }
      } else {
        var grams = Math.round((priceNum / unitPriceNum) * 1000);
        if (grams >= 1 && grams <= 100000) {
          capacityUnit = "g";
          capacity = String(grams);
        } else {
          capacityUnit = "g";
          capacity = String(Math.max(1, grams));
        }
      }
    } else if (unitKind === "G") {
      // Ex: "MOLHO BIG CRISPY CALVE 258G" -> Preço por G: € 0,01
      var mGrName = product.match(/(\d+(?:[.,]\d+)?)\s*G(?:R)?\b/i);
      var grVal = mGrName ? Math.round(parseFloat(mGrName[1].replace(",", "."))) : 0;
      if (!grVal && unitPriceNum && unitPriceNum > 0) {
        grVal = Math.round(priceNum / unitPriceNum);
      }
      capacityUnit = "g";
      capacity = grVal > 0 ? String(grVal) : "";
    } else if (unitKind === "L" && unitPriceNum && unitPriceNum > 0) {
      if (Math.abs(unitPriceNum - priceNum) < 0.02) {
        // Garrafa/pacote de 1 Litro: preço principal em €/UN e referência em €/LT
        capacityUnit = "ml";
        capacity = "1000";
      } else {
        var ml = Math.round((priceNum / unitPriceNum) * 1000);
        if (ml >= 1 && ml <= 100000) {
          capacityUnit = "ml";
          capacity = String(ml);
        } else {
          capacityUnit = "ml";
          capacity = String(Math.max(1, ml));
        }
      }
    } else if (unitKind === "CL") {
      // Converter CL para ml para evitar erro de escala e garantir €/UN no preço principal + €/LT na referência
      // Ex: "COCA COLA ORIGINAL 33C SDR" (330ml) ou "MONSTER RIO PUNCH 50C SDR" (500ml)
      var mClName = product.match(/(\d+(?:[.,]\d+)?)\s*(?:CL|C)\b/i) || product.match(/\b(\d{2})\s*SDR\b/i);
      var mlFromCl = mClName ? Math.round(parseFloat(mClName[1].replace(",", ".")) * 10) : 0;
      if (!mlFromCl && unitPriceNum && unitPriceNum > 0) {
        mlFromCl = Math.round((priceNum / unitPriceNum) * 10);
      }
      capacityUnit = "ml";
      capacity = mlFromCl > 0 ? String(mlFromCl) : "";
    } else if (unitKind === "DOS" && unitPriceNum && unitPriceNum > 0) {
      // Detergentes por dose (ex: Skip 54 doses): calcUnitInfo("dose") usa mainSuffix="€/UN" e refSuffix="€/DOSE"
      var calcDoses = Math.max(1, Math.round(priceNum / unitPriceNum));
      var mDoseName = product.match(/\b(\d{2,3})\s*D?\b/i);
      if (mDoseName) {
        var namedDoses = parseInt(mDoseName[1], 10);
        if (namedDoses > 0 && Math.abs((priceNum / namedDoses) - unitPriceNum) <= 0.015) {
          calcDoses = namedDoses;
        }
      }
      capacityUnit = "dose";
      capacity = String(calcDoses);
    } else if (unitKind === "UN" && unitPriceNum && unitPriceNum > 0) {
      // Caso especial do ERP Amanhecer: ex "P DENT AMANH HERBAL 100ML" (1,19 € / Preço por UN: € 11,90 = 11,90 €/L)
      var mMlErr = (unitPriceNum > priceNum * 1.5) ? product.match(/(\d+(?:[.,]\d+)?)\s*ML\b/i) : null;
      if (mMlErr) {
        var mlErrVal = Math.round(parseFloat(mMlErr[1].replace(",", ".")));
        if (mlErrVal > 0 && Math.abs((priceNum / (mlErrVal / 1000)) - unitPriceNum) <= 0.2) {
          capacityUnit = "ml";
          capacity = String(mlErrVal);
        } else {
          capacityUnit = "un";
          capacity = (priceNum / unitPriceNum).toFixed(3);
        }
      } else if (unitPriceNum > priceNum * 1.02) {
        capacityUnit = "un";
        capacity = (priceNum / unitPriceNum).toFixed(3);
      } else {
        capacityUnit = "un";
        capacity = String(Math.max(1, Math.round(priceNum / unitPriceNum)));
      }
    } else {
      // Sem preço por unidade no PDF ("Preço por :"): não inventar preço de referência
      capacityUnit = isLooseWeightPlu ? "peso" : "un";
      capacity = "";
    }

    // 10. Estado do "Antes": sinalizar se veio "Antes: -" ou se Antes <= Preço
    var missingBefore = hasAntesDash || oldPriceNum === null;
    var invalidBefore = (!missingBefore && oldPriceNum <= priceNum);
    var isPromo = (!missingBefore && !invalidBefore);

    return {
      selected: true,
      product: product,
      price: fmtPtPrice(priceNum),
      priceNum: priceNum,
      oldPrice: isPromo ? fmtPtPrice(oldPriceNum) : "",
      rawOldPrice: oldPriceNum !== null ? fmtPtPrice(oldPriceNum) : "",
      isPromoActive: isPromo,
      missingBefore: missingBefore,
      invalidBefore: invalidBefore,
      iva: iva,
      ean: ean,
      internalCode: internalCode,
      promoStart: promoStart,
      promoEnd: promoEnd,
      depositFee: hasDeposit ? "Acresce 0,10 € Volta" : "",
      capacity: capacity,
      capacityUnit: capacityUnit,
      unitHint: (unitKind && unitPriceNum) ? (fmtPtPrice(unitPriceNum) + " €/" + unitKind) : ""
    };
  }

  async function parseAmanhecerPdf(file, onProgress) {
    var pdfjs = await loadPdfJs();
    var buf = await file.arrayBuffer();
    var pdf = await pdfjs.getDocument({ data: buf }).promise;
    var totalPages = pdf.numPages;
    var results = [];

    for (var p = 1; p <= totalPages; p++) {
      if (onProgress) onProgress(p, totalPages);
      var page = await pdf.getPage(p);
      var vp = page.getViewport({ scale: 1.0 });
      var pageW = vp.width;
      var pageH = vp.height;
      var tc = await page.getTextContent();

      var items = [];
      for (var i = 0; i < tc.items.length; i++) {
        var it = tc.items[i];
        var str = String(it.str || "").trim();
        if (!str) continue;
        var tx = it.transform;
        items.push({
          str: str,
          x: tx[4],
          y: tx[5],
          h: Math.abs(tx[3]) || Math.abs(it.height) || 8
        });
      }
      if (!items.length) continue;

      // Descobrir as linhas exatas desta página usando os marcadores "Válido de"
      var validoYs = [];
      items.forEach(function (t) {
        if (/V[áa]lido\s+de/i.test(t.str)) validoYs.push(t.y);
      });
      // Agrupar Ys próximos (< 12pt) para obter a base Y de cada fila (de cima para baixo)
      validoYs.sort(function (a, b) { return b - a; });
      var rowBases = [];
      validoYs.forEach(function (y) {
        if (!rowBases.length || Math.abs(rowBases[rowBases.length - 1] - y) > 25) {
          rowBases.push(y);
        }
      });

      var colW = pageW / 3;
      var numRows = rowBases.length || 7;
      var rowStep = rowBases.length >= 2 ? (rowBases[0] - rowBases[1]) : (pageH / 7);

      // Atribuir cada token à célula (row, col)
      var grid = {};
      items.forEach(function (t) {
        var col = Math.min(2, Math.max(0, Math.floor(t.x / colW)));
        var row = -1;
        if (rowBases.length > 0) {
          for (var r = 0; r < rowBases.length; r++) {
            var base = rowBases[r];
            var topBound = (r === 0) ? (pageH + 5) : (rowBases[r - 1] - 4);
            var botBound = base - 8;
            if (t.y <= topBound && t.y >= botBound) {
              row = r;
              break;
            }
          }
        } else {
          row = Math.min(6, Math.max(0, Math.floor((pageH - t.y) / rowStep)));
        }
        if (row < 0) return;
        var key = row + "_" + col;
        if (!grid[key]) grid[key] = [];
        grid[key].push(t);
      });

      for (var rIdx = 0; rIdx < numRows; rIdx++) {
        for (var cIdx = 0; cIdx < 3; cIdx++) {
          var cellTokens = grid[rIdx + "_" + cIdx];
          if (!cellTokens || !cellTokens.length) continue;
          var parsed = parseCellTokens(cellTokens, cIdx * colW, colW);
          if (parsed) results.push(parsed);
        }
      }
    }

    return results;
  }

  function updateSummary() {
    var total = _items.length;
    var sel = 0, warn = 0, dep = 0;
    _items.forEach(function (it) {
      if (it.selected) sel++;
      if (it.missingBefore || it.invalidBefore) warn++;
      if (it.depositFee) dep++;
    });
    var elStats = document.getElementById("pdfImpStats");
    if (elStats) {
      elStats.innerHTML =
        '<span class="pdf-stat-pill">📄 <strong>' + total + '</strong> lidas</span>' +
        '<span class="pdf-stat-pill ok">☑️ <strong>' + sel + '</strong> selecionadas</span>' +
        (dep > 0 ? '<span class="pdf-stat-pill dep">♻️ <strong>' + dep + '</strong> Taxa Volta</span>' : '') +
        (warn > 0 ? '<span class="pdf-stat-pill warn">⚠️ <strong>' + warn + '</strong> sem "Antes"</span>' : '<span class="pdf-stat-pill ok">✅ Todas com "Antes"</span>');
    }
    var btnWarn = document.getElementById("pdfImpFilterWarn");
    if (btnWarn) {
      btnWarn.textContent = _onlyMissingBefore ? "📋 Mostrar todas (" + total + ")" : "⚠️ Só sem Antes (" + warn + ")";
      btnWarn.classList.toggle("active", _onlyMissingBefore);
      btnWarn.style.display = warn > 0 || _onlyMissingBefore ? "" : "none";
    }
    var btnConfirm = document.getElementById("pdfImpConfirmBtn");
    if (btnConfirm) {
      btnConfirm.disabled = sel === 0;
      btnConfirm.textContent = sel > 0 ? ("➕ Enviar " + sel + " para a Fila de Impressão") : "Selecione pelo menos 1 etiqueta";
    }
  }

  function renderList() {
    var listEl = document.getElementById("pdfImpList");
    if (!listEl) return;
    var q = _searchTerm.trim().toUpperCase();
    var html = [];
    for (var i = 0; i < _items.length; i++) {
      var it = _items[i];
      var isWarn = it.missingBefore || it.invalidBefore;
      if (_onlyMissingBefore && !isWarn) continue;
      if (q && it.product.indexOf(q) < 0 && it.ean.indexOf(q) < 0) continue;

      var warnTag = "";
      if (it.missingBefore) {
        warnTag = '<span class="pdf-warn-tag">⚠️ Antes: - (corrigir se quiser)</span>';
      } else if (it.invalidBefore) {
        warnTag = '<span class="pdf-warn-tag">⚠️ Antes (' + esc(it.rawOldPrice) + ' €) ≤ Preço</span>';
      }

      html.push(
        '<div class="pdf-imp-row' + (it.selected ? "" : " is-off") + (isWarn ? " is-warn" : "") + '" data-idx="' + i + '">' +
          '<label class="pdf-imp-chk"><input type="checkbox" class="pdf-row-cb" data-idx="' + i + '"' + (it.selected ? " checked" : "") + '></label>' +
          '<div class="pdf-imp-main">' +
            '<div class="pdf-imp-title">' + esc(it.product) + '</div>' +
            '<div class="pdf-imp-meta">' +
              '<span class="pdf-price-tag">' + esc(it.price) + ' €</span>' +
              (it.unitHint ? '<span class="pdf-meta-chip">' + esc(it.unitHint) + '</span>' : '') +
              '<span class="pdf-meta-chip">IVA ' + esc(it.iva) + '%</span>' +
              (it.ean ? '<button type="button" class="pdf-meta-chip ean-copy-pill" data-copy-ean="' + esc(it.ean) + '" title="Clique para copiar código de barras">📋 ' + esc(it.ean) + '</button>' : '') +
              (it.depositFee ? '<span class="pdf-meta-chip dep">♻️ Acresce 0,10 € Volta</span>' : '') +
              warnTag +
            '</div>' +
          '</div>' +
          '<div class="pdf-imp-antes">' +
            '<label>Antes (€)</label>' +
            '<input type="text" inputmode="decimal" class="pdf-antes-input' + (isWarn ? ' needs-fix' : '') + '" data-idx="' + i + '" value="' + esc(it.oldPrice) + '" placeholder="—">' +
          '</div>' +
        '</div>'
      );
    }
    listEl.innerHTML = html.length
      ? html.join("")
      : '<div class="empty-msg">Nenhum artigo corresponde ao filtro.</div>';
    updateSummary();
  }

  function openModal() {
    // Sincronizar época festiva inicial com a selecionada no editor
    var curFest = document.getElementById("festiveSeason");
    var curFestTxt = document.getElementById("festiveCustomText");
    var impFest = document.getElementById("pdfImpFestive");
    var impFestTxt = document.getElementById("pdfImpFestiveCustom");
    if (curFest && impFest) {
      impFest.value = curFest.value || "";
      if (impFestTxt) {
        impFestTxt.value = curFestTxt ? (curFestTxt.value || "") : "";
        impFestTxt.style.display = (impFest.value === "custom") ? "" : "none";
      }
    }
    var m = document.getElementById("pdfImportModal");
    if (m) m.classList.add("show");
  }
  function closeModal() {
    var m = document.getElementById("pdfImportModal");
    if (m) m.classList.remove("show");
  }

  function sendToQueue() {
    var fmtSel = document.getElementById("pdfImpFormat");
    var stampSel = document.getElementById("pdfImpStamp");
    var festSel = document.getElementById("pdfImpFestive");
    var festTxtEl = document.getElementById("pdfImpFestiveCustom");
    var themeSel = document.getElementById("pdfImpTheme");
    var tplSel = document.getElementById("pdfImpTemplate");
    var customColorEl = document.getElementById("pdfImpCustomColor");

    var formato = (fmtSel && fmtSel.value) || "amanhecer_oficial";
    var stamp = stampSel ? stampSel.value : "EM FOLHETO";
    var festiveVal = festSel ? (festSel.value || "") : "";
    var festiveCustomVal = festTxtEl ? (festTxtEl.value || "").trim().toUpperCase() : "";
    var themeVal = (themeSel && themeSel.value) || "classic";
    var tplVal = (tplSel && tplSel.value) || "classic";
    var customColorVal = (customColorEl && customColorEl.value) || "#c8102e";

    var chosen = _items.filter(function (it) { return it.selected; });
    if (!chosen.length) return;

    chosen.forEach(function (it) {
      var oldN = parsePtNum(it.oldPrice);
      var hasValidPromo = (oldN !== null && oldN > it.priceNum);
      var labelData = {
        store: "",
        festiveSeason: festiveVal,
        festiveCustomText: festiveCustomVal,
        internalCode: it.internalCode || "",
        product: it.product,
        origem: "",
        categoria: "",
        calibre: "",
        unit: "",
        infoExtraTipo: "",
        infoExtraData: "",
        price: it.price,
        oldPrice: hasValidPromo ? fmtPtPrice(oldN) : "",
        promoPrice: "",
        promoMinQty: "",
        promoUnit: "KG",
        isPromoActive: hasValidPromo,
        promoStart: it.promoStart,
        promoEnd: it.promoEnd,
        capacity: it.capacity,
        capacityUnit: it.capacityUnit,
        depositFee: it.depositFee,
        depositFeeSelect: it.depositFee ? "Acresce 0,10 € Volta" : "",
        iva: it.iva,
        ean: it.ean,
        presetSizes: formato,
        formato: formato,
        customWidth: "70",
        customHeight: "40",
        orientation: "horizontal",
        originalPhoto: "",
        processedPhoto: "",
        fotoId: "",
        fotoUrl: "",
        labelTheme: themeVal,
        labelCustomColor: customColorVal,
        labelTemplate: tplVal,
        labelStamp: stamp
      };
      if (typeof printQueue !== "undefined" && Array.isArray(printQueue)) {
        printQueue.push({
          qid: typeof gerarQid === "function" ? gerarQid() : ("pdf_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6)),
          data: labelData,
          copies: 1,
          selected: true,
          addedAt: Date.now()
        });
      }
    });

    if (typeof renderQueue === "function") renderQueue();
    closeModal();
    if (typeof switchToView === "function") {
      switchToView("fila");
    } else {
      document.body.dataset.view = "fila";
    }
    if (typeof toast === "function") {
      toast("📄 " + chosen.length + " etiquetas do PDF adicionadas à Fila de Impressão!", "success", 4200);
    }
  }

  function wireEvents() {
    var input = document.getElementById("pdfAmanhecerInput");
    var openBtns = [
      document.getElementById("importPdfAmanhecerBtn"),
      document.getElementById("importPdfFilaBtn")
    ];
    openBtns.forEach(function (b) {
      if (!b || !input) return;
      b.addEventListener("click", function () {
        input.value = "";
        input.click();
      });
    });

    if (input) {
      input.addEventListener("change", async function () {
        var file = input.files && input.files[0];
        if (!file) return;
        _items = [];
        _onlyMissingBefore = false;
        _searchTerm = "";
        var sInput = document.getElementById("pdfImpSearch");
        if (sInput) sInput.value = "";
        var listEl = document.getElementById("pdfImpList");
        if (listEl) listEl.innerHTML = '<div class="empty-msg">⏳ A ler PDF oficial Amanhecer…</div>';
        openModal();
        try {
          var parsed = await parseAmanhecerPdf(file, function (cur, tot) {
            if (listEl) listEl.innerHTML = '<div class="empty-msg">⏳ A ler página ' + cur + ' de ' + tot + '…</div>';
          });
          if (!parsed.length) {
            if (listEl) listEl.innerHTML = '<div class="empty-msg">⚠️ Não foram encontradas etiquetas neste PDF. Confirme que é a lista oficial de etiquetas Amanhecer.</div>';
            updateSummary();
            return;
          }
          _items = parsed;
          renderList();
        } catch (err) {
          if (listEl) listEl.innerHTML = '<div class="empty-msg">❌ Erro ao ler PDF: ' + esc(err && err.message || err) + '</div>';
          updateSummary();
        }
      });
    }

    var closeBtn = document.getElementById("pdfImpCloseBtn");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    var cancelBtn = document.getElementById("pdfImpCancelBtn");
    if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
    var modal = document.getElementById("pdfImportModal");
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) closeModal();
      });
    }

    var searchEl = document.getElementById("pdfImpSearch");
    if (searchEl) {
      searchEl.addEventListener("input", function () {
        _searchTerm = searchEl.value || "";
        renderList();
      });
    }
    var impFestSel = document.getElementById("pdfImpFestive");
    var impFestTxt = document.getElementById("pdfImpFestiveCustom");
    if (impFestSel && impFestTxt) {
      impFestSel.addEventListener("change", function () {
        impFestTxt.style.display = (impFestSel.value === "custom") ? "" : "none";
      });
    }

    var btnAll = document.getElementById("pdfImpSelectAll");
    if (btnAll) {
      btnAll.addEventListener("click", function () {
        var anyUnselected = _items.some(function (it) { return !it.selected; });
        _items.forEach(function (it) { it.selected = anyUnselected; });
        renderList();
      });
    }

    var btnWarn = document.getElementById("pdfImpFilterWarn");
    if (btnWarn) {
      btnWarn.addEventListener("click", function () {
        _onlyMissingBefore = !_onlyMissingBefore;
        renderList();
      });
    }

    var listEl = document.getElementById("pdfImpList");
    if (listEl) {
      listEl.addEventListener("change", function (e) {
        var cb = e.target.closest(".pdf-row-cb");
        if (cb) {
          var idx = parseInt(cb.dataset.idx, 10);
          if (_items[idx]) {
            _items[idx].selected = cb.checked;
            var row = cb.closest(".pdf-imp-row");
            if (row) row.classList.toggle("is-off", !cb.checked);
            updateSummary();
          }
          return;
        }
        var inp = e.target.closest(".pdf-antes-input");
        if (inp) {
          var idx2 = parseInt(inp.dataset.idx, 10);
          if (_items[idx2]) {
            var val = parsePtNum(inp.value);
            if (val !== null && val > _items[idx2].priceNum) {
              _items[idx2].oldPrice = fmtPtPrice(val);
              _items[idx2].isPromoActive = true;
              _items[idx2].missingBefore = false;
              _items[idx2].invalidBefore = false;
              inp.value = _items[idx2].oldPrice;
              inp.classList.remove("needs-fix");
              var row2 = inp.closest(".pdf-imp-row");
              if (row2) {
                row2.classList.remove("is-warn");
                var wt = row2.querySelector(".pdf-warn-tag");
                if (wt) wt.remove();
              }
            } else if (!inp.value.trim()) {
              _items[idx2].oldPrice = "";
              _items[idx2].isPromoActive = false;
              _items[idx2].missingBefore = true;
              _items[idx2].invalidBefore = false;
            } else {
              _items[idx2].oldPrice = inp.value.trim();
              _items[idx2].isPromoActive = false;
              _items[idx2].invalidBefore = true;
              if (typeof toast === "function") toast('O preço "Antes" deve ser superior ao preço atual (' + _items[idx2].price + ' €).', "warning", 3500);
            }
            updateSummary();
          }
        }
      });
    }

    var confirmBtn = document.getElementById("pdfImpConfirmBtn");
    if (confirmBtn) confirmBtn.addEventListener("click", sendToQueue);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireEvents);
  } else {
    wireEvents();
  }
})();
