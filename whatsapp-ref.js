/*
 * whatsapp-ref.js — leva a origem do visitante para a conversa de WhatsApp.
 *
 * 1. Na chegada ao site, guarda a campanha (utm_campaign) da primeira visita
 *    da sessão. Sem UTM, usa a origem: google_organico, bing_organico,
 *    referencia_<dominio> ou direto.
 * 2. Em todo clique num link de WhatsApp (wa.me ou api.whatsapp.com), acrescenta ao
 *    texto pronto da página o código "[ref: <campanha>|<página>]".
 * 3. A Diana lê o [ref: ...] da primeira mensagem e grava no HubSpot.
 *
 * Instalação: <script src="/whatsapp-ref.js" defer></script> no
 * cabeçalho das páginas públicas, junto do bloco do GA4.
 */
(function () {
  'use strict';

  var CHAVE = 'deyel_wa_ref';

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
      if (/\[ref:/.test(url.searchParams.get('text') || '')) return; // já marcado
      var ref = '[ref: ' + atual.campanha + '|' + slugPagina() + ']';
      // mantém o texto pronto que a página já tem; sem ele, usa um padrão com o título da página
      var base = (url.searchParams.get('text') || '').trim() ||
        ('Olá! Vim pela página "' + tituloPagina() + '".');
      url.searchParams.set('text', base + ' ' + ref);
      a.href = url.toString();
    } catch (e) { /* mantém o link original */ }
  }, true);
})();
