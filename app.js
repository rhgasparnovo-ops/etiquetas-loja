"use strict";
/* 0. VIEWPORT */
(function(){ function s(){ try{ document.documentElement.style.setProperty('--vh', (window.innerHeight*0.01)+'px'); }catch(e){} } s(); window.addEventListener('resize', s, {passive:true}); window.addEventListener('orientationchange', function(){ setTimeout(s, 120); }); try{ var ua = navigator.userAgent||''; if(/\bwv\b/.test(ua) || /; wv\)/.test(ua) || window.matchMedia('(display-mode: standalone)').matches || location.protocol === 'file:'){ document.documentElement.classList.add('is-apk'); } }catch(e){} })();

/* 1. TOOLTIP GLOBAL */
(function(){
  if(document.getElementById('globalTooltip')) return;
  var tip = document.createElement('div');
  tip.id = 'globalTooltip';
  tip.className = 'global-tooltip';
  tip.setAttribute('role','tooltip');
  document.body.appendChild(tip);
  var hideTimer = null;
  var _currentTarget = null;

  function position(target){
    if(!target) return;
    var rect = target.getBoundingClientRect();
    tip.style.left = '0px'; tip.style.top = '0px';
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    var vw = window.innerWidth, vh = window.innerHeight;
    var m = 8;
    var top = rect.top - th - m;
    if(top < m) top = rect.bottom + m;
    if(top + th > vh - m) top = Math.max(m, vh - th - m);
    var left = rect.left + (rect.width/2) - (tw/2);
    if(left < m) left = m;
    if(left + tw > vw - m) left = vw - tw - m;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }

  function show(text, target){
    if(!text) return;
    _currentTarget = target;
    tip.textContent = text;
    tip.classList.add('show');
    position(target);
    if(hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(function(){ tip.classList.remove('show'); _currentTarget = null; }, 3200);
  }
  function hide(){
    tip.classList.remove('show');
    _currentTarget = null;
    if(hideTimer){ clearTimeout(hideTimer); hideTimer = null; }
  }

  document.addEventListener('mouseover', function(e){
    try{ var el = e.target && e.target.closest && e.target.closest('[data-tip]'); if(el) show(el.getAttribute('data-tip'), el); }catch(err){}
  }, true);
  document.addEventListener('mouseout', function(e){
    try{ var el = e.target && e.target.closest && e.target.closest('[data-tip]'); if(!el) return; var to = e.relatedTarget; if(to && to.closest && to.closest('[data-tip]') === el) return; hide(); }catch(err){}
  }, true);
  document.addEventListener('touchstart', function(e){
    try{ var el = e.target && e.target.closest && e.target.closest('[data-tip]'); if(el) show(el.getAttribute('data-tip'), el); else hide(); }catch(err){}
  }, {passive:true});
  document.addEventListener('click', function(e){
    try{ var el = e.target && e.target.closest && e.target.closest('[data-tip]'); if(el) show(el.getAttribute('data-tip'), el); }catch(err){}
  });
  document.addEventListener('scroll', hide, {passive:true, capture:true});
  window.addEventListener('resize', function(){ if(_currentTarget) position(_currentTarget); }, {passive:true});
  window.addEventListener('orientationchange', function(){ if(_currentTarget) setTimeout(function(){ position(_currentTarget); }, 100); });
})();

/* 2. CONSTANTES */
const API_URL = 'https://balcao-api.rh-gasparnovo.workers.dev/';
const GOOGLE_CLIENT_ID = '268940510478-ko2qq87rmqsa1vn9qq8uci5aq50ofvvi.apps.googleusercontent.com';
const AUTH_KEY_JWT='balcao_jwt', AUTH_KEY_EXP='balcao_jwt_exp', AUTH_KEY_USER='balcao_jwt_user', AUTH_KEY_LOGOUT='balcao_logged_out';
const SESSION_TTL_SECONDS = 365*24*3600;
const CACHE_KEY = 'balcao_cache_v251';
const CACHE_SCHEMA_VERSION = 20;

const THUMB_GRID_1X  = 200;
const THUMB_GRID_2X  = 320;
const THUMB_GRID_3X  = 480;
const THUMB_MODAL    = 640;
const THUMB_APPLY    = 1200;

const IMG_MAX_SIZE = 900, IMG_QUALITY = 0.86;
const IMG_MAX_SIZE_FALLBACK = 720, IMG_QUALITY_FALLBACK = 0.78;
const IMG_B64_FALLBACK_LIMIT = 2 * 1024 * 1024;

const IMG_LABEL_CANVAS = 1000;

const PRINT_SCALE = ((typeof navigator !== 'undefined' && navigator.deviceMemory && navigator.deviceMemory <= 4) ? 3.5 : 4.5), PDF_QUALITY = 0.99;
const NO_RETRY_FNS = ['enviarEtiquetasEmail','otimizarBancoFruta','apagarTodosProdutos'];
const FILA_BACKUP_KEY = 'balcao_fila_backup_v1';
const SYNC_EAN_KEY = 'balcao_sync_ean';
const THUMB_CACHE_LF_KEY = 'balcao_thumb_cache_v4';

const TIMEOUT_READ_COLD = 45000;
const TIMEOUT_READ_WARM = 25000;
const TIMEOUT_WRITE_COLD = 45000;
const TIMEOUT_WRITE_WARM = 25000;
const TIMEOUT_HEAVY = 90000;

const WRITE_FNS = ['guardarProduto','apagarProduto','apagarTodosProdutos','apagarProdutosLote','guardarProdutosLote','uploadFoto','uploadBancoFruta','substituirFotoBanco','sincronizarBancoFruta','sincronizarBancoIncremental','apagarDuplicados','enviarEtiquetasEmail','repararPartilhas','terminarSessao'];
const HEAVY_FNS = ['repararPartilhas','otimizarBancoFruta','sincronizarBancoFruta'];

const FORMATOS_CONHECIDOS = ['amanhecer','amanhecer_oficial','50x30','80x60','90x45','125x80','frutaPromo125x80','100x70','A6','frutaPromoA6','A5','frutaPromoA5','A4','custom','oferta_70x40','oferta_a6'];

const FORMAT_LABELS = {amanhecer:'⭐ Amanhecer',amanhecer_oficial:'⭐ Amanhecer Oficial (picotado)','50x30':'🏷️ Mini 50×30','80x60':'🆕 6×8','90x45':'🥩 Talho/Padaria 90×45','125x80':'🍎 Suporte 125×80',frutaPromo125x80:'💡 Leve 2+ 125×80','100x70':'🏷️ Cartaz 100×70',A6:'📄 A6',frutaPromoA6:'💡 A6 Leve 2+',A5:'📄 A5',frutaPromoA5:'💡 A5 Leve 2+',A4:'📢 Cartaz A4',custom:'⚙️ Personalizado',oferta_70x40:'🎁 Etiqueta Oferta 70×40',oferta_a6:'🎁 Cartão Oferta A6'};
function fmtLabel(v){ return FORMAT_LABELS[v]||v||'—'; }
function fmtShort(v){ if(!v) return 'Amanhecer Oficial'; if(v==='amanhecer') return 'Amanhecer'; if(v==='amanhecer_oficial') return 'Amanhecer Oficial'; if(v==='oferta_70x40') return '🎁 Oferta 70×40'; if(v==='oferta_a6') return '🎁 Oferta A6'; if(v==='50x30') return 'Mini 50×30'; if(v==='80x60') return '6×8'; if(v==='90x45') return 'Talho 90×45'; if(v==='125x80') return 'Sup.125×80'; if(v==='frutaPromo125x80') return 'Leve2+ 125×80'; if(v==='frutaPromoA6') return 'Leve2+ A6'; if(v==='frutaPromoA5') return 'Leve2+ A5'; if(v==='A4') return 'Cartaz A4'; return v; }
function fmtClass(v){ if(v==='frutaPromo125x80'||v==='frutaPromoA6'||v==='frutaPromoA5') return 'fruit'; if(['80x60','90x45','A6','A5','A4','100x70','125x80'].indexOf(v)>-1) return 'large'; return ''; }
function fmtPillClass(v){
  if(v==='frutaPromo125x80' || v==='frutaPromoA6' || v==='frutaPromoA5') return 'pill-fruit';
  if(v==='amanhecer' || v==='amanhecer_oficial') return 'pill-amanhecer';
  if(['80x60','90x45','A6','A5','A4','100x70','125x80'].indexOf(v)>-1) return 'pill-large';
  return '';
}
function gerarQid(){ return 'q_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8); }

function normIvaClient(v){ if(v===null||v===undefined) return ""; var s=String(v).trim().replace(/[%\s]/g,""); if(!s) return ""; var n=Number(s); if(isFinite(n)&&n>=0&&n<=100) return String(n); return s; }
function getIvaValue(){ var sel=document.getElementById("ivaSelect"); if(!sel) return ""; return normIvaClient(sel.value); }
function getIvaDisplay(){ var v=getIvaValue(); if(!v) return ""; return "IVA INCL. "+v+"%"; }
function updateIvaVisual(){
  var sel=document.getElementById("ivaSelect"), hint=document.getElementById("ivaHint");
  if(sel) sel.classList.toggle('iva-vazio', !sel.value);
  var v=getIvaValue();
  document.querySelectorAll('#ivaQuickPills .iva-pill').forEach(function(b){ b.classList.toggle('active', b.dataset.iva === v); });
  if(hint){
    if(!v){ hint.textContent = "⚠️ Selecione a taxa de IVA"; hint.className = "price-iva-hint iva-empty"; }
    else { hint.textContent = "✓ IVA " + v + "% aplicado"; hint.className = "price-iva-hint iva-ok"; }
  }
}
function setFmtCategory(cat){
  cat = cat || 'prateleira';
  var catTabs = document.getElementById('fmtCatTabs');
  var fmtGrid = document.getElementById('fmtVisualGrid');
  if(catTabs) catTabs.querySelectorAll('.fmt-cat-btn').forEach(function(x){ x.classList.toggle('active', x.dataset.fcat === cat); });
  if(fmtGrid) fmtGrid.querySelectorAll('.fmt-card').forEach(function(c){ c.style.display = (c.dataset.fcat === cat) ? '' : 'none'; });
}
function updateReadyChecklist(){
  var el = document.getElementById('readyChecklist'); if(!el) return;
  var hasName = !!String(($("product")&&$("product").value)||'').trim();
  var hasPrice = parsePrice(($("price")&&$("price").value)||'') !== null;
  var hasIva = !!getIvaValue();
  var fvNow = ($("presetSizes")&&$("presetSizes").value)||'amanhecer_oficial';
  var fmt = fmtShort(fvNow);
  if(isGiftFormat(fvNow)){
    var gTit = String(($("giftTitle")&&$("giftTitle").value)||'').trim();
    el.innerHTML =
      '<span class="rc-pill ok">✓ ' + escapeHTML(fmt) + '</span>' +
      '<span class="rc-pill ok">✓ ' + escapeHTML(gTit || 'Oferta') + '</span>' +
      '<span class="rc-pill ok">✓ Pronta a imprimir</span>';
    return;
  }
  el.innerHTML =
    '<span class="rc-pill ok">✓ ' + escapeHTML(fmt) + '</span>' +
    '<button type="button" class="rc-pill ' + (hasName?'ok':'miss') + '" data-focus-id="product">' + (hasName?'✓ Nome':'⚠️ Falta nome') + '</button>' +
    '<button type="button" class="rc-pill ' + (hasPrice?'ok':'miss') + '" data-focus-id="price">' + (hasPrice?'✓ Preço':'⚠️ Falta preço') + '</button>' +
    '<button type="button" class="rc-pill ' + (hasIva?'ok':'miss') + '" data-focus-id="ivaQuickPills">' + (hasIva?'✓ IVA '+escapeHTML(getIvaValue())+'%':'⚠️ Escolher IVA') + '</button>';
}
function syncVisualControls(){
  var fmt = $("presetSizes") ? $("presetSizes").value : "amanhecer";
  var activeCat = null;
  document.querySelectorAll('#fmtVisualGrid .fmt-card').forEach(function(c){
    var match = c.dataset.fmt === fmt;
    c.classList.toggle('active', match);
    if(match) activeCat = c.dataset.fcat;
  });
  if(activeCat) setFmtCategory(activeCat);
  var st = $("store") ? $("store").value : "GARCIA/PATAIAS";
  document.querySelectorAll('#storeQuickPills .seg-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.store === st); });
  var un = $("capacityUnit") ? $("capacityUnit").value : "peso";
  document.querySelectorAll('#unitQuickPills .seg-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.unit === un); });
  document.querySelectorAll('#labelColorSwatches .c-swatch').forEach(function(b){ b.classList.toggle('active', b.dataset.ltheme === currentLabelTheme); });
  var cc = $("labelCustomColor"); if(cc && currentLabelCustomColor) cc.value = currentLabelCustomColor;
  document.querySelectorAll('#labelTemplateGrid .tpl-card').forEach(function(b){ b.classList.toggle('active', b.dataset.ltpl === currentLabelTemplate); });
  document.querySelectorAll('#labelStampRow .stamp-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.lstamp === currentLabelStamp); });
}
function cleanStampText(s){
  return String(s || '').replace(/[⭐⚡💥🆕🌿🔥🏷️]/g, '').replace(/\uFE0F/g, '').trim().toUpperCase();
}
function applyLabelTheme(cardEl, theme, customColor, template, stamp){
  if(!cardEl) return;
  var t = theme || 'classic';
  if(t === 'classic'){ cardEl.removeAttribute('data-label-theme'); cardEl.style.removeProperty('--accent'); }
  else if(t === 'custom'){ cardEl.setAttribute('data-label-theme', 'custom'); cardEl.style.setProperty('--accent', customColor || '#c8102e'); }
  else { cardEl.setAttribute('data-label-theme', t); cardEl.style.removeProperty('--accent'); }
  var tpl = template || 'classic';
  if(tpl === 'classic') cardEl.removeAttribute('data-label-template');
  else cardEl.setAttribute('data-label-template', tpl);
  var stEl = cardEl.querySelector('.promo-stamp');
  if(stEl){
    var sTxt = cleanStampText(stamp);
    if(sTxt){ stEl.textContent = sTxt; stEl.classList.add('show'); }
    else { stEl.textContent = ''; stEl.classList.remove('show'); }
  }
}

function sanitizePrice(v){
  if(v===null||v===undefined) return "";
  var s = String(v).trim();
  if(!s) return "";
  if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(s)) return "";
  if(/^\d{4}-\d{2}-\d{2}$/.test(s)) return "";
  return s;
}
function sanitizePriceAll(){
  ["price","oldPrice","promoPrice","capacity","promoMinQty","customWidth","customHeight","customDepositInput"].forEach(function(id){
    var el = document.getElementById(id);
    if(!el) return;
    var clean = sanitizePrice(el.value);
    if(clean !== el.value) el.value = clean;
  });
}

let _reauthPromise = null, _currentUser = null, _oauthTokenClient = null, _loginInFlight = false;
function parseJwt(token){ if(!token) return null; try{ var b=String(token).split('.')[1]; if(!b) return null; var s=b.replace(/-/g,'+').replace(/_/g,'/'); var pad=s+'==='.slice((s.length+3)%4); return JSON.parse(decodeURIComponent(atob(pad).split('').map(function(c){ return '%'+('00'+c.charCodeAt(0).toString(16)).slice(-2); }).join(''))); }catch(e){ return null; } }
function getStoredToken(){ try{ var t=localStorage.getItem(AUTH_KEY_JWT); var e=parseInt(localStorage.getItem(AUTH_KEY_EXP)||'0',10); if(!t||!e) return null; if(e-60<=Math.floor(Date.now()/1000)) return null; return t; }catch(e){ return null; } }
function clearStoredToken(){ try{ localStorage.removeItem(AUTH_KEY_JWT); localStorage.removeItem(AUTH_KEY_EXP); localStorage.removeItem(AUTH_KEY_USER); }catch(e){} _currentUser=null; }
function isAuthErrorMsg(msg){ return /Sem credenciais|Sessão inválida|Sessão expirada|Sessão corrompida|Conta revogada|Conta não autorizada/i.test(String(msg||'')); }
function _resetLockLoginBtn(){
  var lb = document.getElementById('lockGoogleLoginBtn');
  if(lb){
    lb.disabled = false;
    var sp = lb.querySelector('span');
    if(sp) sp.textContent = 'Entrar com Google';
  }
}
function _setLockError(msg){
  var el = document.getElementById('lockErrorMsg');
  if(!el) return;
  if(msg){
    el.textContent = msg;
    el.hidden = false;
  } else {
    el.textContent = '';
    el.hidden = true;
  }
}
function atualizarUICredenciais(needLogin){
  var card=document.getElementById('authCard'), t=document.getElementById('authTitle'), s=document.getElementById('authSub'), ic=document.getElementById('authIcon');
  var token=getStoredToken();
  if(token){
    document.body.classList.remove('auth-locked');
    document.documentElement.classList.add('auth-pre-ok');
    _setLockError('');
    _resetLockLoginBtn();
  } else {
    document.documentElement.classList.remove('auth-pre-ok');
    document.body.classList.add('auth-locked');
  }
  if(!card||!t||!s||!ic) return;
  if(token){
    var info=_currentUser||(parseJwt(token)||{});
    card.classList.add('logged','logged-in');
    card.classList.remove('need-login');
    t.textContent=info.name||'Conta Google';
    s.textContent=info.email||'Ativo';
    try{ if(info.email) localStorage.setItem('balcao_last_email', info.email); }catch(e){}
    if(info.picture){
      ic.innerHTML='<img src="'+escapeAttr(info.picture)+'" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.textContent=\'✓\'">';
    } else {
      var ini = String(info.name||info.email||'G').trim().charAt(0).toUpperCase();
      ic.textContent = ini;
    }
  } else {
    card.classList.remove('logged','logged-in');
    card.classList.toggle('need-login', !!needLogin);
    if(needLogin && typeof window.mostrarAvisoSessaoExpirada === 'function'){ window.mostrarAvisoSessaoExpirada(); }
    t.textContent='Sessão';
    s.textContent='Entrar';
    ic.innerHTML='';
  }
}
async function _concluirLoginGoogle(payload){
  if(_loginInFlight) return;
  _loginInFlight = true;
  var btn = document.getElementById('googleLoginBtn');
  if(btn) btn.disabled = true;
  setStatus("A validar conta Google…","loading");
  try{
    var resp = await fetch(API_URL, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({fn:'trocarLoginGoogle',payload:payload})
    });
    var j = await resp.json();
    if(!j.ok) throw new Error(j.error||'Erro no servidor');
    var permToken=j.data.sessionToken, user=j.data.user||{};
    var exp = Math.floor(Date.now()/1000)+SESSION_TTL_SECONDS;
    localStorage.setItem(AUTH_KEY_JWT,permToken);
    localStorage.setItem(AUTH_KEY_EXP,String(exp));
    localStorage.setItem(AUTH_KEY_USER,JSON.stringify(user));
    try{ localStorage.removeItem(AUTH_KEY_LOGOUT); }catch(e){}
    _currentUser=user;
    atualizarUICredenciais(false);
    setStatus("Sessão iniciada","success");
    toast('Sessão iniciada como '+(user.email||user.name||'Google')+'!','success');
    carregarTudo({manual:true});
  }catch(err){
    setStatus("Erro no login","error");
    var errMsg = String((err && err.message) || 'Erro ao iniciar sessão');
    if(/não autorizada|revogada/i.test(errMsg)){
      _setLockError('🚫 ' + errMsg + '. Peça autorização ao administrador da loja.');
    } else {
      _setLockError('⚠️ ' + errMsg);
    }
    toast('Erro no login Google: '+errMsg,'error',5500);
  } finally {
    _loginInFlight = false;
    if(btn) btn.disabled = false;
    _resetLockLoginBtn();
  }
}
window.handleCredentialResponse = async function(response){
  if(!response||!response.credential) return;
  return _concluirLoginGoogle({credential:response.credential});
};
function _garantirOAuthClient(){
  if(!window.google || !google.accounts || !google.accounts.oauth2) return null;
  if(!_oauthTokenClient){
    _oauthTokenClient = google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: 'openid email profile',
      callback: function(tokenResp){
        if(!tokenResp || tokenResp.error){
          _resetLockLoginBtn();
          if(tokenResp && tokenResp.error !== 'access_denied'){
            toast('Login Google cancelado ou indisponível: '+(tokenResp.error_description||tokenResp.error),'warning');
          }
          setStatus("");
          return;
        }
        if(tokenResp.access_token){
          _concluirLoginGoogle({accessToken: tokenResp.access_token});
        }
      },
      error_callback: function(err){
        _resetLockLoginBtn();
        setStatus("");
        if(err && err.type === 'popup_closed') return;
        if(err && err.type === 'popup_failed_to_open'){
          _setLockError('⚠️ O browser bloqueou a janela do Google. Permita pop-ups para este site.');
          toast('O browser bloqueou a janela do Google. Permita pop-ups para este site.','warning',5500);
        }
      }
    });
  }
  return _oauthTokenClient;
}
function recarregarGsiScript(){
  return new Promise(function(resolve){
    if(window.google && google.accounts && google.accounts.oauth2){ resolve(true); return; }
    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client?hl=pt-PT';
    s.async = true;
    s.onload = function(){ resolve(!!(window.google && google.accounts && google.accounts.oauth2)); };
    s.onerror = function(){ resolve(false); };
    document.head.appendChild(s);
  });
}
async function iniciarLoginGoogleReal(){
  if(location.protocol === 'file:'){
    toast('O Login Google só funciona no site HTTPS (https://rhgasparnovo-ops.github.io/etiquetas-loja/).','warning',6500);
    return;
  }
  var btn = document.getElementById('googleLoginBtn');
  if(btn) btn.disabled = true;
  try{
    if(!(window.google && google.accounts && google.accounts.oauth2)){
      setStatus("A carregar Google OAuth…","loading");
      var ok = await recarregarGsiScript();
      if(!ok){
        setStatus("Sem ligação ao Google","error");
        toast('Não foi possível carregar o login da Google. Verifique a internet ou bloqueador de anúncios.','error',5500);
        return;
      }
    }
    var client = _garantirOAuthClient();
    if(!client){
      toast('Serviço Google OAuth indisponível.','error');
      return;
    }
    setStatus("A abrir janela da Google…","loading");
    client.requestAccessToken({ prompt: 'select_account' });
  } finally {
    if(btn && !_loginInFlight) btn.disabled = false;
  }
}
function fazerLogout(){
  var tk = getStoredToken();
  try{ localStorage.setItem(AUTH_KEY_LOGOUT, '1'); }catch(e){}
  if(tk){
    try{
      fetch(API_URL, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({fn:'terminarSessao',payload:{},sessionToken:tk}),
        keepalive:true
      }).catch(function(){});
    }catch(e){}
  }
  clearStoredToken(); atualizarUICredenciais(false);
  try{ if(window.google&&google.accounts&&google.accounts.id) google.accounts.id.disableAutoSelect(); }catch(e){}
  toast('Sessão terminada','info');
  setTimeout(function(){ location.reload(); },350);
}
function tentarReauthSilenciosa(){
  return Promise.resolve(false);
}
window.addEventListener('storage', function(e){
  if(e.key === AUTH_KEY_JWT || e.key === AUTH_KEY_USER){
    try{ var u = localStorage.getItem(AUTH_KEY_USER); _currentUser = u ? JSON.parse(u) : null; }catch(err){ _currentUser = null; }
    atualizarUICredenciais(false);
    if(getStoredToken()) carregarTudo({manual:false});
    else renderDb();
  }
});

const _navButtons = [];
(function(){ document.querySelectorAll('button[data-view]').forEach(function(btn){ _navButtons.push(btn); btn.addEventListener('click', function(){ var v=btn.dataset.view; document.body.dataset.view=v; _navButtons.forEach(function(b){ b.classList.toggle('active', b.dataset.view===v); }); window.scrollTo({top:0,behavior:'smooth'}); if(v==='editor'){ setTimeout(function(){ try{ updateCardUnsafe(); fitPreviewCard(); }catch(e){} },40); setTimeout(function(){ try{ updateCardUnsafe(); fitPreviewCard(); }catch(e){} },180); } }); }) })();

(function(){ try{ var isSecure = location.protocol==='https:'||location.hostname==='localhost'; if('serviceWorker' in navigator && isSecure){ navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(function(){}); } }catch(e){} })();

function isMobile(){ return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||window.innerWidth<=900; }
function ensureArray(v){ return Array.isArray(v)?v:(v?[v]:[]); }
function gerarUUID(){ if(self.crypto&&crypto.randomUUID) return crypto.randomUUID(); return 'id_'+Date.now()+'_'+Math.random().toString(36).slice(2,10); }
function escapeHTML(s){ return String(s||"").replace(/[&<>"']/g,function(m){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]; }); }
function escapeAttr(s){ return escapeHTML(s); }

/* ═══════════════════════════════════════════════════════════════
   ⚡ THUMBNAILS — CDN PRIMEIRO
   ═══════════════════════════════════════════════════════════════ */

function _candidatosThumb(fotoId, size){
  if(!fotoId) return [];
  var s = Math.max(120, Math.min(1600, parseInt(size,10) || THUMB_GRID_2X));
  // Usar -rw (WebP transparente) primeiro para preservar 100% do fundo transparente sem ficar preto!
  return [
    'https://lh3.googleusercontent.com/d/' + fotoId + '=w' + s + '-rw',
    'https://lh3.googleusercontent.com/d/' + fotoId + '=w' + s,
    'https://lh3.googleusercontent.com/d/' + fotoId + '=w' + s + '-h' + s + '-p-k-nu-rw',
    'https://drive.google.com/thumbnail?id=' + fotoId + '&sz=w' + s
  ];
}

function thumbUrl(id, size){ var c = _candidatosThumb(id, size); return c.length ? c[0] : ''; }
function thumbUrlApply(id){
  if(!id) return '';
  return 'https://lh3.googleusercontent.com/d/' + id + '=w' + THUMB_APPLY + '-rw';
}

var _thumbMemCache = Object.create(null);
var _thumbSaveTimer = null;
var _thumbPending = Object.create(null);

async function _getThumbFromCache(fotoId, size){
  if(!fotoId) return null;
  var k = fotoId + '_' + size;
  if(_thumbMemCache[k]) return _thumbMemCache[k];
  try{
    var c = await localforage.getItem(THUMB_CACHE_LF_KEY);
    if(c && c[k]){
      var cached = c[k];
      if(cached.indexOf('data:') === 0){
        _thumbMemCache[k] = cached;
        return cached;
      }
      var ok = await _testarUrlImagem(cached, 2000);
      if(ok){
        _thumbMemCache[k] = cached;
        return cached;
      } else {
        delete c[k];
        try { await localforage.setItem(THUMB_CACHE_LF_KEY, c); } catch(e){}
      }
    }
  }catch(e){}
  return null;
}

async function _setThumbInCache(fotoId, size, dataUrl){
  if(!fotoId || !dataUrl) return;
  var k = fotoId + '_' + size;
  _thumbMemCache[k] = dataUrl;
  if(_thumbSaveTimer) clearTimeout(_thumbSaveTimer);
  _thumbSaveTimer = setTimeout(async function(){
    try{
      var c = await localforage.getItem(THUMB_CACHE_LF_KEY) || {};
      c[k] = dataUrl;
      var keys = Object.keys(c);
      if(keys.length > 400){ keys.slice(0, 150).forEach(function(x){ delete c[x]; }); }
      await localforage.setItem(THUMB_CACHE_LF_KEY, c);
    }catch(e){}
  }, 400);
}

async function _resolveThumbUrl(fotoId, size){
  if(!fotoId) return null;
  var k = fotoId + '_' + size;

  var cached = await _getThumbFromCache(fotoId, size);
  if(cached) return cached;

  if(_thumbPending[k]) return _thumbPending[k];

  var promise = (async function(){
    var candidatos = _candidatosThumb(fotoId, size);

    for(var i = 0; i < candidatos.length; i++){
      var ok = await _testarUrlImagem(candidatos[i], 3500);
      if(ok){
        await _setThumbInCache(fotoId, size, candidatos[i]);
        return candidatos[i];
      }
    }

    try{
      var r = await api('obterFotoThumb', { fotoId: fotoId, size: size });
      if(r && r.base64){
        await _setThumbInCache(fotoId, size, r.base64);
        return r.base64;
      }
    }catch(e){}

    return null;
  })();

  _thumbPending[k] = promise;
  try{ return await promise; }
  finally{ delete _thumbPending[k]; }
}

function _testarUrlImagem(url, timeoutMs){
  return new Promise(function(resolve){
    var done = false;
    var img = new Image();
    img.decoding = 'async';
    var tid = setTimeout(function(){
      if(done) return; done = true;
      img.onload = null; img.onerror = null;
      try{ img.src = ''; }catch(e){}
      resolve(false);
    }, Math.min(timeoutMs || 3500, 3500));
    img.onload = function(){
      if(done) return; done = true;
      clearTimeout(tid);
      resolve(img.naturalWidth > 4 && img.naturalHeight > 4);
    };
    img.onerror = function(){
      if(done) return; done = true;
      clearTimeout(tid);
      resolve(false);
    };
    try{ img.src = url; }
    catch(e){ clearTimeout(tid); done = true; resolve(false); }
  });
}

async function _aplicarThumb(img, fotoId, size){
  if(!img || !fotoId) return;
  var fallbackUrl = img.getAttribute('data-fallback') || '';

  var url = await _resolveThumbUrl(fotoId, size);
  if(url){
    if(url.indexOf('data:') === 0){
      img.src = url;
      img.classList.add('loaded');
      return;
    }
    await new Promise(function(resolve){
      var done = false;
      function finish(){ if(done) return; done = true; resolve(); }
      img.addEventListener('load', function(){ img.classList.add('loaded'); finish(); }, {once:true});
      img.addEventListener('error', function(){
        if(fallbackUrl && img.src !== fallbackUrl){ img.src = fallbackUrl; }
        else { img.src = _BF_PLACEHOLDER; }
        img.classList.add('loaded');
        finish();
      }, {once:true});
      setTimeout(finish, 8000);
      img.src = url;
    });
    return;
  }

  if(fallbackUrl) img.src = fallbackUrl;
  else img.src = _BF_PLACEHOLDER;
  img.classList.add('loaded');
}

var _bfObserver = null, _bfObserverInit = false;
function _setupBfObserver(){
  if(_bfObserverInit) return;
  _bfObserverInit = true;
  if(!('IntersectionObserver' in window)) return;
  _bfObserver = new IntersectionObserver(function(entries){
    for(var i = 0; i < entries.length; i++){
      var entry = entries[i];
      if(!entry.isIntersecting) continue;
      var img = entry.target;
      var fotoId = img.getAttribute('data-fotoid');
      var size = parseInt(img.getAttribute('data-size') || THUMB_GRID_2X, 10);
      if(fotoId) _aplicarThumb(img, fotoId, size);
      try{ _bfObserver.unobserve(img); }catch(e){}
    }
  }, {rootMargin: '900px 0px', threshold: 0.01});
}

async function _prefetchThumbs(fotoIds, size, concurrency){
  size = size || THUMB_GRID_2X;
  concurrency = Math.max(1, Math.min(8, concurrency || 6));
  var queue = fotoIds.slice().filter(Boolean);
  async function worker(){
    while(queue.length){
      var id = queue.shift();
      if(!id) continue;
      try{ await _resolveThumbUrl(id, size); }catch(e){}
    }
  }
  var workers = [];
  for(var i = 0; i < concurrency; i++) workers.push(worker());
  await Promise.all(workers);
}

function extrairFotoIdDoUrl(url){ if(!url||url.indexOf('http')!==0) return ''; var m=String(url).match(/\/d\/([^=\/?#]+)/); if(m) return m[1]; m=String(url).match(/[?&]id=([^&=]+)/); return m?m[1]:''; }
function formatDatePT(iso){ var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso||'')); if(!m) return ""; return m[3]+"/"+m[2]+"/"+m[1]; }
function getInfoExtraText(){
  var tipo = document.getElementById("infoExtraTipo").value;
  if(!tipo) return "";
  if(tipo==="consumir"){ var d=document.getElementById("infoExtraData").value; return "CONSUMIR DE PREFERÊNCIA ANTES DE "+(d?formatDatePT(d):"__/__/____"); }
  if(tipo==="danificado") return "ARTIGO COM EMBALAGEM DANIFICADA";
  if(tipo==="validade"){ var d2=document.getElementById("infoExtraData").value; return "APROXIMAÇÃO PRAZO DE VALIDADE "+(d2?formatDatePT(d2):"__/__/____"); }
  if(tipo==="expirada"){ var d3=document.getElementById("infoExtraData").value; return "VALIDADE EXPIRADA — CONSUMIR DE PREFERÊNCIA ANTES DE "+(d3?formatDatePT(d3):"__/__/____"); }
  return "";
}
function infoExtraRequerData(t){ return t==="consumir"||t==="validade"||t==="expirada"; }
function updateInfoExtraVisibility(){
  var el=document.getElementById("infoExtraTipo"); if(!el) return;
  var t=el.value;
  var df=document.getElementById("infoExtraDataField");
  var inp=document.getElementById("infoExtraData");
  var nd=infoExtraRequerData(t);
  if(df) df.style.display=nd?"flex":"none";
  if(inp){
    inp.required = nd;
    if(!nd) inp.classList.remove("input-error");
  }
}
function normalizarProdutoParaFila(p){
  if(!p) return p;
  var o = Object.assign({},p);
  o._id = o._id||"";
  o.presetSizes = o.presetSizes||o.formato||"amanhecer";
  o.product = o.product||o.nome||"";
  o.internalCode = o.internalCode||o.codigo||"";
  o.price = sanitizePrice(o.price||o.preco||"");
  o.oldPrice = sanitizePrice(o.oldPrice||"");
  o.promoPrice = sanitizePrice(o.promoPrice||"");
  o.capacity = sanitizePrice(o.capacity||o.capacidade||"");
  o.capacityUnit = o.capacityUnit||o.unidade||"peso";
  o.customWidth = sanitizePrice(o.customWidth)||"70";
  o.customHeight = sanitizePrice(o.customHeight)||"38";
  o.originalPhoto = o.originalPhoto||o.fotoUrl||"";
  o.processedPhoto = o.processedPhoto||o.fotoUrl||"";
  o.iva = (o.iva!==undefined&&o.iva!==null)?String(o.iva).trim():"";
  o.novaEtiqueta = (o.novaEtiqueta===true||o.novaEtiqueta==='true'||o.novaEtiqueta==='TRUE');
  return o;
}

const TOAST_ICONS = {success:"✓",error:"✕",warning:"!",info:"i"};
var _lastToastMsg="",_lastToastTime=0;
function toast(msg,type,duration){
  if(!msg) return;
  type=(type||"info").toLowerCase();
  var now=Date.now();
  if(msg===_lastToastMsg && (now-_lastToastTime)<3000) return;
  _lastToastMsg=msg; _lastToastTime=now;
  duration = duration||(type==="error"?5500:type==="warning"?4200:3000);
  var c=document.getElementById("toastContainer"); if(!c) return;
  while(c.children.length >= 3){ c.removeChild(c.firstChild); }
  var el=document.createElement("div");
  el.className="toast "+type;
  el.innerHTML='<span class="toast-icon">'+(TOAST_ICONS[type]||"•")+'</span><span class="toast-body"></span><button type="button" class="toast-close" aria-label="Fechar">✕</button>';
  el.querySelector(".toast-body").textContent=msg;
  var dismissed=false;
  function d(){ if(dismissed) return; dismissed=true; el.classList.remove("show"); setTimeout(function(){ if(el.parentNode) el.remove(); },260); }
  el.querySelector(".toast-close").addEventListener("click",d);
  c.appendChild(el); requestAnimationFrame(function(){ el.classList.add("show"); }); setTimeout(d,duration);
}
var _globalStatusTimer=null;
function setGlobalStatus(msg,type,opts){
  var el=document.getElementById("globalStatus"); if(!el) return;
  opts=opts||{};
  if(_globalStatusTimer){ clearTimeout(_globalStatusTimer); _globalStatusTimer=null; }
  if(!msg){ el.classList.remove("show"); return; }
  type=type||"info";
  var txt=el.querySelector(".gs-text"); if(txt) txt.textContent=msg;
  el.setAttribute("data-type",type); el.classList.add("show");
  if(type==="loading") return;
  var dur = opts.duration||(type==="error"?6500:type==="warning"?5000:3400);
  _globalStatusTimer = setTimeout(function(){ el.classList.remove("show"); _globalStatusTimer=null; },dur);
}
var _statusTimer=null,_statusLast={key:'',t:0};
function setStatus(msg,type,opts){
  var now=Date.now(); var key=String(msg||'')+'|'+String(type||'');
  if(key===_statusLast.key && (now-_statusLast.t)<1800) return;
  _statusLast={key:key,t:now};
  var el=document.getElementById("appStatus");
  var onEditor = (document.body.dataset.view==='editor');
  if(_statusTimer){ clearTimeout(_statusTimer); _statusTimer=null; }
  if(!msg){ if(el){ el.textContent=""; el.classList.remove("show"); el.removeAttribute("data-type"); } setGlobalStatus("",""); return; }
  type=type||"info";
  if(onEditor && el){
    el.textContent=msg; el.setAttribute("data-type",type); el.classList.add("show");
    if(type==="success"||type==="info"){ _statusTimer=setTimeout(function(){ if(el.textContent===msg){ el.classList.remove("show"); el.removeAttribute("data-type"); } },(opts&&opts.duration)||3200); }
    setGlobalStatus("","");
  } else { if(el){ el.textContent=""; el.classList.remove("show"); } setGlobalStatus(msg,type,opts); }
}
var _confirmCloseFn = null;
function confirmDialog(msg, title){
  return new Promise(function(resolve){
    var ov=document.getElementById('confirmOverlay');
    var tEl=document.getElementById('confirmTitle');
    if(tEl){
      if(title){ tEl.textContent=title; tEl.style.display='block'; }
      else { tEl.textContent=''; tEl.style.display='none'; }
    }
    document.getElementById('confirmMsg').textContent=msg;
    ov.classList.add('show');
    function c(r){
      ov.classList.remove('show');
      document.getElementById('confirmYes').onclick=null;
      document.getElementById('confirmNo').onclick=null;
      ov.onclick=null;
      _confirmCloseFn=null;
      resolve(r);
    }
    _confirmCloseFn = function(){ c(false); };
    document.getElementById('confirmYes').onclick=function(){ c(true); };
    document.getElementById('confirmNo').onclick=function(){ c(false); };
    ov.onclick=function(e){ if(e.target===ov) c(false); };
  });
}
var _choiceCloseFn = null;
function choiceDialog(msg,title){
  return new Promise(function(resolve){
    var ov=document.getElementById('choiceModal');
    document.getElementById('choiceMsg').textContent=msg;
    if(title) document.getElementById('choiceTitle').textContent=title;
    ov.classList.add('show');
    function c(r){
      ov.classList.remove('show');
      document.getElementById('choiceUpdate').onclick=null;
      document.getElementById('choiceNew').onclick=null;
      document.getElementById('choiceCancel').onclick=null;
      ov.onclick=null;
      _choiceCloseFn=null;
      resolve(r);
    }
    _choiceCloseFn = function(){ c('cancel'); };
    document.getElementById('choiceUpdate').onclick=function(){ c('update'); };
    document.getElementById('choiceNew').onclick=function(){ c('new'); };
    document.getElementById('choiceCancel').onclick=function(){ c('cancel'); };
    ov.onclick=function(e){ if(e.target===ov) c('cancel'); };
  });
}
function pedirNomeTipoArtigo(v0){
  return new Promise(function(resolve){
    var modal=document.getElementById("saveBancoModal"), input=document.getElementById("saveBancoName"), boxTipo=document.getElementById("saveBancoTipo"), hintEl=document.getElementById("saveBancoTipoHint"), confirmBtn=document.getElementById("saveBancoConfirm");
    input.value=String(v0||"").toUpperCase();
    var tipoSel=null;
    function at(){
      boxTipo.querySelectorAll("button").forEach(function(b){ b.classList.toggle("active", b.dataset.tipo===tipoSel); });
      var nOk=(input.value||"").trim().length>0, tOk=(tipoSel==="fruta"||tipoSel==="legume"||tipoSel==="outro");
      confirmBtn.disabled=!(nOk&&tOk);
      if(hintEl){ if(!tOk){ hintEl.textContent="⚠️ Escolha obrigatória: Fruta, Legume ou Outro Produto"; hintEl.removeAttribute("data-ok"); } else { hintEl.textContent="📁 Guardar em: "+(tipoSel==="legume"?"Banco de Legumes":(tipoSel==="outro"?"Banco de Outros Produtos":"Banco de Frutas")); hintEl.setAttribute("data-ok","1"); } }
    }
    boxTipo.querySelectorAll("button").forEach(function(b){ b.onclick=function(){ tipoSel=b.dataset.tipo; at(); }; });
    input.oninput=at; at(); modal.classList.add("show");
    setTimeout(function(){ if(input.value.trim()){ input.focus(); input.select(); } },60);
    function fechar(r){ modal.classList.remove("show"); confirmBtn.onclick=null; document.getElementById("saveBancoCancel").onclick=null; input.onkeydown=null; input.oninput=null; modal.onclick=null; boxTipo.querySelectorAll("button").forEach(function(b){ b.onclick=null; }); resolve(r); }
    confirmBtn.onclick=function(){ var v=(input.value||"").trim().toUpperCase(); if(!v){ toast("Escreva um nome.","warning"); return; } if(tipoSel!=="fruta"&&tipoSel!=="legume"&&tipoSel!=="outro"){ toast("Escolha Fruta, Legume ou Outro Produto.","warning"); return; } fechar({nome:v,tipo:tipoSel}); };
    document.getElementById("saveBancoCancel").onclick=function(){ fechar(null); };
    input.onkeydown=function(e){ if(e.key==="Enter"){ e.preventDefault(); if(!confirmBtn.disabled) confirmBtn.click(); } if(e.key==="Escape"){ e.preventDefault(); fechar(null); } };
    modal.onclick=function(e){ if(e.target===modal) fechar(null); };
  });
}
function pedirEmail(){
  return new Promise(function(resolve){
    var modal=document.getElementById("emailModal"), inpTo=document.getElementById("emailDestino"), inpSub=document.getElementById("emailAssunto"), inpBody=document.getElementById("emailCorpo");
    var fechado=false;
    try{ inpTo.value=localStorage.getItem('balcao_email_destino')||''; inpSub.value=localStorage.getItem('balcao_email_assunto')||'Etiquetas'; inpBody.value=localStorage.getItem('balcao_email_corpo')||'Segue em anexo o PDF.'; }catch(e){}
    modal.classList.add("show"); setTimeout(function(){ inpTo.focus(); },50);
    function fechar(r){ if(fechado) return; fechado=true; modal.classList.remove("show"); document.getElementById("emailCancel").onclick=null; document.getElementById("emailConfirm").onclick=null; modal.onclick=null; inpTo.onkeydown=null; resolve(r); }
    document.getElementById("emailCancel").onclick=function(){ fechar(null); };
    document.getElementById("emailConfirm").onclick=function(){
      var raw=(inpTo.value||"").trim();
      var emails=raw.split(/[;,]+/).map(function(x){ return x.trim(); }).filter(Boolean);
      var reEmail=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if(!emails.length || !emails.every(function(x){ return reEmail.test(x); })){
        toast("Introduza um endereço de email válido (ex.: loja@exemplo.pt).","warning");
        inpTo.focus();
        return;
      }
      var dest=emails.join(", ");
      var sub=(inpSub.value||"Etiquetas de Preços").trim(), body=(inpBody.value||"Segue em anexo o PDF com as etiquetas.").trim();
      try{ localStorage.setItem('balcao_email_destino',dest); localStorage.setItem('balcao_email_assunto',sub); localStorage.setItem('balcao_email_corpo',body); }catch(e){}
      fechar({destino:dest,assunto:sub,corpo:body});
    };
    inpTo.onkeydown=function(e){ if(e.key==="Enter"){ e.preventDefault(); document.getElementById("emailConfirm").click(); } };
    modal.onclick=function(e){ if(e.target===modal) fechar(null); };
  });
}

function compressSmart(dataUrl,maxSize,quality){
  maxSize=maxSize||IMG_MAX_SIZE; quality=quality||IMG_QUALITY;
  return new Promise(function(resolve){
    var img=new Image(); img.crossOrigin="anonymous";
    img.onload=function(){
      try{
        var w=img.width, h=img.height;
        if(w>maxSize||h>maxSize){ if(w>h){ h=Math.round(h*maxSize/w); w=maxSize; } else { w=Math.round(w*maxSize/h); h=maxSize; } }
        var c=document.createElement('canvas'); c.width=w; c.height=h;
        var ctx=c.getContext('2d'); ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';
        var temTransparencia=false;
        try{ var tmp=document.createElement('canvas'); tmp.width=Math.min(w,80); tmp.height=Math.min(h,80); var tc=tmp.getContext('2d'); tc.drawImage(img,0,0,tmp.width,tmp.height); var px=tc.getImageData(0,0,tmp.width,tmp.height).data; for(var i=3;i<px.length;i+=4){ if(px[i]<250){ temTransparencia=true; break; } } }catch(e){}
        if(temTransparencia){ ctx.clearRect(0,0,w,h); ctx.drawImage(img,0,0,w,h); var out=c.toDataURL('image/webp',quality); if(out.indexOf('image/webp')===-1) out=c.toDataURL('image/png'); resolve(out); }
        else { ctx.fillStyle='#fff'; ctx.fillRect(0,0,w,h); ctx.drawImage(img,0,0,w,h); resolve(c.toDataURL('image/jpeg',quality)); }
      }catch(e){ resolve(dataUrl); }
    };
    img.onerror=function(){ resolve(dataUrl); };
    img.src=dataUrl;
  });
}

function stripWhiteBgEdgeFlood_(canvas, ctx, rx, ry, rw, rh){
  try{
    var id = ctx.getImageData(rx, ry, rw, rh);
    var d = id.data;
    var w = rw, h = rh;
    // Verifica se os cantos são fundo branco/quase branco (se já for transparente, não mexe)
    var corners = [0, (w-1)*4, ((h-1)*w)*4, ((h-1)*w+(w-1))*4];
    var transparentCorners = 0, whiteCorners = 0;
    for(var ci = 0; ci < corners.length; ci++){
      var o = corners[ci];
      if(d[o+3] < 200){ transparentCorners++; continue; }
      var r = d[o], g = d[o+1], b = d[o+2];
      var mn = Math.min(r, g, b), mx = Math.max(r, g, b);
      if(mn >= 220 && (mx - mn) <= 30) whiteCorners++;
    }
    if(transparentCorners >= 2 || whiteCorners < 2) return false;

    var tol = 24, soft = 66;
    var vis = new Uint8Array(w * h);
    var q = new Int32Array(w * h);
    var qh = 0, qt = 0;
    function isBg(idx){
      var o = idx * 4;
      if(d[o+3] === 0) return true;
      var r = d[o], g = d[o+1], b = d[o+2];
      var mn = Math.min(r, g, b), mx = Math.max(r, g, b);
      return (255 - mn) < soft && (mx - mn) <= 34;
    }
    function enq(x, y){
      if(x < 0 || y < 0 || x >= w || y >= h) return;
      var idx = y * w + x;
      if(!vis[idx] && isBg(idx)){ vis[idx] = 1; q[qt++] = idx; }
    }
    for(var x = 0; x < w; x++){ enq(x, 0); enq(x, h - 1); }
    for(var y = 0; y < h; y++){ enq(0, y); enq(w - 1, y); }

    while(qh < qt){
      var cur = q[qh++];
      var cx = cur % w, cy = (cur - cx) / w;
      var o = cur * 4;
      var mn = Math.min(d[o], d[o+1], d[o+2]);
      var dist = 255 - mn;
      if(dist < tol){ d[o+3] = 0; }
      else if(dist < soft){ d[o+3] = Math.round(d[o+3] * (dist - tol) / (soft - tol)); }
      if(dist < soft - 10){
        enq(cx + 1, cy); enq(cx - 1, cy); enq(cx, cy + 1); enq(cx, cy - 1);
      }
    }
    ctx.putImageData(id, rx, ry);
    return true;
  }catch(e){ return false; }
}

function normalizeImageForLabel(dataUrl){
  if(!dataUrl || String(dataUrl).indexOf('data:image') !== 0) return Promise.resolve(dataUrl);
  return new Promise(function(resolve){
    var img = new Image(); img.crossOrigin = "anonymous";
    img.onload = function(){
      try{
        var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
        if(!iw || !ih) return resolve(dataUrl);
        var size = IMG_LABEL_CANVAS;
        var scale = Math.min(size / iw, size / ih);
        var nw = Math.max(1, Math.round(iw * scale));
        var nh = Math.max(1, Math.round(ih * scale));
        var ox = Math.round((size - nw) / 2);
        var oy = Math.round((size - nh) / 2);
        var c = document.createElement('canvas');
        c.width = size; c.height = size;
        var ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(img, ox, oy, nw, nh);
        // Remove fundo branco exterior com flood-fill sem perder qualidade nem tocar em brancos interiores
        stripWhiteBgEdgeFlood_(c, ctx, ox, oy, nw, nh);
        var outWebp = c.toDataURL('image/webp', 0.96);
        if(outWebp.indexOf('image/webp') === -1) outWebp = c.toDataURL('image/png');
        resolve(outWebp);
      }catch(e){ resolve(dataUrl); }
    };
    img.onerror = function(){ resolve(dataUrl); };
    img.src = dataUrl;
  });
}
async function normalizeUrlForLabel(url){
  if(!url) return url;
  if(String(url).indexOf('data:image') === 0) return normalizeImageForLabel(url);
  try{
    var ctrl = new AbortController();
    var tid = setTimeout(function(){ try{ ctrl.abort(); }catch(e){} }, 12000);
    var resp = await fetch(url, { mode:'cors', cache:'force-cache', signal: ctrl.signal });
    clearTimeout(tid);
    if(resp.ok){
      var blob = await resp.blob();
      var du = await new Promise(function(res,rej){
        var r = new FileReader();
        r.onloadend = function(){ res(r.result); };
        r.onerror = rej;
        r.readAsDataURL(blob);
      });
      return await normalizeImageForLabel(du);
    }
  }catch(e){}
  try{
    var b64 = await _fotoViaBackend(url);
    if(b64 && b64.indexOf('data:image') === 0) return await normalizeImageForLabel(b64);
  }catch(e2){}
  return url;
}

var _photoToken=0;
function removeBackgroundSimple(dataUrl,cb){
  var token=++_photoToken;
  var img=new Image(); img.crossOrigin="anonymous";
  img.onload=function(){
    try{
      var cv=document.createElement("canvas"); cv.width=img.naturalWidth||img.width; cv.height=img.naturalHeight||img.height;
      var ctx=cv.getContext("2d",{willReadFrequently:true}); ctx.drawImage(img,0,0);
      var iData=ctx.getImageData(0,0,cv.width,cv.height), d=iData.data;
      var corners=[0,(cv.width-1)*4,((cv.height-1)*cv.width)*4,((cv.height-1)*cv.width+(cv.width-1))*4];
      var br=0,bg=0,bb=0; corners.forEach(function(i){ br+=d[i]; bg+=d[i+1]; bb+=d[i+2]; });
      br=Math.round(br/4); bg=Math.round(bg/4); bb=Math.round(bb/4);
      var tol=48;
      for(var i=0;i<d.length;i+=4){ var r=d[i],g=d[i+1],b=d[i+2]; var dist=Math.sqrt((r-br)*(r-br)+(g-bg)*(g-bg)+(b-bb)*(b-bb)); if(dist<tol||(r>240&&g>240&&b>240)) d[i+3]=0; else if(dist<tol+15) d[i+3]=Math.round(d[i+3]*((dist-tol)/15)); }
      ctx.putImageData(iData,0,0);
      if(token===_photoToken) cb(cv.toDataURL("image/png"));
    }catch(e){ if(token===_photoToken) cb(dataUrl); }
  };
  img.onerror=function(){ if(token===_photoToken) cb(dataUrl); };
  img.src=dataUrl;
}
async function removeBackgroundSmart(dataUrl){
  try{
    setGlobalStatus("A remover fundo automaticamente…","loading");
    var mod = await Promise.race([
      import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm'),
      new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('timeout')); }, 10000); })
    ]);
    var blob = await Promise.race([
      mod.removeBackground(dataUrl,{output:{format:'image/png'}}),
      new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('timeout')); }, 15000); })
    ]);
    setGlobalStatus("","");
    return new Promise(function(resolve){ var r=new FileReader(); r.onloadend=function(){ resolve(r.result); }; r.readAsDataURL(blob); });
  }catch(e){
    setGlobalStatus("","");
    return new Promise(function(resolve){ removeBackgroundSimple(dataUrl,resolve); });
  }
}

