/* Pedido de conversa (R1) da página do diagnóstico por SPED.
   Usa o formulário de contato do site no HubSpot, o mesmo da página do Vendor; a mensagem diz de onde veio.
   A caixa ob-wa (WhatsApp) é tratada em /whatsapp-ref.js e a conversão, no bloco do GA4. */
(function(){
'use strict';
var URL_HS='https://api.hsforms.com/submissions/v3/integration/submit/45901870/ec61738a-2bf9-4522-8e45-6e0b9b41673d';
var CONSENT='Concordo que a Optaris do Brasil armazene e processe meus dados para responder a este contato, conforme a LGPD e a Política de Privacidade.';
var PESSOAIS=['gmail','googlemail','hotmail','outlook','live','msn','yahoo','ymail','icloud','me.com','mac.com','aol','proton','protonmail','gmx','zoho','uol','bol','terra','ig.com.br','globo.com','globomail','r7','oi.com.br','yandex','mail.com'];
function el(i){ return document.getElementById(i); }
function digitos(v){ var d=String(v||'').replace(/\D/g,''); if(d.indexOf('55')===0&&d.length>11) d=d.slice(2); return d.slice(0,11); }
function mascara(v){ var d=digitos(v); if(!d) return ''; if(d.length<=2) return '('+d; if(d.length<=7) return '('+d.slice(0,2)+') '+d.slice(2); return '('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7); }
function pessoal(em){ var d=(em.split('@')[1]||'').toLowerCase(), r=d.split('.')[0]; return PESSOAIS.some(function(b){ return b.indexOf('.')>-1 ? (d===b||d.slice(-(b.length+1))==='.'+b) : r===b; }); }
var camp=''; try{ camp=sessionStorage.getItem('sped_camp')||''; }catch(e){} // gravada por eventos.js
var form=el('qform'), erro=el('q-erro'), btn=el('q-envia');
el('q-phone').addEventListener('input',function(){ this.value=mascara(this.value); });
function falha(msg,campo){ erro.textContent=msg; erro.hidden=false; if(campo) campo.focus(); }
form.addEventListener('submit',function(ev){
  ev.preventDefault(); if(btn.disabled) return; erro.hidden=true;
  var v={}; ['firstname','email','company','jobtitle','phone'].forEach(function(k){ v[k]=el('q-'+k).value.trim(); });
  if(!v.firstname) return falha('Informe seu nome.',el('q-firstname'));
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return falha('Informe um e-mail válido.',el('q-email'));
  if(pessoal(v.email)) return falha('Use o e-mail da sua empresa.',el('q-email'));
  if(!v.company) return falha('Informe a empresa.',el('q-company'));
  var d=digitos(v.phone);
  if(!/^[1-9][1-9]9\d{8}$/.test(d)) return falha('Informe o celular com DDD, no formato (00) 00000-0000.',el('q-phone'));
  if(!el('q-ok').checked) return falha('Marque o consentimento para enviarmos o seu pedido.',el('q-ok'));
  v.phone='+55 '+d.slice(0,2)+' '+d.slice(2);
  v.message='[Interesse: Vendor Management] Viu o exemplo do diagnóstico de compras por SPED e quer fazer com os dados da empresa.'+(camp?' | campanha: '+camp:'');
  var m=document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/), ctx={pageUri:location.href,pageName:document.title}; if(m) ctx.hutk=m[1];
  var corpo={fields:Object.keys(v).filter(function(k){ return v[k]; }).map(function(k){ return {name:k,value:v[k]}; }),context:ctx,legalConsentOptions:{consent:{consentToProcess:true,text:CONSENT}}};
  btn.disabled=true; btn.textContent='Enviando…';
  fetch(URL_HS,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corpo)}).then(function(r){
    if(!r.ok) throw new Error('HTTP '+r.status);
    var ok=document.createElement('div'); ok.setAttribute('role','status'); ok.tabIndex=-1;
    ok.innerHTML='<h2>Pedido recebido</h2><p>Nosso time entra em contato para marcar a primeira conversa.</p>';
    form.replaceWith(ok); ok.focus();
    if(window.Perguntas){ var pg=document.createElement('div'); ok.appendChild(pg); Perguntas.montar(pg,{email:v.email,texto:'Se quiser, responda a 2 perguntas. Assim a conversa já trata do que interessa a você.',fim:'Obrigado. Quem falar com você já vai ter as suas respostas.'}); }
  }).catch(function(){ btn.disabled=false; btn.textContent='Pedir a conversa'; falha('Não conseguimos enviar agora. Tente de novo em instantes ou escreva para comercial@optarisbrasil.com.'); });
});
})();
