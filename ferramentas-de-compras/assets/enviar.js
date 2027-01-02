/* LP das ferramentas de compras: envio do cadastro (20/12/2026).
   1) grava o contato e o consentimento no HubSpot; 2) pede o acesso à Diana, que manda o link por e-mail.
   Só é chamado depois que a página validou e-mail corporativo e celular. */
(function(){
'use strict';
var CFG = window.LP_CFG || {};
var HS = 'https://api.hsforms.com/submissions/v3/integration/submit/45901870/bace2ec5-f157-4e89-b2db-1e907a1fab0b';
var DIANA = CFG.diana || 'https://diana-ocqi7adrrq-rj.a.run.app';
var CONSENT = 'Ao enviar, você concorda que a Optaris do Brasil armazene e processe seus dados para enviar o acesso e entrar em contato por WhatsApp e e-mail sobre as ferramentas e as soluções da Deyel (para parar, responda SAIR), conforme a LGPD e a Política de Privacidade.';
var SUB_ONE = 336630888;
function hutk(){ var m=document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/); return m?m[1]:''; }
// 26/12/2026: evento LeadDecisor, só no pixel das campanhas, quando o cargo é de quem decide a compra.
// Leva só a faixa do cargo; nenhum dado da pessoa. Dispara junto com o Lead (HubSpot aceitou o envio).
var PIXEL = '897747875326962';
var DECISOR = {'Coordenador ou gerente de compras':'coordenador_gerente', 'Diretor ou VP de suprimentos':'diretor_vp'};
function decisor(cargo){ try { var c = DECISOR[cargo]; if (c && window.fbq) window.fbq('trackSingleCustom', PIXEL, 'LeadDecisor', {cargo:c}); } catch(e){} }
function tel(v){ var d=String(v||'').replace(/\D/g,''); return d ? '+55 '+d.slice(0,2)+' '+d.slice(2) : ''; }
// 29/12/2026: cada cadastro tem um código (event_id). O Lead do navegador e o que a Diana envia à Meta usam o mesmo, e a
// Meta descarta a repetição. O mesmo e-mail repete o código nesta página. Só há envio se o HubSpot aceitou o cadastro.
var CODIGOS = {};
function codigo(email){
  var k = String(email||'').trim().toLowerCase();
  if (!CODIGOS[k]) CODIGOS[k] = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'l-' + Date.now() + '-' + Math.random().toString(36).slice(2,14).padEnd(12,'0');
  return CODIGOS[k];
}
function cookie(n){ var m=document.cookie.match(new RegExp('(?:^|;\\s*)'+n+'=([^;]+)')); return m?decodeURIComponent(m[1]):''; }
function clique(){ var c=cookie('_fbc'); if (c) return c; var q=new URLSearchParams(location.search).get('fbclid'); return q ? 'fb.1.'+Date.now()+'.'+q : ''; }
// 02/01/2027: o domínio do e-mail recebe mensagens? Só "false" barra o cadastro; demora ou falha na consulta deixa seguir.
window.LP_DOMINIO = function(dominio){
  var consulta = fetch(DIANA + '/acesso/dominio?d=' + encodeURIComponent(dominio)).then(function(r){ return r.ok ? r.json() : {}; })
    .then(function(j){ return j.recebe !== false; }).catch(function(){ return true; });
  return Promise.race([consulta, new Promise(function(ok){ setTimeout(function(){ ok(true); }, 3000); })]);
};
window.LP_ENVIAR = function(d){
  var id = codigo(d.email), aceito = false; window.__leadId = id;
  var utm = d.utm || {};
  var campos = [
    {name:'email',value:d.email},{name:'firstname',value:d.nome},{name:'company',value:d.empresa},{name:'jobtitle',value:d.cargo},
    {name:'phone',value:tel(d.telefone)},{name:'fonte_do_lead',value:'Site Vendor'},{name:'diana_consentimento_whatsapp',value:'true'},
    {name:'origem',value:'Ferramentas de compras'},{name:'ferramenta_usada',value:'LP Comprador'},
    {name:'ferramenta_resumo',value:('Pediu o acesso às 10 ferramentas pela LP' + (utm.content ? ' | anúncio: ' + utm.content : '')).slice(0,1000)}
  ];
  if (utm.campaign) campos.push({name:'campanha',value:utm.campaign});
  var ctx = {pageUri:location.href, pageName:document.title}, k = hutk(); if (k) ctx.hutk = k;
  var corpo = {fields:campos, context:ctx, legalConsentOptions:{consent:{consentToProcess:true, text:CONSENT,
    communications:[{value:true, subscriptionTypeId:SUB_ONE, text:'Quero receber o acesso às ferramentas.'}]}}};
  var hs = CFG.semHubSpot ? Promise.resolve() :
    fetch(HS,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corpo)}).then(function(r){ if (r && r.ok) { aceito = true; decisor(d.cargo); } }).catch(function(){});
  return hs.then(function(){
    return fetch(DIANA + '/acesso/pedido', {method:'POST', headers:{'Content-Type':'text/plain'}, body:JSON.stringify({
      email:d.email, telefone:d.telefone, nome:d.nome, empresa:d.empresa, cargo:d.cargo,
      campanha:utm.campaign || 'lp-comprador', base:CFG.base || 'site',
      meta: aceito ? {event_id:id, fbp:cookie('_fbp'), fbc:clique()} : undefined})});
  }).then(function(r){ if (!r.ok) throw new Error('acesso'); });
};
})();