var _printImgCache = {};
var _printImgCacheKeys = [];
const _PRINT_IMG_CACHE_MAX = 80;

function _printImgCacheSet(url, dataUrl){
  if(!url || !dataUrl) return;
  if(_printImgCache[url] === undefined){
    _printImgCacheKeys.push(url);
    if(_printImgCacheKeys.length > _PRINT_IMG_CACHE_MAX){
      var old = _printImgCacheKeys.shift();
      try{ delete _printImgCache[old]; }catch(e){}
    }
  }
  _printImgCache[url] = dataUrl;
}

async function _fotoViaBackend(url){
  var fotoId = extrairFotoIdDoUrl(url);
  if(!fotoId) return null;
  try{
    var r = await api('obterFotoBase64', { fotoId: fotoId });
    if(r && r.base64 && String(r.base64).indexOf('data:') === 0){ return r.base64; }
  }catch(e){}
  return null;
}

async function _urlToDataUrl(url){
  if(!url) return '';
  if(String(url).indexOf('data:') === 0) return url;
  if(_printImgCache[url]) return _printImgCache[url];

  // 1. Tentar cache local instantânea de thumbnails (zero espera de rede)
  var fid = extrairFotoIdDoUrl(url);
  if(fid){
    try{
      var cLocal = await _getThumbFromCache(fid, THUMB_GRID_2X);
      if(cLocal && cLocal.indexOf('data:') === 0){ _printImgCacheSet(url, cLocal); return cLocal; }
    }catch(e){}
  }

  // 2. Tentar fetch direto rápido (CDN Google lh3) antes do backend Apps Script
  try{
    var ctrl = new AbortController();
    var tid = setTimeout(function(){ try{ ctrl.abort(); }catch(e){} }, 5000);
    var r = await fetch(url, { mode:'cors', cache:'force-cache', credentials:'omit', signal: ctrl.signal });
    clearTimeout(tid);
    if(r.ok){
      var b = await r.blob();
      if(b && b.size > 0){
        var du = await new Promise(function(res,rej){
          var fr = new FileReader();
          fr.onloadend = function(){ res(fr.result); };
          fr.onerror = rej;
          fr.readAsDataURL(b);
        });
        if(du && du.indexOf('data:') === 0){ _printImgCacheSet(url, du); return du; }
      }
    }
  }catch(e){}

  // 3. Fallback via backend Apps Script (quando CORS bloqueia)
  var backendB64 = await _fotoViaBackend(url);
  if(backendB64){ _printImgCacheSet(url, backendB64); return backendB64; }

  try{
    var du3 = await new Promise(function(res,rej){
      var img = new Image();
      img.crossOrigin = 'anonymous';
      var to = setTimeout(function(){ rej(new Error('timeout')); }, 10000);
      img.onload = function(){
        clearTimeout(to);
        try{
          var c = document.createElement('canvas');
          c.width = img.naturalWidth || img.width;
          c.height = img.naturalHeight || img.height;
          if(!c.width || !c.height) return rej(new Error('empty'));
          var ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0);
          res(c.toDataURL('image/jpeg', 0.92));
        }catch(err){ rej(err); }
      };
      img.onerror = function(){ clearTimeout(to); rej(new Error('img error')); };
      img.src = url;
    });
    if(du3 && du3.indexOf('data:') === 0){ _printImgCacheSet(url, du3); return du3; }
  }catch(e2){}

  return url;
}

function _waitImageReady(img){
  if(!img) return Promise.resolve();
  if(img.complete && img.naturalWidth > 0){
    if(typeof img.decode === 'function'){ return img.decode().catch(function(){}); }
    return Promise.resolve();
  }
  return new Promise(function(res){
    var done = false;
    function finish(){
      if(done) return; done = true;
      if(typeof img.decode === 'function'){ img.decode().then(function(){ res(); }).catch(function(){ res(); }); }
      else { res(); }
    }
    img.addEventListener('load', finish, {once:true});
    img.addEventListener('error', finish, {once:true});
    setTimeout(finish, 4000);
  });
}

async function _preloadPrintImages(container){
  if(!container) return;
  var imgs = Array.from(container.querySelectorAll('img'));
  if(!imgs.length) return;

  var groups = new Map();
  imgs.forEach(function(img){
    var src = img.getAttribute('src') || '';
    if(!src) return;
    if(!groups.has(src)) groups.set(src, []);
    groups.get(src).push(img);
  });

  var tasks = [];
  groups.forEach(function(group, src){
    tasks.push((async function(){
      if(src.indexOf('data:') === 0 || src.indexOf('http') !== 0){
        await Promise.all(group.map(_waitImageReady));
        return;
      }
      var allLoaded = group.every(function(im){ return im.complete && im.naturalWidth > 0; });
      if(allLoaded){ await Promise.all(group.map(_waitImageReady)); return; }
      var du = await _urlToDataUrl(src);
      if(du && du !== src && du.indexOf('data:') === 0){
        await Promise.all(group.map(function(im){
          return new Promise(function(res){
            var done = false;
            function finish(){ if(done) return; done = true; res(); }
            im.addEventListener('load', finish, {once:true});
            im.addEventListener('error', finish, {once:true});
            setTimeout(finish, 4000);
            im.src = du;
          });
        }));
      } else { await Promise.all(group.map(_waitImageReady)); }
    })());
  });

  await Promise.all(tasks);
}

var _apiWarm = false;
var _lastApiTime = 0;
const _apiInFlight = new Map();

var _warmUpPromise = null;
function warmUpServer(){
  if(_warmUpPromise) return _warmUpPromise;
  _warmUpPromise = (async function(){
    try{
      var token = getStoredToken() || '';
      var controller = new AbortController();
      var tid = setTimeout(function(){ try{ controller.abort(); }catch(e){} }, 9000);
      await fetch(API_URL, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ fn:'ping', payload:{}, sessionToken: token }),
        signal: controller.signal,
        mode: 'cors',
        cache: 'no-store'
      });
      clearTimeout(tid);
      _apiWarm = true;
      _lastApiTime = Date.now();
    }catch(e){}
    _warmUpPromise = null;
    return true;
  })();
  return _warmUpPromise;
}

async function api(fn, payload){
  payload = payload || {};
  var dedupKey = fn + '::' + JSON.stringify(payload);
  if(_apiInFlight.has(dedupKey)) return _apiInFlight.get(dedupKey);

  var promessa = _apiCall(fn, payload, 0);
  _apiInFlight.set(dedupKey, promessa);
  promessa.then(
    function(){ _apiInFlight.delete(dedupKey); },
    function(){ _apiInFlight.delete(dedupKey); }
  );
  return promessa;
}

async function _apiCall(fn, payload, retryCount){
  var token = getStoredToken();
  if(!token){
    if(retryCount >= 2){ toast("Sessão necessária. Faça login novamente.", "error"); throw new Error("Não autenticado."); }
    var ok = await tentarReauthSilenciosa();
    if(ok){ return _apiCall(fn, payload, retryCount + 1); }
    toast("Inicie sessão primeiro.","error");
    throw new Error("Não autenticado.");
  }

  var isHeavy = HEAVY_FNS.indexOf(fn) !== -1;
  var isWrite = WRITE_FNS.indexOf(fn) !== -1;
  var now = Date.now();
  var gap = _lastApiTime ? (now - _lastApiTime) : 999999;
  var isCold = !_apiWarm || gap > 90000;

  var timeout;
  if(isHeavy){ timeout = TIMEOUT_HEAVY; }
  else if(isWrite){ timeout = isCold ? TIMEOUT_WRITE_COLD : TIMEOUT_WRITE_WARM; }
  else { timeout = isCold ? TIMEOUT_READ_COLD : TIMEOUT_READ_WARM; }

  var controller = new AbortController();
  var timedOut = false;
  var tid = setTimeout(function(){ timedOut = true; try{ controller.abort(); }catch(e){} }, timeout);

  try{
    var resp = await fetch(API_URL, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({fn:fn, payload:payload, sessionToken:token}),
      signal: controller.signal,
      mode: 'cors',
      cache: 'no-store'
    });
    clearTimeout(tid);
    _apiWarm = true;
    _lastApiTime = Date.now();

    if(resp.status === 401){
      clearStoredToken();
      atualizarUICredenciais();
      if(retryCount >= 2){ throw new Error("Sessão expirada. Faça login novamente."); }
      var ok2 = await tentarReauthSilenciosa();
      if(ok2) return _apiCall(fn, payload, retryCount + 1);
      throw new Error("Sessão expirada. Faça login novamente.");
    }

    var texto = await resp.text();
    if(!resp.ok){
      var err = new Error('HTTP ' + resp.status);
      err._status = resp.status;
      err._retryable = (resp.status === 502 || resp.status === 503 || resp.status === 504);
      throw err;
    }

    var j;
    try{ j = JSON.parse(texto); }
    catch(e){ throw new Error('Resposta inválida do servidor.'); }

    if(!j.ok){
      if(j.authError || isAuthErrorMsg(j.error)){
        clearStoredToken();
        atualizarUICredenciais(true);
        renderDb();
        if(retryCount < 1){
          var ok3 = await tentarReauthSilenciosa();
          if(ok3) return _apiCall(fn, payload, retryCount + 1);
        }
        throw new Error(j.error || 'Sessão expirada. Inicie sessão com o Google.');
      }
      throw new Error(j.error || 'Erro no servidor');
    }
    return j.data;

  }catch(e){
    clearTimeout(tid);
    var msg = String((e && e.message) || e || '');
    var isAbort = timedOut || (e && e.name === 'AbortError') || msg.indexOf('aborted') !== -1;
    var is502   = (e && e._status === 502) || /HTTP 50[234]/.test(msg);

    var isRetryable = (e && e._retryable) || isAbort || is502;
    var canRetry = NO_RETRY_FNS.indexOf(fn) === -1;

    if(canRetry && isRetryable && retryCount < 1){
      try{ await warmUpServer(); }catch(_e){}
      await new Promise(function(r){ setTimeout(r, 800); });
      return _apiCall(fn, payload, retryCount + 1);
    }

    if(typeof navigator !== 'undefined' && navigator.onLine === false){
      throw new Error('Sem ligação à internet. A usar dados guardados.');
    }
    if(/Failed to fetch|NetworkError|Load failed/i.test(msg)){
      throw new Error('Sem ligação ao servidor. Verifique a internet e tente novamente.');
    }
    if(isAbort || is502){ throw new Error('O servidor demorou demasiado a responder. Tente novamente.'); }
    throw e;
  }
}

const $ = function(id){ return document.getElementById(id); };
var globalOriginalPhoto="", globalProcessedPhoto="";
var printInProgress=false, fotoBancoModo=false;
var printQueue=[], savedProducts=[], bancoFruta=[];
var bancoTipoFiltro='fruta';
var camStream=null, camTrack=null, torchOn=false;
var scanner=null, scanTrack=null, scanTorchOn=false;
var offsetX=0, offsetY=0, marginLeft=4, marginRight=4;
var editingId=null, editingCode=null, editingFormato=null;
var editingOriginal=null, editingFromDrive=false, editingDirty=false;
var editingQueueIndex=null;
var currentFormId=null;
var currentLabelTheme='classic', currentLabelCustomColor='#c8102e', currentLabelTemplate='classic', currentLabelStamp='';
var _printCleanupTimer=null, _restoreQueueAfterPrint=null;
var _printBackupData=null, _skipAutofitInCard=false;
var _syncErrorShown = false;

var _dbSelection = new Set();
var _dbVisibleCache = [];

function fitPreviewCard(){
  var scaler=document.getElementById('previewScaler'), card=document.getElementById('mainLabelCard');
  if(!scaler||!card) return;
  card.style.transform='none'; card.style.marginBottom=''; void card.offsetWidth;
  var nW=card.offsetWidth||380, nH=card.offsetHeight||214;
  var aW=scaler.clientWidth; if(aW<=20) return;
  var maxH=Math.max(180,Math.min(window.innerHeight*0.55,420));
  var scale=1;
  if(nW>aW) scale=aW/nW;
  if(nH*scale>maxH) scale=Math.min(scale,maxH/nH);
  if(scale<0.999){ card.style.transform='scale('+scale+')'; card.style.marginBottom=((scale-1)*nH)+'px'; } else { card.style.transform=''; card.style.marginBottom=''; }
}
window.addEventListener('resize',fitPreviewCard);
window.addEventListener('orientationchange',function(){ setTimeout(fitPreviewCard,200); });

var _previewScalerEl=null, _previewStageEl=null;
var _previewBaseW=0, _previewBaseH=0;
var _previewZoom=0, _previewPanX=0, _previewPanY=0, _previewScale=1;
const _previewPointers=new Map();
var _previewPinchStart=null, _previewDragStart=null;
function getStageAvail(){ var stage=_previewStageEl; if(!stage) return {w:100,h:100}; var r=stage.getBoundingClientRect(); return {w:Math.max(40,r.width-40),h:Math.max(40,r.height-40)}; }
function applyPreviewZoom(noAnim){
  if(!_previewScalerEl||!_previewStageEl) return;
  var avail=getStageAvail(); var scale;
  if(_previewZoom===0){ scale=Math.min(1,avail.w/_previewBaseW,avail.h/_previewBaseH); } else { scale=_previewZoom; }
  if(!isFinite(scale)||scale<=0) scale=1;
  var dispW=_previewBaseW*scale, dispH=_previewBaseH*scale;
  var maxPanX=Math.max(0,(dispW-avail.w)/2), maxPanY=Math.max(0,(dispH-avail.h)/2);
  if(_previewPanX>maxPanX) _previewPanX=maxPanX; if(_previewPanX<-maxPanX) _previewPanX=-maxPanX;
  if(_previewPanY>maxPanY) _previewPanY=maxPanY; if(_previewPanY<-maxPanY) _previewPanY=-maxPanY;
  _previewScale=scale;
  if(noAnim) _previewScalerEl.classList.add('no-anim'); else _previewScalerEl.classList.remove('no-anim');
  _previewScalerEl.style.transform='translate('+_previewPanX+'px,'+_previewPanY+'px) scale('+scale+')';
  var lbl=document.getElementById('zoomLabel'); if(lbl) lbl.textContent=Math.round(scale*100)+'%';
}
function setPreviewZoom(n){ _previewZoom=Math.max(0.15,Math.min(5,n)); applyPreviewZoom(); }
function abrirPreviewModal(){
  var modal=document.getElementById('previewModal'), stage=document.getElementById('previewModalStage');
  if(!modal||!stage) return;
  stage.innerHTML='';
  var orig=document.getElementById('mainLabelCard'); if(!orig) return;
  var clone=orig.cloneNode(true);
  clone.removeAttribute('id'); clone.querySelectorAll('[id]').forEach(function(el){ el.removeAttribute('id'); });
  clone.style.transform='none'; clone.style.marginBottom=''; clone.style.margin='0'; clone.style.flexShrink='0'; clone.style.position='relative'; clone.style.boxSizing='border-box';
  var realW=orig.offsetWidth||380, realH=orig.offsetHeight||214;
  var scaler=document.createElement('div'); scaler.className='preview-modal-scaler';
  scaler.style.width=realW+'px'; scaler.style.height=realH+'px';
  clone.style.width=realW+'px'; clone.style.height=realH+'px';
  scaler.appendChild(clone); stage.appendChild(scaler);
  _previewScalerEl=scaler; _previewStageEl=stage; _previewBaseW=realW; _previewBaseH=realH;
  _previewZoom=0; _previewPanX=0; _previewPanY=0; _previewPointers.clear();
  document.body.classList.add('preview-open'); modal.classList.add('show');
  requestAnimationFrame(function(){ applyPreviewZoom(true); });
  setTimeout(function(){ applyPreviewZoom(true); },80);
}
function fecharPreviewModal(){
  var m=document.getElementById('previewModal'); if(m) m.classList.remove('show');
  var s=document.getElementById('previewModalStage'); if(s) s.innerHTML='';
  document.body.classList.remove('preview-open');
  _previewScalerEl=null; _previewStageEl=null; _previewPointers.clear();
}
document.getElementById('floatingPreviewBtn').addEventListener('click',abrirPreviewModal);
document.getElementById('previewModalClose').addEventListener('click',fecharPreviewModal);
document.getElementById('previewModal').addEventListener('click',function(e){ if(e.target===document.getElementById('previewModal')) fecharPreviewModal(); });
document.getElementById('zoomInBtn').addEventListener('click',function(){ var b=(_previewZoom===0)?_previewScale:_previewZoom; setPreviewZoom(b*1.25); });
document.getElementById('zoomOutBtn').addEventListener('click',function(){ var b=(_previewZoom===0)?_previewScale:_previewZoom; setPreviewZoom(b*0.8); });
document.getElementById('zoomFitBtn').addEventListener('click',function(){ _previewZoom=0; _previewPanX=0; _previewPanY=0; applyPreviewZoom(); });
var _zrb = document.getElementById('zoomResetBtn'); if(_zrb) _zrb.addEventListener('click',function(){ _previewPanX=0; _previewPanY=0; setPreviewZoom(1); });
(function(){
  var stage=document.getElementById('previewModalStage'); if(!stage) return;
  stage.addEventListener('pointerdown',function(e){
    if(!_previewScalerEl) return;
    try{ stage.setPointerCapture(e.pointerId); }catch(err){}
    _previewPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(_previewPointers.size===2){ var pts=[..._previewPointers.values()]; var dx=pts[0].x-pts[1].x, dy=pts[0].y-pts[1].y; _previewPinchStart={dist:Math.max(1,Math.hypot(dx,dy)),scale:_previewScale}; _previewDragStart=null; }
    else if(_previewPointers.size===1){ _previewDragStart={x:e.clientX,y:e.clientY,panX:_previewPanX,panY:_previewPanY}; }
  });
  stage.addEventListener('pointermove',function(e){
    if(!_previewPointers.has(e.pointerId)) return;
    _previewPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(_previewPointers.size===2 && _previewPinchStart){ var pts=[..._previewPointers.values()]; var dx=pts[0].x-pts[1].x, dy=pts[0].y-pts[1].y; var dist=Math.max(1,Math.hypot(dx,dy)); _previewZoom=Math.max(0.15,Math.min(5,_previewPinchStart.scale*(dist/_previewPinchStart.dist))); applyPreviewZoom(true); }
    else if(_previewPointers.size===1 && _previewDragStart){ _previewPanX=_previewDragStart.panX+(e.clientX-_previewDragStart.x); _previewPanY=_previewDragStart.panY+(e.clientY-_previewDragStart.y); applyPreviewZoom(true); }
  });
  function rel(e){ _previewPointers.delete(e.pointerId); try{ stage.releasePointerCapture(e.pointerId); }catch(err){} if(_previewPointers.size<2) _previewPinchStart=null; if(_previewPointers.size===0) _previewDragStart=null; else if(_previewPointers.size===1){ var rem=[..._previewPointers.values()][0]; _previewDragStart={x:rem.x,y:rem.y,panX:_previewPanX,panY:_previewPanY}; } }
  stage.addEventListener('pointerup',rel); stage.addEventListener('pointercancel',rel); stage.addEventListener('pointerleave',rel);
  stage.addEventListener('dblclick',function(){ _previewZoom=0; _previewPanX=0; _previewPanY=0; applyPreviewZoom(); });
})();

async function carregarTudo(opts){
  opts = opts || {};
  var manual = !!opts.manual;

  if(!manual){
    try{
      var c = await localforage.getItem(CACHE_KEY);
      if(c && c.schemaVersion === CACHE_SCHEMA_VERSION){
        if(Array.isArray(c.produtos)){ savedProducts = c.produtos; renderDb(); }
        if(Array.isArray(c.banco)){ bancoFruta = c.banco; renderBancoFruta($("buscaBancoFruta").value); }
      }
    }catch(e){}
  }

  if(!getStoredToken()) return;

  setStatus("A sincronizar…", "loading");

  try{
    var result = await api('listarTudo', { forceRefresh: manual || bancoFruta.length === 0 });

    savedProducts = ensureArray(result && result.produtos);
    bancoFruta    = ensureArray(result && result.banco);

    try{
      var existentes = new Set(savedProducts.map(function(p){ return String(p._id||''); }));
      Array.from(_dbSelection).forEach(function(id){ if(!existentes.has(id)) _dbSelection.delete(id); });
    }catch(e){}

    if(editingId){
      var ainda = savedProducts.find(function(p){ return String(p._id)===String(editingId); });
      if(!ainda){
        editingId=null; editingCode=null; editingFormato=null;
        editingOriginal=null; editingFromDrive=false; editingDirty=false;
        currentFormId=null; updateEditingBanner();
      }
    }

    renderDb();
    renderBancoFruta($("buscaBancoFruta").value);

    try{
      await localforage.setItem(CACHE_KEY, {
        schemaVersion: CACHE_SCHEMA_VERSION,
        produtos: savedProducts,
        banco: bancoFruta,
        t: Date.now()
      });
    }catch(e){}

    _syncErrorShown = false;
    setStatus("Sincronizado", "success", { duration: 2000 });
    return;

  }catch(e){
    if(savedProducts.length === 0 && bancoFruta.length === 0){
      setStatus("Não foi possível ligar. Toque em 🔄 Banco.", "error", { duration: 10000 });
      if(manual) toast("Erro ao sincronizar: " + e.message, "error", 6000);
    } else {
      setStatus("", "");
      if(manual) toast("Não foi possível atualizar. A mostrar dados guardados.", "warning", 4500);
    }
  }
}

