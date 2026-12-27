/*
 * whatsapp-ref.js — leva a origem do visitante para a conversa de WhatsApp.
 *
 * 1. Na chegada ao site, guarda a campanha (utm_campaign) da primeira visita
 *    da sessão. Sem UTM, usa a origem: google_organico, bing_organico,
 *    referencia_<dominio> ou direto.
 * 2. Em todo clique num link de WhatsApp (wa.me ou api.whatsapp.com), acrescenta ao
 *    texto pronto da página "Protocolo: XXXXX" (5 caracteres, um por sessão) e grava
 *    o protocolo com campanha e página na Diana (POST /wa/protocolo, via sendBeacon).
 * 3. A Diana lê o protocolo da primeira mensagem, busca a campanha e grava no HubSpot.
 *    (05/12/2026: substitui o "[ref: campanha|página]", que o lead via no texto.)
 * 4. (07/12/2026, decisão do Paulo) Quem chega por anúncio pago (gclid, fbclid e afins,
 *    utm_medium pago ou campanha com prefixo de anúncio) não abre o WhatsApp direto:
 *    o clique abre "Falar com um especialista", que pede nome, e-mail corporativo,
 *    empresa e cargo e envia ao HubSpot (formulário de contato do site). Só depois abre
 *    o WhatsApp, já com o protocolo e o e-mail no texto. Quem chega pelo orgânico
 *    continua com o WhatsApp direto. O e-mail fica guardado neste navegador por 90 dias.
 *
 * Instalação: <script src="/whatsapp-ref.js" defer></script> no
 * cabeçalho das páginas públicas, junto do bloco do GA4.
 */
