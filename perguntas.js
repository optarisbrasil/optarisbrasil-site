/* 30/12/2026, estratégia aprovada pelo Paulo: a qualificação só aparece para quem levanta a mão, ou seja, pede a demonstração
   ou a conversa. São 2 perguntas de clique na tela de "Pedido recebido". O pedido já foi enviado antes: responder é opcional.
   A LP das ferramentas não faz pergunta nenhuma. Os códigos das respostas são os mesmos de app/tela.py, na Diana.
   Perguntas.montar(elemento, {email, texto, fim}) */
(function(){
'use strict';
var URL_DIANA = 'https://diana-ocqi7adrrq-rj.a.run.app/site/respostas';
var P = window.Perguntas = {};
P.LISTA = [
  {k:'etapa', q:'O que você mais quer resolver?', varias:'Marque tudo o que se aplica', g:[
    ['Visão e controle',[['gastos','Quero mais visibilidade dos gastos em compras'],['orcamento','Quero ter melhor controle sobre o orçamento'],
      ['meta','Quero definir a meta de economia nas próximas compras'],['reforma','Quero uma visão melhor do impacto da reforma tributária']]],
    ['Dia a dia',[['cotar','Cotar e comparar propostas toma tempo demais'],['homologar','Homologar fornecedor e cobrar documentos'],['aprovar','Aprovar pedidos e acompanhar entregas']]]]},
  {k:'prazo', q:'Você está procurando uma solução agora?', g:[['',[['ate_3m','Sim, para até 3 meses'],['sem_data','Sim, mas ainda sem data'],['sem_prazo','Só estou conhecendo']]]]}
];
var CSS = '.pg,.pg *{box-sizing:border-box}.pg{display:flex;flex-direction:column;gap:21px;color:#1F2937;font-size:16px;line-height:1.5;border-top:1px solid #DFE6EE;margin-top:21px;padding-top:21px}.pg p{margin:0}'
 +'.pg fieldset{border:0;margin:0;padding:0;min-width:0}.pg legend{padding:0;font-weight:700;color:#02132D}.pg small{display:block;font-size:14px;color:#4B5563}'
 +'.pg .gr{margin:13px 0 5px;font-size:14px;font-weight:700;color:#0A5EB0}.pg .op{display:flex;flex-direction:column;gap:8px}.pg legend+div .op{margin-top:8px}'
 +'.pg label{position:relative;display:flex;align-items:center;min-height:44px;width:100%;margin:0;padding:8px 13px;border:1px solid #6B7A90;border-radius:4px;background:#fff;color:#1F2937;font-size:16px;font-weight:400;cursor:pointer;line-height:1.3}'
 +'.pg input{position:absolute;opacity:0;inset:0;width:100%;height:100%;min-height:0;margin:0;cursor:pointer}.pg label.on{background:#02132D;border-color:#02132D;color:#fff;font-weight:500}.pg label:focus-within{outline:3px solid #0496FF;outline-offset:2px}'
 +'.pg button{width:100%;min-height:50px;margin:0;border:0;border-radius:4px;background:#0496FF;color:#02132D;font-family:inherit;font-size:16px;font-weight:700;cursor:pointer}.pg button[disabled]{background:#E3E8EF;color:#5B6675;cursor:not-allowed}'
 +'.pg .er{color:#9B1C1C;background:#FDECEC;border-radius:4px;padding:13px}.pg .er[hidden]{display:none}';
function el(t, c, x){ var e=document.createElement(t); if(c) e.className=c; if(x) e.textContent=x; return e; }
P.montar = function(raiz, cfg){
  if(!document.getElementById('pg-css')){ var s=el('style'); s.id='pg-css'; s.textContent=CSS; document.head.appendChild(s); }
  var r={etapa:[],prazo:''}, box=el('div','pg'), er=el('p','er'), b=el('button','','Enviar respostas');
  box.appendChild(el('p','',cfg.texto));
  P.LISTA.forEach(function(p){
    var f=el('fieldset'), gs=el('div'); f.appendChild(el('legend','',p.q)); if(p.varias) f.appendChild(el('small','',p.varias)); f.appendChild(gs);
    p.g.forEach(function(grupo){
      if(grupo[0]) gs.appendChild(el('p','gr',grupo[0]));
      var g=el('div','op'); gs.appendChild(g);
      grupo[1].forEach(function(o){
        var l=el('label'), i=el('input'); i.type=p.varias?'checkbox':'radio'; i.name='pg-'+p.k; i.value=o[0]; l.appendChild(i); l.appendChild(el('span','',o[1])); g.appendChild(l);
        i.addEventListener('change',function(){
          if(p.varias) r[p.k]=[].slice.call(f.querySelectorAll('input:checked')).map(function(x){return x.value;}); else r[p.k]=i.value;
          [].forEach.call(f.querySelectorAll('label'),function(x){ x.className=x.firstChild.checked?'on':''; });
          b.disabled=!(r.etapa.length&&r.prazo);
        });
      });
    });
    box.appendChild(f);
  });
  b.type='button'; b.disabled=true; er.hidden=true; er.setAttribute('role','alert'); box.appendChild(er); box.appendChild(b);
  b.addEventListener('click',function(){
    b.disabled=true; b.textContent='Enviando…'; er.hidden=true;
    fetch(URL_DIANA,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({email:cfg.email,etapa:r.etapa,prazo:r.prazo})}).then(function(x){
      if(!x.ok) throw new Error('respostas');
      var ok=el('p','',cfg.fim); ok.setAttribute('role','status'); ok.tabIndex=-1; box.textContent=''; box.appendChild(ok); ok.focus();
    }).catch(function(){ b.disabled=false; b.textContent='Enviar respostas'; er.textContent='As respostas não foram enviadas. Toque de novo em instantes. O seu pedido já está registrado.'; er.hidden=false; });
  });
  raiz.textContent=''; raiz.appendChild(box);
};
})();