function getFormData(){
  return {
    _id: currentFormId||'',
    presetSizes: $("presetSizes").value, customWidth: sanitizePrice($("customWidth").value), customHeight: sanitizePrice($("customHeight").value),
    store: "", internalCode: $("internalCode").value.trim(), product: $("product").value.trim().toUpperCase(),
    festiveSeason: $("festiveSeason") ? $("festiveSeason").value : "", festiveCustomText: $("festiveCustomText") ? $("festiveCustomText").value.trim().toUpperCase() : "",
    giftSeason: $("giftSeason") ? $("giftSeason").value : "natal",
    giftStyle: $("giftStyle") ? $("giftStyle").value : "luxo",
    giftBadge: $("giftBadge") ? $("giftBadge").value.trim() : "",
    giftTitle: $("giftTitle") ? $("giftTitle").value.trim() : "",
    giftMessage: $("giftMessage") ? $("giftMessage").value.trim() : "",
    origem: $("origem").value.trim().toUpperCase(), categoria: $("categoria").value.trim().toUpperCase(), calibre: $("calibre").value.trim().toUpperCase(),
    price: sanitizePrice($("price").value), isPromoActive: $("isPromoActive").checked, oldPrice: sanitizePrice($("oldPrice").value),
    capacity: sanitizePrice($("capacity").value), capacityUnit: $("capacityUnit").value,
    depositFeeSelect: $("depositFeeSelect").value, customDepositInput: $("customDepositInput").value,
    iva: getIvaValue(),
    unit: getInfoExtraText(), infoExtraTipo: $("infoExtraTipo").value, infoExtraData: $("infoExtraData").value,
    promoStart: $("promoStart").value, promoEnd: $("promoEnd").value,
    ean: $("ean").value.trim().toUpperCase(), autoRemoveBg: true, useAI: true,
    originalPhoto: globalOriginalPhoto, processedPhoto: globalProcessedPhoto,
    promoMinQty: sanitizePrice($("promoMinQty").value), promoUnit: $("promoUnit").value, promoPrice: sanitizePrice($("promoPrice").value),
    syncCodeToEan: $("syncCodeToEan").checked, fotoId: '', fotoUrl: '',
    labelTheme: currentLabelTheme || 'classic', labelCustomColor: currentLabelCustomColor || '#c8102e',
    labelTemplate: currentLabelTemplate || 'classic', labelStamp: currentLabelStamp || ''
  };
}
function setFormData(d){
  if(!d) return;
  currentFormId = d._id||null;
  var fv = d.presetSizes||d.formato||"amanhecer_oficial";
  if(fv === "amanhecer") fv = "amanhecer_oficial";
  var selPreset = $("presetSizes");
  var opt = selPreset.querySelector('option[value="'+fv+'"]');
  if(opt){
    selPreset.value = fv;
  } else if(FORMATOS_CONHECIDOS.indexOf(fv) === -1 && fv){
    var optNova = document.createElement('option');
    optNova.value = fv;
    optNova.textContent = '⚠️ ' + fv + ' (formato antigo)';
    optNova.dataset.temp = '1';
    selPreset.querySelectorAll('option[data-temp="1"]').forEach(function(o){ o.remove(); });
    selPreset.appendChild(optNova);
    selPreset.value = fv;
    toast("Este produto usa um formato antigo: " + fv + ". Se guardares, será mantido.", "warning", 6000);
  } else {
    selPreset.value = "amanhecer";
  }
  $("customWidth").value = sanitizePrice(d.customWidth)||"70";
  $("customHeight").value = sanitizePrice(d.customHeight)||"38";
  if($("store")) $("store").value = "";
  if($("festiveSeason")){
    var fs = d.festiveSeason || "";
    $("festiveSeason").value = fs;
    if($("festiveCustomText")){
      $("festiveCustomText").value = d.festiveCustomText || "";
      $("festiveCustomText").style.display = (fs === "custom") ? "" : "none";
    }
  }
  if($("giftSeason") && d.giftSeason) $("giftSeason").value = d.giftSeason;
  if($("giftStyle") && d.giftStyle){
    $("giftStyle").value = d.giftStyle;
    document.querySelectorAll('#giftStylePills .seg-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.gstyle === d.giftStyle); });
  }
  if($("giftBadge") && d.giftBadge !== undefined) $("giftBadge").value = d.giftBadge;
  if($("giftTitle") && d.giftTitle !== undefined) $("giftTitle").value = d.giftTitle;
  if($("giftMessage") && d.giftMessage !== undefined) $("giftMessage").value = d.giftMessage;
  $("internalCode").value = d.internalCode||d.codigo||"";
  $("product").value = d.product||d.nome||"";
  $("origem").value = d.origem||""; $("categoria").value = d.categoria||""; $("calibre").value = d.calibre||"";
  $("price").value = sanitizePrice(d.price||d.preco||"");
  $("oldPrice").value = sanitizePrice(d.oldPrice||"");
  var isP = (d.isPromoActive===true||d.isPromoActive==='true'||d.isPromoActive==='TRUE')||(d.isPromoActive===undefined && !!d.oldPrice);
  $("isPromoActive").checked = isP;
  var lbl = $("isPromoActive").closest("label"); if(lbl) lbl.classList.toggle("checked",isP);
  var u = d.capacityUnit||d.unidade||"peso"; $("capacityUnit").value = u;
  var cap = (d.capacity!==undefined && d.capacity!=="")?d.capacity:(d.capacidade!==undefined && d.capacidade!==""?d.capacidade:"");
  $("capacity").value = sanitizePrice(cap);
  var dep = d.depositFeeSelect!==undefined ? d.depositFeeSelect : (d.deposito||"");
  if(['','Acresce 0,10 € Volta'].indexOf(dep)>=0){ $("depositFeeSelect").value = dep; $("customDepositInput").value = ""; $("customDepositField").style.display = "none"; }
  else if(dep){ $("depositFeeSelect").value = "custom"; $("customDepositInput").value = dep; $("customDepositField").style.display = "flex"; }
  else { $("depositFeeSelect").value = ""; $("customDepositInput").value = ""; $("customDepositField").style.display = "none"; }

  var ivaVal = normIvaClient(d.iva||"");
  var selIva = $("ivaSelect");
  if(selIva){
    if(ivaVal==="6"||ivaVal==="13"||ivaVal==="23"){ selIva.value=ivaVal; }
    else { selIva.value=""; }
  }
  updateIvaVisual();

  var ti = d.infoExtraTipo||"";
  var selTi = $("infoExtraTipo");
  var hasOpt = Array.prototype.some.call(selTi.options, function(o){ return o.value===ti; });
  selTi.value = hasOpt?ti:"";
  $("infoExtraData").value = d.infoExtraData||"";
  updateInfoExtraVisibility();
  $("promoStart").value = String(d.promoStart||"").slice(0,10);
  $("promoEnd").value = String(d.promoEnd||"").slice(0,10);
  $("ean").value = (d.ean||"").toUpperCase();
  if($("autoRemoveBg")) $("autoRemoveBg").checked = d.autoRemoveBg!==false;
  if($("useAI")) $("useAI").checked = d.useAI!==false;
  $("promoMinQty").value = sanitizePrice(d.promoMinQty)||"2";
  $("promoUnit").value = d.promoUnit||"KG";
  $("promoPrice").value = sanitizePrice(d.promoPrice)||"";
  var syn = (d.syncCodeToEan===true||d.syncCodeToEan==='true'||d.syncCodeToEan==='TRUE');
  $("syncCodeToEan").checked = syn;
  var sw = $("syncToggleWrap"); if(sw) sw.classList.toggle("active",syn);
  globalOriginalPhoto = d.originalPhoto||d.fotoUrl||"";
  globalProcessedPhoto = d.processedPhoto||d.fotoUrl||"";
  if(globalOriginalPhoto && String(globalOriginalPhoto).indexOf('http') === 0){
    var _srcToClean = globalOriginalPhoto;
    normalizeUrlForLabel(_srcToClean).then(function(cleanDu){
      if(cleanDu && cleanDu.indexOf('data:image') === 0 && globalOriginalPhoto === _srcToClean){
        globalOriginalPhoto = cleanDu; globalProcessedPhoto = cleanDu; updateCardUnsafe();
      }
    }).catch(function(){});
  }
  currentLabelTheme = d.labelTheme || 'classic';
  currentLabelCustomColor = d.labelCustomColor || '#c8102e';
  currentLabelTemplate = d.labelTemplate || 'classic';
  currentLabelStamp = d.labelStamp || '';
  $("photo").value = "";
  $("customDimensionsRow").style.display = ($("presetSizes").value==="custom")?"grid":"none";
  syncVisualControls();
  updateOrientationVisibility(); updateCardUnsafe(); setValidationState(); updateEanBadge(); updateCapacityHint();
  updateAllChipStates();
}

function markFieldError(id,has){ var el=$(id); if(!el) return; if(has) el.classList.add("input-error"); else el.classList.remove("input-error"); }
function clearFieldErrors(){ document.querySelectorAll(".input-error").forEach(function(el){ el.classList.remove("input-error"); }); }
function onlyDigits(v){ return String(v||"").replace(/\D/g,""); }
function ean13CheckDigit(f12){ var d=onlyDigits(f12).slice(0,12); if(d.length!==12) return null; var s=0; for(var i=0;i<12;i++) s+=Number(d[i])*(i%2===0?1:3); return String((10-(s%10))%10); }
function isValidEAN13(v){ var d=onlyDigits(v); return d.length===13 && ean13CheckDigit(d.slice(0,12))===d[12]; }
function isValidEAN14(v){ var d=onlyDigits(v); if(d.length!==14) return false; var s=0; for(var i=13,p=0;i>=0;i--,p++) s+=Number(d[i])*(p%2===0?3:1); return s%10===0; }
function normalizeBarcode(v){ return String(v||"").trim().replace(/\s+/g,""); }
function updateEanBadge(){
  var badge=$("eanBadge"), raw=$("ean").value.trim();
  if(!raw){ badge.style.display="none"; return; }
  var clean=normalizeBarcode(raw); badge.style.display="inline-block";
  if(/^\d{13}$/.test(clean)&&isValidEAN13(clean)){ badge.textContent="EAN-13 ✓"; badge.className="bc-badge ok"; }
  else if(/^\d{14}$/.test(clean)&&isValidEAN14(clean)){ badge.textContent="EAN-14 ✓"; badge.className="bc-badge ok"; }
  else if(/^[\x20-\x7E]+$/.test(clean)){ badge.textContent="Code128"; badge.className="bc-badge warn"; }
  else { badge.textContent="Inválido"; badge.className="bc-badge err"; }
}
function setValidationState(){
  clearFieldErrors();
  var price=parsePrice($("price").value), oldPrice=parsePrice($("oldPrice").value), promoPrice=parsePrice($("promoPrice").value);
  var ean=normalizeBarcode($("ean").value), errors=[];
  var fv=$("presetSizes").value, isFP=isFruitPromoFormat(fv);
  if(isGiftFormat(fv)){ setStatus(""); return; }
  var iva = getIvaValue();

  if($("price").value.trim()&&price===null){ errors.push("O preço não é válido."); markFieldError("price",true); }
  if($("price").value.trim() && !iva){ errors.push("Selecione a taxa de IVA."); markFieldError("ivaSelect", true); }
  if(!isFP){
    if($("isPromoActive").checked && $("oldPrice").value.trim() && oldPrice===null){ errors.push("Preço anterior inválido."); markFieldError("oldPrice",true); }
    if($("isPromoActive").checked && price!==null && oldPrice!==null && oldPrice<=price){ errors.push("Preço anterior deve ser superior."); markFieldError("oldPrice",true); }
  }
  if(isFP){
    if($("promoPrice").value.trim() && promoPrice===null){ errors.push("Preço especial inválido."); markFieldError("promoPrice",true); }
    if(price!==null && promoPrice!==null && promoPrice>=price){ errors.push("Preço especial deve ser inferior."); markFieldError("promoPrice",true); }
  }
  if(ean){ var valid=(/^\d{13}$/.test(ean)&&isValidEAN13(ean))||(/^\d{14}$/.test(ean)&&isValidEAN14(ean))||/^[\x20-\x7E]+$/.test(ean); if(!valid){ errors.push("Código de barras inválido."); markFieldError("ean",true); } }
  var ieTipo = $("infoExtraTipo") ? $("infoExtraTipo").value : "";
  var ieData = $("infoExtraData") ? String($("infoExtraData").value||"").trim() : "";
  if(infoExtraRequerData(ieTipo) && !ieData){ errors.push("Preencha a Data a incluir na Informação extra."); markFieldError("infoExtraData",true); }
  if(errors.length) setStatus(errors[0],"error"); else setStatus("");
}

function isLargeFormat(v){ return ["80x60","90x45","125x80","A6","A5","A4","100x70","frutaPromo125x80","frutaPromoA6","frutaPromoA5","oferta_a6"].indexOf(v)>-1; }
function isFruitPromoFormat(v){ return v==="frutaPromo125x80"||v==="frutaPromoA6"||v==="frutaPromoA5"; }
function isGiftFormat(v){ return v==="oferta_70x40"||v==="oferta_a6"; }
function getDimensionsFor(fv,cw,ch){
  var m={amanhecer:[70,38],amanhecer_oficial:[70,40],oferta_70x40:[70,40],oferta_a6:[148,105],"50x30":[50,30],"80x60":[80,60],"90x45":[90,45],"125x80":[125,80],A6:[148,105],A5:[210,148],A4:[210,297],"100x70":[100,70],frutaPromo125x80:[125,80],frutaPromoA6:[148,105],frutaPromoA5:[210,148]};
  var w,h;
  if(fv==="custom"){ w=parseFloat(cw)||70; h=parseFloat(ch)||38; }
  else { w=(m[fv]&&m[fv][0])||70; h=(m[fv]&&m[fv][1])||38; }
  return {width:Math.max(20,Math.min(210,w)),height:Math.max(20,Math.min(297,h))};
}
function getDimensions(){ return getDimensionsFor($("presetSizes").value,$("customWidth").value,$("customHeight").value); }
function getSizeClass(w,h){ var m=Math.max(w,h); if(m<55) return "size-tiny"; if(m<82) return "size-small"; if(m<115) return "size-medium"; if(m<165) return "size-large"; return "size-xl"; }
function applySizeClass(el,w,h){ if(!el) return; el.classList.remove("size-tiny","size-small","size-medium","size-large","size-xl"); el.classList.add(getSizeClass(w,h)); }

window.setField = function(id,val){
  var el=$(id);
  if(el){
    el.value=val;
    updateCard();
    if(id === 'origem' || id === 'categoria' || id === 'calibre') updateChipStatesFor(id);
  }
};

function updateChipStatesFor(field){
  try{
    var el = $(field); if(!el) return;
    var v = String(el.value || '').trim().toUpperCase();
    document.querySelectorAll('.chip-btn[data-field="'+field+'"]').forEach(function(b){
      var match = v !== "" && String(b.dataset.val || '').toUpperCase() === v;
      b.classList.toggle('active', match);
    });
  }catch(e){}
}
function updateAllChipStates(){
  updateChipStatesFor('origem');
  updateChipStatesFor('categoria');
  updateChipStatesFor('calibre');
}

function calcUnitInfo(capUnit){
  switch(capUnit){
    case "peso": return {mainSuffix:"€/KG",refSuffix:"€/KG",normalizar:1};
    case "g": return {mainSuffix:"€/UN",refSuffix:"€/KG",normalizar:1/1000};
    case "lt": return {mainSuffix:"€/LT",refSuffix:"€/LT",normalizar:1};
    case "cl": return {mainSuffix:"€/UN",refSuffix:"€/LT",normalizar:1};
    case "ml": return {mainSuffix:"€/UN",refSuffix:"€/LT",normalizar:1/1000};
    case "un": return {mainSuffix:"€/UN",refSuffix:"€/UN",normalizar:1};
    case "dz": return {mainSuffix:"€/DZ",refSuffix:"€/UN",normalizar:12};
    case "meia_dz": return {mainSuffix:"€/½DZ",refSuffix:"€/UN",normalizar:6};
    case "dose": return {mainSuffix:"€/UN",refSuffix:"€/DOSE",normalizar:1};
    default: return {mainSuffix:"€/KG",refSuffix:"€/KG",normalizar:1};
  }
}
var DEFAULTS_UNIDADE = {peso:"",g:"",lt:"1",cl:"0.75",ml:"1",un:"1",dz:"1",meia_dz:"1",dose:"1"};
function parsePrice(v){
  if(v==null||String(v).trim()==="") return null;
  var c=String(v).trim().replace(/€|\s/g,"");
  if(c.indexOf(",")>-1 && c.indexOf(".")>-1) c=c.replace(/\./g,"").replace(",",".");
  else c=c.replace(",",".");
  var n=Number(c); return isFinite(n)?n:null;
}
function parseLocalDate(str){ var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(str||'')); if(m) return new Date(+m[1],+m[2]-1,+m[3]); return new Date(str); }
function formatPromoDate(s,e){
  if(!s&&!e) return "Preço sujeito às condições comerciais em vigor.";
  var m=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
  try{
    if(s&&e){
      var d1=parseLocalDate(s),d2=parseLocalDate(e);
      if(d1.getMonth()===d2.getMonth()&&d1.getFullYear()===d2.getFullYear()) return "Válido de "+d1.getDate()+" a "+d2.getDate()+" de "+m[d2.getMonth()]+" de "+d2.getFullYear();
      return "Válido de "+d1.getDate()+" de "+m[d1.getMonth()]+" a "+d2.getDate()+" de "+m[d2.getMonth()]+" de "+d2.getFullYear();
    } else if(e){ var d3=parseLocalDate(e); return "Válido até "+d3.getDate()+" de "+m[d3.getMonth()]+" de "+d3.getFullYear(); }
    else { var d4=parseLocalDate(s); return "Válido a partir de "+d4.getDate()+" de "+m[d4.getMonth()]+" de "+d4.getFullYear(); }
  }catch(err){ return "Preço sujeito às condições comerciais em vigor."; }
}
function setProductText(el,text){
  if(!el) return; el.innerHTML="";
  var raw=String(text||"").trim();
  if(!raw){ ["NOME","DO","PRODUTO"].forEach(function(t){ var s=document.createElement("span"); s.className="w"; s.textContent=t; el.appendChild(s); }); return; }
  raw.split(/\s+/).filter(Boolean).forEach(function(x){ var s=document.createElement("span"); s.className="w"; s.textContent=x; el.appendChild(s); });
}
function setOldPriceText(el,text){
  if(!el) return;
  el.textContent="";
  var span=document.createElement("span"); span.className="op-text"; span.textContent=String(text||""); el.appendChild(span);
  var ns="http://www.w3.org/2000/svg";
  var svg=document.createElementNS(ns,"svg");
  svg.setAttribute("class","op-line"); svg.setAttribute("viewBox","0 0 100 20"); svg.setAttribute("preserveAspectRatio","none"); svg.setAttribute("xmlns",ns); svg.setAttribute("aria-hidden","true");
  var line=document.createElementNS(ns,"line");
  line.setAttribute("x1","1"); line.setAttribute("y1","16"); line.setAttribute("x2","99"); line.setAttribute("y2","4");
  line.setAttribute("stroke","#dc2626"); line.setAttribute("stroke-width","2.6"); line.setAttribute("stroke-linecap","round");
  svg.appendChild(line); el.appendChild(svg);
}

