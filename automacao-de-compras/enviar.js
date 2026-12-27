/* LP de automação de compras com IA: envio do pedido de demonstração (27/12/2026).
   Grava o contato e o consentimento no HubSpot, no mesmo formulário da LP das ferramentas. A Diana chama no WhatsApp
   quem entra com a fonte "Site Vendor". Só é chamado depois que a página validou e-mail corporativo e celular.
   O evento Lead (Meta, GA4 e LinkedIn) sai do código do cabeçalho, quando o HubSpot aceita o envio. */
(function(){
'use strict';
var HS = 'https://api.hsforms.com/submissions/v3/integration/submit/45901870/bace2ec5-f157-4e89-b2db-1e907a1fab0b';
var CONSENT = 'Ao enviar, você concorda que a Optaris do Brasil armazene e processe seus dados para agendar a demonstração e entrar em contato por WhatsApp e e-mail sobre as soluções da Deyel (para parar, responda SAIR), conforme a LGPD e a Política de Privacidade.';
var SUB_ONE = 336630888;
function hutk(){ var m=document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/); return m?m[1]:''; }
function utm(){ try { return JSON.parse(sessionStorage.getItem('ob_utm')||'{}')||{}; } catch(e){ return {}; } }
window.LP_DEMO_ENVIAR = function(d){
  var u = utm();
  var campos = [
    {name:'email',value:d.email},{name:'firstname',value:d.nome},{name:'company',value:d.empresa},{name:'jobtitle',value:d.cargo},
    {name:'phone',value:'+55 '+d.celular.slice(0,2)+' '+d.celular.slice(2)},{name:'fonte_do_lead',value:'Site Vendor'},{name:'diana_consentimento_whatsapp',value:'true'},
    {name:'origem',value:'Demonstração de compras com IA'},{name:'ferramenta_usada',value:'LP Automação de compras'},
    {name:'ferramenta_resumo',value:('Pediu a demonstração do Deyel Vendor Management pela LP' + (u.utm_content ? ' | anúncio: ' + u.utm_content : '')).slice(0,1000)}
  ];
  if (u.utm_campaign) campos.push({name:'campanha',value:u.utm_campaign});
  var ctx = {pageUri:location.href, pageName:document.title}, k = hutk(); if (k) ctx.hutk = k;
  var corpo = {fields:campos, context:ctx, legalConsentOptions:{consent:{consentToProcess:true, text:CONSENT,
    communications:[{value:true, subscriptionTypeId:SUB_ONE, text:'Quero agendar a demonstração.'}]}}};
  return fetch(HS,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corpo)}).then(function(r){
    if (!r.ok) throw new Error('HubSpot ' + r.status);
    // Quem acabou de se cadastrar vai direto ao WhatsApp, sem o "Falar com um especialista" (whatsapp-ref.js).
    try { localStorage.setItem('deyel_especialista_ok', JSON.stringify({email:d.email, ate:Date.now()+90*864e5})); } catch(e){}
  });
};
})();
