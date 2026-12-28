/* Eventos das páginas do diagnóstico por SPED (GA4 e Meta). Nenhum evento leva nome, valor ou qualquer dado do arquivo. */
(function(){
'use strict';
// Campanha da visita: fica só na aba e vai na mensagem do pedido de conversa (quero-ver.js).
try{ var c=new URLSearchParams(location.search).get('utm_campaign'); if(c) sessionStorage.setItem('sped_camp',c.slice(0,120)); }catch(e){}
function mede(ga,fb){
  try{ if(window.gtag) gtag('event',ga,{page_path:location.pathname}); }catch(e){}
  try{ if(window.fbq) fbq('trackCustom',fb); }catch(e){}
}
document.addEventListener('click',function(ev){
  var a=ev.target.closest&&ev.target.closest('a[href]'), h=a&&a.getAttribute('href')||'';
  if(h==='testar/') mede('sped_testar','SpedTestar');
  else if(/#quero-ver$/.test(h)) mede('sped_quero_ver','SpedQueroVer');
  else if(/sped-exemplo-ficticio\.txt$/.test(h)) mede('sped_baixar_exemplo','SpedBaixarExemplo');
});
// relatorio.js avisa quando um arquivo escolhido pela pessoa virou relatório.
document.addEventListener('sped-lido',function(){ mede('sped_arquivo_aberto','SpedArquivoAberto'); });
})();