var CODE128_PATTERNS=["212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212","112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131","311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321","112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121","313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111","314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114","122411","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212","124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113","114311","411113","411311","113141","114131","311141","411131","211412","211214","211232"];
var CODE128_STOP="2331112", CODE128_START_B=104;
function drawCode128(svg,text){
  var str=String(text||''); if(!str||!/^[\x20-\x7E]+$/.test(str)) return;
  var v=[CODE128_START_B]; for(var i=0;i<str.length;i++) v.push(str.charCodeAt(i)-32);
  var sum=CODE128_START_B; for(var j=0;j<str.length;j++) sum+=(str.charCodeAt(j)-32)*(j+1);
  v.push(sum%103); v.push(106);
  var bits='';
  for(var k=0;k<v.length;k++){
    var p=(v[k]===106)?CODE128_STOP:CODE128_PATTERNS[v[k]]; if(!p) continue;
    var b=true;
    for(var j2=0;j2<p.length;j2++){ var w=parseInt(p[j2],10); bits+=(b?'1':'0').repeat(w); b=!b; }
  }
  var qz=11, tw=bits.length+qz*2, ns="http://www.w3.org/2000/svg";
  svg.setAttribute("viewBox","0 0 "+tw+" 72"); svg.setAttribute("preserveAspectRatio","none");
  svg.setAttribute("shape-rendering","crispEdges");
  for(var m=0;m<bits.length;){
    if(bits[m]==="1"){
      var run=1; while(m+run<bits.length && bits[m+run]==="1") run++;
      var r=document.createElementNS(ns,"rect");
      r.setAttribute("x",m+qz); r.setAttribute("y",0); r.setAttribute("width",run); r.setAttribute("height",62); r.setAttribute("fill","#000000");
      svg.appendChild(r);
      m+=run;
    } else { m++; }
  }
}
var ITF_PATTERNS={'0':"00110",'1':"10001",'2':"01001",'3':"11000",'4':"00101",'5':"10100",'6':"01100",'7':"00011",'8':"10010",'9':"01010"};
function drawITF14(svg,digits){
  var d=String(digits||'').replace(/\D/g,''); if(d.length!==14) return;
  var N=1,W=3; var bits='';
  bits+='1'.repeat(N)+'0'.repeat(N)+'1'.repeat(N)+'0'.repeat(N);
  for(var i=0;i<d.length;i+=2){ var b=ITF_PATTERNS[d[i]], s=ITF_PATTERNS[d[i+1]]; for(var k=0;k<5;k++){ bits+='1'.repeat(b[k]==='1'?W:N); bits+='0'.repeat(s[k]==='1'?W:N); } }
  bits+='1'.repeat(W)+'0'.repeat(N)+'1'.repeat(N);
  var qz=11,tw=bits.length+qz*2,ns="http://www.w3.org/2000/svg";
  svg.setAttribute("viewBox","0 0 "+tw+" 72"); svg.setAttribute("preserveAspectRatio","none");
  svg.setAttribute("shape-rendering","crispEdges");
  for(var j=0;j<bits.length;){
    if(bits[j]==="1"){
      var run2=1; while(j+run2<bits.length && bits[j+run2]==="1") run2++;
      var r=document.createElementNS(ns,"rect");
      r.setAttribute("x",j+qz); r.setAttribute("y",6); r.setAttribute("width",run2); r.setAttribute("height",50); r.setAttribute("fill","#000000");
      svg.appendChild(r);
      j+=run2;
    } else { j++; }
  }
  var bt=document.createElementNS(ns,"rect"); bt.setAttribute("x",qz); bt.setAttribute("y",0); bt.setAttribute("width",bits.length); bt.setAttribute("height",6); bt.setAttribute("fill","#000000"); svg.appendChild(bt);
  var bb=document.createElementNS(ns,"rect"); bb.setAttribute("x",qz); bb.setAttribute("y",56); bb.setAttribute("width",bits.length); bb.setAttribute("height",6); bb.setAttribute("fill","#000000"); svg.appendChild(bb);
}
function drawBarcode(svg,value){
  if(!svg) return; svg.innerHTML="";
  var clean=normalizeBarcode(value); if(!clean) return;
  if(/^\d{13}$/.test(clean)&&isValidEAN13(clean)){
    var EL=["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"];
    var EG=["0100111","0110011","0011011","0100001","0011101","0111001","0000101","0010001","0001001","0010111"];
    var ER=["1110010","1100110","1101100","1000010","1011100","1001110","1010000","1000100","1001000","1110100"];
    var EP=["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];
    var dg=onlyDigits(clean), f=Number(dg[0]), L=dg.slice(1,7), R=dg.slice(7), p=EP[f];
    var bits="101";
    for(var i=0;i<6;i++) bits+=p[i]==="L"?EL[Number(L[i])]:EG[Number(L[i])];
    bits+="01010";
    for(var j=0;j<6;j++) bits+=ER[Number(R[j])];
    bits+="101";
    var tw=bits.length+22, ns="http://www.w3.org/2000/svg";
    svg.setAttribute("viewBox","0 0 "+tw+" 72"); svg.setAttribute("preserveAspectRatio","none");
    svg.setAttribute("shape-rendering","crispEdges");
    for(var k=0;k<bits.length;){
      if(bits[k]==="1"){
        var run=1; while(k+run<bits.length && bits[k+run]==="1") run++;
        var r=document.createElementNS(ns,"rect");
        r.setAttribute("x",k+11); r.setAttribute("y",0); r.setAttribute("width",run); r.setAttribute("height",62); r.setAttribute("fill","#000000");
        svg.appendChild(r);
        k+=run;
      } else { k++; }
    }
    return;
  }
  if(/^\d{14}$/.test(clean)){ drawITF14(svg,clean); return; }
  if(/^[\x20-\x7E]+$/.test(clean)){ drawCode128(svg,clean); }
}

function getQueueItemState(item){
  if(item._queueState === 'saved-new') return 'saved-new';
  if(item._queueState === 'saved-update') return 'saved-update';
  var d = item.data || {};
  var fr = d.presetSizes || 'amanhecer';
  if(d._id){
    var orig = savedProducts.find(function(p){ return String(p._id) === String(d._id); });
    if(orig){
      var origFmt = orig.formato || 'amanhecer';
      if(origFmt !== fr) return 'format-changed';
      return 'in-drive';
    }
  }
  var cod = String(d.internalCode||'').trim().toUpperCase();
  var nom = String(d.product||'').trim().toUpperCase();
  var exact = savedProducts.find(function(p){
    var pFmt = p.formato || 'amanhecer';
    if(pFmt !== fr) return false;
    if(cod && String(p.codigo||'').toUpperCase() === cod) return true;
    if(!cod && nom && String(p.nome||'').toUpperCase() === nom) return true;
    return false;
  });
  if(exact) return 'in-drive';
  return 'new';
}
function getSelectedQueueItems(){
  return printQueue.filter(function(it){ return it && it.selected !== false; });
}
var _queueSearchQuery = "";
function _normQueueSearch(s){
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
function renderQueue(){
  var c = $("queueListContainer");
  var qb = $("queueBadge"); if(qb) qb.textContent = printQueue.length;
  var bb = $("bnQueueBadge"); if(bb) bb.textContent = printQueue.length || "";
  var dnb = $("dnQueueBadge"); if(dnb) dnb.textContent = printQueue.length || "";
  try{ localStorage.setItem(FILA_BACKUP_KEY, JSON.stringify(printQueue)); }catch(e){}
  var searchWrap = $("queueSearchWrap"), searchInp = $("queueSearchInput"), searchCnt = $("queueSearchCount"), searchClr = $("queueSearchClear");
  if(searchWrap) searchWrap.style.display = printQueue.length > 0 ? "flex" : "none";
  if(printQueue.length === 0){
    _queueSearchQuery = "";
    if(searchInp) searchInp.value = "";
    if(searchCnt){ searchCnt.textContent = ""; searchCnt.classList.remove("show"); }
    if(searchClr) searchClr.style.display = "none";
  }
  if(!c) return;
  if(printQueue.length === 0){
    c.innerHTML = '<div class="empty-msg">A fila está vazia.<br>Preencha os dados no editor e clique em <b>➕ Adicionar à Fila</b>.</div>';
    return;
  }
  var selItems = getSelectedQueueItems();
  var selCount = selItems.length;
  var allSelected = (selCount === printQueue.length);
  var selCopies = selItems.reduce(function(s,it){ return s + (parseInt(it.copies)||1); },0);
  var uniqueFmts = new Set(selItems.map(function(it){ return (it.data && it.data.presetSizes) || 'amanhecer'; })).size;
  var qNorm = _normQueueSearch(_queueSearchQuery);
  var filteredEntries = [];
  printQueue.forEach(function(item, i){
    if(!qNorm){ filteredEntries.push({ item: item, idx: i }); return; }
    var d = item.data || {};
    var hay = _normQueueSearch([d.product, d.ean, d.internalCode, d.price, d.oldPrice].filter(Boolean).join(" "));
    if(hay.indexOf(qNorm) !== -1) filteredEntries.push({ item: item, idx: i });
  });
  if(searchCnt){
    if(qNorm){ searchCnt.textContent = filteredEntries.length + " de " + printQueue.length; searchCnt.classList.add("show"); }
    else { searchCnt.textContent = ""; searchCnt.classList.remove("show"); }
  }
  if(searchClr) searchClr.style.display = qNorm ? "inline-flex" : "none";
  c.innerHTML =
    '<div class="queue-kpi-bar">' +
      '<div class="queue-kpi"><strong>' + selCount + '/' + printQueue.length + '</strong><span>Selecionadas</span></div>' +
      '<div class="queue-kpi"><strong>' + selCopies + '</strong><span>A imprimir</span></div>' +
      '<div class="queue-kpi"><strong>' + uniqueFmts + '</strong><span>Formatos</span></div>' +
    '</div>' +
    '<div class="q-select-bar">' +
      '<button type="button" class="q-sel-btn" data-action="queue-select-all">' + (allSelected ? '☐ Desselecionar todas' : '☑️ Selecionar todas') + '</button>' +
      '<span class="q-sel-info">' + (selCount === 0 ? 'Nenhuma etiqueta selecionada' : (allSelected ? 'Todas selecionadas (<strong>' + selCopies + '</strong> ' + (selCopies===1?'etiqueta':'etiquetas') + ')' : '<strong>' + selCount + '</strong> de ' + printQueue.length + ' selecionadas (<strong>' + selCopies + '</strong> ' + (selCopies===1?'etiqueta':'etiquetas') + ')')) + '</span>' +
    '</div>';
  var list = document.createElement('div');
  if(filteredEntries.length === 0){
    list.innerHTML = '<div class="empty-msg">Nenhuma etiqueta encontrada para <b>' + escapeHTML(_queueSearchQuery.trim()) + '</b>.</div>';
    c.appendChild(list);
    return;
  }
  filteredEntries.forEach(function(entry){
    var item = entry.item, i = entry.idx;
    var d = item.data || {};
    var isSel = (item.selected !== false);
    var fr = d.presetSizes || d.formato || 'amanhecer';
    var stripe = isFruitPromoFormat(fr) ? 'stripe-promo' : (fr === 'amanhecer' || fr === '50x30') ? 'stripe-amanhecer' : (fr === '125x80' || fr === '90x45') ? 'stripe-fruit' : 'stripe-cartaz';
    var div = document.createElement('div'); div.className = 'list-item queue-item ' + stripe + (isSel ? '' : ' unselected');
    var state = getQueueItemState(item);
    var stateBadge = '';
    if(state === 'saved-new'){ stateBadge = '<span class="chip-red">🆕 Nova</span>'; }
    else if(state === 'saved-update'){ stateBadge = '<span class="chip-green">✓ Atualizada</span>'; }
    else if(state === 'format-changed'){ stateBadge = '<span class="chip-red pulse">⚠️ Formato alterado</span>'; }
    else if(state === 'in-drive'){ stateBadge = '<span class="chip-green">✓ No Drive</span>'; }
    else if(state === 'new'){ stateBadge = '<span class="chip-mini">Por guardar</span>'; }
    var jg = (state === 'in-drive' || state === 'saved-update');
    var ic = jg ? "✅" : "💾";
    var tipSave = jg ? "Já existe no Drive com este formato" : (state === 'format-changed' ? "Formato mudou — será criada NOVA etiqueta" : "Guardar este produto no Drive");
    var prClean = sanitizePrice(d.price).replace(/€\s*$/g, '').trim();
    var prNum = parseFloat(prClean.replace(',', '.'));
    var pr = prClean ? (escapeHTML(prClean) + " €") : "S/ preço";
    var oldClean = sanitizePrice(d.oldPrice).replace(/€\s*$/g, '').trim();
    var oldNum = parseFloat(oldClean.replace(',', '.'));
    var priceHtml = '<span class="db-price-pill">' + pr + '</span>';
    if(isFinite(oldNum) && oldNum > 0 && isFinite(prNum) && oldNum > prNum){
      var pct = Math.floor(((oldNum - prNum) / oldNum) * 100);
      var oldFmt = oldNum.toLocaleString("pt-PT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      priceHtml =
        '<span class="q-price-group">' +
          '<span class="q-old-price-pill" title="Preço antes">' + escapeHTML(oldFmt) + ' €</span>' +
          '<span class="q-price-arrow" aria-hidden="true">→</span>' +
          '<span class="db-price-pill" title="Novo preço">' + pr + '</span>' +
          '<span class="q-discount-pill" title="Desconto">-' + pct + '%</span>' +
        '</span>';
    }
    var eanClean = String(d.ean || "").trim().toUpperCase();
    var refClean = String(d.internalCode || "").trim().toUpperCase();
    var ref = (refClean && refClean !== eanClean) ? ('<button type="button" class="db-ref-pill ean-copy-pill" data-copy-ean="' + escapeAttr(refClean) + '" title="Clique para copiar código">📋 ' + escapeHTML(refClean) + '</button>') : "";
    var eanPill = eanClean ? ('<button type="button" class="db-ref-pill ean-copy-pill" data-copy-ean="' + escapeAttr(eanClean) + '" title="Clique para copiar código de barras">📋 ' + escapeHTML(eanClean) + '</button>') : "";
    var ivaShow = normIvaClient(d.iva||"");
    var ivaBadge = ivaShow ? ('<span class="iva-badge">IVA ' + escapeHTML(ivaShow) + '%</span>') : '';
    var thumbSrc = d.processedPhoto || d.originalPhoto || (d.fotoId ? thumbUrl(d.fotoId, 120) : '');
    var thumbHtml = thumbSrc ? '<img class="db-thumb" loading="lazy" alt="" src="' + escapeAttr(thumbSrc) + '" onerror="this.outerHTML=\'<div class=db-thumb-empty>🏷️</div>\'">' : '<div class="db-thumb-empty">🏷️</div>';

    div.innerHTML =
      '<div class="q-card-top">' +
        '<label class="db-check"><input type="checkbox" class="q-sel-cb" data-action="select-queue" data-index="' + i + '" aria-label="Selecionar para imprimir"' + (isSel ? ' checked' : '') + '></label>' +
        thumbHtml +
        '<div class="list-item-info">' +
          '<div class="db-title-row"><span class="db-name">' + escapeHTML(d.product || "Sem Nome") + '</span></div>' +
          '<div class="q-meta">' +
            priceHtml + ' ' +
            '<span class="fmt-badge ' + fmtClass(fr) + '">' + escapeHTML(fmtShort(fr)) + '</span> ' +
            eanPill + ' ' + ref + ' ' + ivaBadge + ' ' + stateBadge +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="q-card-footer">' +
        '<div class="q-copies-row">' +
          '<span class="q-copies-label">Cópias</span>' +
          '<div class="copies-stepper" style="margin-right:0">' +
            '<button type="button" class="copies-btn" data-action="copies-dec" data-index="' + i + '" aria-label="Diminuir cópias">−</button>' +
            '<input type="number" class="copies-input" value="' + (item.copies||1) + '" min="1" max="500" data-action="copies" data-index="' + i + '" aria-label="Número de cópias">' +
            '<button type="button" class="copies-btn" data-action="copies-inc" data-index="' + i + '" aria-label="Aumentar cópias">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="q-card-actions">' +
          '<button type="button" class="db-act-btn db-act-edit" data-action="edit-queue" data-index="' + i + '" title="Editar etiqueta">✏️ Editar</button>' +
          '<button type="button" class="db-act-btn db-act-save' + (jg ? ' is-saved' : '') + '" data-action="save-queue" data-index="' + i + '" title="' + tipSave + '">' + ic + ' Drive</button>' +
          '<button type="button" class="db-act-btn db-act-del" data-action="remove-queue" data-index="' + i + '" title="Remover da fila">🗑️ Remover</button>' +
        '</div>' +
      '</div>';
    list.appendChild(div);
  });
  c.appendChild(list);
}
function addToQueue(){
  setValidationState();
  var ieTipoQ = $("infoExtraTipo") ? $("infoExtraTipo").value : "";
  var ieDataQ = $("infoExtraData") ? String($("infoExtraData").value||"").trim() : "";
  if(infoExtraRequerData(ieTipoQ) && !ieDataQ){
    toast("📅 Preencha a Data a incluir na Informação extra.","error",4200);
    if($("infoExtraData")){ $("infoExtraData").scrollIntoView({behavior:"smooth",block:"center"}); $("infoExtraData").focus(); }
    return;
  }
  if($("appStatus").dataset.type === "error"){ toast("Corrija os erros.","error"); return; }
  var data = getFormData();
  if(isGiftFormat(data.presetSizes)){
    data.product = ("🎁 " + (data.giftTitle || "OFERTA ESPECIAL")).toUpperCase();
    data.price = "";
  } else if(!data.product && !data.price && !data.internalCode){ toast("Preencha os dados.","warning"); return; }
  var fmt = data.presetSizes || 'amanhecer';
  if(editingQueueIndex !== null && printQueue[editingQueueIndex]){
    printQueue[editingQueueIndex].data = data;
    printQueue[editingQueueIndex]._queueState = undefined;
    editingQueueIndex = null;
    updateEditingBanner();
    renderQueue();
    toast("Etiqueta atualizada na Fila · " + fmtShort(fmt), "success");
  } else {
    printQueue.push({ qid: gerarQid(), data: data, copies: 1, addedAt: Date.now() });
    renderQueue();
    toast("Adicionado à Fila · " + fmtShort(fmt), "success");
  }
  setTimeout(function(){ document.body.dataset.view = 'fila'; _navButtons.forEach(function(b){ b.classList.toggle('active', b.dataset.view === 'fila'); }); window.scrollTo({top:0,behavior:'smooth'}); },300);
}
window.editQueueItem = function(i){
  var item = printQueue[i]; if(!item || !item.data) return;
  editingQueueIndex = i;
  editingId = null; editingCode = null; editingFormato = null;
  editingOriginal = null; editingFromDrive = false; editingDirty = false;
  setFormData(normalizarProdutoParaFila(JSON.parse(JSON.stringify(item.data))));
  updateEditingBanner();
  document.body.dataset.view = 'editor';
  _navButtons.forEach(function(b){ b.classList.toggle('active', b.dataset.view === 'editor'); });
  window.scrollTo({top:0,behavior:'smooth'});
  setTimeout(function(){ try{ updateCardUnsafe(); fitPreviewCard(); }catch(e){} },40);
  toast("✏️ A editar item da fila — clique em Adicionar à Fila para aplicar","info",3800);
};
function buildProdutoPayload(d){
  var fmt = d.presetSizes || 'amanhecer';
  var chave = String(d.internalCode || d.product || '').trim().toUpperCase();
  var novaEtiqueta = (d.novaEtiqueta === true || d.novaEtiqueta === 'true' || d.novaEtiqueta === 'TRUE');
  return {
    _id: d._id || "",
    codigo: d.internalCode, nome: d.product,
    preco: sanitizePrice(d.price),
    oldPrice: sanitizePrice(d.oldPrice), isPromoActive: d.isPromoActive,
    promoPrice: sanitizePrice(d.promoPrice), promoMinQty: sanitizePrice(d.promoMinQty), promoUnit: d.promoUnit,
    promoStart: d.promoStart, promoEnd: d.promoEnd,
    unit: d.unit, origem: d.origem, categoria: d.categoria, calibre: d.calibre,
    ean: d.ean, loja: d.store, unidade: d.capacityUnit, capacidade: sanitizePrice(d.capacity),
    deposito: d.depositFeeSelect === 'custom' ? d.customDepositInput : d.depositFeeSelect,
    iva: normIvaClient(d.iva || ""),
    formato: fmt, customWidth: sanitizePrice(d.customWidth), customHeight: sanitizePrice(d.customHeight),
    syncCodeToEan: !!d.syncCodeToEan, infoExtraTipo: d.infoExtraTipo||'', infoExtraData: d.infoExtraData||'',
    fotoId: d.fotoId || '', fotoUrl: d.fotoUrl || '',
    varianteDe: chave,
    novaEtiqueta: novaEtiqueta
  };
}
function atualizarProdutoLocal(payload){
  var fmt = payload.formato || 'amanhecer';
  var payCod = String(payload.codigo || '').trim().toUpperCase();
  var payNom = String(payload.nome || '').trim().toUpperCase();
  var idx = savedProducts.findIndex(function(p){
    if(payload._id && p._id && String(p._id) === String(payload._id)) return true;
    var pFmt = p.formato || 'amanhecer';
    if(pFmt !== fmt) return false;
    if(!payload._id && payCod && String(p.codigo || '').trim().toUpperCase() === payCod) return true;
    if(!payload._id && !payCod && payNom && String(p.nome || '').trim().toUpperCase() === payNom) return true;
    return false;
  });
  var novo = Object.assign({},payload,{atualizadoEm:new Date().toISOString()});
  if(idx >= 0) savedProducts[idx] = Object.assign({},savedProducts[idx],novo);
  else { if(!novo._id) novo._id = gerarUUID(); savedProducts.push(novo); }
}
window.removeFromQueue = function(i){
  if(editingQueueIndex === i){ editingQueueIndex = null; updateEditingBanner(); }
  else if(editingQueueIndex !== null && i < editingQueueIndex){ editingQueueIndex--; }
  printQueue.splice(i,1); renderQueue();
};
window.saveQueueItem = async function(i){
  var item = printQueue[i];
  if(!item){ toast("Item não encontrado.","error"); return; }
  var d = item.data;
  if(!d.product && !d.internalCode){ toast("Preencha o nome ou código.","warning"); return; }
  sanitizePriceAll();
  var fr = d.presetSizes || 'amanhecer';
  var cod = String(d.internalCode||'').trim().toUpperCase();
  var nom = String(d.product||'').trim().toUpperCase();
  var originalById = d._id ? savedProducts.find(function(p){ return String(p._id) === String(d._id); }) : null;
  var originalFormato = originalById ? (originalById.formato || 'amanhecer') : null;
  var exactMatch = savedProducts.find(function(p){
    var pFmt = p.formato || 'amanhecer';
    if(pFmt !== fr) return false;
    if(cod && String(p.codigo||'').toUpperCase() === cod) return true;
    if(!cod && nom && String(p.nome||'').toUpperCase() === nom) return true;
    return false;
  });
  var modo = 'new'; var targetId = null; var variantReason = '';
  if(originalById && originalFormato === fr){ modo = 'update'; targetId = d._id; }
  else if(originalById && originalFormato !== fr){ modo = 'variant'; variantReason = 'Formato mudou de ' + fmtShort(originalFormato) + ' para ' + fmtShort(fr); }
  else if(exactMatch){
    var sub = await confirmDialog("Já existe no Drive \"" + (d.product || d.internalCode) + "\" no formato " + fmtShort(fr) + ".\n\nSubstituir a existente?", "Já existe com este formato");
    if(sub){ modo = 'update'; targetId = exactMatch._id; } else { modo = 'variant'; variantReason = 'Criada nova versão'; }
  }
  if(modo === 'variant' || modo === 'new'){ d._id = ''; }
  var t0 = Date.now();
  setStatus(modo === 'update'  ? "A atualizar no Drive…" : modo === 'variant' ? "A criar etiqueta NOVA (" + fmtShort(fr) + ")…" : "A guardar no Drive…","loading");
  try{
    var fotoResult = await resolverFotoParaPayload(d);
    d.fotoId = fotoResult.fotoId; d.fotoUrl = fotoResult.fotoUrl;
    if(fotoResult.fotoUrl){ d.processedPhoto = fotoResult.fotoUrl; d.originalPhoto = fotoResult.fotoUrl; }
    var novoId = (modo === 'update' && targetId) ? targetId : gerarUUID();
    var payload = buildProdutoPayload(d);
    payload._id = novoId; payload.formato = fr;
    if(modo !== 'update'){ payload.__criarNovo = true; payload.novaEtiqueta = true; } else { payload.novaEtiqueta = false; }
    var resp = await api('guardarProduto', payload);
    if(resp && resp._id) payload._id = resp._id;
    item.data._id = payload._id; item.data.presetSizes = fr; item.data.novaEtiqueta = (modo !== 'update');
    item._queueState = (modo === 'update') ? 'saved-update' : 'saved-new';
    item._savedAt = Date.now(); item._variantReason = variantReason || '';
    atualizarProdutoLocal(payload); renderDb(); renderQueue();
    try{ await localforage.setItem(CACHE_KEY,{schemaVersion:CACHE_SCHEMA_VERSION,produtos:savedProducts,banco:bancoFruta,t:Date.now()}); }catch(e){}
    var dt = ((Date.now()-t0)/1000).toFixed(1);
    if(modo === 'update'){ setStatus("Atualizado (" + dt + "s)","success"); toast("✏️ Etiqueta atualizada · " + fmtShort(fr),"success",3000); }
    else { setStatus("Nova etiqueta criada (" + dt + "s)","success"); toast("🆕 NOVA ETIQUETA criada · " + fmtShort(fr) + (variantReason ? " — " + variantReason : ""),"success",4500); }
  }catch(e){ setStatus("Erro ao guardar","error"); toast("Erro ao guardar: " + e.message,"error"); }
};
async function resolverFotoParaPayload(d){
  var fid = d.fotoId || "", furl = d.fotoUrl || "";
  var foto = d.processedPhoto || d.originalPhoto;
  if(!foto) return {fotoId:"",fotoUrl:""};

  if(String(foto).indexOf('http') === 0){
    var norm = await normalizeUrlForLabel(foto);
    if(norm && String(norm).indexOf('data:image') === 0){ foto = norm; fid = ""; furl = ""; }
    else { furl = foto; if(!fid){ var ex = extrairFotoIdDoUrl(foto); if(ex) fid = ex; } return {fotoId:fid, fotoUrl:furl}; }
  }

  var uniforme = await normalizeImageForLabel(foto);
  var comp = await compressSmart(uniforme, IMG_MAX_SIZE, IMG_QUALITY);
  if(comp.length > IMG_B64_FALLBACK_LIMIT){ comp = await compressSmart(uniforme, IMG_MAX_SIZE_FALLBACK, IMG_QUALITY_FALLBACK); }
  var up = await api('uploadFoto', {base64: comp, nomeFicheiro: (d.internalCode||'artigo')+'_'+Date.now()+'.jpg'});
  return {fotoId: up.id, fotoUrl: up.url};
}

function renderDb(){
  var c = $("dbListContainer");
  $("dbBadge").textContent = savedProducts.length;
  var filtroEl = $("dbFiltroFormato");
  if(filtroEl){
    var fmts = [...new Set(savedProducts.map(function(p){ return p.formato||'amanhecer'; }))].sort();
    var atual = filtroEl.value;
    filtroEl.innerHTML = '<option value="">Todos os formatos</option>' + fmts.map(function(f){ return '<option value="'+escapeAttr(f)+'">'+escapeHTML(fmtLabel(f))+'</option>'; }).join('');
    if(fmts.indexOf(atual)>-1) filtroEl.value = atual;
  }
  var busca = ($("dbBusca") && $("dbBusca").value || '').trim().toUpperCase();
  var filtro = filtroEl ? filtroEl.value : '';
  if(savedProducts.length === 0){
    if(!getStoredToken()){
      c.innerHTML = '<div class="empty-msg">🔒 Inicie sessão com a sua conta Google para ver e sincronizar as etiquetas guardadas.<div style="margin-top:12px"><button type="button" class="auth-google-btn" data-action="login-google">Entrar com Google</button></div></div>';
    } else {
      c.innerHTML = '<div class="empty-msg">Nenhum produto guardado no Drive.</div>';
    }
    _dbVisibleCache = []; updateDbBulkState(); return;
  }
  var lista = savedProducts.map(function(p,i){ return {p:p,i:i}; });
  if(filtro) lista = lista.filter(function(o){ return (o.p.formato||'amanhecer') === filtro; });
  if(busca) lista = lista.filter(function(o){
    var n = String(o.p.nome||'').toUpperCase(), cd = String(o.p.codigo||'').toUpperCase(), ea = String(o.p.ean||'').toUpperCase();
    return n.indexOf(busca)>-1 || cd.indexOf(busca)>-1 || ea.indexOf(busca)>-1;
  });
  if(lista.length === 0){
    c.innerHTML = '<div class="empty-msg">Sem resultados com os filtros atuais.</div>';
    _dbVisibleCache = []; updateDbBulkState(); return;
  }
  var ordem = ($("dbOrdenar") && $("dbOrdenar").value) || 'recent';
  lista.sort(function(a,b){
    if(ordem === 'az') return String(a.p.nome||'').localeCompare(String(b.p.nome||''),'pt');
    if(ordem === 'price') return (parsePrice(a.p.preco)||0) - (parsePrice(b.p.preco)||0);
    var ta = Date.parse(a.p.atualizadoEm||'') || 0, tb = Date.parse(b.p.atualizadoEm||'') || 0;
    return tb - ta;
  });
  _dbVisibleCache = lista.map(function(o){ return o.p; });
  var limite = window._dbRenderLimit || 120;
  var total = lista.length;
  var visiveis = lista.slice(0, limite);

  c.innerHTML = '';
  var frag = document.createDocumentFragment();
  visiveis.forEach(function(o){
      var d = o.p, i = o.i;
      var fr = d.formato || 'amanhecer';
      var itemId = String(d._id || '');
      var isSelected = _dbSelection.has(itemId);
      var div = document.createElement('div');
      var stripe = isFruitPromoFormat(fr) ? 'stripe-promo' : (fr === 'amanhecer' || fr === '50x30') ? 'stripe-amanhecer' : (fr === '125x80' || fr === '90x45') ? 'stripe-fruit' : 'stripe-cartaz';
      div.className = 'list-item db-item ' + stripe;
      if(isSelected) div.classList.add('selected');
      var isEditingThis = editingId && d._id && String(editingId) === String(d._id);
      if(isEditingThis){ div.classList.add('editing'); }
      var prClean = sanitizePrice(d.preco).replace(/€\s*$/g, '').trim();
      var pr = prClean ? (escapeHTML(prClean) + " €") : "S/ preço";
      var ivaShow = normIvaClient(d.iva||"");
      var ivaBadge = ivaShow ? ('<span class="iva-badge">IVA '+escapeHTML(ivaShow)+'%</span>') : '';
      var novaFlag = (d.novaEtiqueta === true || d.novaEtiqueta === 'true' || d.novaEtiqueta === 'TRUE');
      var atualizadoMs = Date.parse(d.atualizadoEm || '') || 0;
      var isRecente48h = atualizadoMs > 0 && (Date.now() - atualizadoMs) < (48 * 3600 * 1000);
      var stateBadges = '';
      if(novaFlag && isRecente48h){ stateBadges += ' <span class="chip-red">🆕 NOVA</span>'; }
      if(isEditingThis){
        if(editingDirty){ stateBadges += ' <span class="chip-red pulse">✏️ EDITADA</span>'; }
        else { stateBadges += ' <span class="chip-red">✏️ EM EDIÇÃO</span>'; }
      }
      var dataCriacao = formatDatePT(d.atualizadoEm || '');
      var thumb = d.fotoId ? '<img class="db-thumb" loading="lazy" decoding="async" alt="" src="' + escapeAttr(thumbUrl(d.fotoId, 120)) + '" onerror="this.outerHTML=\'<div class=db-thumb-empty>🏷️</div>\'">' : '<div class="db-thumb-empty">🏷️</div>';
      div.innerHTML =
        '<div class="db-card-top">' +
          '<label class="db-check"><input type="checkbox" data-action="select-db" data-index="' + i + '"' + (isSelected ? ' checked' : '') + '></label>' +
          thumb +
          '<div class="list-item-info">' +
            '<div class="db-title-row">' +
              '<span class="db-name">' + escapeHTML(d.nome||"Sem Nome") + '</span>' +
            '</div>' +
            '<div class="q-meta">' +
              '<span class="db-price-pill">' + pr + '</span> ' +
              '<span class="fmt-badge ' + fmtClass(fr) + '">' + escapeHTML(fmtShort(fr)) + '</span> ' +
              (d.ean ? '<button type="button" class="db-ref-pill ean-copy-pill" data-copy-ean="' + escapeAttr(String(d.ean).trim().toUpperCase()) + '" title="Clique para copiar código de barras">📋 ' + escapeHTML(String(d.ean).trim().toUpperCase()) + '</button> ' : '') +
              (d.codigo && String(d.codigo).trim().toUpperCase() !== String(d.ean||"").trim().toUpperCase() ? '<button type="button" class="db-ref-pill ean-copy-pill" data-copy-ean="' + escapeAttr(String(d.codigo).trim().toUpperCase()) + '" title="Clique para copiar código">📋 ' + escapeHTML(String(d.codigo).trim().toUpperCase()) + '</button> ' : '') +
              ivaBadge +
              (dataCriacao ? '<span class="db-date-pill">' + escapeHTML(dataCriacao) + '</span>' : '') +
              stateBadges +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="db-card-actions">' +
          '<button type="button" class="db-act-btn db-act-edit" data-action="load-db" data-index="' + i + '">✏️ Editar</button>' +
          '<button type="button" class="db-act-btn db-act-queue" data-action="queue-db" data-index="' + i + '">➕ Fila</button>' +
          '<button type="button" class="db-act-btn db-act-del" data-action="remove-db" data-index="' + i + '">🗑️ Apagar</button>' +
        '</div>';
      frag.appendChild(div);
  });
  c.appendChild(frag);
  if(total > limite){
    var more = document.createElement('button');
    more.type = 'button'; more.className = 'btn btn-soft btn-block'; more.style.marginTop = '8px';
    more.textContent = 'Mostrar mais (' + (total - limite) + ' restantes)';
    more.addEventListener('click', function(){ window._dbRenderLimit = limite + 120; renderDb(); });
    c.appendChild(more);
  }
  updateDbBulkState();
}

function updateDbBulkState(){
  var btnSel = $("dbAddSelectedBtn");
  if(btnSel){
    btnSel.disabled = _dbSelection.size === 0;
    if(_dbSelection.size > 0){ btnSel.textContent = "➕ Adicionar " + _dbSelection.size + " à fila"; }
    else { btnSel.textContent = "➕ Adicionar selecionadas"; }
  }
  var btnAll = $("dbSelectAllBtn");
  if(btnAll){
    var visiveis = _dbVisibleCache.filter(function(p){ return p && p._id; });
    var todosSel = visiveis.length > 0 && visiveis.every(function(p){ return _dbSelection.has(String(p._id)); });
    if(todosSel){ btnAll.textContent = "☐ Desselecionar todas"; btnAll.classList.add("on"); }
    else { btnAll.textContent = "☑️ Selecionar todas"; btnAll.classList.remove("on"); }
  }
}

async function saveToDb(options){
  options = options || {};
  var forceNew = !!options.forceNew;
  var forcePrompt = !!options.forcePrompt;
  sanitizePriceAll();
  var data = getFormData();
  if(!data.product && !data.internalCode){ toast("Preencha um nome ou código.","warning"); return {ok:false}; }
  if(infoExtraRequerData(data.infoExtraTipo) && !String(data.infoExtraData||"").trim()){
    setValidationState();
    toast("📅 Preencha a Data a incluir na Informação extra antes de guardar.","error",4500);
    if($("infoExtraData")){ $("infoExtraData").scrollIntoView({behavior:"smooth",block:"center"}); $("infoExtraData").focus(); }
    return {ok:false};
  }
  var fmt = data.presetSizes || 'amanhecer';
  var cod = String(data.internalCode||'').trim().toUpperCase();
  var nom = String(data.product||'').trim().toUpperCase();
  var modo = 'new', targetId = null;
  if(editingId && !forceNew){
    var editRec = savedProducts.find(function(p){ return String(p._id) === String(editingId); });
    var editFmt = editRec ? (editRec.formato || 'amanhecer') : null;
    if(editRec && editFmt === fmt){
      var ch = await choiceDialog('Está a editar uma etiqueta já existente no Drive.\n\nO que pretende fazer?','Guardar etiqueta');
      if(ch === 'cancel') return {ok:false};
      if(ch === 'update'){ modo = 'update'; targetId = editingId; } else { modo = 'variant'; }
    } else if(editRec && editFmt !== fmt){
      modo = 'variant';
      toast('Formato alterado — será criada NOVA etiqueta (o original mantém-se)', 'info', 4200);
    }
  } else if(!forceNew){
    var dupExato = savedProducts.find(function(p){
      var pFmt = p.formato || 'amanhecer';
      if(pFmt !== fmt) return false;
      if(cod && String(p.codigo||'').toUpperCase() === cod) return true;
      if(!cod && nom && String(p.nome||'').toUpperCase() === nom) return true;
      return false;
    });
    if(dupExato || forcePrompt){
      var choice = await choiceDialog(
        (dupExato ? 'Já existe uma etiqueta com a mesma referência e formato (' + fmtShort(fmt) + ').\n\nO que pretende fazer?' : 'Como pretende guardar?'),
        'Guardar'
      );
      if(choice === 'cancel') return {ok:false};
      if(choice === 'update' && dupExato){ modo = 'update'; targetId = dupExato._id; } else { modo = 'variant'; }
    }
  }
  if(modo === 'variant' || modo === 'new'){ data._id = ''; }
  var t0 = Date.now();
  setStatus("A preparar imagem…","loading");
  try{
    var fot = await resolverFotoParaPayload(data);
    if(fot.fotoUrl){ globalOriginalPhoto = fot.fotoUrl; globalProcessedPhoto = fot.fotoUrl; }
    var payload = buildProdutoPayload(data);
    payload.fotoId = fot.fotoId; payload.fotoUrl = fot.fotoUrl;
    payload.formato = fmt;
    if(modo === 'update' && targetId){ payload._id = targetId; payload.novaEtiqueta = false; setStatus("A atualizar no Drive…","loading"); }
    else { payload._id = gerarUUID(); payload.__criarNovo = true; payload.novaEtiqueta = true; setStatus("A guardar NOVA etiqueta (" + fmtShort(fmt) + ")…","loading"); }
    var resp = await api('guardarProduto', payload);
    if(resp && resp._id) payload._id = resp._id;
    atualizarProdutoLocal(payload); renderDb();
    try{ await localforage.setItem(CACHE_KEY,{schemaVersion:CACHE_SCHEMA_VERSION,produtos:savedProducts,banco:bancoFruta,t:Date.now()}); }catch(e){}
    editingDirty = false; editingFromDrive = false;
    if(modo === 'update'){
      editingId = payload._id; editingFormato = fmt; editingCode = payload.codigo || editingCode;
      editingOriginal = JSON.parse(JSON.stringify(payload)); currentFormId = payload._id;
    } else {
      editingId = payload._id; editingCode = payload.codigo||null; editingFormato = fmt;
      editingOriginal = null; currentFormId = payload._id;
    }
    updateEditingBanner(); renderDb(); updateSaveButtonsState();
    var dt = ((Date.now()-t0)/1000).toFixed(1);
    setStatus((modo === 'update' ? "Atualizado" : "NOVA etiqueta criada") + " (" + dt + "s)","success");
    toast((modo === 'update' ? "✏️ Original atualizado" : "🆕 NOVA ETIQUETA") + " · " + fmtShort(fmt), "success", 3400);
    return {ok:true, modo:modo, _id:payload._id};
  }catch(e){ setStatus("Erro ao guardar","error"); toast("Erro ao guardar: " + e.message,"error"); return {ok:false, error:e.message}; }
}
async function saveDbAndQueue(){
  sanitizePriceAll();
  var r = await saveToDb({forcePrompt: true});
  if(r && r.ok){
    var data = getFormData();
    printQueue.push({ qid: gerarQid(), data: data, copies: 1, addedAt: Date.now() });
    renderQueue();
    toast("🖨️ Adicionado à fila também · " + fmtShort(data.presetSizes),"success",2800);
  }
}

function updateBancoCounts(){ var f=0,l=0,o=0; bancoFruta.forEach(function(x){ if(x.tipo==='legume') l++; else if(x.tipo==='outro') o++; else if(x.tipo==='fruta') f++; }); if($("bfCountFruta")) $("bfCountFruta").textContent = f; if($("bfCountLegume")) $("bfCountLegume").textContent = l; if($("bfCountOutro")) $("bfCountOutro").textContent = o; }

function dedupeBancoFruta(lista){
  var arr = ensureArray(lista);
  var seen = {}; var out = [];
  for(var i = arr.length - 1; i >= 0; i--){
    var f = arr[i]; if(!f) continue;
    var nome = String(f.nome||'').trim().toUpperCase();
    var tipo = String(f.tipo||'fruta').trim().toLowerCase();
    var key = nome ? (nome + '|' + tipo) : null;
    if(key){ if(seen[key]) continue; seen[key] = true; }
    out.push(f);
  }
  out.reverse();
  return out;
}

var _BF_PLACEHOLDER = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 110"><rect width="200" height="110" fill="#f1f5f9"/><circle cx="100" cy="55" r="18" fill="none" stroke="#cbd5e1" stroke-width="2"/><path d="M92 55l6 6 12-12" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');

var _bfClickSetup = false;
function _setupBfClick(){
  if(_bfClickSetup) return;
  _bfClickSetup = true;
  var c = $("gradeBancoFruta");
  if(!c) return;
  c.addEventListener('click', async function(e){
    var el = e.target.closest('.bf-card');
    if(!el) return;
    var id = el.dataset.fotoId || '';
    var url = el.dataset.url;
    if(!id && !url) return;
    $('bancoFrutaModal').classList.remove('show');
    setStatus("A preparar imagem…","loading");
    try{
      var cached = id ? await _getThumbFromCache(id, THUMB_GRID_2X) : null;
      if(cached && cached.indexOf('data:') === 0){ globalOriginalPhoto = cached; globalProcessedPhoto = cached; updateCard(); }

      var applyUrl = id ? thumbUrlApply(id) : url;
      var norm = await normalizeUrlForLabel(applyUrl);
      globalOriginalPhoto = norm; globalProcessedPhoto = norm;
      if(!$('product').value.trim()) $('product').value = el.dataset.nome || '';
      updateCard();
      setStatus("");
      toast("Imagem aplicada","success");
    }catch(err){ setStatus("Erro ao carregar imagem","error"); }
  });
}

function renderBancoFruta(filtro){
  filtro = filtro || '';
  var c = $("gradeBancoFruta"); if(!c) return;
  if(_bfObserver){
    try{ c.querySelectorAll('img.bf-img').forEach(function(im){ _bfObserver.unobserve(im); }); }catch(e){}
  }
  bancoFruta = dedupeBancoFruta(bancoFruta);
  var q = filtro.toUpperCase();
  var lista = bancoFruta.filter(function(f){
    if((f.tipo||'') !== bancoTipoFiltro) return false;
    if(q && String(f.nome||'').toUpperCase().indexOf(q) < 0) return false;
    return true;
  });
  updateBancoCounts();
  if(lista.length === 0){
    var msgVazio = bancoFruta.length===0 ? 'Nenhuma imagem no banco ainda.' : (bancoTipoFiltro==='fruta' ? 'Sem frutas com esse filtro.' : (bancoTipoFiltro==='legume' ? 'Sem legumes com esse filtro.' : 'Sem outros produtos ainda. Usa "Fotografar para o banco" ou carrega uma foto e escolhe "Outro Produto".'));
    c.innerHTML = '<div class="bf-empty">' + msgVazio + '</div>';
    return;
  }

  var frag = document.createDocumentFragment();
  for(var i = 0; i < lista.length; i++){
    var f = lista[i];
    var tipo = (f.tipo === 'legume') ? 'legume' : (f.tipo === 'outro' ? 'outro' : 'fruta');
    var card = document.createElement('div');
    card.className = 'bf-card';
    card.dataset.fotoId = f.fotoId || '';
    card.dataset.url = f.fotoUrl || '';
    card.dataset.nome = f.nome || '';

    var img = document.createElement('img');
    img.className = 'bf-img';
    img.setAttribute('loading', 'eager');
    img.setAttribute('decoding', 'async');
    img.setAttribute('alt', '');
    img.src = _BF_PLACEHOLDER;

    if(f.fotoId){
      img.setAttribute('data-fotoid', f.fotoId);
      img.setAttribute('data-size', String(THUMB_GRID_2X));
      if(f.fotoUrl) img.setAttribute('data-fallback', f.fotoUrl);
      var cached = _thumbMemCache[f.fotoId + '_' + THUMB_GRID_2X];
      if(cached){
        if(cached.indexOf('data:') === 0){ img.src = cached; img.classList.add('loaded'); }
        else { img.src = cached; }
      }
    } else if(f.fotoUrl){
      img.src = f.fotoUrl;
      img.classList.add('loaded');
    }

    var tag = document.createElement('span');
    tag.className = 'bf-tag ' + tipo;
    tag.textContent = tipo === 'legume' ? '🥬 Legume' : (tipo === 'outro' ? '📦 Outro' : '🍎 Fruta');

    var nome = document.createElement('div');
    nome.className = 'bf-nome';
    nome.textContent = f.nome || '';

    card.appendChild(img); card.appendChild(tag); card.appendChild(nome);
    frag.appendChild(card);
  }
  c.innerHTML = '';
  c.appendChild(frag);

  _setupBfObserver();
  _setupBfClick();

  var imgs = c.querySelectorAll('img.bf-img[data-fotoid]');
  var PRIMEIROS_RAPIDOS = Math.min(12, imgs.length);
  for(var k = 0; k < PRIMEIROS_RAPIDOS; k++){
    var im = imgs[k];
    var fid = im.getAttribute('data-fotoid');
    var sz = parseInt(im.getAttribute('data-size') || THUMB_GRID_2X, 10);
    if(fid) _aplicarThumb(im, fid, sz);
  }
  if(_bfObserver){
    for(var k2 = PRIMEIROS_RAPIDOS; k2 < imgs.length; k2++) _bfObserver.observe(imgs[k2]);
  } else {
    for(var k3 = PRIMEIROS_RAPIDOS; k3 < imgs.length; k3++){
      var im3 = imgs[k3];
      var fid3 = im3.getAttribute('data-fotoid');
      if(fid3) _aplicarThumb(im3, fid3, parseInt(im3.getAttribute('data-size')||THUMB_GRID_2X,10));
    }
  }

  try{
    var restantes = Array.from(imgs).slice(PRIMEIROS_RAPIDOS, 60).map(function(x){ return x.getAttribute('data-fotoid'); }).filter(Boolean);
    if(restantes.length) setTimeout(function(){ _prefetchThumbs(restantes, THUMB_GRID_2X, 6); }, 700);
  }catch(e){}

  c.querySelectorAll('img.bf-img').forEach(function(img){
    img.addEventListener('load', function(){ img.classList.add('loaded'); }, {once:true});
  });
}
function enhanceAndOptimizeImage(dataUrl, opts){
  opts = opts || {};
  var bright = opts.bright != null ? opts.bright : 103;
  var contrast = opts.contrast != null ? opts.contrast : 106;
  var sat = opts.sat != null ? opts.sat : 106;
  var removeBg = opts.removeBg !== false;
  var maxSize = opts.maxSize || IMG_MAX_SIZE;
  var quality = opts.quality || IMG_QUALITY;
  return new Promise(async function(resolve){
    try{
      var base = removeBg ? await normalizeImageForLabel(dataUrl) : dataUrl;
      var img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = function(){
        try{
          var w = img.width, h = img.height;
          if(w > maxSize || h > maxSize){
            if(w > h){ h = Math.round(h * maxSize / w); w = maxSize; }
            else { w = Math.round(w * maxSize / h); h = maxSize; }
          }
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          var ctx = c.getContext('2d');
          ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
          ctx.clearRect(0, 0, w, h);
          try{ ctx.filter = 'brightness(' + bright + '%) contrast(' + contrast + '%) saturate(' + sat + '%)'; }catch(e){}
          ctx.drawImage(img, 0, 0, w, h);
          ctx.filter = 'none';
          var out = c.toDataURL('image/webp', quality);
          if(!out || out.indexOf('image/webp') === -1) out = c.toDataURL('image/png');
          resolve(out);
        }catch(e){ resolve(base); }
      };
      img.onerror = function(){ resolve(base); };
      img.src = base;
    }catch(e){ resolve(dataUrl); }
  });
}
async function guardarFotoBanco(nome,dataUrl,tipo){
  setStatus("A otimizar e enviar foto para o Drive…","loading");
  try{
    var comp = await enhanceAndOptimizeImage(dataUrl, { bright:103, contrast:106, sat:106, removeBg:true, maxSize:IMG_MAX_SIZE, quality:IMG_QUALITY });
    if(comp.length > IMG_B64_FALLBACK_LIMIT){ comp = await enhanceAndOptimizeImage(dataUrl, { bright:103, contrast:106, sat:106, removeBg:true, maxSize:IMG_MAX_SIZE_FALLBACK, quality:IMG_QUALITY_FALLBACK }); }
    var r = await api('uploadBancoFruta',{base64:comp,nome:nome,tipo:tipo});
    bancoFruta = ensureArray(bancoFruta).filter(function(f){ return String(f.nome||"").toUpperCase() !== nome || (f.tipo||'') !== tipo; });
    bancoFruta.push({nome:r.nome,fotoId:r.id,fotoUrl:r.url,tipo:r.tipo||tipo});
    bancoFruta.sort(function(a,b){ return String(a.nome).localeCompare(String(b.nome),'pt'); });
    renderBancoFruta($("buscaBancoFruta").value);
    try{ await localforage.setItem(CACHE_KEY,{schemaVersion:CACHE_SCHEMA_VERSION,produtos:savedProducts,banco:bancoFruta,t:Date.now()}); }catch(e){}
    setStatus("Foto otimizada e guardada no Drive ✓","success");
    toast("Foto \"" + r.nome + "\" otimizada e guardada no Drive","success",4000);
  }catch(e){ setStatus("Erro ao guardar foto","error"); toast("Erro ao guardar foto: " + e.message,"error"); throw e; }
}
async function otimizarImagensDrive(){
  if(!bancoFruta.length){ toast("Sem imagens no banco para otimizar.","warning"); return; }
  var ok = await confirmDialog("Otimizar as " + bancoFruta.length + " imagens do Drive?");
  if(!ok) return;
  var btn = $("optimizarImagensBtn"), orig = btn ? btn.textContent : '';
  if(btn) btn.disabled = true;
  var done=0,errs=0;
  for(var i=0;i<bancoFruta.length;i++){
    var f = bancoFruta[i];
    if(btn) btn.textContent = "⏳ "+(i+1)+"/"+bancoFruta.length;
    setStatus("A otimizar imagem "+(i+1)+"/"+bancoFruta.length+"…","loading");
    try{
      var url = f.fotoId ? thumbUrlApply(f.fotoId) : f.fotoUrl;
      var resp = await fetch(url,{mode:'cors'}); if(!resp.ok) throw new Error("HTTP "+resp.status);
      var blob = await resp.blob();
      var dataUrl = await new Promise(function(res,rej){ var r=new FileReader(); r.onloadend=function(){ res(r.result); }; r.onerror=rej; r.readAsDataURL(blob); });
      var uniforme = await normalizeImageForLabel(dataUrl);
      var compressed = await compressSmart(uniforme,1400,0.88);
      var r2 = await api('uploadBancoFruta',{base64:compressed,nome:f.nome,tipo:f.tipo||'fruta'});
      f.fotoId = r2.id; f.fotoUrl = r2.url; f.atualizadoEm = new Date().toISOString();
      try{ delete _thumbMemCache[r2.id + '_' + THUMB_GRID_2X]; }catch(e){}
      done++;
    }catch(e){ errs++; }
  }
  if(btn){ btn.disabled = false; btn.textContent = orig || "📉 Otimizar"; }
  bancoFruta = dedupeBancoFruta(bancoFruta);
  try{ await localforage.setItem(CACHE_KEY,{schemaVersion:CACHE_SCHEMA_VERSION,produtos:savedProducts,banco:bancoFruta,t:Date.now()}); }catch(e){}
  renderBancoFruta($("buscaBancoFruta").value);
  setStatus("Otimizadas: "+done+(errs?" · Erros: "+errs:""), errs?"warning":"success");
  toast("✅ Otimizadas: "+done+(errs?" · Erros: "+errs:""),"success",6500);
}

var _updateCardTimer = null;
function updateCard(){
  if(_updateCardTimer) clearTimeout(_updateCardTimer);
  if(editingFromDrive && editingId){ editingDirty = true; }
  _updateCardTimer = setTimeout(function(){
    try{
      sanitizePriceAll(); updateIvaVisual();
      updateCardUnsafe(); setValidationState(); updateEanBadge(); updateCapacityHint();
      updateAllChipStates();
      if(editingFromDrive && editingId){ updateEditingBanner(); if(document.body.dataset.view === 'drive') renderDb(); }
      requestAnimationFrame(fitPreviewCard);
      if(document.getElementById('previewModal').classList.contains('show')){
        var z=_previewZoom, sx=_previewPanX, sy=_previewPanY;
        abrirPreviewModal(); _previewZoom=z; _previewPanX=sx; _previewPanY=sy;
        applyPreviewZoom(true);
      }
    }catch(err){}
  }, 16);
}
function updateCapacityHint(){
  var h = document.getElementById("capacityHint"); if(!h) return;
  var cu = $("capacityUnit").value, cn = parseFloat($("capacity").value)||0, pn = parsePrice($("price").value);
  if(cn<=0 || pn===null){ h.style.display = "none"; return; }
  var info = calcUnitInfo(cu); var pu = pn / (cn * info.normalizar);
  h.textContent = "→ " + pu.toLocaleString("pt-PT",{minimumFractionDigits:2,maximumFractionDigits:2}) + " " + info.refSuffix;
  h.style.display = "block";
}
function updateOrientationVisibility(){
  var fv = $("presetSizes").value;
  var is6x8 = (fv === "80x60");
  var isFP = isFruitPromoFormat(fv);
  var fruitEl = $("fruitCard");
  var showFruitForm = !is6x8 && isLargeFormat(fv);
  if(fruitEl) fruitEl.style.display = showFruitForm ? "flex" : "none";
  $("fruitPromoPanel").style.display = isFP ? "block" : "none";
  var pc = $("promoCard"); if(pc) pc.style.display = isFP ? "none" : "flex";
  var tplFld = $("labelTemplateField"); if(tplFld) tplFld.style.display = isFP ? "none" : "";
  var stpFld = $("labelStampField"); if(stpFld) stpFld.style.display = isFP ? "none" : "";
  if(isFP){
    var cb = $("isPromoActive");
    if(cb && cb.checked){ cb.checked = false; var lbl = cb.closest("label"); if(lbl) lbl.classList.remove("checked"); }
    var op = $("oldPrice");
    if(op && op.value.trim()){ op.value = ""; op.classList.remove("input-error"); }
  }
}
function applyPrintSizes(card,dims){
  if(!card||!dims||!dims.width) return;
  card.classList.add('print-locked');
  if(card.classList.contains('layout-a4-poster')){
    var setA4 = function(sel,mm){ card.querySelectorAll(sel).forEach(function(el){ el.style.setProperty('font-size',mm.toFixed(2)+'mm','important'); }); };
    setA4('.store-text',5.4); setA4('.item-code',5.0); setA4('.product',16.5); setA4('.unit-price-text',5.4);
    setA4('.price',30.0); setA4('.promo-tag',11.5); setA4('.old-price',10.0); setA4('.promo-stamp',7.2);
    setA4('.extra-unit',4.8); setA4('.fruit-full-bar',5.2); setA4('.ean-text',3.8);
    setA4('.promo-text',4.0); setA4('.print-date',4.0); setA4('.promo-dates',4.0); setA4('.iva-text',4.0);
    return;
  }
  var escala = Math.min(dims.width/70,dims.height/38);
  var set = function(sel,mm){ card.querySelectorAll(sel).forEach(function(el){ el.style.setProperty('font-size',(mm*escala).toFixed(3)+'mm','important'); }); };
  set('.store-text',2.7); set('.item-code',1.9); set('.product',3.3); set('.unit-price-text',2.2);
  set('.price',8.4); set('.promo-tag',4.2); set('.old-price',3.8); set('.promo-stamp',2.65);
  set('.extra-unit',2.1); set('.fruit-full-bar',2.15); set('.ean-text',1.8);
  set('.promo-text',2.2); set('.print-date',2.2); set('.promo-dates',2.2); set('.iva-text',2.2);
  var fpEsc = escala * 0.74;
  var setFp = function(sel,mm){ card.querySelectorAll(sel).forEach(function(el){ el.style.setProperty('font-size',(mm*fpEsc).toFixed(3)+'mm','important'); }); };
  setFp('.fp-label', 3.8); setFp('.fp-box.fp-promo .fp-label', 4.0); setFp('.fp-price', 6.2); setFp('.fp-box.fp-promo .fp-price', 7.8); setFp('.fp-unit', 2.1);
}
function _vis(el){
  if(!el) return false;
  var cs = window.getComputedStyle(el);
  if(cs.display === "none" || cs.visibility === "hidden") return false;
  if(cs.position !== 'fixed' && el.offsetParent === null && el !== document.body) return false;
  return true;
}
function _overflow(p){ if(!p) return false; var pr=p.getBoundingClientRect(); if(!pr.height) return false; for(var i=0;i<p.children.length;i++){ var c=p.children[i]; if(!_vis(c)) continue; var cr=c.getBoundingClientRect(); if(cr.height===0) continue; if(cr.top<pr.top-0.5||cr.bottom>pr.bottom+0.5) return true; } return false; }
function _overflowX(p){ if(!p) return false; var pr=p.getBoundingClientRect(); if(!pr.width) return false; for(var i=0;i<p.children.length;i++){ var c=p.children[i]; if(!_vis(c)) continue; var cr=c.getBoundingClientRect(); if(cr.width===0) continue; if(cr.left<pr.left-0.5||cr.right>pr.right+0.5) return true; } return false; }
function autoFitTextSync(el){ if(!el) return; el.style.removeProperty("font-size"); var p=el.parentElement; if(!p) return; void el.offsetHeight; if(!_overflow(p)&&!_overflowX(p)) return; var i=0; while(i<40){ var cur=parseFloat(getComputedStyle(el).fontSize); if(!cur||cur<2.5) break; el.style.setProperty("font-size",(cur*0.92)+"px","important"); i++; void el.offsetHeight; if(!_overflow(p)&&!_overflowX(p)) break; } }

function autoFitFooterText(card){
  if(!card) return;
  var footer = card.querySelector(".footer-container"); if(!footer) return;
  var els = [footer.querySelector(".promo-text"), footer.querySelector(".print-date"), footer.querySelector(".promo-dates"), footer.querySelector(".iva-text")].filter(Boolean);
  if(!els.length) return;
  els.forEach(function(el){ el.style.removeProperty("font-size"); el.style.removeProperty("display"); el.style.removeProperty("text-overflow"); el.style.removeProperty("min-width"); el.style.removeProperty("flex"); });
  els.forEach(function(el){ if(!el.textContent || !el.textContent.trim()) el.style.display = "none"; });
  void footer.offsetHeight;
  var fw = footer.clientWidth; if(!fw) return;
  var isPrintCard = card.id !== 'mainLabelCard';
  var gapPx = isPrintCard ? 6 : 2;
  function totalWidth(){ var t = 0, n = 0; els.forEach(function(el){ if(el.style.display === "none") return; t += isPrintCard ? Math.max(el.scrollWidth, el.getBoundingClientRect().width) : el.scrollWidth; n++; }); t += gapPx * Math.max(0, n - 1); return isPrintCard ? Math.max(t, footer.scrollWidth) : t; }
  var needed = totalWidth();
  var targetW = isPrintCard ? (fw * 0.89) : (fw * 0.98);
  if(needed <= targetW && (!isPrintCard || footer.scrollWidth <= fw - 2)) return;
  var ratio = targetW / Math.max(needed, 1); var baseSize = 0;
  els.forEach(function(el){ if(el.style.display === "none") return; var s = parseFloat(getComputedStyle(el).fontSize) || 0; if(s > baseSize) baseSize = s; });
  if(!baseSize) return;
  var minSz = isPrintCard ? 2.8 : 5.5;
  var newSize = Math.max(minSz, baseSize * ratio);
  els.forEach(function(el){ if(el.style.display === "none") return; el.style.setProperty("font-size", newSize.toFixed(2) + "px", "important"); });
  void footer.offsetHeight;
  var tries = 0;
  while((totalWidth() > targetW || (isPrintCard && footer.scrollWidth > fw - 2)) && newSize > minSz && tries < 18){
    newSize = Math.max(minSz, newSize * 0.93);
    els.forEach(function(el){ if(el.style.display === "none") return; el.style.setProperty("font-size", newSize.toFixed(2) + "px", "important"); });
    void footer.offsetHeight;
    tries++;
  }
}
function autoFitDeposit(card){ if(!card) return; var wrap=card.querySelector(".deposit-row"), el=wrap?wrap.querySelector(".deposit-box"):null; if(!wrap||!el) return; var cs=window.getComputedStyle(wrap); if(cs.display==="none") return; if(!el.textContent||!el.textContent.trim()) return; el.style.removeProperty("font-size"); void el.offsetHeight; var ovf=function(){ var wr=wrap.getBoundingClientRect(); if(!wr.width) return false; var er=el.getBoundingClientRect(); return (er.right>wr.right+0.5)||(er.left<wr.left-0.5); }; if(!ovf()) return; var g=0; while(g<40){ var cur=parseFloat(getComputedStyle(el).fontSize); if(!cur||cur<=2.5) break; el.style.setProperty("font-size",Math.max(2.5,cur*0.92)+"px","important"); g++; void el.offsetHeight; if(!ovf()) return; } }

function autoFitFruitBar(card){
  if(!card) return;
  var bar = card.querySelector('.fruit-full-bar'); if(!bar) return;
  var cs = window.getComputedStyle(bar); if(cs.display === 'none' || cs.visibility === 'hidden') return;
  if(!bar.textContent || !bar.textContent.trim()) return;
  bar.style.removeProperty('font-size'); bar.style.removeProperty('line-height'); bar.style.removeProperty('letter-spacing'); bar.style.removeProperty('padding'); bar.style.removeProperty('transform');
  void bar.offsetHeight;
  var parent = bar.parentElement; if(!parent) return;
  function overflow(){ var pr = parent.getBoundingClientRect(); var br = bar.getBoundingClientRect(); if(br.width > pr.width + 1) return true; if(bar.scrollHeight > bar.clientHeight + 1) return true; if(bar.scrollWidth  > bar.clientWidth  + 1) return true; if(br.bottom > pr.bottom + 1) return true; return false; }
  if(!overflow()) return;
  var g = 0;
  while(g < 60){ var cur = parseFloat(getComputedStyle(bar).fontSize); if(!cur || cur <= 4) break; bar.style.setProperty("font-size", Math.max(4, cur * 0.9).toFixed(2) + "px", "important"); g++; void bar.offsetHeight; if(!overflow()) return; }
  bar.style.setProperty("transform", "scaleX(0.92)", "important"); bar.style.setProperty("transform-origin", "center", "important");
}

function autoFixCardOverflow(card){
  if(!card) return;
  var cr = card.getBoundingClientRect(); if(cr.height <= 0) return;
  var TOL = 2;
  function checkOverflow(){ for(var i = 0; i < card.children.length; i++){ var k = card.children[i]; if(!_vis(k)) continue; var kr = k.getBoundingClientRect(); if(kr.height === 0) continue; if(kr.bottom > cr.bottom + TOL) return true; if(kr.right  > cr.right  + TOL) return true; } return false; }
  if(!checkOverflow()) return;
  autoFitFruitBar(card); if(!checkOverflow()) return;
  try{ autoFitFooterText(card); }catch(e){} if(!checkOverflow()) return;
  try{ autoFitExtraUnit(card); }catch(e){} if(!checkOverflow()) return;
  try{ autoFitDeposit(card); }catch(e){} if(!checkOverflow()) return;
  try{ autoFitDescription(card); }catch(e){} if(!checkOverflow()) return;
  card.style.setProperty("padding", "1px 3px", "important"); if(!checkOverflow()) return;
  var prod = card.querySelector('.product'); if(prod) autoFitTextSync(prod);
}

function autoFitExtraUnit(card){
  if(!card) return;
  var desc = card.querySelector(".col-desc"), el = card.querySelector(".extra-unit");
  if(!desc||!el) return;
  el.style.removeProperty("font-size"); el.style.removeProperty("line-height"); el.style.removeProperty("transform"); el.style.removeProperty("margin-top");
  if(!el.textContent||!el.textContent.trim()||!_vis(el)) return;
  void el.offsetHeight;
  var ovf = function(){ return _overflow(desc) || _overflowX(desc); };
  if(!ovf()) return;
  var g1=0;
  while(g1<120){ var cur=parseFloat(getComputedStyle(el).fontSize); if(!cur||cur<=2.5) break; el.style.setProperty("font-size",Math.max(2.5,cur*0.94)+"px","important"); g1++; void el.offsetHeight; if(!ovf()) return; }
}
function autoFitPromoArea(card){
  if(!card) return;
  var pc = card.querySelector(".col-price"); if(!pc) return;
  var wrap = pc.querySelector(".price-wrapper"); if(!wrap) return;
  var badgeRow = wrap.querySelector(".promo-top-row"), badge = wrap.querySelector(".promo-tag"), oldPrice = wrap.querySelector(".old-price");
  var stampEl = wrap.querySelector(".promo-stamp"), priceEl = wrap.querySelector(".price");
  [badge,oldPrice,stampEl,priceEl].forEach(function(el){
    if(!el) return;
    el.style.removeProperty("font-size");
    el.style.removeProperty("padding");
    el.style.removeProperty("letter-spacing");
    el.style.removeProperty("margin-bottom");
    el.style.removeProperty("line-height");
  });
  if(badgeRow){ badgeRow.style.removeProperty("gap"); badgeRow.style.removeProperty("margin-bottom"); badgeRow.classList.remove("stacked"); }
  void wrap.offsetHeight;
  var pcStyle = window.getComputedStyle(pc);
  var availW = pc.clientWidth - parseFloat(pcStyle.paddingLeft||0) - parseFloat(pcStyle.paddingRight||0);
  if(badgeRow && badgeRow.style.display!=="none" && badge && oldPrice){
    var isCutW = function(){ var rr = badgeRow.getBoundingClientRect(); if(!rr.width||!rr.height) return false; return rr.width > availW + 0.5; };
    if(isCutW()){
      var MIN_TAG=9, MIN_OLD=8, g=0;
      while(g<45 && isCutW()){
        var rr=badgeRow.getBoundingClientRect(); var ratio = Math.max(0.72, Math.min(0.96, availW/rr.width));
        if(ratio>=0.97) break;
        var bSize = parseFloat(getComputedStyle(badge).fontSize)||0, oSize = parseFloat(getComputedStyle(oldPrice).fontSize)||0;
        if(bSize<=MIN_TAG && oSize<=MIN_OLD) break;
        if(badge && bSize>MIN_TAG) badge.style.setProperty("font-size",Math.max(MIN_TAG,bSize*ratio).toFixed(2)+"px","important");
        if(oldPrice && oSize>MIN_OLD) oldPrice.style.setProperty("font-size",Math.max(MIN_OLD,oSize*ratio).toFixed(2)+"px","important");
        g++; void wrap.offsetHeight;
      }
      if(isCutW()){ badgeRow.classList.add("stacked"); badgeRow.style.setProperty("gap","1px","important"); }
    }
  }
  // Proteção vertical/horizontal no preview (deteta corte superior causado por justify-content:center!)
  var previewPriceOverflows = function(){
    var pr = pc.getBoundingClientRect();
    if(!pr.width || !pr.height) return false;
    var items = [stampEl, badgeRow, badge, oldPrice, priceEl];
    for(var i=0;i<items.length;i++){
      var el = items[i];
      if(!el || !_vis(el)) continue;
      var cr = el.getBoundingClientRect();
      if(!cr.width && !cr.height) continue;
      if(cr.top < pr.top - 0.5 || cr.bottom > pr.bottom + 0.5 || cr.left < pr.left - 0.5 || cr.right > pr.right + 0.5) return true;
    }
    var sumH = 0;
    [stampEl, badgeRow, priceEl].forEach(function(el){
      if(!el || !_vis(el)) return;
      var cs = getComputedStyle(el);
      sumH += el.offsetHeight + (parseFloat(cs.marginTop)||0) + (parseFloat(cs.marginBottom)||0);
    });
    return sumH > pc.clientHeight - 0.5;
  };
  if(previewPriceOverflows()){
    if(stampEl && _vis(stampEl)){ stampEl.style.setProperty("padding","1px 6px","important"); stampEl.style.setProperty("margin-bottom","1px","important"); stampEl.style.setProperty("line-height","1.05","important"); }
    if(badgeRow && _vis(badgeRow)){ badgeRow.style.setProperty("margin-bottom","1px","important"); badgeRow.style.setProperty("gap","3px","important"); }
    if(badge && _vis(badge)) badge.style.setProperty("padding","1.5px 6px","important");
    if(oldPrice && _vis(oldPrice)) oldPrice.style.setProperty("padding","1px 4px","important");
    if(priceEl && _vis(priceEl)) priceEl.style.setProperty("line-height","0.92","important");
    void wrap.offsetHeight;
    var shrinkPrev = function(el, f, minPx){
      if(!el || !_vis(el)) return false;
      var cur = parseFloat(getComputedStyle(el).fontSize)||0;
      if(!cur || cur<=minPx) return false;
      el.style.setProperty("font-size", Math.max(minPx, cur*f).toFixed(2)+"px", "important");
      return true;
    };
    var gv = 0;
    while(gv < 28 && previewPriceOverflows()){
      var anyV = false;
      if(shrinkPrev(priceEl, 0.94, 8)) anyV = true;
      if(shrinkPrev(badge, 0.94, 7)) anyV = true;
      if(shrinkPrev(oldPrice, 0.94, 7)) anyV = true;
      if(shrinkPrev(stampEl, 0.93, 6)) anyV = true;
      if(!anyV) break;
      gv++; void wrap.offsetHeight;
    }
  }
}
function autoFitDescription(card){
  if(!card) return;
  var desc = card.querySelector(".col-desc"); if(!desc) return;
  var prod = desc.querySelector(".product"), codeEl = desc.querySelector(".item-code"), unitEl = desc.querySelector(".unit-price-text");
  [prod,codeEl,unitEl].forEach(function(el){ if(el) el.style.removeProperty("font-size"); });
  void desc.offsetHeight;
  var fits = function(){ return !_overflow(desc) && !_overflowX(desc); };
  if(fits()) return;
  [unitEl,codeEl].forEach(function(el){ if(!el) return; var i=0; while(i<40){ var cur=parseFloat(getComputedStyle(el).fontSize); if(!cur||cur<4.5) break; el.style.setProperty("font-size",(cur*0.92)+"px","important"); i++; void desc.offsetHeight; if(fits()) return; } });
}
function autoAdaptImage(card){
  if(!card||!card.classList.contains("has-image")||card.classList.contains("size-tiny")) return;
  card.classList.remove("img-tight","img-mini","img-hidden"); void card.offsetWidth;
  var desc = card.querySelector(".col-desc"), prod = card.querySelector(".product");
  if(prod) autoFitTextSync(prod);
  if(!_overflow(desc)) return;
  card.classList.add("img-tight"); void card.offsetWidth;
  if(prod) autoFitTextSync(prod);
  if(!_overflow(desc)) return;
  card.classList.replace("img-tight","img-mini"); void card.offsetWidth;
  if(prod) autoFitTextSync(prod);
  if(!_overflow(desc)) return;
  card.classList.replace("img-mini","img-hidden");
}
function fitPrintCardClean(card){
  if(!card) return;
  try{
    var shrinkEl = function(el, factor, minPx){
      if(!el || !_vis(el)) return false;
      var cur = parseFloat(getComputedStyle(el).fontSize) || 0;
      if(!cur || cur <= minPx) return false;
      el.style.setProperty('font-size', Math.max(minPx, cur * factor).toFixed(2) + 'px', 'important');
      return true;
    };
    var fitsInsideRect = function(child, parent, tol){
      if(!child || !parent || !_vis(child)) return true;
      var cr = child.getBoundingClientRect(), pr = parent.getBoundingClientRect();
      if(!pr.width || !pr.height || (!cr.width && !cr.height)) return true;
      var t = tol == null ? 0.6 : tol;
      return cr.left >= pr.left - t && cr.right <= pr.right + t && cr.top >= pr.top - t && cr.bottom <= pr.bottom + t;
    };

    // 1. Ajustar zona de preço (.col-price / .price-wrapper / selo / promo / preço) sem NUNCA cortar
    var colPrice = card.querySelector('.col-price');
    var pw = colPrice ? colPrice.querySelector('.price-wrapper') : null;
    var priceEl = pw ? pw.querySelector('.price') : null;
    var promoRow = pw ? pw.querySelector('.promo-top-row') : null;
    var promoTag = pw ? pw.querySelector('.promo-tag') : null;
    var oldPrice = pw ? pw.querySelector('.old-price') : null;
    var stampEl = pw ? pw.querySelector('.promo-stamp') : null;

    if(colPrice && pw && _vis(colPrice)){
      // 1a. Selo promocional: só reduz se realmente ultrapassar a largura útil
      if(stampEl && _vis(stampEl)){
        var gs = 0;
        while(gs < 18 && stampEl.scrollWidth > pw.clientWidth + 1.5){
          if(!shrinkEl(stampEl, 0.93, 6.0)) break;
          gs++; void pw.offsetHeight;
        }
      }
      // 1b. Linha promocional (-20% + preço antigo): só reduz se os filhos realmente excederem pw.clientWidth
      if(promoRow && _vis(promoRow)){
        promoRow.classList.remove('stacked');
        var promoRowWide = function(){
          var wTot = 0;
          if(promoTag && _vis(promoTag)) wTot += promoTag.offsetWidth;
          if(oldPrice && _vis(oldPrice)) wTot += oldPrice.offsetWidth;
          if(promoTag && _vis(promoTag) && oldPrice && _vis(oldPrice)) wTot += 3;
          return (wTot > pw.clientWidth + 1.5) || (promoRow.scrollWidth > pw.clientWidth + 1.5);
        };
        var gp = 0;
        while(gp < 12 && promoRowWide()){
          var c1 = shrinkEl(promoTag, 0.94, 8.5);
          var c2 = shrinkEl(oldPrice, 0.94, 8.0);
          if(!c1 && !c2) break;
          gp++; void pw.offsetHeight;
        }
        if(promoRowWide()){
          promoRow.classList.add('stacked');
          void pw.offsetHeight;
        }
      }
      // 1c. Bloco completo do preço: deteta QUALQUER corte (incluindo corte superior por justify-content:center!)
      var priceOverflows = function(){
        var cw = colPrice.clientWidth;
        var ch = colPrice.clientHeight;
        if(!cw || !ch) return false;
        var pr = colPrice.getBoundingClientRect();
        if(pw.scrollWidth > cw + 1 || pw.scrollHeight > ch + 1) return true;
        if(colPrice.scrollWidth > cw + 1 || colPrice.scrollHeight > ch + 1) return true;
        if(priceEl && _vis(priceEl) && priceEl.scrollWidth > pw.clientWidth + 1) return true;
        // Medição real de bounding rect para apanhar overflow acima do topo (justify-content:center no Chromium)
        var checkEls = [stampEl, promoRow, promoTag, oldPrice, priceEl];
        for(var ci = 0; ci < checkEls.length; ci++){
          var ce = checkEls[ci];
          if(!ce || !_vis(ce)) continue;
          var cr = ce.getBoundingClientRect();
          if(!cr.width && !cr.height) continue;
          if(cr.top < pr.top - 0.4 || cr.bottom > pr.bottom + 0.4 || cr.left < pr.left - 0.5 || cr.right > pr.right + 0.5) return true;
        }
        // Soma real das alturas + margens dos filhos diretos visíveis de .price-wrapper
        var sumH = 0;
        [stampEl, promoRow, priceEl].forEach(function(ce){
          if(!ce || !_vis(ce)) return;
          var cs = getComputedStyle(ce);
          sumH += ce.offsetHeight + (parseFloat(cs.marginTop)||0) + (parseFloat(cs.marginBottom)||0);
        });
        if(sumH > ch - 0.5) return true;
        return false;
      };
      // Passo 1: compactação inteligente de espaçamentos antes de reduzir o preço (mantém legibilidade máxima!)
      if(priceOverflows()){
        if(stampEl && _vis(stampEl)){
          stampEl.style.setProperty('padding', '1px 6px', 'important');
          stampEl.style.setProperty('margin-bottom', '1px', 'important');
          stampEl.style.setProperty('line-height', '1.05', 'important');
        }
        if(promoRow && _vis(promoRow)){
          promoRow.style.setProperty('margin-bottom', '1px', 'important');
          promoRow.style.setProperty('gap', '3px', 'important');
        }
        if(promoTag && _vis(promoTag)){
          promoTag.style.setProperty('padding', '1.5px 6px', 'important');
        }
        if(oldPrice && _vis(oldPrice)){
          oldPrice.style.setProperty('padding', '1px 4px', 'important');
        }
        if(priceEl && _vis(priceEl)){
          priceEl.style.setProperty('line-height', '0.92', 'important');
        }
        void pw.offsetHeight;
      }
      // Passo 2: redução proporcional equilibrada de todo o bloco até caber 100% sem cortar 1px
      var guard = 0;
      while(guard < 34 && priceOverflows()){
        var any = false;
        if(shrinkEl(priceEl, 0.94, 7.5)) any = true;
        if(shrinkEl(promoTag, 0.94, 7.0)) any = true;
        if(shrinkEl(oldPrice, 0.94, 6.8)) any = true;
        if(shrinkEl(stampEl, 0.93, 5.8)) any = true;
        if(!any){
          if(shrinkEl(priceEl, 0.92, 5.5)) any = true;
          if(shrinkEl(promoTag, 0.92, 5.5)) any = true;
          if(shrinkEl(oldPrice, 0.92, 5.2)) any = true;
          if(shrinkEl(stampEl, 0.92, 4.8)) any = true;
        }
        if(!any) break;
        guard++; void pw.offsetHeight;
      }
    }

    // 2. Ajustar coluna de descrição (.col-desc) sem apagar o font-size de impressão (e detetando corte superior!)
    var colDesc = card.querySelector('.col-desc');
    var prodEl = colDesc ? colDesc.querySelector('.product') : null;
    var codeEl = colDesc ? colDesc.querySelector('.item-code') : null;
    var unitEl = colDesc ? colDesc.querySelector('.unit-price-text') : null;
    var extraEl = colDesc ? colDesc.querySelector('.extra-unit') : null;
    if(colDesc && _vis(colDesc)){
      if(card.classList.contains('layout-a4-poster')){
        var gA4 = 0;
        while(gA4 < 20 && prodEl && (prodEl.scrollWidth > colDesc.clientWidth + 2 || colDesc.scrollWidth > colDesc.clientWidth + 2)){
          if(!shrinkEl(prodEl, 0.93, 18.0)) break;
          gA4++; void colDesc.offsetHeight;
        }
      } else {
        var descOverflows = function(){
          if(colDesc.scrollHeight > colDesc.clientHeight + 0.8 || colDesc.scrollWidth > colDesc.clientWidth + 0.8) return true;
          if(_overflow(colDesc) || _overflowX(colDesc)) return true;
          var dr = colDesc.getBoundingClientRect();
          if(!dr.width || !dr.height) return false;
          var dEls = [codeEl, prodEl, unitEl, extraEl];
          var dSumH = 0;
          for(var di = 0; di < dEls.length; di++){
            var de = dEls[di];
            if(!de || !_vis(de)) continue;
            var der = de.getBoundingClientRect();
            if(!der.width && !der.height) continue;
            if(der.top < dr.top - 0.5 || der.bottom > dr.bottom + 0.5 || der.right > dr.right + 0.5) return true;
            var dcs = getComputedStyle(de);
            dSumH += de.offsetHeight + (parseFloat(dcs.marginTop)||0) + (parseFloat(dcs.marginBottom)||0);
          }
          if(dSumH > colDesc.clientHeight + 0.5) return true;
          return false;
        };
        if(descOverflows()){
          if(codeEl && _vis(codeEl)) codeEl.style.setProperty('margin-bottom', '1px', 'important');
          colDesc.style.setProperty('gap', '0.5px', 'important');
          void colDesc.offsetHeight;
        }
        var g2 = 0;
        while(g2 < 35 && descOverflows()){
          var anyD = false;
          if(shrinkEl(prodEl, 0.92, 5.0)) anyD = true;
          if(shrinkEl(unitEl, 0.92, 4.5)) anyD = true;
          if(shrinkEl(extraEl, 0.92, 4.5)) anyD = true;
          if(shrinkEl(codeEl, 0.92, 4.5)) anyD = true;
          if(!anyD) break;
          g2++; void colDesc.offsetHeight;
        }
      }
    }

    // 3. Ajustar caixas Leve 2+ (Fruta Promo): só reduz se o texto exceder REALMENTE a largura da caixa (nunca esmaga a altura!)
    card.querySelectorAll('.fp-box').forEach(function(box){
      if(!_vis(box)) return;
      var cs = getComputedStyle(box);
      var padX = (parseFloat(cs.paddingLeft)||0) + (parseFloat(cs.paddingRight)||0);
      var innerW = Math.max(40, box.clientWidth - padX);
      [['.fp-label', 11], ['.fp-price', 16], ['.fp-unit', 9]].forEach(function(pair){
        var el = box.querySelector(pair[0]), minPx = pair[1];
        if(!el || !_vis(el)) return;
        var gx = 0;
        while(gx < 18 && el.scrollWidth > innerW + 2){
          if(!shrinkEl(el, 0.93, minPx)) break;
          gx++; void box.offsetHeight;
        }
      });
    });

    // 4. Ajustar faixa de fruta, depósito e rodapé sem restaurar tamanhos grandes de ecrã
    var fruitBar = card.querySelector('.fruit-full-bar');
    if(fruitBar && _vis(fruitBar)){
      var gf = 0;
      while(gf < 20 && (fruitBar.scrollHeight > fruitBar.clientHeight + 1.5 || fruitBar.scrollWidth > fruitBar.clientWidth + 1.5)){
        if(!shrinkEl(fruitBar, 0.93, 6.5)) break;
        gf++; void fruitBar.offsetHeight;
      }
    }
    var depWrap = card.querySelector('.deposit-row'), depBox = depWrap ? depWrap.querySelector('.deposit-box') : null;
    if(depWrap && depBox && _vis(depWrap)){
      var gd = 0;
      while(gd < 24 && (depBox.scrollWidth > depWrap.clientWidth + 0.5 || !fitsInsideRect(depBox, depWrap, 0.5))){
        if(!shrinkEl(depBox, 0.90, 4.0)) break;
        gd++; void depWrap.offsetHeight;
      }
    }
    // 4b. Ajustar insígnia de Época Festiva no cabeçalho (se ativa) para nunca cortar em nenhum formato
    var festSlot = card.querySelector('.header-festive-slot'), festPill = festSlot ? festSlot.querySelector('.festive-pill') : null, festTxt = festPill ? festPill.querySelector('.festive-txt') : null;
    if(festSlot && festPill && festTxt && _vis(festSlot)){
      var gn = 0;
      while(gn < 20 && (festPill.scrollWidth > festSlot.clientWidth + 0.5 || festPill.offsetWidth > festSlot.clientWidth + 0.5)){
        if(!shrinkEl(festTxt, 0.90, 3.8)) break;
        gn++; void festSlot.offsetHeight;
      }
    }
    var footer = card.querySelector('.footer-container');
    if(footer && _vis(footer)){
      var fEls = [footer.querySelector('.promo-text'), footer.querySelector('.print-date'), footer.querySelector('.promo-dates'), footer.querySelector('.iva-text')].filter(function(el){ return el && _vis(el) && el.textContent && el.textContent.trim(); });
      var footerOverflows = function(){
        if(footer.scrollWidth > footer.clientWidth + 0.5 || footer.scrollHeight > footer.clientHeight + 0.5) return true;
        var fr = footer.getBoundingClientRect();
        for(var fi = 0; fi < fEls.length; fi++){
          var fcr = fEls[fi].getBoundingClientRect();
          if(fEls[fi].scrollWidth > fEls[fi].clientWidth + 0.5) return true;
          if(fr.width && (fcr.right > fr.right + 0.5 || fcr.bottom > fr.bottom + 0.5)) return true;
        }
        return false;
      };
      var gft = 0;
      while(gft < 30 && footerOverflows()){
        var anyFt = false;
        fEls.forEach(function(el){ if(shrinkEl(el, 0.90, 3.0)) anyFt = true; });
        if(!anyFt) break;
        gft++; void footer.offsetHeight;
      }
    }

    // 5. Verificação global do cartão inteiro (garante 0px de corte no fundo/direita/topo)
    var cardOverflows = function(){
      var cr = card.getBoundingClientRect();
      if(!cr.height || !cr.width) return false;
      if(card.scrollHeight > card.clientHeight + 1 || card.scrollWidth > card.clientWidth + 1) return true;
      for(var i = 0; i < card.children.length; i++){
        var k = card.children[i];
        if(!_vis(k)) continue;
        var kr = k.getBoundingClientRect();
        if(!kr.height && !kr.width) continue;
        if(kr.top < cr.top - 0.8 || kr.bottom > cr.bottom + 0.8 || kr.right > cr.right + 0.8) return true;
      }
      return false;
    };
    var gGlobal = 0;
    while(gGlobal < 20 && cardOverflows()){
      var anyG = false;
      if(shrinkEl(priceEl, 0.91, 5.5)) anyG = true;
      if(shrinkEl(prodEl, 0.91, 4.8)) anyG = true;
      if(shrinkEl(promoTag, 0.91, 4.8)) anyG = true;
      if(shrinkEl(oldPrice, 0.91, 4.8)) anyG = true;
      if(shrinkEl(stampEl, 0.91, 4.2)) anyG = true;
      if(shrinkEl(fruitBar, 0.91, 4.0)) anyG = true;
      if(!anyG) break;
      gGlobal++; void card.offsetHeight;
    }
  }catch(e){}
}
function autoLayoutCard(card){
  if(!card) return;
  var co = function(){ var cr=card.getBoundingClientRect(); if(cr.height<=0) return false; var TOL=2; for(var i=0;i<card.children.length;i++){ var k=card.children[i]; if(!_vis(k)) continue; var kr=k.getBoundingClientRect(); if(kr.height===0) continue; if(kr.bottom>cr.bottom+TOL||kr.top<cr.top-TOL) return true; } return false; };
  if(!co()) return;
  autoFitDescription(card); autoFitFooterText(card); autoFitFruitBar(card);
  if(!co()) return;
  card.style.setProperty("padding","1px 3px","important");
}
var FESTIVE_PRESETS = {
  natal: { text: "BOAS FESTAS", color: "#b91c1c", bg: "#fff5f5", svg: '<svg class="festive-ico" viewBox="0 0 40 24" xmlns="http://www.w3.org/2000/svg"><path d="M19 12 C14 3.5, 6 3, 1.5 8.5 C5 10.5, 4 14, 1.5 17.5 C7 20, 14 19, 19 12 Z" fill="#15803d" stroke="#14532d" stroke-width="1.3" stroke-linejoin="round"/><path d="M17.5 12 C12.5 11.5, 8 11.8, 4 13" fill="none" stroke="#86efac" stroke-width="1.1" stroke-linecap="round"/><path d="M21 12 C26 3.5, 34 3, 38.5 8.5 C35 10.5, 36 14, 38.5 17.5 C33 20, 26 19, 21 12 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.3" stroke-linejoin="round"/><path d="M22.5 12 C27.5 11.5, 32 11.8, 36 13" fill="none" stroke="#86efac" stroke-width="1.1" stroke-linecap="round"/><circle cx="20" cy="10.2" r="3.2" fill="#dc2626" stroke="#7f1d1d" stroke-width="1"/><circle cx="17.2" cy="14.6" r="3" fill="#ef4444" stroke="#7f1d1d" stroke-width="1"/><circle cx="22.8" cy="14.6" r="3" fill="#b91c1c" stroke="#7f1d1d" stroke-width="1"/><circle cx="19" cy="9.2" r="1" fill="#ffffff" opacity="0.9"/><circle cx="16.3" cy="13.7" r="0.9" fill="#ffffff" opacity="0.85"/></svg>' },
  ano_novo: { text: "FELIZ ANO NOVO", color: "#92400e", bg: "#fffbeb", svg: '<svg class="festive-ico" viewBox="0 0 34 26" xmlns="http://www.w3.org/2000/svg"><path d="M17 2 L19.8 9.2 L27.2 10 L21.5 14.8 L23.3 22.2 L17 18.2 L10.7 22.2 L12.5 14.8 L6.8 10 L14.2 9.2 Z" fill="#fbbf24" stroke="#92400e" stroke-width="1.4" stroke-linejoin="round"/><path d="M17 5.2 L18.5 9.8 L17 12.2 L15.5 9.8 Z" fill="#fef3c7" opacity="0.85"/><path d="M5 4 L5.9 6.6 L8.5 7.4 L5.9 8.2 L5 10.8 L4.1 8.2 L1.5 7.4 L4.1 6.6 Z" fill="#f59e0b"/><path d="M29.5 14.5 L30.3 16.8 L32.6 17.5 L30.3 18.2 L29.5 20.5 L28.7 18.2 L26.4 17.5 L28.7 16.8 Z" fill="#f59e0b"/></svg>' },
  pascoa: { text: "FELIZ PÁSCOA", color: "#6d28d9", bg: "#f5f3ff", svg: '<svg class="festive-ico" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><ellipse cx="14" cy="14.5" rx="8.5" ry="10.8" fill="#ede9fe" stroke="#5b21b6" stroke-width="1.8"/><path d="M6.2 12.2 L9.5 14.8 L14 11.5 L18.5 14.8 L21.8 12.2" fill="none" stroke="#db2777" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.6 18.2 Q14 21 21.4 18.2" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/><circle cx="10.5" cy="8.8" r="1.4" fill="#7c3aed"/><circle cx="14" cy="7.5" r="1.4" fill="#ec4899"/><circle cx="17.5" cy="8.8" r="1.4" fill="#7c3aed"/></svg>' },
  namorados: { text: "DIA DOS NAMORADOS", color: "#be123c", bg: "#fff1f2", svg: '<svg class="festive-ico" viewBox="0 0 28 26" xmlns="http://www.w3.org/2000/svg"><path d="M14 23.2 C14 23.2 2.8 16 2.8 8.6 C2.8 4.8 5.8 2.2 9.2 2.2 C11.4 2.2 13.1 3.4 14 5.2 C14.9 3.4 16.6 2.2 18.8 2.2 C22.2 2.2 25.2 4.8 25.2 8.6 C25.2 16 14 23.2 14 23.2 Z" fill="#e11d48" stroke="#881337" stroke-width="1.5" stroke-linejoin="round"/><path d="M7.2 7.2 C7.8 5.4 9.5 4.8 11 5.4" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.75"/></svg>' },
  mae: { text: "DIA DA MÃE", color: "#be185d", bg: "#fdf2f8", svg: '<svg class="festive-ico" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><circle cx="14" cy="7" r="4.5" fill="#ec4899" stroke="#9d174d" stroke-width="1.2"/><circle cx="20.6" cy="11.8" r="4.5" fill="#f472b6" stroke="#9d174d" stroke-width="1.2"/><circle cx="18.1" cy="19.5" r="4.5" fill="#ec4899" stroke="#9d174d" stroke-width="1.2"/><circle cx="9.9" cy="19.5" r="4.5" fill="#f472b6" stroke="#9d174d" stroke-width="1.2"/><circle cx="7.4" cy="11.8" r="4.5" fill="#ec4899" stroke="#9d174d" stroke-width="1.2"/><circle cx="14" cy="14" r="3.9" fill="#fbbf24" stroke="#b45309" stroke-width="1.3"/><circle cx="12.8" cy="12.8" r="1.1" fill="#ffffff" opacity="0.85"/></svg>' },
  pai: { text: "DIA DO PAI", color: "#1d4ed8", bg: "#eff6ff", svg: '<svg class="festive-ico" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><path d="M14 2.4 L17.2 9.8 L25.2 10.6 L19.1 15.8 L20.9 23.6 L14 19.4 L7.1 23.6 L8.9 15.8 L2.8 10.6 L10.8 9.8 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 6 L15.8 10.5 L14 13 L12.2 10.5 Z" fill="#93c5fd" opacity="0.8"/></svg>' },
  verao: { text: "BOM VERÃO", color: "#b45309", bg: "#fffbeb", svg: '<svg class="festive-ico" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><circle cx="14" cy="14" r="6" fill="#fbbf24" stroke="#b45309" stroke-width="1.6"/><circle cx="12.2" cy="12.2" r="1.6" fill="#fef3c7" opacity="0.9"/><g stroke="#d97706" stroke-width="2.2" stroke-linecap="round"><line x1="14" y1="2.2" x2="14" y2="5.4"/><line x1="14" y1="22.6" x2="14" y2="25.8"/><line x1="2.2" y1="14" x2="5.4" y2="14"/><line x1="22.6" y1="14" x2="25.8" y2="14"/><line x1="5.7" y1="5.7" x2="8" y2="8"/><line x1="20" y1="20" x2="22.3" y2="22.3"/><line x1="22.3" y1="5.7" x2="20" y2="8"/><line x1="8" y1="20" x2="5.7" y2="22.3"/></g></svg>' },
  aniversario: { text: "ANIVERSÁRIO", color: "#b91c1c", bg: "#fff5f5", svg: '<svg class="festive-ico" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><path d="M14 2.5 L17.1 9.8 L25 10.7 L19 15.8 L20.8 23.6 L14 19.5 L7.2 23.6 L9 15.8 L3 10.7 L10.9 9.8 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.4" stroke-linejoin="round"/><circle cx="14" cy="13.8" r="2.6" fill="#fde047" stroke="#b45309" stroke-width="0.9"/><circle cx="4.2" cy="5" r="1.5" fill="#f59e0b"/><circle cx="24" cy="5.5" r="1.5" fill="#2563eb"/></svg>' },
  custom: { text: "", color: "#b91c1c", bg: "#fff5f5", svg: '<svg class="festive-ico" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><path d="M14 2.8 L16.9 10.2 L24.6 12.2 L16.9 14.8 L14 22.8 L11.1 14.8 L3.4 12.2 L11.1 10.2 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.3" stroke-linejoin="round"/><circle cx="14" cy="12.6" r="2" fill="#fde047"/></svg>' }
};
function renderFestiveSlot(slotEl, season, customText){
  if(!slotEl) return;
  var key = String(season || "").trim();
  var preset = FESTIVE_PRESETS[key];
  var label = key === "custom" ? String(customText || "").trim().toUpperCase() : (preset ? preset.text : "");
  if(!preset || !label){
    slotEl.innerHTML = "";
    slotEl.classList.remove("show");
    return;
  }
  slotEl.innerHTML = '<span class="festive-pill" style="--fp-color:' + preset.color + ';--fp-bg:' + (preset.bg || '#ffffff') + '">' + preset.svg + '<span class="festive-txt"></span></span>';
  var txtEl = slotEl.querySelector('.festive-txt');
  if(txtEl) txtEl.textContent = label;
  slotEl.classList.add("show");
  var pillEl = slotEl.querySelector('.festive-pill');
  if(pillEl && txtEl && slotEl.clientWidth > 10){
    var g = 0;
    while(g < 18 && (pillEl.scrollWidth > slotEl.clientWidth + 0.5 || pillEl.offsetWidth > slotEl.clientWidth + 0.5)){
      var cur = parseFloat(getComputedStyle(txtEl).fontSize) || 0;
      if(!cur || cur <= 4.5) break;
      txtEl.style.setProperty('font-size', Math.max(4.5, cur * 0.91).toFixed(2) + 'px', 'important');
      g++; void slotEl.offsetHeight;
    }
  }
}
var GIFT_THEMES = {
  natal: { badge: "OFERTA DE NATAL", title: "Boas Festas", msg: "Com votos de um Feliz Natal e um Próspero Ano Novo!", accent: "#991b1b", subC: "#15803d", ribbon: "linear-gradient(90deg,#991b1b 0%,#dc2626 50%,#991b1b 100%)", leaf1: "#15803d", leaf2: "#16a34a", dot: "#dc2626", svg: '<svg class="gift-ico-svg" viewBox="0 0 40 24" xmlns="http://www.w3.org/2000/svg"><path d="M19 12 C14 3.5, 6 3, 1.5 8.5 C5 10.5, 4 14, 1.5 17.5 C7 20, 14 19, 19 12 Z" fill="#15803d" stroke="#14532d" stroke-width="1.2"/><path d="M21 12 C26 3.5, 34 3, 38.5 8.5 C35 10.5, 36 14, 38.5 17.5 C33 20, 26 19, 21 12 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.2"/><circle cx="20" cy="10.2" r="3.2" fill="#dc2626" stroke="#7f1d1d" stroke-width="0.9"/><circle cx="17.2" cy="14.6" r="3" fill="#ef4444" stroke="#7f1d1d" stroke-width="0.9"/><circle cx="22.8" cy="14.6" r="3" fill="#b91c1c" stroke="#7f1d1d" stroke-width="0.9"/></svg>' },
  ano_novo: { badge: "OFERTA ESPECIAL", title: "Feliz Ano Novo", msg: "Desejamos-lhe um novo ano repleto de saúde, alegria e sucesso!", accent: "#92400e", subC: "#b45309", ribbon: "linear-gradient(90deg,#92400e 0%,#d97706 50%,#92400e 100%)", leaf1: "#d97706", leaf2: "#f59e0b", dot: "#fbbf24", svg: '<svg class="gift-ico-svg" viewBox="0 0 34 26" xmlns="http://www.w3.org/2000/svg"><path d="M17 2 L19.8 9.2 L27.2 10 L21.5 14.8 L23.3 22.2 L17 18.2 L10.7 22.2 L12.5 14.8 L6.8 10 L14.2 9.2 Z" fill="#fbbf24" stroke="#92400e" stroke-width="1.4" stroke-linejoin="round"/><path d="M5 4 L5.9 6.6 L8.5 7.4 L5.9 8.2 L5 10.8 L4.1 8.2 L1.5 7.4 L4.1 6.6 Z" fill="#f59e0b"/></svg>' },
  reis: { badge: "MIMO DE REIS", title: "Feliz Dia de Reis", msg: "Uma doce lembrança para celebrar esta tradição tão especial!", accent: "#92400e", subC: "#7c3aed", ribbon: "linear-gradient(90deg,#78350f 0%,#d97706 50%,#78350f 100%)", leaf1: "#b45309", leaf2: "#f59e0b", dot: "#7c3aed", svg: '<svg class="gift-ico-svg" viewBox="0 0 34 24" xmlns="http://www.w3.org/2000/svg"><path d="M4 19 L6 7 L12 13 L17 4 L22 13 L28 7 L30 19 Z" fill="#fbbf24" stroke="#92400e" stroke-width="1.5" stroke-linejoin="round"/><circle cx="17" cy="14" r="2.2" fill="#dc2626"/><circle cx="10.5" cy="15.5" r="1.8" fill="#2563eb"/><circle cx="23.5" cy="15.5" r="1.8" fill="#16a34a"/></svg>' },
  namorados: { badge: "COM TODO O CARINHO", title: "Dia dos Namorados", msg: "Um mimo especial para celebrar o amor e a amizade!", accent: "#be123c", subC: "#e11d48", ribbon: "linear-gradient(90deg,#9f1239 0%,#e11d48 50%,#9f1239 100%)", leaf1: "#e11d48", leaf2: "#fb7185", dot: "#be123c", svg: '<svg class="gift-ico-svg" viewBox="0 0 28 26" xmlns="http://www.w3.org/2000/svg"><path d="M14 23.2 C14 23.2 2.8 16 2.8 8.6 C2.8 4.8 5.8 2.2 9.2 2.2 C11.4 2.2 13.1 3.4 14 5.2 C14.9 3.4 16.6 2.2 18.8 2.2 C22.2 2.2 25.2 4.8 25.2 8.6 C25.2 16 14 23.2 14 23.2 Z" fill="#e11d48" stroke="#881337" stroke-width="1.5"/></svg>' },
  carnaval: { badge: "OFERTA FESTIVA", title: "Bom Carnaval", msg: "Um pequeno mimo para alegrar ainda mais a sua festa!", accent: "#7c3aed", subC: "#d97706", ribbon: "linear-gradient(90deg,#6d28d9 0%,#ec4899 50%,#f59e0b 100%)", leaf1: "#7c3aed", leaf2: "#ec4899", dot: "#f59e0b", svg: '<svg class="gift-ico-svg" viewBox="0 0 34 22" xmlns="http://www.w3.org/2000/svg"><path d="M3 11 C3 5, 11 4, 17 8 C23 4, 31 5, 31 11 C31 17, 23 19, 17 15 C11 19, 3 17, 3 11 Z" fill="#7c3aed" stroke="#4c1d95" stroke-width="1.4"/><ellipse cx="11" cy="11" rx="3.2" ry="2.2" fill="#ffffff"/><ellipse cx="23" cy="11" rx="3.2" ry="2.2" fill="#ffffff"/><circle cx="17" cy="6.5" r="2" fill="#fbbf24"/></svg>' },
  pai: { badge: "OFERTA ESPECIAL", title: "Feliz Dia do Pai", msg: "Uma pequena oferta para celebrar o melhor pai do mundo!", accent: "#1d4ed8", subC: "#1e40af", ribbon: "linear-gradient(90deg,#1e3a8a 0%,#2563eb 50%,#1e3a8a 100%)", leaf1: "#1d4ed8", leaf2: "#3b82f6", dot: "#fbbf24", svg: '<svg class="gift-ico-svg" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><path d="M14 2.4 L17.2 9.8 L25.2 10.6 L19.1 15.8 L20.9 23.6 L14 19.4 L7.1 23.6 L8.9 15.8 L2.8 10.6 L10.8 9.8 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.5" stroke-linejoin="round"/></svg>' },
  pascoa: { badge: "MIMO DE PÁSCOA", title: "Feliz Páscoa", msg: "Uma doce lembrança para adoçar a sua Páscoa. Obrigado pela preferência!", accent: "#6d28d9", subC: "#7c3aed", ribbon: "linear-gradient(90deg,#5b21b6 0%,#7c3aed 50%,#5b21b6 100%)", leaf1: "#7c3aed", leaf2: "#a78bfa", dot: "#ec4899", svg: '<svg class="gift-ico-svg" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><ellipse cx="14" cy="14.5" rx="8.5" ry="10.8" fill="#ede9fe" stroke="#5b21b6" stroke-width="1.8"/><path d="M6.2 12.2 L9.5 14.8 L14 11.5 L18.5 14.8 L21.8 12.2" fill="none" stroke="#db2777" stroke-width="2"/><path d="M6.6 18.2 Q14 21 21.4 18.2" fill="none" stroke="#f59e0b" stroke-width="2"/></svg>' },
  mae: { badge: "COM TODO O CARINHO", title: "Feliz Dia da Mãe", msg: "Um pequeno gesto de carinho neste dia tão especial!", accent: "#be185d", subC: "#db2777", ribbon: "linear-gradient(90deg,#9d174d 0%,#db2777 50%,#9d174d 100%)", leaf1: "#ec4899", leaf2: "#f472b6", dot: "#fbbf24", svg: '<svg class="gift-ico-svg" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><circle cx="14" cy="7" r="4.5" fill="#ec4899"/><circle cx="20.6" cy="11.8" r="4.5" fill="#f472b6"/><circle cx="18.1" cy="19.5" r="4.5" fill="#ec4899"/><circle cx="9.9" cy="19.5" r="4.5" fill="#f472b6"/><circle cx="7.4" cy="11.8" r="4.5" fill="#ec4899"/><circle cx="14" cy="14" r="3.9" fill="#fbbf24" stroke="#b45309" stroke-width="1.2"/></svg>' },
  crianca: { badge: "MIMINHO ESPECIAL", title: "Feliz Dia da Criança", msg: "Uma pequena surpresa cheia de cor e alegria!", accent: "#0284c7", subC: "#ea580c", ribbon: "linear-gradient(90deg,#0284c7 0%,#06b6d4 50%,#0284c7 100%)", leaf1: "#0284c7", leaf2: "#38bdf8", dot: "#f59e0b", svg: '<svg class="gift-ico-svg" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><ellipse cx="11" cy="11" rx="6" ry="7.5" fill="#ef4444" stroke="#991b1b" stroke-width="1.2"/><ellipse cx="18.5" cy="12.5" rx="5.5" ry="7" fill="#fbbf24" stroke="#b45309" stroke-width="1.2"/><path d="M11 18.5 Q10 23 13 26 M18.5 19.5 Q19.5 23 17 26" fill="none" stroke="#64748b" stroke-width="1.3"/></svg>' },
  santos: { badge: "FESTAS POPULARES", title: "Bons Santos Populares", msg: "Um pequeno mimo para celebrar as nossas festas tradicionais!", accent: "#15803d", subC: "#dc2626", ribbon: "linear-gradient(90deg,#15803d 0%,#16a34a 50%,#15803d 100%)", leaf1: "#15803d", leaf2: "#22c55e", dot: "#dc2626", svg: '<svg class="gift-ico-svg" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><circle cx="14" cy="10" r="7.5" fill="#16a34a" stroke="#14532d" stroke-width="1.3"/><path d="M9 17 L19 17 L17.5 25 L10.5 25 Z" fill="#b45309" stroke="#78350f" stroke-width="1.3"/><circle cx="14" cy="9" r="2.2" fill="#dc2626"/></svg>' },
  verao: { badge: "BOAS FÉRIAS", title: "Bom Verão", msg: "Desejamos-lhe excelentes dias de sol e descanso. Obrigado!", accent: "#b45309", subC: "#0284c7", ribbon: "linear-gradient(90deg,#d97706 0%,#f59e0b 50%,#d97706 100%)", leaf1: "#f59e0b", leaf2: "#fbbf24", dot: "#0284c7", svg: '<svg class="gift-ico-svg" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><circle cx="14" cy="14" r="6" fill="#fbbf24" stroke="#b45309" stroke-width="1.6"/><g stroke="#d97706" stroke-width="2.2" stroke-linecap="round"><line x1="14" y1="2.2" x2="14" y2="5.4"/><line x1="14" y1="22.6" x2="14" y2="25.8"/><line x1="2.2" y1="14" x2="5.4" y2="14"/><line x1="22.6" y1="14" x2="25.8" y2="14"/></g></svg>' },
  halloween: { badge: "DOÇURA OU TRAVESSURA", title: "Feliz Halloween", msg: "Uma pequena doçura para celebrar esta noite especial!", accent: "#c2410c", subC: "#7c3aed", ribbon: "linear-gradient(90deg,#9a3412 0%,#ea580c 50%,#9a3412 100%)", leaf1: "#ea580c", leaf2: "#fb923c", dot: "#7c3aed", svg: '<svg class="gift-ico-svg" viewBox="0 0 28 26" xmlns="http://www.w3.org/2000/svg"><ellipse cx="14" cy="15" rx="10" ry="8.5" fill="#ea580c" stroke="#9a3412" stroke-width="1.4"/><rect x="12.6" y="3.5" width="2.8" height="4" rx="1" fill="#15803d"/><polygon points="9,12 12,14 9,15" fill="#fef08a"/><polygon points="19,12 16,14 19,15" fill="#fef08a"/><path d="M9.5 18 Q14 21 18.5 18" fill="none" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round"/></svg>' },
  obrigado: { badge: "OFERTA AO CLIENTE", title: "Muito Obrigado", msg: "Uma pequena oferta para agradecer a sua confiança e preferência!", accent: "#15803d", subC: "#15803d", ribbon: "linear-gradient(90deg,#166534 0%,#16a34a 50%,#166534 100%)", leaf1: "#15803d", leaf2: "#22c55e", dot: "#dc2626", svg: '<svg class="gift-ico-svg" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="12" width="20" height="13" rx="2" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.3"/><rect x="3" y="8" width="22" height="5" rx="1.5" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.3"/><rect x="12.2" y="8" width="3.6" height="17" fill="#fbbf24"/></svg>' },
  custom: { badge: "OFERTA ESPECIAL", title: "Para Si", msg: "Obrigado pela sua preferência!", accent: "#b91c1c", subC: "#b91c1c", ribbon: "linear-gradient(90deg,#991b1b 0%,#dc2626 50%,#991b1b 100%)", leaf1: "#15803d", leaf2: "#16a34a", dot: "#dc2626", svg: '<svg class="gift-ico-svg" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><path d="M14 2.8 L16.9 10.2 L24.6 12.2 L16.9 14.8 L14 22.8 L11.1 14.8 L3.4 12.2 L11.1 10.2 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.3"/></svg>' }
};
function renderGiftLayer(layerEl, d){
  if(!layerEl) return;
  var key = (d && d.giftSeason && GIFT_THEMES[d.giftSeason]) ? d.giftSeason : "natal";
  var style = (d && d.giftStyle) ? d.giftStyle : "luxo";
  var th = GIFT_THEMES[key] || GIFT_THEMES.natal;
  var badge = (d && d.giftBadge !== undefined && d.giftBadge !== "") ? d.giftBadge : th.badge;
  var title = (d && d.giftTitle !== undefined && d.giftTitle !== "") ? d.giftTitle : th.title;
  var msg = (d && d.giftMessage !== undefined && d.giftMessage !== "") ? d.giftMessage : th.msg;
  var logoHtml = '<div class="gift-logo-foot"><img src="logo-unificado.png?v=53" loading="eager" decoding="async" alt="Balcão Agrícola | Amanhecer"></div>';
  if(style === "fita"){
    layerEl.innerHTML =
      '<div class="gift-wrap-fita" style="--g-accent:' + th.accent + ';--g-sub:' + th.subC + '">' +
        '<div class="gift-fita-bar" style="background:' + th.ribbon + '"><span class="gift-sub">' + escapeHTML(badge) + '</span><span class="gift-fita-goldline"></span></div>' +
        '<div class="gift-fita-medal">' + th.svg + '</div>' +
        '<div class="gift-body"><div class="gift-title" style="color:#0f172a">' + escapeHTML(title) + '</div>' + (msg ? '<div class="gift-msg">' + escapeHTML(msg) + '</div>' : '') + '</div>' +
        logoHtml +
      '</div>';
  } else if(style === "botanico"){
    var cornerSvg = '<svg class="gift-bot-corner {{POS}}" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"><path d="M2 2 C18 4, 28 14, 34 26 C20 26, 8 18, 2 2 Z" fill="' + th.leaf1 + '" opacity="0.88"/><path d="M2 2 C6 18, 16 28, 28 36 C14 34, 4 22, 2 2 Z" fill="' + th.leaf2 + '" opacity="0.72"/><circle cx="15" cy="14" r="3.4" fill="' + th.dot + '"/><circle cx="21" cy="11" r="2.5" fill="' + th.dot + '" opacity="0.85"/><circle cx="11" cy="21" r="2.5" fill="' + th.dot + '" opacity="0.85"/></svg>';
    layerEl.innerHTML =
      '<div class="gift-wrap-botanico" style="--g-accent:' + th.accent + ';--g-sub:' + th.subC + '">' +
        cornerSvg.replace('{{POS}}','tl') + cornerSvg.replace('{{POS}}','br') +
        (badge ? '<div class="gift-sub" style="z-index:2">' + escapeHTML(badge) + '</div>' : '') +
        '<div class="gift-body"><div class="gift-title">' + escapeHTML(title) + '</div>' + (msg ? '<div class="gift-msg">' + escapeHTML(msg) + '</div>' : '') + '</div>' +
        logoHtml +
      '</div>';
  } else {
    layerEl.innerHTML =
      '<div class="gift-wrap-luxo" style="--g-accent:' + th.accent + ';--g-sub:#a17a26">' +
        '<div class="gift-luxo-outer"><div class="gift-luxo-inner">' +
          '<span class="gift-corner-star tl">✦</span><span class="gift-corner-star tr">✦</span><span class="gift-corner-star bl">✦</span><span class="gift-corner-star br">✦</span>' +
          '<div class="gift-orn-row"><span class="gift-orn-line"></span>' + th.svg + '<span class="gift-orn-line"></span></div>' +
          '<div class="gift-body">' +
            (badge ? '<div class="gift-sub">' + escapeHTML(badge) + '</div>' : '') +
            '<div class="gift-title">' + escapeHTML(title) + '</div>' +
            (msg ? '<div class="gift-msg">' + escapeHTML(msg) + '</div>' : '') +
          '</div>' +
          logoHtml +
        '</div></div>' +
      '</div>';
  }
}
function displayStore(){ return ""; }
function updateCardUnsafe(){
  try{
    var festiveVal = $("festiveSeason") ? $("festiveSeason").value : "";
    var festiveCustomVal = $("festiveCustomText") ? $("festiveCustomText").value.trim().toUpperCase() : "";
    var productVal = ($("product").value||"").trim().toUpperCase();
    var codeVal = ($("internalCode").value||"").trim().toUpperCase();
    var barcodeToDraw = ($("ean").value||"").trim().toUpperCase();
    var priceNum = parsePrice($("price").value);
    var oldPriceNum = parsePrice($("oldPrice").value);
    var promoPriceNum = parsePrice($("promoPrice").value);
    var isPromo = $("isPromoActive").checked;
    var fv = $("presetSizes").value;
    var isAmanhecer = fv === "amanhecer";
    var isFP = isFruitPromoFormat(fv);
    var isGift = isGiftFormat(fv);
    var dims = getDimensions();
    var capUnit = $("capacityUnit").value;
    var capNum = parseFloat($("capacity").value)||0;
    var card = $("mainLabelCard");
    card.style.removeProperty("transform");
    applyLabelTheme(card, currentLabelTheme, currentLabelCustomColor, currentLabelTemplate, currentLabelStamp);
    if(isFP) card.classList.add("layout-fruit-promo"); else card.classList.remove("layout-fruit-promo");
    card.classList.toggle("layout-gift-card", isGift);
    document.body.classList.toggle("is-gift-mode", isGift);
    card.classList.toggle("layout-a4-poster", fv === "A4");
    var gp = $("giftModePanel"); if(gp) gp.style.display = isGift ? "" : "none";
    if(fv === "amanhecer_oficial" || fv === "oferta_70x40"){ card.style.width="404px"; card.style.height="231px"; applySizeClass(card,70,40); }
    else if(isAmanhecer){ card.style.width="380px"; card.style.height="214px"; applySizeClass(card,70,38); }
    else { var pw = dims.width*4, ph = dims.height*4; var ratio = pw/ph; if(pw>500){ pw=500; ph=pw/ratio; } if(ph>380){ ph=380; pw=ph*ratio; } card.style.width = pw+"px"; card.style.height = ph+"px"; applySizeClass(card,dims.width,dims.height); }
    if(isGift){
      renderGiftLayer($("cardGiftLayer"), getFormData());
      try{ var pmF0=$("pmFmt"), pmD0=$("pmDim"); if(pmF0) pmF0.textContent = fmtLabel(fv); if(pmD0) pmD0.textContent = dims.width + "×" + dims.height + " mm"; updateReadyChecklist(); }catch(e){}
      return;
    }
    renderFestiveSlot($("cardFestiveSlot"), festiveVal, festiveCustomVal);
    try{ var pmF=$("pmFmt"), pmD=$("pmDim"); if(pmF) pmF.textContent = fmtLabel(fv); if(pmD) pmD.textContent = dims.width + "×" + dims.height + " mm"; updateReadyChecklist(); }catch(e){}
    setProductText($("cardProduct"), productVal || "NOME DO PRODUTO");
    if(codeVal){ $("cardCode").style.display = "block"; $("cardCode").textContent = codeVal; } else { $("cardCode").style.display = "none"; }
    var info = calcUnitInfo(capUnit);
    if(isPromo && oldPriceNum !== null && !isFP){
      $("cardPromoTopRow").style.display = "flex";
      setOldPriceText($("cardOldPrice"), oldPriceNum.toLocaleString("pt-PT",{minimumFractionDigits:2,maximumFractionDigits:2})+" €");
      if(priceNum !== null && oldPriceNum > priceNum){ var d = Math.floor(((oldPriceNum-priceNum)/oldPriceNum)*100); $("cardPromoTag").textContent = "-"+d+"%"; $("cardPromoTag").style.display = "inline-block"; } else { $("cardPromoTag").style.display = "inline-block"; $("cardPromoTag").textContent = "-0%"; }
    } else { $("cardPromoTopRow").style.display = "none"; $("cardOldPrice").textContent = ""; }
    if(priceNum !== null){
      var f = priceNum.toLocaleString("pt-PT",{minimumFractionDigits:2,maximumFractionDigits:2});
      if(capNum > 0){ $("cardPrice").innerHTML = f + '<span class="unit-inline">' + info.mainSuffix + '</span>'; var pu = priceNum / (capNum * info.normalizar); $("cardUnitPrice").innerHTML = pu.toLocaleString("pt-PT",{minimumFractionDigits:2,maximumFractionDigits:2}) + " " + info.refSuffix; $("cardUnitPrice").style.display = "block"; }
      else { $("cardPrice").innerHTML = f + '<span class="unit-inline">' + info.mainSuffix + '</span>'; $("cardUnitPrice").style.display = "none"; }
    } else { $("cardPrice").innerHTML = '0,00<span class="unit-inline">' + info.mainSuffix + '</span>'; $("cardUnitPrice").style.display = "none"; }
    if(isFP){
      var pu2 = $("promoUnit").value || "KG", pm = $("promoMinQty").value || "2";
      $("cardFpNormalPrice").textContent = (priceNum !== null) ? priceNum.toLocaleString("pt-PT",{minimumFractionDigits:2,maximumFractionDigits:2})+" €" : "0,00 €";
      $("cardFpNormalUnit").textContent = "/ " + pu2;
      $("cardFpPromoPrice").textContent = (promoPriceNum !== null) ? promoPriceNum.toLocaleString("pt-PT",{minimumFractionDigits:2,maximumFractionDigits:2})+" €" : "0,00 €";
      $("cardFpPromoUnit").textContent = "/ " + pu2;
      $("cardFpPromoLabel").textContent = (pu2 === "KG") ? "LEVE " + pm + " KG OU MAIS" : "LEVE " + pm + " UN OU MAIS";
    }
    var org = ($("origem").value||"").trim().toUpperCase(), cat = ($("categoria").value||"").trim().toUpperCase(), cal = ($("calibre").value||"").trim().toUpperCase();
    var parts = [];
    if(org) parts.push("Origem: " + org); if(cat) parts.push("Cat. " + cat); if(cal) parts.push("Cal. " + cal);
    if(parts.length > 0){ $("cardFruit").style.display = "block"; $("cardFruit").textContent = parts.join(" • "); } else { $("cardFruit").style.display = "none"; }
    var depSelect = $("depositFeeSelect").value;
    var depVal = (depSelect === "custom") ? ($("customDepositInput").value||"").trim() : depSelect;
    var depRow = $("cardDeposit"), depTxt = $("cardDepositText");
    if(depVal && depTxt && depRow){ depTxt.textContent = depVal; depRow.classList.add("show"); depRow.style.removeProperty("display"); }
    else if(depRow){ if(depTxt) depTxt.textContent = ""; depRow.classList.remove("show"); depRow.style.setProperty("display","none","important"); }
    var ivaEl = $("cardIvaText"); var ivaDisp = getIvaDisplay();
    if(ivaEl){ if(ivaDisp){ ivaEl.textContent = ivaDisp; ivaEl.style.display = ""; } else { ivaEl.textContent = ""; ivaEl.style.display = "none"; } }
    var eu = getInfoExtraText();
    if(eu){ $("cardExtraUnit").style.display = "block"; $("cardExtraUnit").textContent = eu; } else { $("cardExtraUnit").style.display = "none"; }
    var activePhoto = globalProcessedPhoto || globalOriginalPhoto;
    var photoBox = $("cardPhotoBox");
    var rBtnE = $("removePhotoEditorBtn"), rBtnD = $("removePhotoDriveBtn");
    if(rBtnE) rBtnE.classList.toggle("show", !!activePhoto);
    if(rBtnD) rBtnD.classList.toggle("show", !!activePhoto);
    if(activePhoto && !card.classList.contains("size-tiny")){ card.classList.add("has-image"); photoBox.classList.add("show"); $("cardPhotoImg").src = activePhoto; }
    else { card.classList.remove("has-image","img-tight","img-mini","img-hidden"); photoBox.classList.remove("show"); }
    var bcBox = $("cardBarcodeBox");
    if(barcodeToDraw && !card.classList.contains("size-tiny")){ bcBox.classList.add("show"); $("cardBarcodeText").textContent = barcodeToDraw.toUpperCase(); drawBarcode($("cardBarcodeSvg"),barcodeToDraw); }
    else { bcBox.classList.remove("show"); }
    $("cardPromoText").textContent = formatPromoDate($("promoStart").value,$("promoEnd").value);
    var pdEl = $("cardPromoDates"); if(pdEl){ pdEl.textContent = ""; }
    $("cardPrintDate").textContent = "Impresso a: " + new Date().toLocaleDateString("pt-PT");
    if(!_skipAutofitInCard){
      autoAdaptImage(card); autoFitExtraUnit(card); autoFitDeposit(card); autoFitDescription(card);
      autoFitPromoArea(card); autoFitFooterText(card); autoFitFruitBar(card);
      autoLayoutCard(card); autoFixCardOverflow(card);
    }
  }catch(err){}
}

function populateClone(clone, d){
  var frItem = d.presetSizes || d.formato || 'amanhecer';
  var isFPitem = isFruitPromoFormat(frItem);
  var isGiftItem = isGiftFormat(frItem);
  applyLabelTheme(clone, d.labelTheme || 'classic', d.labelCustomColor || '#c8102e', d.labelTemplate || 'classic', d.labelStamp || '');
  if(isFPitem) clone.classList.add('layout-fruit-promo'); else clone.classList.remove('layout-fruit-promo');
  clone.classList.toggle('layout-gift-card', isGiftItem);
  clone.classList.toggle('layout-a4-poster', frItem === 'A4');
  if(isGiftItem){
    renderGiftLayer(clone.querySelector('.gift-card-layer'), d);
    return;
  }
  renderFestiveSlot(clone.querySelector('.header-festive-slot'), d.festiveSeason || '', d.festiveCustomText || '');
  var prod = clone.querySelector('.product'); if(prod) setProductText(prod, String(d.product||'').toUpperCase() || 'NOME DO PRODUTO');
  var codeEl = clone.querySelector('.item-code');
  if(codeEl){ if(d.internalCode){ codeEl.style.display = 'block'; codeEl.textContent = String(d.internalCode).toUpperCase(); } else { codeEl.style.display = 'none'; codeEl.textContent = ''; } }
  var capUnit = d.capacityUnit || 'peso'; var info = calcUnitInfo(capUnit);
  var capNum = parseFloat(d.capacity) || 0;
  var priceNum = parsePrice(d.price); var oldPriceNum = parsePrice(d.oldPrice); var promoPriceNum = parsePrice(d.promoPrice);
  var isFP = isFPitem;
  var priceEl = clone.querySelector('.price'); var unitPriceEl = clone.querySelector('.unit-price-text');
  var promoRow = clone.querySelector('.promo-top-row'); var oldPriceEl = clone.querySelector('.old-price'); var promoTag = clone.querySelector('.promo-tag');
  if(priceNum !== null){
    var f = priceNum.toLocaleString("pt-PT",{minimumFractionDigits:2,maximumFractionDigits:2});
    if(priceEl) priceEl.innerHTML = f + '<span class="unit-inline">' + info.mainSuffix + '</span>';
    if(capNum > 0 && unitPriceEl){ var pu = priceNum / (capNum * info.normalizar); unitPriceEl.innerHTML = pu.toLocaleString("pt-PT",{minimumFractionDigits:2,maximumFractionDigits:2}) + " " + info.refSuffix; unitPriceEl.style.display = 'block'; }
    else if(unitPriceEl){ unitPriceEl.style.display = 'none'; }
  } else if(priceEl){ priceEl.innerHTML = '0,00<span class="unit-inline">' + info.mainSuffix + '</span>'; if(unitPriceEl) unitPriceEl.style.display = 'none'; }
  if(d.isPromoActive && oldPriceNum !== null && !isFP && promoRow && oldPriceEl && promoTag){
    promoRow.style.display = 'flex';
    setOldPriceText(oldPriceEl, oldPriceNum.toLocaleString("pt-PT",{minimumFractionDigits:2,maximumFractionDigits:2})+" €");
    if(priceNum !== null && oldPriceNum > priceNum){ var dd = Math.floor(((oldPriceNum - priceNum)/oldPriceNum)*100); promoTag.textContent = "-"+dd+"%"; } else { promoTag.textContent = "-0%"; }
    promoTag.style.display = 'inline-block';
  } else if(promoRow){ promoRow.style.display = 'none'; if(oldPriceEl) oldPriceEl.textContent = ''; }
  if(isFP){
    var puEl = clone.querySelector('.fp-box.fp-normal .fp-price'); var puUEl = clone.querySelector('.fp-box.fp-normal .fp-unit');
    var ppEl = clone.querySelector('.fp-box.fp-promo .fp-price'); var ppUEl = clone.querySelector('.fp-box.fp-promo .fp-unit');
    var ppLbl = clone.querySelector('.fp-box.fp-promo .fp-label');
    var pu3 = d.promoUnit || "KG", pm = d.promoMinQty || "2";
    if(puEl) puEl.textContent = (priceNum !== null) ? priceNum.toLocaleString("pt-PT",{minimumFractionDigits:2,maximumFractionDigits:2})+" €" : "0,00 €";
    if(puUEl) puUEl.textContent = "/ " + pu3;
    if(ppEl) ppEl.textContent = (promoPriceNum !== null) ? promoPriceNum.toLocaleString("pt-PT",{minimumFractionDigits:2,maximumFractionDigits:2})+" €" : "0,00 €";
    if(ppUEl) ppUEl.textContent = "/ " + pu3;
    if(ppLbl) ppLbl.textContent = (pu3 === "KG") ? "LEVE " + pm + " KG OU MAIS" : "LEVE " + pm + " UN OU MAIS";
  }
  var fruitEl = clone.querySelector('.fruit-full-bar');
  if(fruitEl){ var org = String(d.origem||'').toUpperCase(), cat = String(d.categoria||'').toUpperCase(), cal = String(d.calibre||'').toUpperCase(); var parts = []; if(org) parts.push("Origem: " + org); if(cat) parts.push("Cat. " + cat); if(cal) parts.push("Cal. " + cal); if(parts.length){ fruitEl.style.display = 'block'; fruitEl.textContent = parts.join(" • "); } else fruitEl.style.display = 'none'; }
  var depRow = clone.querySelector('.deposit-row'); var depTxt = clone.querySelector('.deposit-box');
  var depSelect = d.depositFeeSelect !== undefined ? d.depositFeeSelect : (d.depositFee || d.deposito || '');
  var depVal = (depSelect === 'custom') ? String(d.customDepositInput||'').trim() : String(depSelect||'').trim();
  if(depVal && depRow && depTxt){ depTxt.textContent = depVal; depRow.classList.add('show'); depRow.style.setProperty('display','flex','important'); }
  else if(depRow){ if(depTxt) depTxt.textContent = ''; depRow.classList.remove('show'); depRow.style.setProperty('display','none','important'); }
  var ivaEl = clone.querySelector('.iva-text');
  if(ivaEl){ var iv = normIvaClient(d.iva || ''); if(iv){ ivaEl.textContent = "IVA INCL. " + iv + "%"; ivaEl.style.display = ''; } else { ivaEl.textContent = ''; ivaEl.style.display = 'none'; } }
  var eu = clone.querySelector('.extra-unit');
  if(eu){ var txt = ''; if(d.infoExtraTipo === 'consumir' && d.infoExtraData) txt = "CONSUMIR DE PREFERÊNCIA ANTES DE " + formatDatePT(d.infoExtraData); else if(d.infoExtraTipo === 'validade' && d.infoExtraData) txt = "APROXIMAÇÃO PRAZO DE VALIDADE " + formatDatePT(d.infoExtraData); else if(d.infoExtraTipo === 'expirada' && d.infoExtraData) txt = "VALIDADE EXPIRADA — CONSUMIR DE PREFERÊNCIA ANTES DE " + formatDatePT(d.infoExtraData); else if(d.infoExtraTipo === 'danificado') txt = "ARTIGO COM EMBALAGEM DANIFICADA"; if(txt){ eu.style.display = 'block'; eu.textContent = txt; } else { eu.style.display = 'none'; eu.textContent = ''; } }
  var imgBox = clone.querySelector('.col-image'); var img = imgBox ? imgBox.querySelector('img') : null;
  var photo = d.processedPhoto || d.originalPhoto || d.fotoUrl;
  if(photo && !clone.classList.contains('size-tiny') && imgBox && img){ clone.classList.add('has-image'); imgBox.classList.add('show'); img.src = photo; }
  else { clone.classList.remove('has-image'); if(imgBox) imgBox.classList.remove('show'); }
  var bcBox = clone.querySelector('.barcode-container'); var svg = bcBox ? bcBox.querySelector('svg') : null; var bcTxt = bcBox ? bcBox.querySelector('.ean-text') : null;
  var eanVal = normalizeBarcode(d.ean);
  if(eanVal && bcBox && svg && bcTxt && !clone.classList.contains('size-tiny')){ bcBox.classList.add('show'); bcTxt.textContent = eanVal.toUpperCase(); svg.innerHTML = ''; drawBarcode(svg, eanVal); }
  else if(bcBox){ bcBox.classList.remove('show'); }
  var promoTextEl = clone.querySelector('.promo-text'); if(promoTextEl) promoTextEl.textContent = formatPromoDate(d.promoStart, d.promoEnd);
  var promoDatesEl = clone.querySelector('.promo-dates'); if(promoDatesEl) promoDatesEl.textContent = "";
  var printDateEl = clone.querySelector('.print-date'); if(printDateEl) printDateEl.textContent = "Impresso a: " + new Date().toLocaleDateString("pt-PT");
}
function buildLabelClone(data, dims, forPrint){
  _skipAutofitInCard = true;
  try{
    var card = $("mainLabelCard");
    var clone = card.cloneNode(true);
    clone.removeAttribute('id');
    clone.querySelectorAll("[id]").forEach(function(el){ el.removeAttribute("id"); });
    applySizeClass(clone, dims.width, dims.height);
    clone.classList.remove("img-tight","img-mini","img-hidden");
    populateClone(clone, data);
    if(forPrint) applyPrintSizes(clone, dims);
    return clone;
  } finally { _skipAutofitInCard = false; }
}

function validateBeforePrint(){
  setValidationState();
  if($("appStatus").dataset.type === "error"){ toast("Corrija os erros antes de imprimir.","error"); return false; }
  if(printQueue.length === 0){ toast("A fila está vazia. Adicione etiquetas primeiro.","error"); return false; }
  if(getSelectedQueueItems().length === 0){ toast("Selecione pelo menos uma etiqueta na fila para imprimir.","warning"); return false; }
  return true;
}
function cleanupAfterPrint(){
  printInProgress = false;
  if(_printCleanupTimer){ clearTimeout(_printCleanupTimer); _printCleanupTimer = null; }
  try{
    if(_printImgCacheKeys.length > 60){ _printImgCache = {}; _printImgCacheKeys = []; }
  }catch(e){}
  var pz = $("printZone"); if(pz){ pz.classList.remove("measure"); pz.innerHTML = ""; }
  var ov = $("proPrintOverlay"); if(ov){ ov.classList.remove("show"); ov.style.display = ""; var box = ov.querySelector(".pro-print-box"); if(box) box.innerHTML = '<div class="pro-spinner"></div><strong id="printStep">A preparar impressão…</strong><div id="printPct" style="font-size:13px;font-weight:800;color:#0d9c4c">0%</div>'; }
  if(_restoreQueueAfterPrint){ printQueue = _restoreQueueAfterPrint; _restoreQueueAfterPrint = null; renderQueue(); }
}
function computeLayout(w,h){
  var PW=198, PH=285;
  w=Math.max(20,Math.min(198,Number(w)||70)); h=Math.max(20,Math.min(285,Number(h)||38));
  var G=1;
  var cols = Math.max(1,Math.floor((PW+G)/(w+G)));
  var rows = Math.max(1,Math.floor((PH+G)/(h+G)));
  return {cols:cols,rows:rows,perPage:cols*rows,gutter:G};
}
function getPrintDimensions(format,baseDims){
  if(format==="50x30") return {width:48,height:28};
  if(format==="80x60") return {width:76,height:56};
  if(format==="90x45") return {width:88,height:43};
  if(format==="A4") return {width:196,height:275};
  if(format==="A5"||format==="frutaPromoA5") return {width:196,height:140};
  if(format==="A6"||format==="frutaPromoA6") return {width:138,height:98};
  if(format==="125x80"||format==="frutaPromo125x80") return {width:120,height:76};
  if(format==="100x70") return {width:96,height:68};
  if(!baseDims) return {width:70,height:38};
  return {width:Math.max(20,Math.min(198,baseDims.width||70)),height:Math.max(20,Math.min(285,baseDims.height||38))};
}
function construirPaginasA4(container,groups,amanhecerQueue){
  var aqNormal = [], aqOficial = [];
  amanhecerQueue.forEach(function(d){
    var pf = d.presetSizes || d.formato;
    if(pf === 'amanhecer_oficial' || pf === 'oferta_70x40') aqOficial.push(d);
    else aqNormal.push(d);
  });
  for(var i=0;i<aqNormal.length;i+=21){
    var chunk = aqNormal.slice(i,i+21);
    var wrapper = document.createElement("div"); wrapper.className = "print-page-wrapper";
    var grid = document.createElement("div"); grid.className = "print-sheet-amanhecer";
    chunk.forEach(function(data,idx){
      var dims = {width:66,height: idx<3?38:40};
      var c = buildLabelClone(data,dims,true);
      c.style.setProperty("width","66mm","important");
      c.style.setProperty("height",(idx<3?38:40)+"mm","important");
      grid.appendChild(c);
    });
    for(var j=chunk.length;j<21;j++){
      var e = document.createElement("div"); e.className = "label-card size-small"; e.style.visibility = "hidden";
      e.style.setProperty("width","66mm","important"); e.style.setProperty("height",(j<3?38:40)+"mm","important");
      grid.appendChild(e);
    }
    wrapper.appendChild(grid); container.appendChild(wrapper);
  }
  for(var i2=0;i2<aqOficial.length;i2+=21){
    var chunk2 = aqOficial.slice(i2,i2+21);
    var wrapper2 = document.createElement("div"); wrapper2.className = "print-page-wrapper is-amanhecer-oficial";
    var pageTheme = (chunk2[0] && chunk2[0].labelTheme) || '';
    var pageBgMap = { 'promo-yellow':'#fef08a', 'fresh-green':'#f0fdf4', 'ocean-blue':'#eff6ff', 'warm-orange':'#fff7ed', 'gourmet-dark':'#fffbeb' };
    if(pageBgMap[pageTheme]){
      wrapper2.style.setProperty("background", pageBgMap[pageTheme], "important");
      wrapper2.style.setProperty("background-color", pageBgMap[pageTheme], "important");
      wrapper2.style.setProperty("height", "296.5mm", "important");
    }
    var grid2 = document.createElement("div"); grid2.className = "print-sheet-amanhecer-oficial";
    chunk2.forEach(function(data){
      var dims2 = {width:70,height:40};
      var c2 = buildLabelClone(data,dims2,true);
      c2.style.setProperty("width","70mm","important");
      c2.style.setProperty("height","40mm","important");
      grid2.appendChild(c2);
    });
    for(var j2=chunk2.length;j2<21;j2++){
      var e2 = document.createElement("div"); e2.className = "label-card size-small"; e2.style.visibility = "hidden";
      e2.style.setProperty("width","70mm","important"); e2.style.setProperty("height","40mm","important");
      grid2.appendChild(e2);
    }
    wrapper2.appendChild(grid2); container.appendChild(wrapper2);
  }
  var byDims = {};
  groups.forEach(function(g){
    if(g.format === "amanhecer" || g.format === "amanhecer_oficial" || g.format === "oferta_70x40") return;
    var first = g.items[0];
    var baseDims = getDimensionsFor(g.format,first.customWidth,first.customHeight);
    var dims = getPrintDimensions(g.format,baseDims);
    var key = g.format + "|" + dims.width + "x" + dims.height;
    if(!byDims[key]) byDims[key] = {width:dims.width,height:dims.height,format:g.format,items:[]};
    g.items.forEach(function(it){ byDims[key].items.push(it); });
  });
  Object.keys(byDims).forEach(function(key){
    var o = byDims[key];
    var lay = computeLayout(o.width,o.height);
    for(var i=0;i<o.items.length;i+=lay.perPage){
      var chunk = o.items.slice(i,i+lay.perPage);
      var wrapper = document.createElement("div"); wrapper.className = "print-page-wrapper";
      var grid = document.createElement("div"); grid.className = "print-page-generic-grid";
      grid.style.gridTemplateColumns = "repeat("+lay.cols+", "+o.width+"mm)";
      grid.style.gridAutoRows = o.height+"mm"; grid.style.gap = lay.gutter+"mm";
      chunk.forEach(function(d){
        var c = buildLabelClone(d,{width:o.width,height:o.height},true);
        c.style.setProperty("width",o.width+"mm","important");
        c.style.setProperty("height",o.height+"mm","important");
        grid.appendChild(c);
      });
      wrapper.appendChild(grid); container.appendChild(wrapper);
    }
  });
}
function _fmtDoItem(q,ef){
  if(q && q.data){
    var ps = q.data.presetSizes;
    if(ps && String(ps).trim()) return String(ps).trim();
    var fo = q.data.formato;
    if(fo && String(fo).trim()) return String(fo).trim();
  }
  return ef || "amanhecer";
}
function _agruparItensPorFormato(items){
  var gr = {};
  items.forEach(function(it){ var k = it.format||"amanhecer"; if(!gr[k]) gr[k] = {format:k,items:[]}; gr[k].items.push(it.data); });
  var v = {}, o = [];
  items.forEach(function(it){ var k = it.format||"amanhecer"; if(v[k]) return; v[k] = true; o.push(gr[k]); });
  return o;
}
async function _waitForImages(container){
  var imgs = Array.from(container.querySelectorAll("img"));
  if(!imgs.length) return;
  // Deduplicar URLs idênticas (ex: 315 cópias do mesmo logótipo) para não bloquear PCs lentos
  var seen = {};
  var uniqueImgs = [];
  for(var i = 0; i < imgs.length; i++){
    var im = imgs[i];
    if(im.complete && im.naturalWidth > 0) continue;
    var s = im.getAttribute("src") || "";
    if(s && seen[s]) continue;
    if(s) seen[s] = true;
    uniqueImgs.push(im);
  }
  if(!uniqueImgs.length) return;
  await Promise.all(uniqueImgs.map(function(img){ return _waitImageReady(img); }));
}
async function triggerPrint(){
  if(printInProgress) return;
  if(!validateBeforePrint()) return;
  printInProgress = true;
  var ov = $("proPrintOverlay");
  ov.classList.add("show"); ov.style.display = "flex";
  var safetyTimer = setTimeout(function(){ if(printInProgress){ cleanupAfterPrint(); toast("Impressão cancelada (timeout)", "warning"); } }, 120000);
  var pz = $("printZone"); pz.innerHTML = ""; pz.classList.add("measure");
  var ef = $("presetSizes").value;
  var items = [];
  getSelectedQueueItems().forEach(function(q){ var f = _fmtDoItem(q, ef); for(var i = 0; i < q.copies; i++) items.push({data: q.data, format: f}); });
  var groups = _agruparItensPorFormato(items);
  var aq = [];
  groups.forEach(function(g){ if(g.format === "amanhecer" || g.format === "amanhecer_oficial" || g.format === "oferta_70x40") g.items.forEach(function(d){ aq.push(d); }); });
  var totalCards = items.length;
  var stepEl = document.getElementById('printStep');
  var pctEl  = document.getElementById('printPct');
  function setProgress(step, pct){ if(stepEl) stepEl.textContent = step; if(pctEl) pctEl.textContent = Math.round(pct) + "%"; }
  try{
    setProgress("A gerar " + totalCards + " etiquetas…", 10);
    await new Promise(function(r){ requestAnimationFrame(r); });
    var frag = document.createDocumentFragment();
    construirPaginasA4(frag, groups, aq);
    pz.appendChild(frag);
    setProgress("A pré-carregar imagens…", 30);
    try{ await Promise.race([ _preloadPrintImages(pz), new Promise(function(r){ setTimeout(r, 12000); }) ]); }catch(e){}
    try{ await Promise.race([ _waitForImages(pz), new Promise(function(r){ setTimeout(r, 4000); }) ]); }catch(e){}
    setProgress("A otimizar layout…", 45);
    await new Promise(function(r){ requestAnimationFrame(r); });
    // Ajustar apenas cartões visíveis e apenas 1 vez, em lotes suaves (fluido em qualquer PC!)
    var allCards = pz.querySelectorAll(".label-card");
    var visCards = [];
    for(var k = 0; k < allCards.length; k++){
      if(allCards[k].style.visibility !== "hidden") visCards.push(allCards[k]);
    }
    var totalC = visCards.length;
    for(var i = 0; i < totalC; i++){
      fitPrintCardClean(visCards[i]);
      if((i + 1) % 15 === 0 || i === totalC - 1){
        var pct = 45 + ((i + 1) / Math.max(1, totalC)) * 50;
        setProgress("A preparar " + (i + 1) + "/" + totalC + "…", pct);
        await new Promise(function(r){ setTimeout(r, 0); });
      }
    }
    setProgress("A abrir impressão…", 98);
    await new Promise(function(r){ requestAnimationFrame(r); });
    clearTimeout(safetyTimer);
    try{ window.print(); }catch(e){}
    if(_printCleanupTimer) clearTimeout(_printCleanupTimer);
    _printCleanupTimer = setTimeout(function(){ clearTimeout(safetyTimer); cleanupAfterPrint(); }, isMobile() ? 1500 : 1000);
  }catch(err){ clearTimeout(safetyTimer); cleanupAfterPrint(); toast("Erro ao preparar impressão: " + err.message, "error", 6000); }
}
window.triggerPrint = triggerPrint;
window.addEventListener("afterprint", function(){ if(_printCleanupTimer){ clearTimeout(_printCleanupTimer); _printCleanupTimer = null; } cleanupAfterPrint(); });

var _h2cLoading = null;
function loadHtml2CanvasPro(){ if(window.html2canvas && window.html2canvas.version) return Promise.resolve(); if(_h2cLoading) return _h2cLoading; _h2cLoading = new Promise(function(resolve,reject){ var s=document.createElement('script'); s.src='https://cdn.jsdelivr.net/npm/html2canvas-pro@1.5.8/dist/html2canvas-pro.min.js'; s.onload=function(){ _h2cLoading=null; resolve(); }; s.onerror=function(){ _h2cLoading=null; reject(new Error('Falha html2canvas')); }; document.head.appendChild(s); }); return _h2cLoading; }
var _jsPDFLoading = null;
function loadJsPDF(){ if(window.jspdf && window.jspdf.jsPDF) return Promise.resolve(); if(_jsPDFLoading) return _jsPDFLoading; _jsPDFLoading = new Promise(function(resolve,reject){ var s=document.createElement('script'); s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'; s.onload=function(){ _jsPDFLoading=null; resolve(); }; s.onerror=function(){ _jsPDFLoading=null; reject(new Error('Falha jsPDF')); }; document.head.appendChild(s); }); return _jsPDFLoading; }
async function preloadImagesAsDataURLs(container){ return _preloadPrintImages(container); }

async function gerarPDFBlob(){
  await loadHtml2CanvasPro(); await loadJsPDF();
  var jsPDF = window.jspdf.jsPDF;
  var doc = new jsPDF({unit:'mm',format:'a4',orientation:'portrait',compress:true});
  var ef = $("presetSizes").value;
  var items = [];
  getSelectedQueueItems().forEach(function(q){ var f = _fmtDoItem(q,ef); for(var i=0;i<q.copies;i++) items.push({data:q.data,format:f}); });
  if(items.length === 0) throw new Error("Selecione pelo menos uma etiqueta na fila.");
  var groups = _agruparItensPorFormato(items);
  var aq = [], aqOf = [];
  groups.forEach(function(g){
    if(g.format === "amanhecer") g.items.forEach(function(d){ aq.push(d); });
    else if(g.format === "amanhecer_oficial" || g.format === "oferta_70x40") g.items.forEach(function(d){ aqOf.push(d); });
  });
  var rz = document.createElement("div");
  rz.style.cssText = "position:fixed;top:0;left:0;width:260mm;background:#fff;padding:0;margin:0;z-index:-1;opacity:0.01;overflow:visible;pointer-events:none;";
  document.body.appendChild(rz);
  try{
    async function garantirImagensProntas(el){
      var imgs = el.querySelectorAll("img"); if(!imgs.length) return;
      await _preloadPrintImages(el);
      for(var i = 0; i < imgs.length; i++){
        var im = imgs[i]; var src = im.getAttribute("src") || ""; if(!src) continue;
        if(!(im.complete && im.naturalWidth > 0)){
          await new Promise(function(res){ var done = false; function fin(){ if(done) return; done = true; res(); } im.addEventListener('load', fin, {once:true}); im.addEventListener('error', fin, {once:true}); setTimeout(fin, 5000); });
        }
        try{ if(typeof im.decode === 'function'){ await im.decode(); } }catch(e){}
      }
    }
    async function rl(el, isAmanhecer, edgeOpts){
      var noPicotado = document.body.classList.contains("no-picotado");
      var eo = edgeOpts || {};
      el.style.transform = "none"; el.style.position = "relative"; el.style.display = "flex";
      el.style.boxSizing = "border-box"; el.style.boxShadow = "none"; el.style.borderRadius = "0";
      el.style.border = isAmanhecer ? (noPicotado ? "none" : "1.5px dashed #334155") : "1px solid #222"; el.style.margin = "0"; el.style.visibility = "visible"; el.style.opacity = "1";
      el.style.overflow = "hidden";
      if(isAmanhecer){
        if(el.classList.contains("layout-gift-card")){
          el.style.setProperty("padding", "0", "important");
          var gw = el.querySelector(".gift-wrap-luxo,.gift-wrap-botanico");
          if(gw){
            gw.style.setProperty("padding-bottom", "2.2mm", "important");
            if(eo.topRow) gw.style.setProperty("padding-top", "5.0mm", "important");
            if(eo.leftCol) gw.style.setProperty("padding-left", "5.5mm", "important");
            if(eo.rightCol) gw.style.setProperty("padding-right", "5.5mm", "important");
          }
        } else {
          var pTop = eo.topRow ? "5.0mm" : "2.2mm";
          var pRight = eo.rightCol ? "5.5mm" : "2.2mm";
          var pBottom = "2.2mm";
          var pLeft = eo.leftCol ? "5.5mm" : "2.2mm";
          el.style.setProperty("padding", pTop + " " + pRight + " " + pBottom + " " + pLeft, "important");
          el.style.setProperty("--header-h", "13.8%", "important");
          var ft = el.querySelector(".footer-container");
          if(ft){ ft.style.setProperty("height", "8.5%", "important"); ft.style.setProperty("padding", "0.5px 1px 0 1px", "important"); }
          var bc = el.querySelector(".barcode-container");
          if(bc){
            var hasDep = !!(el.querySelector(".deposit-row.show"));
            bc.style.setProperty("height", hasDep ? "14.0%" : "15.8%", "important");
            var svgWrap = bc.querySelector(".svg-container");
            if(svgWrap){ svgWrap.style.setProperty("height", "76%", "important"); }
            var svgEl = bc.querySelector("svg"); if(svgEl) svgEl.style.setProperty("width", "78%", "important");
            var eanTxt = bc.querySelector(".ean-text"); if(eanTxt){ eanTxt.style.setProperty("color", "#000000", "important"); eanTxt.style.setProperty("font-weight", "900", "important"); eanTxt.style.setProperty("font-size", "clamp(5.8px,1.7cqw,8.5px)", "important"); }
          }
          var prd = el.querySelector(".product"); if(prd){ prd.style.setProperty("font-size", "clamp(10px,3.6cqw,22px)", "important"); prd.style.setProperty("color", "#000000", "important"); }
          var prc = el.querySelector(".price"); if(prc){ prc.style.setProperty("font-size", "clamp(24px,11.2cqw,58px)", "important"); prc.style.setProperty("color", "#000000", "important"); }
          var uni = el.querySelector(".price .unit-inline"); if(uni){ uni.style.setProperty("color", "#0f172a", "important"); uni.style.setProperty("font-weight", "900", "important"); }
          var up = el.querySelector(".unit-price-text"); if(up){ up.style.setProperty("color", "#b91c1c", "important"); up.style.setProperty("font-weight", "900", "important"); }
          var op = el.querySelector(".old-price"); if(op){ op.style.setProperty("color", "#000000", "important"); }
          el.querySelectorAll(".promo-text,.print-date,.iva-text").forEach(function(fe){ fe.style.setProperty("color", "#000000", "important"); fe.style.setProperty("font-weight", "800", "important"); });
        }
      } else {
        el.style.setProperty("padding", el.classList.contains("layout-gift-card") ? "0" : "1.2mm 1.8mm", "important");
      }
      rz.appendChild(el);
      try{ await garantirImagensProntas(el); }catch(e){}
      fitPrintCardClean(el);
      await new Promise(function(r){ requestAnimationFrame(r); });
      // Converter SVG do código de barras para canvas pixel-exato (0% anti-aliasing -> leitura instantânea no POS!)
      try{
        var bcSvg = el.querySelector(".barcode-container.show .svg-container svg");
        if(bcSvg){
          var vb = (bcSvg.getAttribute("viewBox") || "").split(/\s+/).map(Number);
          var rects = bcSvg.querySelectorAll("rect");
          if(vb.length === 4 && vb[2] > 0 && vb[3] > 0 && rects.length > 0){
            var cssW = Math.max(80, Math.round(bcSvg.getBoundingClientRect().width || 160));
            var cssH = Math.max(16, Math.round(bcSvg.getBoundingClientRect().height || 24));
            var modPx = Math.max(2, Math.floor((cssW * PRINT_SCALE) / vb[2]));
            var cvW = Math.round(vb[2] * modPx);
            var cvH = Math.round(cssH * PRINT_SCALE);
            var bCv = document.createElement("canvas");
            bCv.width = cvW; bCv.height = cvH;
            bCv.style.width = cssW + "px"; bCv.style.height = cssH + "px";
            bCv.style.display = "block"; bCv.style.imageRendering = "pixelated";
            var bCtx = bCv.getContext("2d");
            bCtx.imageSmoothingEnabled = false;
            bCtx.fillStyle = "#000000";
            for(var ri = 0; ri < rects.length; ri++){
              var rx = parseFloat(rects[ri].getAttribute("x") || 0);
              var ry = parseFloat(rects[ri].getAttribute("y") || 0);
              var rw = parseFloat(rects[ri].getAttribute("width") || 0);
              var rh = parseFloat(rects[ri].getAttribute("height") || 0);
              var pxX = Math.round(rx * modPx);
              var pxW = Math.max(modPx, Math.round(rw * modPx));
              var pxY = Math.round((ry / vb[3]) * cvH);
              var pxH = Math.round((rh / vb[3]) * cvH);
              bCtx.fillRect(pxX, pxY, pxW, pxH);
            }
            bcSvg.parentNode.replaceChild(bCv, bcSvg);
          }
        }
      }catch(e){}
      var w = el.offsetWidth||250, h = el.offsetHeight||144;
      var cv = await window.html2canvas(el,{ scale:PRINT_SCALE, backgroundColor:'#ffffff', useCORS:true, allowTaint:true, logging:false, imageTimeout:0, width:w, height:h, windowWidth:w, windowHeight:h });
      var du = cv.toDataURL('image/png');
      rz.removeChild(el);
      return du;
    }
    var fp = true;
    // 1. Formato Amanhecer (66x38/40 com margem 6mm — original)
    var ARH = [38,40,40,40,40,40,40]; var ACW = 66, OFF = 6;
    var BL = OFF + (198 - ACW*3)/2, BT = OFF;
    for(var i=0;i<aq.length;i+=21){
      var ch = aq.slice(i,i+21);
      if(!fp) doc.addPage(); fp = false;
      var y = BT + (offsetY||0);
      for(var r=0;r<7;r++){
        var rh = ARH[r], yr = y; y += rh;
        for(var c=0;c<3;c++){
          var idx = r*3+c; if(idx>=ch.length) break;
          var x = BL + c*ACW + (offsetX||0);
          var data = ch[idx];
          var el = buildLabelClone(data,{width:66,height:rh},true);
          el.style.width = "66mm"; el.style.height = rh+"mm";
          el.style.boxSizing = "border-box"; el.style.overflow = "hidden";
          var du = await rl(el, false);
          doc.addImage(du,'PNG',x,yr,66,rh);
        }
      }
    }
    // 2. Formato Amanhecer Oficial (70x40 picotado — 0mm margem, 210x280mm exatos)
    var pdfBgRgb = { 'promo-yellow':[254,240,138], 'fresh-green':[240,253,244], 'ocean-blue':[239,246,255], 'warm-orange':[255,247,237], 'gourmet-dark':[255,251,235] };
    for(var i2=0;i2<aqOf.length;i2+=21){
      var ch2 = aqOf.slice(i2,i2+21);
      if(!fp) doc.addPage(); fp = false;
      var th2 = (ch2[0] && ch2[0].labelTheme) || '';
      if(pdfBgRgb[th2]){
        var rgb2 = pdfBgRgb[th2];
        doc.setFillColor(rgb2[0], rgb2[1], rgb2[2]);
        doc.rect(0, 0, 210, 297, 'F');
      }
      var y2 = (offsetY||0);
      for(var r2=0;r2<7;r2++){
        var yr2 = y2; y2 += 40;
        for(var c2=0;c2<3;c2++){
          var idx2 = r2*3+c2; if(idx2>=ch2.length) break;
          var x2 = c2*70 + (offsetX||0);
          var data2 = ch2[idx2];
          var el2 = buildLabelClone(data2,{width:70,height:40},true);
          el2.style.width = "70mm"; el2.style.height = "40mm";
          el2.style.boxSizing = "border-box"; el2.style.overflow = "hidden";
          var du2 = await rl(el2, true, { topRow: r2 === 0, leftCol: c2 === 0, rightCol: c2 === 2 });
          doc.addImage(du2,'PNG',x2,yr2,70,40);
        }
      }
    }
    var byDims = {};
    groups.forEach(function(g){
      if(g.format === "amanhecer" || g.format === "amanhecer_oficial" || g.format === "oferta_70x40") return;
      var first = g.items[0];
      var bd = getDimensionsFor(g.format,first.customWidth,first.customHeight);
      var dd = getPrintDimensions(g.format,bd);
      var k = g.format + "|" + dd.width + "x" + dd.height;
      if(!byDims[k]) byDims[k] = {width:dd.width,height:dd.height,format:g.format,items:[]};
      g.items.forEach(function(it){ byDims[k].items.push(it); });
    });
    for(var k in byDims){
      var o = byDims[k]; var lay = computeLayout(o.width,o.height), G = lay.gutter;
      for(var p=0;p<o.items.length;p+=lay.perPage){
        var ch2 = o.items.slice(p,p+lay.perPage);
        if(!fp) doc.addPage(); fp = false;
        var tw = lay.cols*o.width + (lay.cols-1)*G;
        var sx = (210-tw)/2 + (offsetX||0); var sy = 6 + (offsetY||0);
        for(var idx2=0;idx2<ch2.length;idx2++){
          var rr = Math.floor(idx2/lay.cols), cc = idx2%lay.cols;
          var xx = sx + cc*(o.width+G), yy = sy + rr*(o.height+G);
          var el2 = buildLabelClone(ch2[idx2],{width:o.width,height:o.height},true);
          el2.style.width = o.width+"mm"; el2.style.height = o.height+"mm";
          el2.style.boxSizing = "border-box"; el2.style.overflow = "hidden";
          var du2 = await rl(el2);
          doc.addImage(du2,'PNG',xx,yy,o.width,o.height);
        }
      }
    }
    return doc.output('blob');
  } finally {
    if(rz && rz.parentNode) rz.parentNode.removeChild(rz);
  }
}
function blobToBase64(blob){ return new Promise(function(resolve,reject){ var r = new FileReader(); r.onloadend = function(){ resolve(r.result); }; r.onerror = reject; r.readAsDataURL(blob); }); }
var _emailSending = false;
async function enviarEtiquetasPorEmail(){
  if(_emailSending){ toast("Envio em curso.","warning"); return; }
  var selQ = getSelectedQueueItems();
  if(selQ.length === 0){ toast("Selecione pelo menos uma etiqueta na fila para enviar.","warning"); return; }
  var n = 0; selQ.forEach(function(q){ n += q.copies; });
  if(n > 45){ toast("Limite 45 etiquetas por envio.","error",8000); return; }
  var info = await pedirEmail(); if(!info) return;
  _emailSending = true;
  var btn = $("emailLabelsBtn"), bt = btn?btn.textContent:'';
  if(btn){ btn.disabled = true; btn.textContent = "⏳ A enviar…"; }
  try{
    setStatus("A gerar PDF das etiquetas…","loading");
    var blob; try{ blob = await gerarPDFBlob(); } catch(e){ setStatus("Erro ao gerar PDF","error"); toast("Erro ao gerar PDF: "+e.message,"error"); return; }
    if(!blob || blob.size < 500){ setStatus("PDF vazio","error"); toast("O PDF gerado ficou vazio.","error"); return; }
    if(blob.size > 20*1024*1024){ setStatus("PDF demasiado grande (máx. 20 MB)","error"); toast("PDF demasiado grande (máx. 20 MB). Reduza o número de etiquetas.","error",6500); return; }
    var b64 = await blobToBase64(blob);
    setStatus("A enviar email para " + info.destino + "…","loading");
    try{
      await api('enviarEtiquetasEmail',{destino:info.destino,assunto:info.assunto,corpo:info.corpo,pdfBase64:b64,nomeFicheiro:"etiquetas_"+new Date().toISOString().slice(0,10)+".pdf"});
      setStatus("Email enviado com sucesso ✓","success");
      toast("📧 Email enviado com sucesso para " + info.destino,"success",5500);
    }
    catch(e){ setStatus("Erro ao enviar email","error"); toast("Não foi possível enviar o email: "+e.message,"error",6000); }
  } finally { _emailSending = false; if(btn){ btn.disabled = false; btn.textContent = bt||"📧 Enviar por Email"; } }
}

function getTorchCap(track){ if(!track) return null; try{ var caps = track.getCapabilities ? track.getCapabilities() : null; if(caps && typeof caps.torch === 'boolean') return caps.torch; }catch(e){} return null; }
function updateTorchBtnVisibility(btn, track){ if(!btn) return; var cap = getTorchCap(track); if(cap === false){ btn.classList.add('torch-unsupported'); } else { btn.classList.remove('torch-unsupported'); } }
async function applyTorch(track, on){
  if(!track) return false; on = !!on;
  try{ await track.applyConstraints({ advanced: [{ torch: on }] }); var st = track.getSettings ? track.getSettings() : {}; if(typeof st.torch === 'undefined' || st.torch === on) return true; }catch(e){}
  try{ await track.applyConstraints({ torch: on }); return true; }catch(e){}
  return false;
}

async function openCamera(){
  if(camStream){ closeCamera(); await new Promise(function(r){ setTimeout(r,200); }); }
  var modal = $("cameraModal"); modal.classList.add("show"); torchOn = false;
  var tb = $("camTorch");
  if(tb){ tb.classList.remove('on'); tb.classList.add('off'); tb.classList.remove('torch-unsupported'); tb.textContent = '💡'; tb.disabled = false; tb.style.opacity = '1'; }
  try{
    var constraints = { video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false };
    try{ camStream = await navigator.mediaDevices.getUserMedia(constraints); }
    catch(e1){ camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }); }
    $("camVideo").srcObject = camStream;
    camTrack = camStream.getVideoTracks()[0] || null;
    if(camTrack){ setTimeout(function(){ updateTorchBtnVisibility(tb, camTrack); }, 300); }
  }catch(e){ toast("Não foi possível aceder à câmara","error"); closeCamera(); }
}
function closeCamera(){
  if(camStream){ camStream.getTracks().forEach(function(t){ t.stop(); }); camStream = null; }
  camTrack = null; torchOn = false;
  var v = $("camVideo");
  if(v){ v.pause(); v.removeAttribute('src'); v.srcObject = null; v.load(); }
  $("cameraModal").classList.remove("show");
  setTimeout(function(){ fotoBancoModo = false; },300);
}
async function toggleTorchCam(){
  if(!camTrack){ toast("Câmara não pronta","warning"); return; }
  var tb = $("camTorch"); var novoEstado = !torchOn;
  try{
    var ok = await applyTorch(camTrack, novoEstado);
    if(ok){ torchOn = novoEstado; if(tb){ tb.classList.toggle('on',torchOn); tb.classList.toggle('off',!torchOn); tb.textContent = torchOn ? '🔆' : '💡'; } }
    else { toast('Este dispositivo não permite controlar a luz','warning'); if(tb){ tb.classList.remove('on'); tb.classList.add('off'); tb.textContent = '💡'; } }
  }catch(e){ toast('Flash não suportado','warning'); torchOn = false; if(tb){ tb.classList.remove('on'); tb.classList.add('off'); tb.textContent = '💡'; } }
}

var _qrLoading = null;
function loadQrCodeLib(){ if(typeof Html5Qrcode !== 'undefined') return Promise.resolve(); if(_qrLoading) return _qrLoading; _qrLoading = new Promise(function(resolve,reject){ var s=document.createElement('script'); s.src='https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js'; s.onload=function(){ _qrLoading=null; resolve(); }; s.onerror=function(){ _qrLoading=null; reject(new Error('Falha leitor')); }; document.head.appendChild(s); }); return _qrLoading; }

async function openScanner(){
  $("scannerModal").classList.add("show"); scanTorchOn = false;
  var stb = $("scanTorch");
  if(stb){ stb.classList.remove('on'); stb.classList.add('off'); stb.classList.remove('torch-unsupported'); stb.textContent = '💡'; }
  try{ await loadQrCodeLib(); }catch(e){ toast("Erro leitor","error"); $("scannerModal").classList.remove("show"); return; }
  scanner = new Html5Qrcode("reader");
  try{
    await scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 280, height: 180 }, aspectRatio: 1.0 },
      function(t){ $("ean").value = String(t).toUpperCase(); updateEanBadge(); updateCard(); toast("Código lido: " + t, "success"); closeScanner(); },
      function(){}
    );
    setTimeout(function(){
      try{ var videos = document.querySelectorAll('#reader video'); if(videos.length > 0 && videos[0].srcObject){ scanTrack = videos[0].srcObject.getVideoTracks()[0] || null; if(scanTrack) updateTorchBtnVisibility(stb, scanTrack); } }catch(e){}
    }, 500);
  }catch(e){ closeScanner(); toast("Não foi possível iniciar a câmara","error"); }
}
async function closeScanner(){
  if(scanner){ try{ await scanner.stop(); await scanner.clear(); }catch(e){} scanner = null; }
  scanTrack = null; scanTorchOn = false;
  $("scannerModal").classList.remove("show");
}
async function toggleTorchScan(){
  if(!scanTrack){ toast("Câmara não pronta","warning"); return; }
  var tb = $("scanTorch"); var novoEstado = !scanTorchOn;
  try{
    var ok = await applyTorch(scanTrack, novoEstado);
    if(ok){ scanTorchOn = novoEstado; if(tb){ tb.classList.toggle('on',scanTorchOn); tb.classList.toggle('off',!scanTorchOn); tb.textContent = scanTorchOn ? '🔆' : '💡'; } }
    else { toast('Este dispositivo não permite controlar a luz','warning'); if(tb){ tb.classList.remove('on'); tb.classList.add('off'); tb.textContent = '💡'; } }
  }catch(e){ toast('Flash não suportado','warning'); scanTorchOn = false; if(tb){ tb.classList.remove('on'); tb.classList.add('off'); tb.textContent = '💡'; } }
}

(function(){
  var code = document.getElementById("internalCode");
  var sync = document.getElementById("syncCodeToEan");
  var wrap = document.getElementById("syncToggleWrap");
  if(!code || !sync || !wrap) return;
  try{ var s = localStorage.getItem(SYNC_EAN_KEY); if(s === '1'){ sync.checked = true; } }catch(e){}
  function refreshVisual(){ wrap.classList.toggle('active', !!sync.checked); }
  function aplicarCopia(){
    if(!sync.checked) return;
    var v = String(code.value || '').trim().toUpperCase();
    if(!v) return;
    var eanEl = document.getElementById("ean");
    if(eanEl && eanEl.value !== v){ eanEl.value = v; updateEanBadge(); updateCardUnsafe(); }
  }
  refreshVisual();
  if(sync.checked) aplicarCopia();
  code.addEventListener("input", function(){ if(sync.checked){ aplicarCopia(); } updateCard(); });
  sync.addEventListener("change", function(){
    refreshVisual();
    try{ localStorage.setItem(SYNC_EAN_KEY, sync.checked ? '1' : '0'); }catch(e){}
    if(sync.checked){ aplicarCopia(); updateCardUnsafe(); if(code.value.trim()){ toast("EAN sincronizado com o código interno", "success", 2400); } }
  });
})();

(function(){ var s = document.getElementById('dbFiltroFormato'), b = document.getElementById('dbBusca'); if(s) s.addEventListener('change', renderDb); if(b){ var t = null; b.addEventListener('input', function(){ if(t) clearTimeout(t); t = setTimeout(renderDb, 180); }); } })();

(function(){
  ['origem','categoria','calibre'].forEach(function(field){
    var el = document.getElementById(field);
    if(el){
      el.addEventListener('input', function(){ updateChipStatesFor(field); });
      el.addEventListener('change', function(){ updateChipStatesFor(field); });
      el.addEventListener('blur', function(){ updateChipStatesFor(field); });
    }
  });
})();

window.loadFromDb = function(i){
  var d = savedProducts[i]; if(!d) return;
  var data = normalizarProdutoParaFila(JSON.parse(JSON.stringify(d)));
  setFormData(data);
  editingId = d._id || null; editingCode = d.codigo || null;
  editingFormato = d.formato || 'amanhecer';
  editingOriginal = JSON.parse(JSON.stringify(d));
  editingFromDrive = true; editingDirty = false; currentFormId = editingId;
  updateEditingBanner(); renderDb();
  document.body.dataset.view = 'editor';
  _navButtons.forEach(function(b){ b.classList.toggle('active', b.dataset.view === 'editor'); });
  window.scrollTo({top:0,behavior:'smooth'});
  setTimeout(function(){ try{ updateCardUnsafe(); fitPreviewCard(); }catch(e){} },30);
  setTimeout(function(){ try{ updateCardUnsafe(); fitPreviewCard(); }catch(e){} },150);
  toast('✏️ A editar etiqueta do Drive — o original só muda se guardares','info',4200);
};
window.variantFromDb = function(i){
  var d = savedProducts[i]; if(!d) return;
  var data = normalizarProdutoParaFila(JSON.parse(JSON.stringify(d)));
  data._id = ''; setFormData(data);
  editingId = null; editingCode = null; editingFormato = null;
  editingOriginal = null; editingFromDrive = false; editingDirty = false; editingQueueIndex = null; currentFormId = null;
  updateEditingBanner(); renderDb();
  document.body.dataset.view = 'editor';
  _navButtons.forEach(function(b){ b.classList.toggle('active', b.dataset.view === 'editor'); });
  window.scrollTo({top:0,behavior:'smooth'});
  toast("🧬 Nova variante — escolha o formato e clique Guardar","info",5000);
};
window.removeFromDb = async function(i){
  var d = savedProducts[i]; if(!d) return;
  var n = d.nome || d.codigo || "produto sem nome";
  var fr = d.formato || 'amanhecer';
  if(!(await confirmDialog("Eliminar \""+n+"\" ("+fmtShort(fr)+") do Drive?"))) return;
  var backup = savedProducts.splice(i, 1)[0];
  if(backup && backup._id) _dbSelection.delete(String(backup._id));
  renderDb();
  if(editingId && d._id && String(editingId) === String(d._id)){
    editingId=null; editingCode=null; editingFormato=null;
    editingOriginal=null; editingFromDrive=false; editingDirty=false;
    updateEditingBanner();
  }
  setGlobalStatus("A eliminar…","loading",{duration:8000});
  try{
    var r = await api('apagarProduto', {_id:d._id||'',codigo:d.codigo||'',nome:d.nome||'',formato:fr});
    if(!r || (r.apagadas === 0 && r.jaNaoExistia)){ setGlobalStatus("Já não existia — a sincronizar","info"); carregarTudo({manual:true}); return; }
    try{ await localforage.setItem(CACHE_KEY,{schemaVersion:CACHE_SCHEMA_VERSION,produtos:savedProducts,banco:bancoFruta,t:Date.now()}); }catch(e){}
    setGlobalStatus("Eliminado ✓","success",{duration:1800});
    toast("Eliminado: "+n,"success",1800);
  }catch(e){ savedProducts.splice(i, 0, backup); renderDb(); setGlobalStatus("Erro ao eliminar","error"); toast("Erro: " + e.message, "error", 5000); }
};
window.apagarTudo = async function(){
  if(!savedProducts.length){ toast("Sem etiquetas para apagar.","info"); return; }
  var ok = await confirmDialog("⚠️ APAGAR TODAS as " + savedProducts.length + " etiquetas do Drive?\n\nEsta ação NÃO pode ser desfeita.", "Apagar tudo");
  if(!ok) return;
  var backup = savedProducts.slice();
  savedProducts = []; _dbSelection.clear(); renderDb();
  editingId=null; editingCode=null; editingFormato=null;
  editingOriginal=null; editingFromDrive=false; editingDirty=false;
  updateEditingBanner();
  setGlobalStatus("A apagar todas…","loading",{duration:30000});
  try{
    var r = await api('apagarTodosProdutos',{});
    try{ await localforage.setItem(CACHE_KEY,{schemaVersion:CACHE_SCHEMA_VERSION,produtos:[],banco:bancoFruta,t:Date.now()}); }catch(e){}
    setGlobalStatus("Drive limpo: " + (r.apagadas||backup.length) + " etiquetas", "success", {duration:3500});
    toast("🧹 Drive limpo", "success", 3000);
  }catch(e){ savedProducts = backup; renderDb(); setGlobalStatus("Erro ao apagar tudo","error"); toast("Erro: " + e.message, "error", 5000); }
};
window.queueFromDb = function(i){
  var d = savedProducts[i]; if(!d) return;
  var data = normalizarProdutoParaFila(JSON.parse(JSON.stringify(d)));
  printQueue.push({qid:gerarQid(),data:data,copies:1,addedAt:Date.now()});
  renderQueue();
  toast("Adicionado à Fila · "+fmtShort(data.presetSizes),"success");
  setTimeout(function(){ document.body.dataset.view='fila'; _navButtons.forEach(function(b){ b.classList.toggle('active', b.dataset.view === 'fila'); }); window.scrollTo({top:0,behavior:'smooth'}); },300);
};

window.diagnosticarBanco = async function(){
  var bx = document.getElementById('diagBox');
  if(bx){ bx.classList.add('show'); bx.innerHTML = '<div class="diag-summary warn">⏳ A verificar banco de imagens…</div>'; }
  setStatus("A verificar banco de imagens…","loading");
  var frutas = 0, legumes = 0, outros = 0, semId = 0;
  bancoFruta.forEach(function(f){
    if(f.tipo === 'legume') legumes++; else if(f.tipo === 'outro') outros++; else frutas++;
    if(!f.fotoId) semId++;
  });
  if(bancoFruta.length === 0){
    if(bx) bx.innerHTML = '<div class="diag-summary warn">⚠️ O banco de imagens está vazio ou ainda não foi sincronizado.</div>';
    setStatus("Banco de imagens vazio","warning");
    return;
  }
  var amostra = bancoFruta.filter(function(f){ return !!f.fotoId; }).slice(0, 3);
  var okCount = 0, totalLat = 0, cards = [];
  for(var i = 0; i < amostra.length; i++){
    var f = amostra[i];
    var t0 = performance.now();
    var ok = await _testarUrlImagem('https://lh3.googleusercontent.com/d/' + f.fotoId + '=w320', 4000);
    if(!ok) ok = await _testarUrlImagem('https://drive.google.com/thumbnail?id=' + f.fotoId + '&sz=w320', 4000);
    var dt = Math.round(performance.now() - t0);
    if(ok){ okCount++; totalLat += dt; }
    cards.push(
      '<div class="diag-item">' +
        '<div class="diag-item-h"><span>🖼️ ' + escapeHTML(f.nome || 'Imagem ' + (i+1)) + '</span><span class="diag-pill ' + (ok?'ok':'err') + '">' + (ok?'✓ OK':'✕ Falha') + '</span></div>' +
        '<div class="diag-item-v">' + (ok ? dt + ' ms' : 'Não carregou') + '</div>' +
        '<div class="diag-item-s">' + (f.tipo === 'legume' ? 'Legume' : (f.tipo === 'outro' ? 'Outro Produto' : 'Fruta')) + ' · Google Drive</div>' +
      '</div>'
    );
  }
  var avgMs = okCount ? Math.round(totalLat / okCount) : 0;
  var summaryHtml = '<div class="diag-grid">' +
    '<div class="diag-item"><div class="diag-item-h"><span>📚 Total no Banco</span><span class="diag-pill ok">' + bancoFruta.length + '</span></div><div class="diag-item-v">' + frutas + ' frutas · ' + legumes + ' legumes · ' + outros + ' outros</div><div class="diag-item-s">' + (semId ? semId + ' sem ficheiro associado' : 'Todos com ficheiro válido') + '</div></div>' +
    cards.join('') +
  '</div>' +
  '<div class="diag-summary ' + (okCount === amostra.length ? 'ok' : (okCount > 0 ? 'warn' : 'err')) + '">' +
    (okCount === amostra.length ? '✅ Banco de imagens rápido e saudável (média ' + avgMs + ' ms).' : '⚠️ ' + okCount + '/' + amostra.length + ' imagens de teste carregaram corretamente.') +
  '</div>';
  if(bx) bx.innerHTML = summaryHtml;
  setStatus("Verificação do banco concluída","success");
};

function _adicionarEmBloco(produtos){
  if(!produtos || !produtos.length) return 0;
  var n = 0;
  produtos.forEach(function(p){ var data = normalizarProdutoParaFila(JSON.parse(JSON.stringify(p))); printQueue.push({qid: gerarQid(), data: data, copies: 1, addedAt: Date.now()}); n++; });
  renderQueue();
  return n;
}
function _irParaFila(){ setTimeout(function(){ document.body.dataset.view = 'fila'; _navButtons.forEach(function(b){ b.classList.toggle('active', b.dataset.view === 'fila'); }); window.scrollTo({top:0,behavior:'smooth'}); }, 420); }

function updateEditingBanner(){
  var b = $("editingBanner"); if(!b) return;
  var addBtn = document.getElementById('addToQueueBtn');
  if(editingQueueIndex !== null && printQueue[editingQueueIndex]){
    var qItem = printQueue[editingQueueIndex].data || {};
    b.classList.add('show');
    b.innerHTML = '<strong>✏️ A editar etiqueta da Fila de Impressão</strong>' + escapeHTML(qItem.product || qItem.internalCode || 'Sem nome') +
      '<div class="eb-actions">' +
        '<button type="button" class="eb-save" id="ebQueueApplyBtn">✓ Atualizar na Fila</button>' +
        '<button type="button" class="eb-cancel" id="ebQueueCancelBtn">✖ Cancelar</button>' +
      '</div>';
    if(addBtn) addBtn.textContent = '✓ Atualizar na Fila';
    var qa = document.getElementById('ebQueueApplyBtn'), qc = document.getElementById('ebQueueCancelBtn');
    if(qa) qa.onclick = function(){ addToQueue(); };
    if(qc) qc.onclick = function(){ editingQueueIndex = null; updateEditingBanner(); toast('Edição da fila cancelada','info'); };
    return;
  }
  if(addBtn) addBtn.textContent = '➕ Adicionar à Fila';
  if(editingFromDrive && (editingId || editingDirty)){
    var ref = editingCode || '(sem código)'; var dirty = editingDirty;
    b.classList.add('show');
    b.innerHTML = '<strong>' + (dirty ? '🔴 ESTA ETIQUETA FOI ALTERADA — ainda não foi guardada' : '✏️ A editar etiqueta do Drive (sem alterações)') + '</strong>' + escapeHTML(ref) + ' · Formato: ' + escapeHTML(fmtShort(editingFormato || 'amanhecer')) +
      '<div class="eb-actions">' +
        '<button type="button" class="eb-save" id="ebSaveBtn">💾 Guardar</button>' +
        '<button type="button" class="eb-new" id="ebNewBtn">🆕 Guardar como nova</button>' +
        '<button type="button" class="eb-cancel" id="ebCancelBtn">✖ Cancelar</button>' +
      '</div>';
    var sb = document.getElementById('ebSaveBtn'), nb = document.getElementById('ebNewBtn'), cb = document.getElementById('ebCancelBtn');
    if(sb) sb.onclick = function(){ saveToDb({forcePrompt:true}); };
    if(nb) nb.onclick = function(){ saveToDb({forceNew:true}); };
    if(cb) cb.onclick = function(){ editingId=null; editingCode=null; editingFormato=null; editingOriginal=null; editingFromDrive=false; editingDirty=false; updateEditingBanner(); renderDb(); toast('Edição cancelada — o original não foi alterado','info'); };
  } else { b.classList.remove('show'); b.innerHTML = ''; }
}
function updateSaveButtonsState(){ var b = document.getElementById('saveDbBtn'); if(b){ if(editingFromDrive && editingId){ b.innerHTML = '💾 Guardar (perguntar)'; } else { b.innerHTML = '💾 Guardar'; } } }

document.getElementById('addToQueueBtn').addEventListener("click", addToQueue);
document.getElementById('saveDbBtn').addEventListener("click", function(){ saveToDb(); });
document.getElementById('saveDbAndQueueBtn').addEventListener("click", saveDbAndQueue);
document.getElementById('emailLabelsBtn').addEventListener("click", function(){ enviarEtiquetasPorEmail(); });
document.getElementById('authLogoutBtn').addEventListener("click", function(e){ e.preventDefault(); fazerLogout(); });
document.getElementById('googleLoginBtn').addEventListener("click", function(e){ e.preventDefault(); iniciarLoginGoogleReal(); });
var _optBtn = document.getElementById('optimizarImagensBtn');
if(_optBtn) _optBtn.addEventListener("click", otimizarImagensDrive);

var _repBtn = document.getElementById('repararPartilhasBtn');
if(_repBtn) _repBtn.addEventListener("click", async function(){
  if(!(await confirmDialog(
    "🔧 Reparar partilhas das imagens do Drive?\n\n" +
    "Esta operação percorre TODAS as imagens do banco e reaplica a permissão \"Qualquer pessoa com o link\".\n\n" +
    "Usa isto sempre que:\n" +
    "• Adicionares imagens novas e aparecerem em branco\n" +
    "• Cópias antigas foram importadas de outra conta\n" +
    "• As imagens deixarem de carregar de um dia para o outro\n\n" +
    "Pode demorar 30-90 segundos.",
    "🔧 Reparar partilhas"
  ))) return;

  var btn = this, orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = "⏳ A reparar…";
  setGlobalStatus("A reparar partilhas das imagens…", "loading");

  try{
    var r = await api('repararPartilhas', {});
    var total = (r && r.total) || 0;
    var reparadas = (r && r.reparadas) || 0;
    var falhas = (r && r.falhas) || 0;

    if(falhas === 0){
      setGlobalStatus("✅ " + reparadas + "/" + total + " reparadas", "success", { duration: 4500 });
      toast("✅ Reparadas " + reparadas + "/" + total + " imagens", "success", 5000);
    } else {
      setGlobalStatus("⚠️ " + reparadas + "/" + total + " reparadas · " + falhas + " falhas", "warning", { duration: 6000 });
      toast("⚠️ " + reparadas + " ok · " + falhas + " falhas — verifica os logs no Apps Script", "warning", 7000);
    }

    try{
      Object.keys(_thumbMemCache).forEach(function(k){ delete _thumbMemCache[k]; });
      await localforage.removeItem(THUMB_CACHE_LF_KEY);
    }catch(e){}

    await carregarTudo({ manual: true });
    renderBancoFruta($("buscaBancoFruta").value);

  } catch(e){
    setGlobalStatus("Erro ao reparar", "error");
    toast("Erro: " + e.message, "error", 6000);
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
});

(function(){
  var btn = document.getElementById('diagnosticarBancoBtn');
  if(btn) btn.addEventListener('click', function(){ window.diagnosticarBanco(); });
})();

document.getElementById('dbSelectAllBtn').addEventListener("click", function(){
  var visiveis = _dbVisibleCache.filter(function(p){ return p && p._id; });
  if(!visiveis.length){ toast("Sem etiquetas visíveis.","warning"); return; }
  var todosSel = visiveis.every(function(p){ return _dbSelection.has(String(p._id)); });
  if(todosSel){ visiveis.forEach(function(p){ _dbSelection.delete(String(p._id)); }); }
  else { visiveis.forEach(function(p){ _dbSelection.add(String(p._id)); }); }
  renderDb();
  if(!todosSel){ toast(visiveis.length + " etiqueta(s) selecionada(s)","success",2200); }
});

document.getElementById('dbAddSelectedBtn').addEventListener("click", function(){
  var ids = Array.from(_dbSelection);
  if(!ids.length){ toast("Nenhuma etiqueta selecionada.","warning"); return; }
  var produtos = savedProducts.filter(function(p){ return ids.indexOf(String(p._id||'')) !== -1; });
  var n = _adicionarEmBloco(produtos);
  _dbSelection.clear(); renderDb();
  toast(n + " etiqueta(s) adicionada(s) à fila","success",3500);
  _irParaFila();
});

var _syncBBtn = document.getElementById('syncBancoBtn');
if(_syncBBtn) _syncBBtn.addEventListener("click", async function(){
  setStatus("A sincronizar banco…","loading");
  try{
    var r = await api('sincronizarBancoIncremental');
    await carregarTudo({manual:true});
    var msg = r && r.modo === 'incremental' ? 'Sync: +' + (r.novos||0) + ' novos, ~' + (r.alterados||0) + ' alt, -' + (r.removidos||0) + ' rem' : 'Sincronizado';
    toast(msg,"success",3500);
  }
  catch(e){ setStatus("Erro","error"); toast("Erro: "+e.message,"error"); }
});

document.getElementById('apagarTudoBtn').addEventListener("click", function(){ window.apagarTudo(); });
var _hrBtn = document.getElementById('hardResetBtn');
if(_hrBtn) _hrBtn.addEventListener("click", async function(){
  if(!(await confirmDialog("Isto apaga TODO o cache local do browser."))) return;
  try{
    var filaBackup=[]; try{ var f = localStorage.getItem(FILA_BACKUP_KEY); if(f) filaBackup = JSON.parse(f); }catch(e){}
    var jwt=localStorage.getItem(AUTH_KEY_JWT), exp=localStorage.getItem(AUTH_KEY_EXP), usr=localStorage.getItem(AUTH_KEY_USER);
    try{ await localforage.clear(); }catch(e){}
    try{ Object.keys(localStorage).filter(function(k){ return k.indexOf('balcao_')===0; }).forEach(function(k){ localStorage.removeItem(k); }); }catch(e){}
    if(jwt) localStorage.setItem(AUTH_KEY_JWT,jwt);
    if(exp) localStorage.setItem(AUTH_KEY_EXP,exp);
    if(usr) localStorage.setItem(AUTH_KEY_USER,usr);
    if(filaBackup.length) localStorage.setItem(FILA_BACKUP_KEY, JSON.stringify(filaBackup));
    toast("Cache local limpo. A ressincronizar…","info");
    setTimeout(function(){ location.reload(); },700);
  }catch(e){ toast("Erro: "+e.message,"error"); }
});

async function descarregarPDF(){
  if(printQueue.length === 0){ toast("A fila está vazia. Adicione etiquetas primeiro.","warning"); return; }
  if(getSelectedQueueItems().length === 0){ toast("Selecione pelo menos uma etiqueta na fila para gerar o PDF.","warning"); return; }
  var btn = $("floatingPdfBtn");
  if(btn) btn.disabled = true;
  setGlobalStatus("A gerar PDF das etiquetas…","loading");
  try{
    var blob = await gerarPDFBlob();
    if(!blob || blob.size < 500) throw new Error("PDF vazio.");
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = "etiquetas_" + new Date().toISOString().slice(0,10) + ".pdf";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ try{ URL.revokeObjectURL(url); }catch(e){} }, 5000);
    setGlobalStatus("PDF descarregado ✓","success",{duration:3000});
    toast("📥 PDF descarregado com sucesso!","success");
  }catch(e){
    setGlobalStatus("Erro ao gerar PDF","error");
    toast("Erro ao gerar PDF: " + e.message, "error", 5000);
  } finally {
    if(btn) btn.disabled = false;
  }
}
document.getElementById('floatingPdfBtn').addEventListener("click", function(){ descarregarPDF(); });
document.getElementById('floatingPrintBtn').addEventListener("click", function(){ window.triggerPrint(); });
document.getElementById('floatingClearBtn').addEventListener("click", async function(){
  if(printQueue.length === 0){ toast("A fila já está vazia.","info"); return; }
  if(await confirmDialog("Limpar toda a fila?")){ printQueue = []; renderQueue(); toast("Fila limpa","info"); }
});

