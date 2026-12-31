/* Eventos das páginas do diagnóstico por SPED (GA4 e Meta). Nenhum evento leva nome, valor ou qualquer dado do arquivo. */
(function(){
'use strict';
// Campanha da visita: fica só na aba e vai na mensagem do pedido de conversa (quero-ver.js).
try{ var c=new URLSearchParams(location.search).get('utm_campaign'); if(c) sessionStorage.setItem('sped_camp',c.slice(0,120)); }catch(e){}
// A mesma campanha, no formato que o cadastro das ferramentas lê: o teste pede cadastro, e o lead precisa chegar com a origem certa.
try{ var q=new URLSearchParams(location.search),o={},tem=0; ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){ var v=q.get(k); if(v){ o[k]=v.slice(0,120); tem=1; } }); if(tem) sessionStorage.setItem('ob_utm',JSON.stringify(o)); }catch(e){}
// Registra que a pessoa usou o SPED, uma vez por visita à página de teste: só o nome da ferramenta, nada do arquivo.
var contou=false;
function uso(){ if(contou||!window.Acesso||!Acesso.uso) return; contou=true; Acesso.uso('sped'); }
function mede(ga,fb,p){ p=p||{}; p.page_path=location.pathname;
  try{ if(window.gtag) gtag('event',ga,p); }catch(e){}
  try{ if(window.fbq) fbq('trackCustom',fb,p.ferramenta?{ferramenta:p.ferramenta}:{}); }catch(e){}
}
document.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('[data-leva]'); if(b) mede('sped_ferramenta','SpedFerramenta',{ferramenta:b.getAttribute('data-leva')});
  var a=ev.target.closest&&ev.target.closest('a[href]'), h=a&&a.getAttribute('href')||'';
  if(h==='testar/') mede('sped_testar','SpedTestar');
  else if(/#quero-ver$/.test(h)) mede('sped_quero_ver','SpedQueroVer');
  else if(/sped-exemplo-ficticio\.txt$/.test(h)) { mede('sped_baixar_exemplo','SpedBaixarExemplo'); uso(); }
});
// relatorio.js avisa quando um arquivo escolhido pela pessoa virou relatório.
document.addEventListener('sped-lido',function(){ mede('sped_arquivo_aberto','SpedArquivoAberto'); uso(); });
document.addEventListener('sped-regimes',function(){ mede('sped_regimes','SpedRegimes'); });
})();
