/* 30/12/2026, pedido do Paulo: 3 perguntas de clique logo depois do cadastro. O botão das ferramentas aparece cinza e acende
   quando as 3 têm resposta. Usado na tela de confirmação da LP e na página de acesso (quem abriu o link do e-mail sem responder).
   Os códigos das respostas são os mesmos de app/tela.py, na Diana.
   Perguntas.montar(elemento, {nome, email | t, aoLiberar(link)}) */
(function(){
'use strict';
var DIANA = (window.LP_CFG && window.LP_CFG.diana) || window.ACESSO_DIANA || 'https://diana-ocqi7adrrq-rj.a.run.app';
var P = window.Perguntas = {};
P.LISTA = [
  {k:'pessoas', q:'Quantas pessoas trabalham na área de compras?', g:[['',[['1','Só eu'],['2_5','De 2 a 5'],['6_15','De 6 a 15'],['mais_15','Mais de 15'],['fora','Não sou de compras']]]]},
  {k:'etapa', q:'O que você mais quer resolver?', varias:'Marque tudo o que se aplica', g:[
    ['Visão e controle',[['gastos','Quero mais visibilidade dos gastos em compras'],['orcamento','Quero ter melhor controle sobre o orçamento'],
      ['meta','Quero definir a meta de economia nas próximas compras'],['reforma','Quero uma visão melhor do impacto da reforma tributária']]],
    ['Dia a dia',[['cotar','Cotar e comparar propostas toma tempo demais'],['homologar','Homologar fornecedor e cobrar documentos'],['aprovar','Aprovar pedidos e acompanhar entregas']]]]},
  {k:'prazo', q:'Você está procurando uma solução agora?', g:[['',[['ate_3m','Sim, para até 3 meses'],['sem_data','Sim, mas ainda sem data'],['sem_prazo','Só estou conhecendo']]]]}
];
var CSS = '.pg,.pg *{box-sizing:border-box}.pg{display:flex;flex-direction:column;gap:21px;color:#1F2937;font-size:16px;line-height:1.5}.pg h2{font-weight:900;font-size:26px;line-height:1.2;color:#02132D;margin:0}.pg p{margin:0;color:#4B5563}'
 +'.pg fieldset{border:0;margin:0;padding:0;min-width:0}.pg legend{padding:0;font-weight:700;color:#02132D}.pg small{display:block;font-size:14px;color:#4B5563}'
 +'.pg b{display:block;margin-top:13px;font-size:14px;color:#0A5EB0}.pg b+.op{margin-top:5px}.pg .gs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:0 21px}.pg .gs label{width:100%}.pg .op{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.pg label{position:relative;display:inline-flex;align-items:center;min-height:44px;padding:8px 13px;border:1px solid #6B7A90;border-radius:4px;background:#fff;cursor:pointer;line-height:1.3}'
 +'.pg input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}.pg label.on{background:#02132D;border-color:#02132D;color:#fff;font-weight:500}.pg label:focus-within{outline:3px solid #0496FF;outline-offset:2px}'
 +'.pg .fim{position:sticky;bottom:0;background:#fff;padding:13px 0;display:flex;flex-direction:column;gap:8px}.pg .ir{width:100%;min-height:55px;border:0;border-radius:4px;background:#0496FF;color:#02132D;font-family:inherit;font-size:16px;font-weight:700;cursor:pointer}'
 +'.pg .ir[aria-disabled=true]{background:#E3E8EF;color:#5B6675;cursor:not-allowed}.pg .er{color:#9B1C1C;background:#FDECEC;border-radius:4px;padding:13px}';
function el(t, c, x){ var e=document.createElement(t); if(c) e.className=c; if(x) e.textContent=x; return e; }
P.enviar = function(d){
  return fetch(DIANA + '/acesso/respostas', {method:'POST', headers:{'Content-Type':'text/plain'}, body:JSON.stringify(d)})
    .then(function(r){ if(!r.ok) throw new Error('respostas'); return r.json(); });
};
P.montar = function(raiz, cfg){
  if(!document.getElementById('pg-css')){ var s=el('style'); s.id='pg-css'; s.textContent=CSS; document.head.appendChild(s); }
  var r={pessoas:'',etapa:[],prazo:''}, box=el('div','pg'), salvo='', timer, indo=false;
  box.appendChild(el('h2','',(cfg.nome?cfg.nome+', o':'O')+' seu acesso está pronto'));
  box.appendChild(el('p','','Responda rapidamente a 3 perguntas para liberar o link.'));
  P.LISTA.forEach(function(p){
    var f=el('fieldset'); f.appendChild(el('legend','',p.q)); if(p.varias) f.appendChild(el('small','',p.varias));
    var gs=el('div',p.varias?'gs':''); f.appendChild(gs);
    p.g.forEach(function(grupo){
      var c=el('div'), g=el('div','op'); if(grupo[0]) c.appendChild(el('b','',grupo[0])); c.appendChild(g); gs.appendChild(c);
      grupo[1].forEach(function(o){
        var l=el('label'), i=el('input'); i.type=p.varias?'checkbox':'radio'; i.name='pg-'+p.k; i.value=o[0]; l.appendChild(i); l.appendChild(el('span','',o[1])); g.appendChild(l);
        i.addEventListener('change',function(){
          if(p.varias) r[p.k]=[].slice.call(f.querySelectorAll('input:checked')).map(function(x){return x.value;}); else r[p.k]=i.value;
          [].forEach.call(f.querySelectorAll('label'),function(x){ x.className=x.firstChild.checked?'on':''; }); pintar();
        });
      });
    });
    box.appendChild(f);
  });
  var fim=el('div','fim'), er=el('div','er'), b=el('button','ir'), n=el('small'); er.hidden=true; er.setAttribute('role','alert'); b.type='button'; n.setAttribute('aria-live','polite');
  fim.appendChild(er); fim.appendChild(b); fim.appendChild(n); box.appendChild(fim);
  function faltam(){ return P.LISTA.filter(function(p){ return !r[p.k].length; }).length; }
  function mandar(){ var d={pessoas:r.pessoas,etapa:r.etapa,prazo:r.prazo}; if(cfg.t) d.t=cfg.t; else d.email=cfg.email; salvo=JSON.stringify(r); return (cfg.enviar||P.enviar)(d); }
  function pintar(){
    var f=faltam(); b.setAttribute('aria-disabled', f||indo?'true':'false'); b.textContent=(indo?'Abrindo…':'Abrir as 10 ferramentas');
    n.textContent=f?(f===1?'Falta 1 resposta.':'Faltam '+f+' respostas.'):(cfg.email?'Pronto. O link também vai para '+cfg.email+'.':'Pronto.');
    clearTimeout(timer); // quem responde e não toca no botão também fica registrado
    if(!f && !indo) timer=setTimeout(function(){ if(salvo!==JSON.stringify(r)) mandar().catch(function(){ salvo=''; }); }, 2500);
  }
  b.addEventListener('click',function(){
    if(indo) return;
    if(faltam()){ var p=P.LISTA.filter(function(p){ return !r[p.k].length; })[0], a=box.querySelector('[name="pg-'+p.k+'"]'); if(a){ a.focus(); a.closest('fieldset').scrollIntoView({block:'center',behavior:'smooth'}); } return; }
    indo=true; er.hidden=true; pintar();
    mandar().then(function(j){ indo=false; pintar(); clearTimeout(timer); cfg.aoLiberar(j&&j.link); })
      .catch(function(){ indo=false; er.textContent='Não conseguimos liberar agora. Toque de novo em instantes'+(cfg.email?' ou use o link que enviamos para o seu e-mail.':'.'); er.hidden=false; pintar(); clearTimeout(timer); });
  });
  raiz.textContent=''; raiz.appendChild(box); pintar();
};
})();