document.getElementById('scanEanBtn').addEventListener("click", openScanner);
document.getElementById('scanClose').addEventListener("click", closeScanner);
document.getElementById('scanTorch').addEventListener("click", toggleTorchScan);
document.getElementById('openCameraBtn').addEventListener("click", function(){ fotoBancoModo = false; openCamera(); });
document.getElementById('fotoBancoBtn').addEventListener("click", function(){ fotoBancoModo = true; openCamera(); });
document.getElementById('camClose').addEventListener("click", closeCamera);
document.getElementById('camTorch').addEventListener("click", toggleTorchCam);

document.getElementById('camSnap').addEventListener("click", async function(){
  var v = $("camVideo"), c = $("camCanvas");
  var w = v.videoWidth, h = v.videoHeight;
  if(!w||!h){ toast("Câmara não pronta","warning"); return; }
  if(w>2400){ h = Math.round(h*2400/w); w = 2400; }
  c.width = w; c.height = h; c.getContext("2d").drawImage(v,0,0,w,h);
  var dataUrl = c.toDataURL("image/jpeg",0.98);
  if(fotoBancoModo){
    fotoBancoModo = false; closeCamera();
    setStatus("A processar imagem…","loading");
    var ff = await normalizeImageForLabel(dataUrl);
    try{ var sf = await removeBackgroundSmart(ff); ff = await normalizeImageForLabel(sf); }catch(e){}
    var info = await pedirNomeTipoArtigo($("product").value);
    if(!info){ setStatus(""); return; }
    try{ await guardarFotoBanco(info.nome, ff, info.tipo); }catch(e){}
    return;
  }
  setStatus("A preparar imagem…","loading");
  globalOriginalPhoto = await normalizeImageForLabel(dataUrl);
  globalProcessedPhoto = "";
  updateCard(); closeCamera(); setStatus("");
  toast("Fotografia capturada","success");
  try{ var sf2 = await removeBackgroundSmart(globalOriginalPhoto); globalProcessedPhoto = await normalizeImageForLabel(sf2); updateCard(); }catch(e){}
});

