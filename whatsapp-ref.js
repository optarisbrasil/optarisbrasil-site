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
    atual = { campanha: limpar(campanha), entrada: location.pathname };
    gravarSessao(atual);
  }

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

  // 2. Reescreve o link no clique (pega também links criados depois)
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a || !eWhatsApp(a.href)) return;
    try {
      var url = new URL(a.href);
      if (/\[ref:|Protocolo: [A-Z2-9]{5}/.test(url.searchParams.get('text') || '')) return; // já marcado
      if (!atual.protocolo) { atual.protocolo = novoProtocolo(); gravarSessao(atual); }
      var pagina = slugPagina();
      registrar({ protocolo: atual.protocolo, campanha: atual.campanha, pagina: pagina });
      // mantém o texto pronto que a página já tem; sem ele, usa um padrão com o título da página
      var base = (url.searchParams.get('text') || '').trim() ||
        ('Olá! Vim pela página "' + tituloPagina() + '".');
      url.searchParams.set('text', base + ' Protocolo: ' + atual.protocolo);
      a.href = url.toString();
    } catch (e) { /* mantém o link original */ }
  }, true);
})();