(function () {
  'use strict';

  var CHAVE = 'deyel_wa_ref';
  var DIANA = 'https://diana-ocqi7adrrq-rj.a.run.app/wa/protocolo';
  var ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sem 0/O, 1/I/L

  function novoProtocolo() {
    var out = '', n = new Uint8Array(5);
    try { crypto.getRandomValues(n); } catch (e) { for (var j = 0; j < 5; j++) n[j] = Math.floor(Math.random() * 256); }
    for (var i = 0; i < 5; i++) out += ALFABETO.charAt(n[i] % ALFABETO.length);
    return out;
  }

  function registrar(dados) {
    var corpo = JSON.stringify(dados);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(DIANA, new Blob([corpo], { type: 'text/plain' }))) return;
    } catch (e) { /* segue para o fetch */ }
    try { fetch(DIANA, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: corpo }); } catch (e) { /* sem rastreio */ }
  }

  function lerSessao() {
    try { return JSON.parse(sessionStorage.getItem(CHAVE) || 'null'); } catch (e) { return null; }
  }

  function gravarSessao(valor) {
    try { sessionStorage.setItem(CHAVE, JSON.stringify(valor)); } catch (e) { /* navegação privada */ }
  }

  function limpar(texto) {
    return String(texto || '').toLowerCase().replace(/[^a-z0-9_\-.]/g, '_').slice(0, 60);
  }

  function origemSemUtm() {
    var ref = document.referrer || '';
    if (!ref) return 'direto';
    var host;
    try { host = new URL(ref).hostname.replace(/^www\./, ''); } catch (e) { return 'direto'; }
    if (host === location.hostname.replace(/^www\./, '')) return null; // navegação interna
    if (/google\./.test(host)) return 'google_organico';
    if (/bing\./.test(host)) return 'bing_organico';
    if (/linkedin\./.test(host)) return 'linkedin_organico';
    if (/(facebook|instagram)\./.test(host)) return 'meta_organico';
    if (/youtube\./.test(host)) return 'youtube_organico';
    return 'referencia_' + host;
  }

  // Anúncio pago: identificadores de clique, utm_medium pago ou campanha com o prefixo dos nossos anúncios
  function veioDeAnuncio(params, campanha) {
    var ids = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid', 'ttclid', 'li_fat_id', 'dclid'];
    for (var i = 0; i < ids.length; i++) if (params.get(ids[i])) return true;
    var meio = (params.get('utm_medium') || '').toLowerCase();
    if (/cpc|ppc|paid|pago|display|video|ads|cpm|social_paid|banner/.test(meio)) return true;
    return /^(dg|yt|ig|fb|meta|search|li|ln|gads|pmax)_/i.test(String(campanha || ''));
  }
  var CHAVE_PAGO = 'deyel_pago_ate', CHAVE_OK = 'deyel_especialista_ok';
  var DIAS = 864e5;
  function marcarPago() { try { localStorage.setItem(CHAVE_PAGO, String(Date.now() + 30 * DIAS)); } catch (e) {} }
  function ePago() {
    if (atual && atual.pago) return true;
    try { return Number(localStorage.getItem(CHAVE_PAGO) || 0) > Date.now(); } catch (e) { return false; }
  }
  function emailOk() {
    try { var o = JSON.parse(localStorage.getItem(CHAVE_OK) || 'null'); return o && o.ate > Date.now() ? o : null; } catch (e) { return null; }
  }

  // 1. Primeira visita da sessão
  var atual = lerSessao();
  if (!atual) {
    var params = new URLSearchParams(location.search);
    var campanha = params.get('utm_campaign');
    if (!campanha) {
      if (params.get('gclid')) campanha = 'google_ads_sem_utm';
      else if (params.get('fbclid')) campanha = 'meta_sem_utm';
      else campanha = origemSemUtm() || 'direto';
    }
    atual = { campanha: limpar(campanha), entrada: location.pathname, pago: veioDeAnuncio(params, campanha) };
    gravarSessao(atual);
  }
  if (atual.pago) marcarPago();
  // 10/12/2026: quem chega pelo link que a Diana manda no WhatsApp já está na conversa com ela (e-mail tratado lá):
  // o botão de WhatsApp volta direto para a conversa, sem o "Falar com um especialista", mesmo se antes veio de anúncio.
  var CHAVE_DIANA = 'deyel_diana_ate';
  try {
    if (new URLSearchParams(location.search).get('utm_source') === 'diana') localStorage.setItem(CHAVE_DIANA, String(Date.now() + 30 * DIAS));
  } catch (e) {}
  function daDiana() { try { return Number(localStorage.getItem(CHAVE_DIANA) || 0) > Date.now(); } catch (e) { return false; } }

  function slugPagina() {
    var p = location.pathname.replace(/\/+$/, '').split('/').pop();
    return limpar(p || 'home');
  }

  function tituloPagina() {
    return (document.title || '').split('|')[0].trim().slice(0, 80) || 'site da Optaris';
  }

  function eWhatsApp(href) {
    return /^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(href || '');
  }

  // 2. Monta o link final: texto pronto da página + (e-mail) + protocolo, e registra o protocolo na Diana
  function linkFinal(href, email) {
    var url = new URL(href);
    var texto = url.searchParams.get('text') || '';
    if (/\[ref:|Protocolo: [A-Z2-9]{5}/.test(texto)) return url.toString(); // já marcado
    if (!atual.protocolo) { atual.protocolo = novoProtocolo(); gravarSessao(atual); }
    registrar({ protocolo: atual.protocolo, campanha: atual.campanha, pagina: slugPagina() });
    var base = texto.trim() || ('Olá! Vim pela página "' + tituloPagina() + '".');
    url.searchParams.set('text', base + (email ? ' Meu e-mail: ' + email + '.' : '') + ' Protocolo: ' + atual.protocolo);
    return url.toString();
  }

  // 3. Clique em link de WhatsApp. Ouvinte no window, em captura: roda antes dos ouvintes do documento,
  // então, para tráfego pago sem e-mail, o clique não abre o WhatsApp nem conta como contato.
  window.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a || !eWhatsApp(a.href)) return;
    var ok = emailOk();
    if (ePago() && !ok && !daDiana()) {
      ev.preventDefault(); ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      abrirEspecialista(a.href);
      return;
    }
    try { a.href = linkFinal(a.href, ok && ok.email); } catch (e) { /* mantém o link original */ }
  }, true);

  // 27/12/2026: caixa opcional "Autorizo ... falar comigo por WhatsApp" (id ob-wa) dos formulários de contato.
  // Marcada, a autorização vai na mensagem e no texto de consentimento do envio ao HubSpot. Qualquer erro aqui
  // manda o envio original, sem mudança: o lead nunca se perde por causa da caixa.
  var TXT_WA = 'Autorizo a Optaris do Brasil a falar comigo por WhatsApp sobre este pedido.';
  function comAutorizacao(url, op) {
    try {
      var cx = document.getElementById('ob-wa');
      if (!cx || !cx.checked || !op || typeof op.body !== 'string' || String(url).indexOf('api.hsforms.com/submissions/v3/integration/submit/') < 0) return op;
      var c = JSON.parse(op.body), m = c.fields.filter(function (x) { return x.name === 'message'; })[0];
      if (!m) return op;
      m.value += ' [WhatsApp: autorizado]';
      c.legalConsentOptions.consent.text += ' ' + TXT_WA;
      return Object.assign({}, op, { body: JSON.stringify(c) });
    } catch (e) { return op; }
  }
  if (window.fetch) {
    var fetchOriginal = window.fetch;
    window.fetch = function (url, op) { return fetchOriginal.call(window, url, comAutorizacao(url, op)); };
  }

  // 4. "Falar com um especialista" (tráfego pago)
  var HS_PORTAL = '45901870', HS_FORM = 'ec61738a-2bf9-4522-8e45-6e0b9b41673d';
  var PRIVACIDADE = 'https://www.optarisbrasil.com/politica-de-privacidade/';
  var PESSOAIS = ['gmail', 'googlemail', 'hotmail', 'outlook', 'live', 'msn', 'yahoo', 'ymail', 'icloud', 'me.com', 'mac.com', 'aol', 'proton', 'protonmail', 'gmx', 'zoho', 'uol', 'bol', 'terra', 'ig.com.br', 'globo.com', 'globomail', 'r7', 'oi.com.br', 'yandex', 'mail.com'];
  function pessoal(em) {
    var d = (em.split('@')[1] || '').toLowerCase().trim(), rot = d.split('.')[0];
    return PESSOAIS.some(function (b) { return b.indexOf('.') > -1 ? (d === b || d.slice(-(b.length + 1)) === '.' + b) : rot === b; });
  }
  function evento(nome, p) { try { if (window.gtag) window.gtag('event', nome, p || {}); } catch (e) {} }
  function el(tag, attrs, txt) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (k === 'style') e.style.cssText = attrs[k]; else e.setAttribute(k, attrs[k]); });
    if (txt != null) e.textContent = txt;
    return e;
  }
  function estilos() {
    if (document.getElementById('esp-css')) return;
    var css = '#esp-fundo{position:fixed;inset:0;background:rgba(2,19,45,.62);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:13px}' +
      '#esp-caixa{background:#fff;color:#02132d;max-width:440px;width:100%;border-radius:13px;padding:34px 34px 21px;box-shadow:0 21px 55px rgba(2,19,45,.35);font-family:Roboto,Arial,sans-serif;position:relative;max-height:calc(100vh - 26px);overflow:auto}' +
      '#esp-caixa h2{font-family:Lato,Arial,sans-serif;font-size:26px;line-height:1.2;margin:0 0 8px}' +
      '#esp-caixa p{font-size:15px;line-height:1.5;margin:0 0 21px;color:#3d4a5c}' +
      '#esp-caixa label{display:block;font-size:13px;font-weight:700;margin:0 0 4px}' +
      '#esp-caixa input[type=text],#esp-caixa input[type=email]{width:100%;box-sizing:border-box;border:1px solid #c5cfdb;border-radius:8px;padding:11px 13px;font-size:16px;margin:0 0 13px;font-family:inherit}' +
      '#esp-caixa .esp-ok{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;font-weight:400;color:#3d4a5c;margin:0 0 13px}' +
      '#esp-caixa .esp-ok input{margin-top:2px}' +
      '#esp-caixa button.esp-env{width:100%;background:#0496ff;color:#fff;border:0;border-radius:8px;padding:13px;font-size:16px;font-weight:700;cursor:pointer;font-family:inherit}' +
      '#esp-caixa button.esp-env[disabled]{opacity:.7;cursor:wait}' +
      '#esp-caixa .esp-x{position:absolute;top:8px;right:13px;background:none;border:0;font-size:26px;line-height:1;color:#5b6675;cursor:pointer;padding:8px}' +
      '#esp-caixa .esp-err{background:#fdecec;color:#8a1f1f;border-radius:8px;padding:8px 13px;font-size:14px;margin:0 0 13px}' +
      '#esp-caixa .esp-fino{font-size:12px;color:#5b6675;margin:13px 0 0}' +
      '#esp-caixa .esp-fino a{color:#0476cc}';
    var st = el('style', { id: 'esp-css' }); st.textContent = css; document.head.appendChild(st);
  }
  function abrirEspecialista(href) {
    estilos();
    if (document.getElementById('esp-fundo')) return;
    evento('especialista_aberto', { page_path: location.pathname, campanha: atual.campanha });
    var anterior = document.activeElement;
    var fundo = el('div', { id: 'esp-fundo' });
    var caixa = el('div', { id: 'esp-caixa', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'esp-t' });
    var x = el('button', { type: 'button', 'class': 'esp-x', 'aria-label': 'Fechar' }, '×');
    caixa.appendChild(x);
    caixa.appendChild(el('h2', { id: 'esp-t' }, 'Falar com um especialista'));
    caixa.appendChild(el('p', null, 'Atendemos áreas de compras e supply chain de empresas médias e grandes. Deixe seus dados corporativos e abrimos o WhatsApp com um especialista em seguida.'));
    var f = el('form', { novalidate: 'novalidate', 'data-hs-do-not-collect': 'true' });
    function campo(id, rot, tipo, ac, ph) {
      f.appendChild(el('label', { 'for': id }, rot));
      var i = el('input', { id: id, type: tipo, autocomplete: ac, placeholder: ph || '', maxlength: '120' });
      f.appendChild(i); return i;
    }
    var nome = campo('esp-nome', 'Nome', 'text', 'name', '');
    var email = campo('esp-email', 'E-mail corporativo', 'email', 'email', 'voce@suaempresa.com.br');
    var empresa = campo('esp-empresa', 'Empresa', 'text', 'organization', '');
    var cargo = campo('esp-cargo', 'Cargo', 'text', 'organization-title', 'Ex.: Gerente de Compras');
    var lc = el('label', { 'class': 'esp-ok' }); var ck = el('input', { type: 'checkbox', id: 'esp-ck' });
    lc.appendChild(ck); lc.appendChild(document.createTextNode('Concordo que a Optaris do Brasil armazene e processe meus dados para responder a este contato, conforme a LGPD e a Política de Privacidade.'));
    f.appendChild(lc);
    var err = el('div', { 'class': 'esp-err', role: 'alert' }); err.hidden = true; f.appendChild(err);
    var btn = el('button', { type: 'submit', 'class': 'esp-env' }, 'Continuar no WhatsApp'); f.appendChild(btn);
    var fino = el('p', { 'class': 'esp-fino' }); fino.appendChild(document.createTextNode('Sem custo e sem compromisso. '));
    var pa = el('a', { href: PRIVACIDADE, target: '_blank', rel: 'noopener' }, 'Política de Privacidade'); fino.appendChild(pa);
    f.appendChild(fino);
    caixa.appendChild(f); fundo.appendChild(caixa); document.body.appendChild(fundo);
    setTimeout(function () { nome.focus(); }, 30);
    function fechar() { fundo.remove(); document.removeEventListener('keydown', tecla, true); try { if (anterior) anterior.focus(); } catch (e) {} }
    function tecla(e) { if (e.key === 'Escape') fechar(); }
    document.addEventListener('keydown', tecla, true);
    x.addEventListener('click', fechar);
    fundo.addEventListener('click', function (e) { if (e.target === fundo) fechar(); });
    function falha(msg, foco) { err.textContent = msg; err.hidden = false; if (foco) foco.focus(); }
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (btn.disabled) return; err.hidden = true;
      var n = nome.value.trim(), em = email.value.trim(), emp = empresa.value.trim(), cg = cargo.value.trim();
      if (!n) return falha('Informe seu nome.', nome);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return falha('Informe um e-mail válido.', email);
      if (pessoal(em)) return falha('Use o e-mail da empresa para que o especialista possa atender você.', email);
      if (!emp) return falha('Informe a empresa.', empresa);
      if (!cg) return falha('Informe o cargo.', cargo);
      if (!ck.checked) return falha('Marque o consentimento para continuar.', ck);
      btn.disabled = true; btn.textContent = 'Enviando…';
      if (!atual.protocolo) { atual.protocolo = novoProtocolo(); gravarSessao(atual); }
      var m = document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/);
      var partes = n.split(/\s+/);
      var campos = [
        { name: 'firstname', value: partes[0] }, { name: 'lastname', value: partes.slice(1).join(' ') },
        { name: 'email', value: em }, { name: 'company', value: emp }, { name: 'jobtitle', value: cg },
        { name: 'message', value: '[Interesse: Falar com um especialista pelo WhatsApp] Campanha: ' + atual.campanha + ' · Página: ' + slugPagina() + ' · Protocolo: ' + atual.protocolo }
      ].filter(function (c) { return c.value; });
      var corpo = { fields: campos, context: { pageUri: location.href, pageName: document.title },
        legalConsentOptions: { consent: { consentToProcess: true, text: 'Concordo que a Optaris do Brasil armazene e processe meus dados para responder a este contato, conforme a LGPD e a Política de Privacidade.' } } };
      if (m) corpo.context.hutk = m[1];
      fetch('https://api.hsforms.com/submissions/v3/integration/submit/' + HS_PORTAL + '/' + HS_FORM, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) })
        .then(function (r) {
          if (r.ok) return null;
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (/BLOCKED_EMAIL|FREE_EMAIL|INVALID_EMAIL/i.test(JSON.stringify(j || {}))) throw new Error('email');
            throw new Error('http');
          });
        })
        .then(function () {
          try { localStorage.setItem(CHAVE_OK, JSON.stringify({ email: em, ate: Date.now() + 90 * DIAS })); } catch (e2) {}
          evento('especialista_enviado', { page_path: location.pathname, campanha: atual.campanha });
          var destino; try { destino = linkFinal(href, em); } catch (e3) { destino = href; }
          caixa.textContent = '';
          caixa.appendChild(el('h2', null, 'Obrigado!'));
          caixa.appendChild(el('p', null, 'Abrindo o WhatsApp com o especialista. Se não abrir, use o botão abaixo.'));
          var ir = el('a', { href: destino, 'class': 'esp-env', style: 'display:block;text-align:center;text-decoration:none;background:#25d366;color:#fff;border-radius:8px;padding:13px;font-weight:700' }, 'Abrir o WhatsApp');
          caixa.appendChild(ir);
          setTimeout(function () { location.href = destino; }, 600);
        })
        .catch(function (er) {
          btn.disabled = false; btn.textContent = 'Continuar no WhatsApp';
          if (er && er.message === 'email') falha('Use o e-mail da empresa para que o especialista possa atender você.', email);
          else falha('Não conseguimos enviar agora. Tente de novo em instantes.');
        });
    });
  }
})();