document.getElementById('bfTabs').addEventListener("click", function(e){ var btn = e.target.closest("button[data-tipo]"); if(!btn) return; var t = btn.dataset.tipo; if(t !== 'fruta' && t !== 'legume' && t !== 'outro') return; bancoTipoFiltro = t; document.getElementById('bfTabs').querySelectorAll("button").forEach(function(b){ b.classList.toggle("active", b === btn); }); renderBancoFruta($("buscaBancoFruta").value); });

function _abrirBancoFrom(presetTipo){
  bancoTipoFiltro = presetTipo || 'fruta';
  document.getElementById('bfTabs').querySelectorAll("button").forEach(function(b){ b.classList.toggle("active", b.dataset.tipo === bancoTipoFiltro); });
  document.getElementById('bancoFrutaModal').classList.add('show');
  if(bancoFruta.length === 0 && getStoredToken()){
    var g = document.getElementById('gradeBancoFruta');
    if(g) g.innerHTML = '<div class="empty-msg" style="grid-column:1/-1">⏳ A carregar imagens do Banco no Drive…</div>';
    carregarTudo({ manual: true });
  } else {
    renderBancoFruta($('buscaBancoFruta').value);
  }
}
document.getElementById('abrirBancoFrutaBtn').addEventListener("click", function(e){ e.preventDefault(); _abrirBancoFrom('fruta'); });
(function(){ var b = document.getElementById('bancoEditorBtn'); if(!b) return; b.addEventListener('click', function(e){ e.preventDefault(); _abrirBancoFrom('fruta'); }); })();

