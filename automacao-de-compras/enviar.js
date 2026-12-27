/* LP de automação de compras com IA: envio do pedido de demonstração (27/12/2026).
   Só é chamado depois que a página validou e-mail corporativo e celular. São dois envios ao HubSpot:
   1. formulário "Site — Contato": nome, empresa, celular e mensagem. É o que vale; se falhar, a página mostra o erro.
   2. formulário das ferramentas: origem, campanha e anúncio, que o primeiro descarta (e este descarta o celular).
      Vai por XMLHttpRequest porque o cabeçalho conta um Lead a cada fetch aceito pelo HubSpot, e o pedido é um só. */
(function(){
'use strict';
var HS = 'https://api.hsforms.com/submissions/v3/integration/submit/45901870/';
var CONTATO = 'ec61738a-2bf9-4522-8e45-6e0b9b41673d', ORIGEM = 'bace2ec5-f157-4e89-b2db-1e907a1fab0b';
var CONSENT = 'Ao enviar, você concorda que a Optaris do Brasil armazene e processe seus dados para agendar a demonstração e entrar em contato por WhatsApp e e-mail sobre as soluções da Deyel (para parar, responda SAIR), conforme a LGPD e a Política de Privacidade.';
var SUB_ONE = 336630888;
function hutk(){ var m=document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/); return m?m[1]:''; }
function utm(){ try { return JSON.parse(sessionStorage.getItem('ob_utm')||'{}')||{}; } catch(e){ return {}; } }
window.LP_DEMO_ENVIAR = function(d){
  var u = utm();
  var ctx = {pageUri:location.href, pageName:document.title}, k = hutk(); if (k) ctx.hutk = k;
  function corpo(campos){
    return JSON.stringify({fields:campos, context:ctx, legalConsentOptions:{consent:{consentToProcess:true, text:CONSENT,
      communications:[{value:true, subscriptionTypeId:SUB_ONE, text:'Quero agendar a demonstração.'}]}}});
  }
  var contato = [
    {name:'email',value:d.email},{name:'firstname',value:d.nome},{name:'company',value:d.empresa},{name:'jobtitle',value:d.cargo},
    {name:'phone',value:'+55 '+d.celular.slice(0,2)+' '+d.celular.slice(2)},
    {name:'message',value:('[Interesse: Vendor Management] Pediu a demonstração pela LP Automação de compras com IA.' +
      (u.utm_campaign ? ' [Campanha: ' + u.utm_campaign + ']' : '') + (u.utm_content ? ' [Anúncio: ' + u.utm_content + ']' : '')).slice(0,1000)}
  ];
  var origem = [
    {name:'email',value:d.email},{name:'jobtitle',value:d.cargo},
    {name:'origem',value:'Demonstração de compras com IA'},{name:'ferramenta_usada',value:'LP Automação de compras'},
    {name:'ferramenta_resumo',value:('Pediu a demonstração do Deyel Vendor Management pela LP' + (u.utm_content ? ' | anúncio: ' + u.utm_content : '')).slice(0,1000)}
  ];
  if (u.utm_campaign) origem.push({name:'campanha',value:u.utm_campaign});
  return fetch(HS+CONTATO,{method:'POST',headers:{'Content-Type':'application/json'},body:corpo(contato)}).then(function(r){
    if (!r.ok) throw new Error('HubSpot ' + r.status);
    try { var x = new XMLHttpRequest(); x.open('POST', HS+ORIGEM); x.setRequestHeader('Content-Type','application/json'); x.send(corpo(origem)); } catch(e){}
    // Quem acabou de se cadastrar vai direto ao WhatsApp, sem o "Falar com um especialista" (whatsapp-ref.js).
    try { localStorage.setItem('deyel_especialista_ok', JSON.stringify({email:d.email, ate:Date.now()+90*864e5})); } catch(e){}
  });
};
})();
