/* Acesso às ferramentas de compras (20/12/2026).
   O link pessoal chega por e-mail e traz o código em ?t=. Esta biblioteca guarda o código no navegador,
   confere com a Diana e, nas páginas das ferramentas, manda para o cadastro quem não tem acesso.
   Uso nas ferramentas: <script src="/ferramentas-de-compras/assets/acesso.js" data-exigir></script> */
(function(){
'use strict';
var A = window.Acesso = {};
var DIANA = window.ACESSO_DIANA || 'https://diana-ocqi7adrrq-rj.a.run.app';
var CHAVE = 'ob_acesso';
var eu = document.currentScript;
A.LP = (eu && eu.getAttribute('data-lp')) || '/ferramentas-de-compras/';
A.ler = function(){ try{ var v=JSON.parse(localStorage.getItem(CHAVE)||'null'); return v && v.t ? v : null; }catch(e){ return null; } };
// completo (30/12/2026): true para o grupo selecionado, que fica fora da trava "Só no Vendor" (assets/trava.js)
A.guardar = function(t, ate, completo){ try{ localStorage.setItem(CHAVE, JSON.stringify({t:t, ate:ate||'', c:completo})); }catch(e){} };
A.sair = function(){ try{ localStorage.removeItem(CHAVE); }catch(e){} };
A.codigo = function(){ var v=A.ler(); return v ? v.t : ''; };
A.vencido = function(v){ return !!(v && v.ate && Date.now() > Date.parse(v.ate)); };
A.validar = function(t, entrada){
  return fetch(DIANA + '/acesso/validar?t=' + encodeURIComponent(t) + (entrada ? '&e=entrada' : ''))
    .then(function(r){ if(!r.ok) throw new Error('validador'); return r.json(); });
};
// 21/12/2026: avisa a Diana qual ferramenta foi usada (só o nome dela, nunca os dados digitados). Falha não atrapalha o uso.
A.uso = function(ferramenta){ var t=A.codigo(); if(!t || !ferramenta) return;
  try{ fetch(DIANA + '/acesso/uso', {method:'POST', mode:'no-cors', keepalive:true, headers:{'Content-Type':'text/plain'}, body:JSON.stringify({t:t, f:ferramenta})}).catch(function(){}); }catch(e){} };
A.irParaCadastro = function(){ var q=location.search||''; location.replace(A.LP + q + (q?'&':'?') + 'de=' + encodeURIComponent(location.pathname)); };
// Páginas das ferramentas: sem código guardado, ou com código recusado pela Diana, vai para o cadastro.
if (eu && eu.hasAttribute('data-exigir')) {
  var v = A.ler();
  if (!v) A.irParaCadastro();
  // 29/12/2026: quem decide se o código ainda vale é a Diana; a data guardada no navegador pode estar velha.
  else A.validar(v.t).then(function(j){
    if (j && j.ok === false) { A.sair(); A.irParaCadastro(); }
    else if (j && j.ok) { A.guardar(v.t, j.ate, j.completo); if (j.completo !== v.c) window.dispatchEvent(new Event('acesso-nivel')); }
  }).catch(function(){ /* validador fora: segue */ });
}
})();