document.getElementById('fecharBancoFruta').addEventListener("click", function(){ document.getElementById('bancoFrutaModal').classList.remove("show"); });
var _buscaTimer = null;
document.getElementById('buscaBancoFruta').addEventListener("input", function(e){ if(_buscaTimer) clearTimeout(_buscaTimer); var v = e.target.value; _buscaTimer = setTimeout(function(){ renderBancoFruta(v); },150); });
document.getElementById('bancoFrutaModal').addEventListener("click", function(e){ if(e.target === document.getElementById('bancoFrutaModal')) document.getElementById('bancoFrutaModal').classList.remove("show"); });

document.getElementById('diagnosticoBtn').addEventListener("click", async function(){
  var box = $("diagBox");
  box.innerHTML = '<div class="diag-summary warn">⏳ A testar ligação ao servidor e Google Drive…</div>';
  box.classList.add("show");
  setStatus("A testar ligação…","loading");

  var cards = [];
  var allOk = true;

  // 1. Sessão Google
  var token = getStoredToken();
  var usrObj = null; try{ usrObj = JSON.parse(localStorage.getItem(AUTH_KEY_USER)||'null'); }catch(e){}
  if(token){
    var expSec = parseInt(localStorage.getItem(AUTH_KEY_EXP)||'0',10);
    var mins = Math.max(0, Math.round((expSec - Date.now()/1000)/60));
    cards.push('<div class="diag-item"><div class="diag-item-h"><span>🔐 Sessão Google</span><span class="diag-pill ok">✓ Ativa</span></div><div class="diag-item-v">' + escapeHTML((usrObj&&usrObj.email)||'Autenticado') + '</div><div class="diag-item-s">Válida por ' + mins + ' min</div></div>');
  } else {
    allOk = false;
    cards.push('<div class="diag-item"><div class="diag-item-h"><span>🔐 Sessão Google</span><span class="diag-pill err">✕ Sem sessão</span></div><div class="diag-item-v">Inicie sessão no topo</div><div class="diag-item-s">Necessário para aceder ao Drive e Email</div></div>');
  }

  // 2. Ping Servidor
  var pingOk = false, pingMs = 0;
  try{
    var t0 = performance.now();
    await api('ping');
    pingMs = Math.round(performance.now() - t0);
    pingOk = true;
    cards.push('<div class="diag-item"><div class="diag-item-h"><span>🌐 Servidor API</span><span class="diag-pill ok">✓ Online</span></div><div class="diag-item-v">' + pingMs + ' ms</div><div class="diag-item-s">Cloudflare Worker + Apps Script</div></div>');
  }catch(e){
    allOk = false;
    cards.push('<div class="diag-item"><div class="diag-item-h"><span>🌐 Servidor API</span><span class="diag-pill err">✕ Offline</span></div><div class="diag-item-v">Sem resposta</div><div class="diag-item-s">' + escapeHTML(e.message) + '</div></div>');
  }

  // 3. Google Drive (Etiquetas + Banco)
  if(pingOk && token){
    try{
      var t1 = performance.now();
      var r = await api('listarTudo',{forceRefresh:true});
      var dtDrive = Math.round(performance.now() - t1);
      var nProd = r && r.produtos ? r.produtos.length : 0;
      var nBanco = r && r.banco ? r.banco.length : 0;
      cards.push('<div class="diag-item"><div class="diag-item-h"><span>☁️ Google Drive</span><span class="diag-pill ok">✓ Ligado</span></div><div class="diag-item-v">' + nProd + ' etiquetas · ' + nBanco + ' imagens</div><div class="diag-item-s">Sincronizado em ' + dtDrive + ' ms</div></div>');
      cards.push('<div class="diag-item"><div class="diag-item-h"><span>📧 Envio de Email</span><span class="diag-pill ok">✓ Pronto</span></div><div class="diag-item-v">PDF até 20 MB</div><div class="diag-item-s">Envia para qualquer destinatário</div></div>');
    }catch(e){
      allOk = false;
      cards.push('<div class="diag-item"><div class="diag-item-h"><span>☁️ Google Drive</span><span class="diag-pill err">✕ Erro</span></div><div class="diag-item-v">Falha ao ler Drive</div><div class="diag-item-s">' + escapeHTML(e.message) + '</div></div>');
    }
  }

  box.innerHTML = '<div class="diag-grid">' + cards.join('') + '</div>' +
    '<div class="diag-summary ' + (allOk ? 'ok' : 'warn') + '">' +
      (allOk ? '✅ Tudo operacional! Ligação rápida e estável ao Google Drive e serviço de Email.' : '⚠️ Verifique os itens assinalados acima.') +
    '</div>';
  setStatus(allOk ? "Ligação OK ✓" : "Diagnóstico concluído com avisos", allOk ? "success" : "warning");
});
document.addEventListener("keydown", function(ev){
  if(ev.key === "F9"){ ev.preventDefault(); window.triggerPrint(); }
  if((ev.ctrlKey || ev.metaKey) && ev.key === "Enter" && document.body.dataset.view === "editor"){ ev.preventDefault(); addToQueue(); }
  if((ev.ctrlKey || ev.metaKey) && (ev.key === "s" || ev.key === "S") && document.body.dataset.view === "editor"){ ev.preventDefault(); saveToDb(); }
  if(ev.key === "Escape"){
    if(_confirmCloseFn){ _confirmCloseFn(); return; }
    if(_choiceCloseFn){ _choiceCloseFn(); return; }
    closeCamera(); closeScanner();
    $("bancoFrutaModal").classList.remove("show");
    $("emailModal").classList.remove("show");
    var imm = $("imgManagerModal"); if(imm) imm.classList.remove("show");
    fecharPreviewModal();
  }
});
["product","internalCode","origem","categoria","calibre","price","oldPrice","ean","capacity","customDepositInput","promoPrice","promoMinQty","customWidth","customHeight","infoExtraData"].forEach(function(id){ var el = document.getElementById(id); if(el) el.addEventListener("input", updateCard); });
["store","isPromoActive","depositFeeSelect","promoStart","promoEnd","promoUnit","autoRemoveBg"].forEach(function(id){ var el = document.getElementById(id); if(el) el.addEventListener("change", updateCard); });
document.getElementById('ivaSelect').addEventListener("change", function(){ updateIvaVisual(); updateCard(); });
document.getElementById('infoExtraTipo').addEventListener("change", function(){ updateInfoExtraVisibility(); updateCard(); setValidationState(); });
if(document.getElementById('infoExtraData')) document.getElementById('infoExtraData').addEventListener("change", function(){ updateCard(); setValidationState(); });
document.getElementById('presetSizes').addEventListener("change", function(){ var v = this.value; $("customDimensionsRow").style.display = (v === "custom") ? "grid" : "none"; syncVisualControls(); updateOrientationVisibility(); updateCard(); });
document.getElementById('store').addEventListener("change", function(){ syncVisualControls(); });
document.getElementById('isPromoActive').addEventListener("change", function(){ var l = this.closest("label"); if(l) l.classList.toggle("checked", this.checked); updateCard(); });
document.getElementById('depositFeeSelect').addEventListener("change", function(){ var cf = $("customDepositField"); if(cf){ cf.style.display = (this.value === "custom") ? "flex" : "none"; } updateCard(); });
document.getElementById('capacityUnit').addEventListener("change", function(){ var c = $("capacity"); var d = DEFAULTS_UNIDADE[this.value]; c.value = (d !== undefined) ? d : ""; syncVisualControls(); updateCard(); });

document.getElementById('photo').addEventListener("change", async function(e){
  var f = e.target.files[0]; globalOriginalPhoto = ""; globalProcessedPhoto = "";
  if(!f){ updateCard(); return; }
  setStatus("A preparar imagem…","loading");
  var r = new FileReader();
  r.onload = async function(ev){
    globalOriginalPhoto = await normalizeImageForLabel(ev.target.result);
    updateCard(); setStatus("");
    try{ var sf = await removeBackgroundSmart(globalOriginalPhoto); globalProcessedPhoto = await normalizeImageForLabel(sf); updateCard(); }catch(e){}
    try{
      var querGuardar = await confirmDialog("Guardar esta fotografia no banco de imagens?\n\nPoderás reutilizá-la em etiquetas futuras sem voltar a fotografar.","Guardar no banco");
      if(querGuardar){
        var info = await pedirNomeTipoArtigo($("product").value);
        if(info){
          var fotoParaBanco = globalProcessedPhoto || globalOriginalPhoto;
          setStatus("A guardar no banco…","loading");
          try{ await guardarFotoBanco(info.nome, fotoParaBanco, info.tipo); }catch(err){ setStatus("Erro ao guardar no banco","error"); }
          setStatus("");
        }
      }
    }catch(err){}
  };
  r.readAsDataURL(f);
});

document.getElementById('clearBtn').addEventListener("click", async function(){
  if(!(await confirmDialog("Limpar todos os campos?"))) return;
  ["internalCode","product","price","oldPrice","ean","customDepositInput","promoStart","promoEnd","origem","categoria","calibre","infoExtraData"].forEach(function(id){ if($(id)) $(id).value = ""; });
  $("depositFeeSelect").value = ""; $("customDepositField").style.display = "none";
  $("ivaSelect").value = ""; updateIvaVisual();
  $("capacityUnit").value = "peso"; $("capacity").value = "";
  $("isPromoActive").checked = false;
  var l = $("isPromoActive").closest("label"); if(l) l.classList.remove("checked");
  $("promoMinQty").value = "2"; $("promoUnit").value = "KG"; $("promoPrice").value = "";
  $("infoExtraTipo").value = ""; updateInfoExtraVisibility();
  globalOriginalPhoto = ""; globalProcessedPhoto = "";
  $("photo").value = ""; if($("autoRemoveBg")) $("autoRemoveBg").checked = true; if($("useAI")) $("useAI").checked = true;
  if($("store")) $("store").value = "";
  if($("festiveSeason")) $("festiveSeason").value = "";
  if($("festiveCustomText")){ $("festiveCustomText").value = ""; $("festiveCustomText").style.display = "none"; }
  $("customWidth").value = "70"; $("customHeight").value = "40";
  $("presetSizes").value = "amanhecer_oficial";
  $("customDimensionsRow").style.display = "none";
  currentLabelTheme = 'classic'; currentLabelCustomColor = '#c8102e'; currentLabelTemplate = 'classic'; currentLabelStamp = '';
  editingId = null; editingCode = null; editingFormato = null;
  editingOriginal = null; editingFromDrive = false; editingDirty = false; editingQueueIndex = null; currentFormId = null;
  clearFieldErrors(); setStatus("");
  syncVisualControls();
  updateEditingBanner(); renderDb(); updateOrientationVisibility(); updateCard();
  updateAllChipStates();
  toast("Editor limpo","info");
});
document.addEventListener("click", function(e){
  var chip = e.target.closest(".chip-btn[data-field]");
  if(chip){ setField(chip.dataset.field, chip.dataset.val); return; }
  var btn = e.target.closest("[data-action]"); if(!btn) return;
  var a = btn.dataset.action, i = parseInt(btn.dataset.index,10);
  if(a === "login-google"){ iniciarLoginGoogleReal(); return; }
  if(a === "queue-select-all"){
    var allSel = printQueue.length > 0 && printQueue.every(function(it){ return it && it.selected !== false; });
    printQueue.forEach(function(it){ if(it) it.selected = !allSel; });
    renderQueue();
    return;
  }
  if(a === "copies-dec" && isFinite(i) && printQueue[i]){ printQueue[i].copies = Math.max(1,(parseInt(printQueue[i].copies)||1)-1); renderQueue(); return; }
  if(a === "copies-inc" && isFinite(i) && printQueue[i]){ printQueue[i].copies = Math.min(500,(parseInt(printQueue[i].copies)||1)+1); renderQueue(); return; }
  if(a === "edit-queue" && isFinite(i)) window.editQueueItem(i);
  if(a === "remove-queue" && isFinite(i)) window.removeFromQueue(i);
  if(a === "save-queue" && isFinite(i)) window.saveQueueItem(i);
  if(a === "load-db" && isFinite(i)) window.loadFromDb(i);
  if(a === "queue-db" && isFinite(i)) window.queueFromDb(i);
  if(a === "variant-db" && isFinite(i)) window.variantFromDb(i);
  if(a === "remove-db" && isFinite(i)) window.removeFromDb(i);
});
document.addEventListener("change", function(e){
  var qcb = e.target.closest('input[data-action="select-queue"]');
  if(qcb){
    var qi = parseInt(qcb.dataset.index, 10);
    if(isFinite(qi) && printQueue[qi]){
      printQueue[qi].selected = !!qcb.checked;
      renderQueue();
    }
    return;
  }
  var cb = e.target.closest('input[data-action="select-db"]');
  if(cb){
    var idx = parseInt(cb.dataset.index, 10); if(!isFinite(idx)) return;
    var item = savedProducts[idx]; if(!item) return;
    var id = String(item._id||''); if(!id) return;
    if(cb.checked) _dbSelection.add(id); else _dbSelection.delete(id);
    var parent = cb.closest('.db-item'); if(parent) parent.classList.toggle('selected', cb.checked);
    updateDbBulkState(); return;
  }
  var inp = e.target.closest('input[data-action="copies"]');
  if(inp){ var i = parseInt(inp.dataset.index,10); if(!isFinite(i)) return; if(printQueue[i]){ printQueue[i].copies = Math.max(1,Math.min(500,parseInt(inp.value)||1)); renderQueue(); } return; }
  var sel = e.target.closest('select[data-action="format-queue"]');
  if(sel){
    var idx2 = parseInt(sel.dataset.index,10); if(!isFinite(idx2)) return;
    if(printQueue[idx2]){
      var novoFmt = sel.value;
      if(novoFmt === 'custom'){
        var w = prompt("Largura (mm) [20–210]:", printQueue[idx2].data.customWidth || "70");
        var h = prompt("Altura (mm) [20–297]:", printQueue[idx2].data.customHeight || "38");
        var wn = parseFloat(w), hn = parseFloat(h);
        if(!w || !h || !isFinite(wn) || !isFinite(hn)){ renderQueue(); return; }
        printQueue[idx2].data.customWidth = String(Math.max(20, Math.min(210, wn)));
        printQueue[idx2].data.customHeight = String(Math.max(20, Math.min(297, hn)));
      }
      printQueue[idx2].data.presetSizes = novoFmt;
      printQueue[idx2]._queueState = undefined;
      renderQueue();
      toast("Formato alterado · " + fmtShort(novoFmt) + " — guardar irá criar NOVA se o original era diferente", "info", 3200);
    }
  }
});
(function(){ var el = $("oldPrice"); if(!el) return; el.addEventListener("input", function(){ var tv = !!String(this.value||"").trim(); $("isPromoActive").checked = tv; var l = $("isPromoActive").closest("label"); if(l) l.classList.toggle("checked", tv); }); })();

/* === EVENTOS DO DESIGN RENOVADO (TEMAS, FORMATOS VISUAIS, PILLS, PESQUISA, CALIBRAÇÃO) === */
(function(){
  var picker = document.getElementById('appThemePicker');
  function aplicarTemaApp(t){
    t = t || 'default';
    if(t === 'default') document.body.removeAttribute('data-theme');
    else document.body.setAttribute('data-theme', t);
    try{ localStorage.setItem('balcao_app_theme', t); }catch(e){}
    if(picker) picker.querySelectorAll('.theme-dot').forEach(function(d){ d.classList.toggle('active', d.dataset.appTheme === t); });
  }
  try{ aplicarTemaApp(localStorage.getItem('balcao_app_theme') || 'default'); }catch(e){}
  if(picker){
    picker.addEventListener('click', function(e){
      var d = e.target.closest('.theme-dot'); if(!d) return;
      aplicarTemaApp(d.dataset.appTheme);
    });
  }

  var catTabs = document.getElementById('fmtCatTabs');
  var fmtGrid = document.getElementById('fmtVisualGrid');
  if(catTabs && fmtGrid){
    catTabs.addEventListener('click', function(e){
      var b = e.target.closest('.fmt-cat-btn'); if(!b) return;
      setFmtCategory(b.dataset.fcat || 'prateleira');
    });
    fmtGrid.addEventListener('click', function(e){
      var c = e.target.closest('.fmt-card'); if(!c) return;
      var sel = $("presetSizes"); if(!sel) return;
      sel.value = c.dataset.fmt;
      sel.dispatchEvent(new Event('change'));
    });
  }
  var rcEl = document.getElementById('readyChecklist');
  if(rcEl){
    rcEl.addEventListener('click', function(e){
      var p = e.target.closest('[data-focus-id]'); if(!p) return;
      var target = document.getElementById(p.dataset.focusId); if(!target) return;
      target.scrollIntoView({behavior:'smooth', block:'center'});
      if(typeof target.focus === 'function' && target.tagName === 'INPUT') setTimeout(function(){ target.focus(); }, 250);
    });
  }

  var lSwatches = document.getElementById('labelColorSwatches');
  var lCustom = document.getElementById('labelCustomColor');
  if(lSwatches){
    lSwatches.addEventListener('click', function(e){
      var b = e.target.closest('.c-swatch'); if(!b) return;
      currentLabelTheme = b.dataset.ltheme || 'classic';
      syncVisualControls(); updateCard();
    });
  }
  if(lCustom){
    lCustom.addEventListener('input', function(){
      currentLabelTheme = 'custom';
      currentLabelCustomColor = this.value || '#c8102e';
      syncVisualControls(); updateCard();
    });
  }
  var tplGrid = document.getElementById('labelTemplateGrid');
  if(tplGrid){
    tplGrid.addEventListener('click', function(e){
      var b = e.target.closest('.tpl-card'); if(!b) return;
      currentLabelTemplate = b.dataset.ltpl || 'classic';
      syncVisualControls(); updateCard();
    });
  }
  var stampRow = document.getElementById('labelStampRow');
  if(stampRow){
    stampRow.addEventListener('click', function(e){
      var b = e.target.closest('.stamp-btn'); if(!b) return;
      currentLabelStamp = b.dataset.lstamp || '';
      syncVisualControls(); updateCard();
    });
  }

  var ivaPills = document.getElementById('ivaQuickPills');
  if(ivaPills){
    ivaPills.addEventListener('click', function(e){
      var b = e.target.closest('.iva-pill'); if(!b) return;
      var sel = $("ivaSelect"); if(!sel) return;
      sel.value = b.dataset.iva;
      updateIvaVisual(); updateCard();
    });
  }
  var storePills = document.getElementById('storeQuickPills');
  if(storePills){
    storePills.addEventListener('click', function(e){
      var b = e.target.closest('.seg-btn'); if(!b) return;
      var sel = $("store"); if(!sel) return;
      sel.value = b.dataset.store;
      syncVisualControls(); updateCard();
    });
  }
  var unitPills = document.getElementById('unitQuickPills');
  if(unitPills){
    unitPills.addEventListener('click', function(e){
      var b = e.target.closest('.seg-btn'); if(!b) return;
      var sel = $("capacityUnit"); if(!sel) return;
      sel.value = b.dataset.unit;
      sel.dispatchEvent(new Event('change'));
    });
  }

  var qsInp = document.getElementById('editorQuickSearch');
  var qsRes = document.getElementById('editorQuickResults');
  if(qsInp && qsRes){
    var qsTimer = null;
    function renderQuickSearch(){
      var q = (qsInp.value || '').trim().toUpperCase();
      if(q.length < 2){ qsRes.innerHTML = ''; qsRes.classList.remove('show'); return; }
      if(!savedProducts.length){
        qsRes.innerHTML = '<div class="empty-msg" style="padding:10px">' + (getStoredToken() ? 'Sem produtos guardados no Drive.' : 'Inicie sessão com o Google para pesquisar produtos do Drive.') + '</div>';
        qsRes.classList.add('show'); return;
      }
      var matches = [];
      for(var i = 0; i < savedProducts.length; i++){
        var p = savedProducts[i];
        var nm = String(p.nome||'').toUpperCase(), cd = String(p.codigo||'').toUpperCase(), ea = String(p.ean||'').toUpperCase();
        if(nm.indexOf(q) > -1 || cd.indexOf(q) > -1 || ea.indexOf(q) > -1){
          matches.push({p:p, i:i});
          if(matches.length >= 6) break;
        }
      }
      if(!matches.length){
        qsRes.innerHTML = '<div class="empty-msg" style="padding:10px">Nenhum produto encontrado para "' + escapeHTML(q) + '".</div>';
        qsRes.classList.add('show'); return;
      }
      qsRes.innerHTML = matches.map(function(m){
        var p = m.p;
        var pr = (p.preco !== undefined && p.preco !== '') ? (escapeHTML(sanitizePrice(p.preco)) + ' €') : '—';
        return '<button type="button" class="qs-item" data-qs-idx="' + m.i + '"><div><strong>' + escapeHTML(p.nome || 'Sem nome') + '</strong><small>' + (p.codigo ? escapeHTML(p.codigo) + ' · ' : '') + escapeHTML(fmtShort(p.formato || 'amanhecer')) + '</small></div><span class="qs-price">' + pr + '</span></button>';
      }).join('');
      qsRes.classList.add('show');
    }
    qsInp.addEventListener('input', function(){ if(qsTimer) clearTimeout(qsTimer); qsTimer = setTimeout(renderQuickSearch, 120); });
    qsRes.addEventListener('click', function(e){
      var item = e.target.closest('.qs-item'); if(!item) return;
      var idx = parseInt(item.dataset.qsIdx, 10);
      if(isFinite(idx)){
        window.loadFromDb(idx);
        qsInp.value = ''; qsRes.innerHTML = ''; qsRes.classList.remove('show');
      }
    });
  }

  var ox = document.getElementById('calOffsetX'), oy = document.getElementById('calOffsetY'), rBtn = document.getElementById('calResetBtn');
  try{
    var sx = parseFloat(localStorage.getItem('balcao_offset_x') || '0');
    var sy = parseFloat(localStorage.getItem('balcao_offset_y') || '0');
    if(isFinite(sx)){ offsetX = sx; if(ox) ox.value = String(sx); }
    if(isFinite(sy)){ offsetY = sy; if(oy) oy.value = String(sy); }
  }catch(e){}
  function saveCal(){
    offsetX = Math.max(-15, Math.min(15, parseFloat(ox && ox.value) || 0));
    offsetY = Math.max(-15, Math.min(15, parseFloat(oy && oy.value) || 0));
    try{ localStorage.setItem('balcao_offset_x', String(offsetX)); localStorage.setItem('balcao_offset_y', String(offsetY)); }catch(e){}
  }
  if(ox) ox.addEventListener('change', saveCal);
  if(oy) oy.addEventListener('change', saveCal);
  if(rBtn) rBtn.addEventListener('click', function(){
    if(ox) ox.value = '0'; if(oy) oy.value = '0'; saveCal(); toast('Margens repostas a 0 mm','info');
  });
})();

(function(){
  var ord = document.getElementById('dbOrdenar');
  if(ord) ord.addEventListener('change', function(){ window._dbRenderLimit = 120; renderDb(); });
  var bf = document.getElementById('dbBusca');
  if(bf) bf.addEventListener('input', function(){ window._dbRenderLimit = 120; });
  var rf = document.getElementById('dbRefreshBtn');
  if(rf) rf.addEventListener('click', async function(){
    if(!getStoredToken()){ toast('Inicie sessão com o Google primeiro.','warning'); return; }
    rf.disabled = true;
    try{ await carregarTudo({manual:true}); }finally{ rf.disabled = false; }
  });
})();

(async function boot(){
  try{
    try{ var s = localStorage.getItem(AUTH_KEY_USER); if(s) _currentUser = JSON.parse(s); }catch(e){}
    atualizarUICredenciais();
    updateOrientationVisibility(); updateInfoExtraVisibility(); updateIvaVisual();
    try{ updateSaveButtonsState(); }catch(e){}
    try{
      var b = localStorage.getItem(FILA_BACKUP_KEY);
      if(b){
        var arr = JSON.parse(b);
        if(Array.isArray(arr) && arr.length > 0){
          printQueue = arr.map(function(it){ if(!it.qid) it.qid = gerarQid(); if(!it.copies) it.copies = 1; return it; });
          renderQueue();
          setTimeout(function(){ toast("Fila restaurada ("+arr.length+" etiquetas)","info"); },800);
        }
      }
    }catch(e){}
    var t = 0;
    var ag = setInterval(function(){
      t++;
      if(window.google && google.accounts && google.accounts.oauth2){
        clearInterval(ag);
        _garantirOAuthClient();
      } else if(t > 40){
        clearInterval(ag);
      }
    }, 200);
    updateCard(); renderQueue(); renderDb(); updateEditingBanner();
    updateAllChipStates();
    if(getStoredToken()) carregarTudo({manual:false});
    setTimeout(fitPreviewCard,200); setTimeout(fitPreviewCard,600);
    setTimeout(function(){ var fb = document.getElementById('floatingPreviewBtn'); if(fb){ fb.classList.add('ready'); } },500);
    setTimeout(function(){ try{ warmUpServer(); }catch(e){} }, 200);
    // Seletor de Época Festiva no Editor
    (function initFestiveEditor(){
      var sel = document.getElementById("festiveSeason");
      var inp = document.getElementById("festiveCustomText");
      if(sel){
        sel.addEventListener("change", function(){
          if(inp) inp.style.display = (sel.value === "custom") ? "" : "none";
          updateCard();
        });
      }
      if(inp){
        inp.addEventListener("input", function(){ updateCard(); });
      }
    })();
    // 📋 Clique direto em qualquer código de barras (Fila, PDF Amanhecer, Drive) para copiar automaticamente
    (function initCopyBarcodeClick(){
      var copyText = function(txt){
        if(navigator.clipboard && navigator.clipboard.writeText){
          return navigator.clipboard.writeText(txt).catch(function(){
            var ta = document.createElement("textarea");
            ta.value = txt; ta.setAttribute("readonly","");
            ta.style.position = "fixed"; ta.style.opacity = "0";
            document.body.appendChild(ta); ta.select();
            try{ document.execCommand("copy"); }catch(e){}
            document.body.removeChild(ta);
          });
        }
        var ta = document.createElement("textarea");
        ta.value = txt; ta.setAttribute("readonly","");
        ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try{ document.execCommand("copy"); }catch(e){}
        document.body.removeChild(ta);
        return Promise.resolve();
      };
      document.addEventListener("click", function(e){
        var btn = e.target && e.target.closest ? e.target.closest("[data-copy-ean]") : null;
        if(!btn) return;
        e.preventDefault();
        e.stopPropagation();
        var code = String(btn.getAttribute("data-copy-ean") || "").trim();
        if(!code) return;
        copyText(code).then(function(){
          var orig = btn.dataset.origLabel || btn.textContent;
          btn.dataset.origLabel = orig;
          btn.classList.add("copied");
          btn.textContent = "✅ Copiado!";
          clearTimeout(btn._copyTimer);
          btn._copyTimer = setTimeout(function(){
            btn.classList.remove("copied");
            btn.textContent = orig;
          }, 1200);
          if(typeof toast === "function") toast("📋 Código " + code + " copiado!", "success", 2000);
        });
      });
    })();
    // ✂️ Botão opcional de linhas de corte (Picotado) na Fila de Impressão
    (function initPicotadoToggle(){
      var KEY = "balcao_picotado";
      var btn = document.getElementById("togglePicotadoBtn");
      var apply = function(on, silent){
        var active = !!on;
        document.body.classList.toggle("no-picotado", !active);
        try{ localStorage.setItem(KEY, active ? "1" : "0"); }catch(e){}
        if(btn){
          btn.classList.toggle("active", active);
          btn.setAttribute("aria-pressed", active ? "true" : "false");
          btn.textContent = active ? "✂️ Picotado: LIGADO" : "✂️ Picotado: DESLIGADO";
        }
        if(!silent && typeof toast === "function"){
          toast(active ? "✂️ Linhas de recorte (picotado) ATIVADAS na impressão/PDF." : "Linhas de recorte (picotado) DESATIVADAS — ideal para papel pré-picotado!", "info", 2400);
        }
      };
      var saved = true;
      try{ var v = localStorage.getItem(KEY); if(v === "0") saved = false; }catch(e){}
      apply(saved, true);
      if(btn) btn.addEventListener("click", function(){ apply(document.body.classList.contains("no-picotado"), false); });
    })();
    // 🔍 Pesquisa rápida na Fila de Impressão
    (function initQueueSearch(){
      var inp = document.getElementById("queueSearchInput");
      var clr = document.getElementById("queueSearchClear");
      if(inp){
        inp.addEventListener("input", function(){
          _queueSearchQuery = inp.value || "";
          renderQueue();
        });
        inp.addEventListener("keydown", function(e){
          if(e.key === "Escape" && inp.value){
            e.preventDefault();
            inp.value = "";
            _queueSearchQuery = "";
            renderQueue();
          }
        });
      }
      if(clr){
        clr.addEventListener("click", function(){
          if(inp){ inp.value = ""; inp.focus(); }
          _queueSearchQuery = "";
          renderQueue();
        });
      }
    })();
    // 🎁 Controlos das Etiquetas de Oferta / Mimo ao Cliente
    (function initGiftModeControls(){
      var gSel = document.getElementById("giftSeason");
      var gBadge = document.getElementById("giftBadge");
      var gTitle = document.getElementById("giftTitle");
      var gMsg = document.getElementById("giftMessage");
      var gStyle = document.getElementById("giftStyle");
      var gPills = document.getElementById("giftStylePills");
      var gFill = document.getElementById("giftFillSheetBtn");
      if(gSel){
        gSel.addEventListener("change", function(){
          var th = GIFT_THEMES[gSel.value];
          if(th && gSel.value !== "custom"){
            if(gBadge) gBadge.value = th.badge;
            if(gTitle) gTitle.value = th.title;
            if(gMsg) gMsg.value = th.msg;
          }
          updateCard();
        });
      }
      [gBadge, gTitle, gMsg].forEach(function(inp){ if(inp) inp.addEventListener("input", function(){ updateCard(); }); });
      if(gPills && gStyle){
        gPills.addEventListener("click", function(e){
          var b = e.target.closest(".seg-btn"); if(!b || !b.dataset.gstyle) return;
          gStyle.value = b.dataset.gstyle;
          gPills.querySelectorAll(".seg-btn").forEach(function(x){ x.classList.toggle("active", x === b); });
          updateCard();
        });
      }
      if(gFill){
        gFill.addEventListener("click", function(){
          var data = getFormData();
          if(!isGiftFormat(data.presetSizes)) return;
          var qty = (data.presetSizes === "oferta_a6") ? 4 : 21;
          data.product = ("🎁 " + (data.giftTitle || "OFERTA ESPECIAL")).toUpperCase();
          data.price = "";
          printQueue.push({ qid: gerarQid(), data: data, copies: qty, selected: true, addedAt: Date.now() });
          renderQueue();
          toast("🎁 Folha A4 cheia (" + qty + " etiquetas de oferta) adicionada à Fila!", "success", 3200);
          setTimeout(function(){ document.body.dataset.view = 'fila'; _navButtons.forEach(function(b){ b.classList.toggle('active', b.dataset.view === 'fila'); }); window.scrollTo({top:0,behavior:'smooth'}); }, 220);
        });
      }
    })();
  }catch(err){}
})();

