/* Comparador de cotações pelo custo real — grade de itens × propostas, ranking pelo custo depois
   do crédito de CBS e IBS, compra dividida e desconto para empatar. */
(function(){
'use strict';
var F = window.Ferramentas, $ = F.$, el = F.el;
var MAX_ITENS = 30, MAX_PROP = 5, FERRAMENTA = 'Comparador de cotações';
var g = { itens: [], props: [], precos: [] }, analise = null, ui = [];

function novoItem(){ return { descricao:'', codigo:'', quantidade:'1' }; }
function novaProp(n){ return { nome:'Proposta '+n, cnpj:'', regime:'regular', comTributos:false, regimeManual:false, info:null }; }
function inicial(){ g.itens=[novoItem(),novoItem(),novoItem()]; g.props=[novaProp(1),novaProp(2),novaProp(3)]; g.precos=g.itens.map(function(){ return g.props.map(function(){ return ''; }); }); }
try{ var salvo=JSON.parse(sessionStorage.getItem('ob_cotacoes')||'null'); if(salvo&&salvo.itens&&salvo.props){ g=salvo; } else inicial(); }catch(e){ inicial(); }
function guardar(){ try{ sessionStorage.setItem('ob_cotacoes',JSON.stringify(g)); }catch(e){} }

var REG = [['regular','Regime regular'],['simples','Simples Nacional'],['simples_por_fora','Simples (CBS/IBS por fora)'],['mei','MEI']];

function input(val, ph, on, attrs){ var i=document.createElement('input'); i.value=val; i.placeholder=ph||''; i.addEventListener('input',function(){ on(this.value); guardar(); }); if(attrs) Object.keys(attrs).forEach(function(k){ i.setAttribute(k,attrs[k]); }); return i; }

function desenhar(){
  var t=$('grade'); t.textContent='';
  var h=el('tr');
  ['Item','NCM ou NBS','Qtd.'].forEach(function(x){ var th=el('th',x); h.appendChild(th); });
  g.props.forEach(function(p,j){
    var th=el('th'); th.className='prop'; th.style.minWidth='170px';
    var nome=input(p.nome,'Fornecedor',function(v){ p.nome=v; },{'aria-label':'Nome da proposta '+(j+1),maxlength:'80'}); th.appendChild(nome);
    var cn=input(p.cnpj||'','CNPJ do fornecedor',function(v){ p.cnpj=v; if(!String(v).trim()){ p.info=null; statusCnpj(j); } },{'aria-label':'CNPJ do fornecedor da proposta '+(j+1),maxlength:'18','class':'cnpj',autocomplete:'off'});
    cn.addEventListener('change',function(){ conferir([j]); });
    th.appendChild(cn);
    var st=el('div',null,'cnpjst'); st.setAttribute('aria-live','polite'); th.appendChild(st);
    var s=document.createElement('select'); s.setAttribute('aria-label','Regime do fornecedor da proposta '+(j+1)); REG.forEach(function(r){ s.appendChild(new Option(r[1],r[0])); }); s.value=p.regime; s.style.marginTop='6px';
    var lab=el('label',null,'chk'); var cb=document.createElement('input'); cb.type='checkbox'; cb.checked=!!p.comTributos; lab.appendChild(cb); lab.appendChild(el('span','preços já incluem CBS/IBS'));
    function visivel(){ lab.style.display = (p.regime==='simples'||p.regime==='mei') ? 'none' : 'flex'; }
    s.addEventListener('change',function(){ p.regime=this.value; p.regimeManual=true; visivel(); guardar(); statusCnpj(j); });
    cb.addEventListener('change',function(){ p.comTributos=this.checked; guardar(); });
    th.appendChild(s); th.appendChild(lab); visivel();
    ui[j]={ nome:nome, sel:s, st:st, vis:visivel };
    if(g.props.length>2){ var x=el('button','×','del'); x.type='button'; x.title='Remover proposta'; x.setAttribute('aria-label','Remover proposta '+(j+1)); x.addEventListener('click',function(){ g.props.splice(j,1); g.precos.forEach(function(l){ l.splice(j,1); }); guardar(); desenhar(); }); th.appendChild(x); }
    h.appendChild(th);
  });
  h.appendChild(el('th','')); t.appendChild(h);
  g.itens.forEach(function(it,i){
    var tr=el('tr');
    var td=el('td'); td.appendChild(input(it.descricao,'Ex.: Papel A4',function(v){ it.descricao=v; },{'aria-label':'Descrição do item '+(i+1),maxlength:'120'})); tr.appendChild(td);
    td=el('td'); td.appendChild(input(it.codigo,'8 ou 9 dígitos',function(v){ it.codigo=v; },{'aria-label':'NCM ou NBS do item '+(i+1),inputmode:'numeric',maxlength:'12'})); td.style.minWidth='130px'; tr.appendChild(td);
    td=el('td'); td.appendChild(input(it.quantidade,'1',function(v){ it.quantidade=v; },{'aria-label':'Quantidade do item '+(i+1),inputmode:'decimal'})); td.style.minWidth='80px'; tr.appendChild(td);
    g.props.forEach(function(p,j){ td=el('td'); td.className='prop'; td.appendChild(input(g.precos[i][j],'Preço unitário',function(v){ g.precos[i][j]=v; },{'aria-label':'Preço do item '+(i+1)+' na proposta '+(j+1),inputmode:'decimal'})); tr.appendChild(td); });
    td=el('td'); if(g.itens.length>1){ var x=el('button','×','del'); x.type='button'; x.title='Remover item'; x.setAttribute('aria-label','Remover item '+(i+1)); x.addEventListener('click',function(){ g.itens.splice(i,1); g.precos.splice(i,1); guardar(); desenhar(); }); td.appendChild(x); } tr.appendChild(td);
    t.appendChild(tr);
  });
  ui.length=g.props.length; g.props.forEach(function(p,j){ statusCnpj(j); });
  $('maisItem').disabled = g.itens.length>=MAX_ITENS; $('maisProp').disabled = g.props.length>=MAX_PROP;
}

$('maisItem').addEventListener('click',function(){ if(g.itens.length>=MAX_ITENS) return; g.itens.push(novoItem()); g.precos.push(g.props.map(function(){ return ''; })); guardar(); desenhar(); });
$('maisProp').addEventListener('click',function(){ if(g.props.length>=MAX_PROP) return; g.props.push(novaProp(g.props.length+1)); g.precos.forEach(function(l){ l.push(''); }); guardar(); desenhar(); });
$('limpar').addEventListener('click',function(){ inicial(); guardar(); desenhar(); $('res').hidden=true; });
// ---- CNPJ das propostas (08/12/2026): validade, cadastro ativo na Receita, opção pelo Simples (preenche o regime)
// e quadro de homologação (sanções federais e lista suja). Só bases públicas e gratuitas, pela rota /cnpj.
function cnpjLimpo(c){ var x=String(c||'').toUpperCase().replace(/[^0-9A-Z]/g,''); return /^[0-9A-Z]{12}\d{2}$/.test(x)?x:''; }
function dvc(b){ var pe=b.length===12?[5,4,3,2,9,8,7,6,5,4,3,2]:[6,5,4,3,2,9,8,7,6,5,4,3,2], t=0; for(var i=0;i<b.length;i++) t+=(b.charCodeAt(i)-48)*pe[i]; var r=t%11; return r<2?0:11-r; }
function cnpjValido(c){ var x=cnpjLimpo(c); if(!x||/^(\d)\1{13}$/.test(x)) return ''; var d1=dvc(x.slice(0,12)), d2=dvc(x.slice(0,12)+d1); return x.slice(12)===''+d1+d2? x : ''; }
function fmtCnpj(x){ return x.length===14? x.slice(0,2)+'.'+x.slice(2,5)+'.'+x.slice(5,8)+'/'+x.slice(8,12)+'-'+x.slice(12) : x; }
function linha(st, txt, cls, titulo){ var d=el('div'); var sp=el('span',txt,cls); if(titulo) sp.title=titulo; d.appendChild(sp); st.appendChild(d); }
function statusCnpj(j){
  var p=g.props[j], u=ui[j]; if(!p||!u) return; var st=u.st, i=p.info; st.textContent='';
  if(!String(p.cnpj||'').trim()||!i) return;
  if(i.estado==='consultando') return linha(st,'Consultando o CNPJ…','mu');
  if(i.estado==='invalido') return linha(st,'CNPJ inválido: confira os números','al');
  if(i.estado==='nao_consultado') return linha(st,'Consulta indisponível agora. Siga com o regime informado.','av',i.mensagem);
  if(i.estado==='nao_encontrado') return linha(st,'Não está entre as empresas ativas da Receita. Peça o cartão CNPJ.','av',i.mensagem);
  if(i.estado!=='ativa') return;
  linha(st,'✓ Ativa na Receita'+(i.razaoSocial&&F.norm(i.razaoSocial)!==F.norm(p.nome)?' · '+i.razaoSocial:''),'ok');
  if(p.regimeManual && i.regime!==p.regime) linha(st,'A Receita indica '+F.REGIMES[i.regime]+': confira o regime','al');
  else linha(st,(i.regime==='simples'?'Optante pelo Simples Nacional':'Fora do Simples (regime regular)')+(p.regimeManual?'':' · regime preenchido'),'mu');
  if(i.alerta) linha(st,i.alerta,'al');
  var h=i.homologacao||{}, sa=h.sancoes||{}, ls=h.listaSuja||{};
  if(sa.status==='consta') linha(st,'Sanção federal vigente'+(sa.registros&&sa.registros[0]?' ('+sa.registros[0].cadastro+')':''),'al');
  else if(sa.status==='nada_consta') linha(st,'Sanções federais: nada consta','ok');
  else linha(st,'Sanções federais: não consultado','mu');
  if(ls.status==='consta') linha(st,'Consta na lista suja do trabalho escravo','al');
  else if(ls.status==='nao_consta') linha(st,'Lista suja: não consta','ok');
}
function aplicar(j){
  var p=g.props[j], i=p.info, u=ui[j];
  if(i&&i.estado==='ativa'){
    if(!p.regimeManual){ p.regime=i.regime; if(u){ u.sel.value=p.regime; u.vis(); } }
    if((!String(p.nome).trim()||/^Proposta \d+$/.test(p.nome))&&i.razaoSocial){ p.nome=i.razaoSocial; if(u) u.nome.value=p.nome; }
  }
  statusCnpj(j);
}
function conferir(js){
  var pend={};
  js.forEach(function(j){
    var p=g.props[j]; if(!p) return;
    if(!String(p.cnpj||'').trim()){ p.info=null; statusCnpj(j); return; }
    var x=cnpjValido(p.cnpj);
    if(!x){ p.info={estado:'invalido'}; statusCnpj(j); return; }
    p.cnpj=fmtCnpj(x); if(ui[j]) ui[j].st.previousSibling.value=p.cnpj;
    if(p.info&&p.info.estado==='ativa'&&cnpjValido(p.info.cnpj)===x){ aplicar(j); return; }
    p.info={estado:'consultando'}; statusCnpj(j); (pend[x]=pend[x]||[]).push(j);
  });
  var nums=Object.keys(pend); guardar(); if(!nums.length) return;
  F.post('/cnpj',{cnpjs:nums}).then(function(r){
    (r.cnpjs||[]).forEach(function(c){ var x=cnpjValido(c&&c.cnpj); (pend[x]||[]).forEach(function(j){ if(cnpjValido(g.props[j].cnpj)===x){ g.props[j].info=c; aplicar(j); } }); delete pend[x]; });
    F.evento('ferramenta_cnpj',{ferramenta:FERRAMENTA,cnpjs:nums.length});
  }).catch(function(){}).then(function(){
    Object.keys(pend).forEach(function(x){ pend[x].forEach(function(j){ if(g.props[j]&&g.props[j].info&&g.props[j].info.estado==='consultando'){ g.props[j].info={estado:'nao_consultado'}; statusCnpj(j); } }); });
    guardar();
    var nota=document.querySelector('#leitura .info.ok'); if(nota&&/Conferindo os CNPJs/.test(nota.textContent)) nota.lastChild.textContent=nota.lastChild.textContent.replace(' Conferindo os CNPJs…',' CNPJs conferidos.');
  });
}

// ---- Subir as cotações: Excel, CSV ou linhas coladas, uma linha por item cotado por fornecedor (formato longo).
var MAPA_C = {
  cnpj:[/cnpj/], quantidade:[/quant/,/^qtd/,/^qtde/], tributos:[/inclui/,/com (cbs|tributos|impostos)/],
  preco:[/preco/,/valor unit/,/unitario/,/^valor/], codigo:[/ncm/,/nbs/,/classificacao fiscal/,/codigo fiscal/],
  descricao:[/descri/,/^itens?\b/,/^produto/,/^servico/,/material/], regime:[/regime/,/simples/],
  fornecedor:[/fornecedor/,/razao social/,/^proposta/,/^nome/,/empresa/]
};
var ORDEM_C = ['fornecedor','cnpj','descricao','codigo','quantidade','preco','tributos'];
function regimeDe(t){ t=F.norm(t); if(!t) return ''; if(/mei/.test(t)) return 'mei'; if(/por fora/.test(t)) return 'simples_por_fora'; if(/simples/.test(t)) return 'simples'; if(/real|presumido|regular|normal/.test(t)) return 'regular'; return ''; }
function sim(t){ return /^(s|sim|y|yes|x|1|true|verdadeiro|com)/.test(F.norm(t)); }
function fmtPreco(n){ return n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:4}); }
function lerCotacoes(linhas, origem){
  var box=$('leitura'); box.textContent='';
  var m=F.mapear(linhas, MAPA_C, ORDEM_C), c=m.colunas;
  function v(l,k){ return c[k]==null? '' : l[c[k]]; }
  var rows=m.linhas.map(function(l){ return { forn:String(v(l,'fornecedor')).trim(), cnpj:String(v(l,'cnpj')).trim(), desc:String(v(l,'descricao')).trim(), cod:String(v(l,'codigo')).replace(/\D/g,''),
    qtd:F.num(v(l,'quantidade')), preco:F.num(v(l,'preco')), trib:sim(v(l,'tributos')), reg:regimeDe(v(l,'regime')) }; })
    .filter(function(r){ return (r.forn||r.cnpj) && (r.cod||r.desc) && r.preco>0; });
  if(!rows.length){ box.appendChild(el('div','Não encontramos linhas com fornecedor, item e preço. Confira se a planilha tem as colunas do modelo.','info err')); return; }
  var fk=[], fmap={}, ik=[], imap={}, avisos=[];
  rows.forEach(function(r){
    var kf=cnpjLimpo(r.cnpj)||F.norm(r.forn); if(!(kf in fmap)){ fmap[kf]=fk.length; fk.push({nome:r.forn, cnpj:r.cnpj, trib:false, reg:r.reg}); }
    var f=fk[fmap[kf]]; if(r.trib) f.trib=true; if(!f.reg&&r.reg) f.reg=r.reg; if(!f.nome&&r.forn) f.nome=r.forn;
    var ki=r.cod+'|'+F.norm(r.desc); if(!(ki in imap)){ imap[ki]=ik.length; ik.push({descricao:r.desc, codigo:r.cod, quantidade:r.qtd>0?String(r.qtd).replace('.',','):'1'}); }
  });
  if(fk.length>MAX_PROP) avisos.push('A planilha tem '+fk.length+' fornecedores; comparamos os '+MAX_PROP+' primeiros.');
  if(ik.length>MAX_ITENS) avisos.push('A planilha tem '+ik.length+' itens; comparamos os '+MAX_ITENS+' primeiros.');
  var nF=Math.min(fk.length,MAX_PROP), nI=Math.min(ik.length,MAX_ITENS);
  if(nF<2) avisos.push('Encontramos só um fornecedor. Inclua ao menos mais uma proposta na grade.');
  g.itens=ik.slice(0,nI);
  g.props=fk.slice(0,Math.max(nF,2)).map(function(f,j){ var p=novaProp(j+1); if(f){ p.nome=f.nome||p.nome; p.cnpj=f.cnpj; p.comTributos=f.trib; if(f.reg){ p.regime=f.reg; p.regimeManual=true; } } return p; });
  while(g.props.length<2) g.props.push(novaProp(g.props.length+1));
  g.precos=g.itens.map(function(){ return g.props.map(function(){ return ''; }); });
  rows.forEach(function(r){ var i=imap[r.cod+'|'+F.norm(r.desc)], j=fmap[cnpjLimpo(r.cnpj)||F.norm(r.forn)]; if(i<nI&&j<nF) g.precos[i][j]=fmtPreco(r.preco); });
  var semCod=g.itens.filter(function(it){ return !/^\d{8,9}$/.test(it.codigo); }).length;
  if(semCod) avisos.push(semCod+' item(ns) sem NCM (8 dígitos) ou NBS (9 dígitos): complete na grade antes de comparar.');
  guardar(); desenhar();
  var ok=el('div',null,'info ok'); ok.appendChild(el('b',rows.length+' linhas lidas '+origem)); ok.appendChild(document.createTextNode(': '+nF+' fornecedor(es) e '+nI+' item(ns) na grade.'+(g.props.some(function(p){ return p.cnpj; })?' Conferindo os CNPJs…':''))); box.appendChild(ok);
  avisos.forEach(function(a){ box.appendChild(el('div',a,'info warn')); });
  conferir(g.props.map(function(p,j){ return j; }));
  F.evento('ferramenta_planilha',{ferramenta:FERRAMENTA,linhas:rows.length});
}
function falhaLeitura(e){ var box=$('leitura'); box.textContent=''; box.appendChild(el('div', e.message || 'Não foi possível ler o arquivo.','info err')); }
function abrirArquivo(file){
  if(!file) return;
  if(file.size>15*1024*1024) return falhaLeitura(new Error('Arquivo grande demais (máximo 15 MB).'));
  $('leitura').textContent=''; $('leitura').appendChild(el('div','Lendo '+file.name+'…','info'));
  F.lerArquivo(file).then(function(l){ lerCotacoes(l,'do arquivo '+file.name); }).catch(falhaLeitura);
}
$('arq').addEventListener('change',function(){ abrirArquivo(this.files[0]); this.value=''; });
var drop=$('drop');
['dragenter','dragover'].forEach(function(t){ drop.addEventListener(t,function(e){ e.preventDefault(); drop.classList.add('over'); }); });
['dragleave','drop'].forEach(function(t){ drop.addEventListener(t,function(e){ e.preventDefault(); drop.classList.remove('over'); }); });
drop.addEventListener('drop',function(e){ abrirArquivo(e.dataTransfer&&e.dataTransfer.files[0]); });
$('modelo').addEventListener('click',function(e){ e.stopPropagation(); F.evento('ferramenta_modelo',{ferramenta:FERRAMENTA}); });
$('usarCola').addEventListener('click',function(){ var t=$('cola').value; if(!t.trim()) return falhaLeitura(new Error('Cole as linhas copiadas do Excel, com a linha de títulos.')); lerCotacoes(F.lerTexto(t),'das linhas coladas'); });

// Dois exemplos: um só com produtos (NCM, 8 dígitos) e outro só com serviços (NBS, 9 dígitos).
var EXEMPLOS = {
  produtos: {
    itens:[{descricao:'Papel A4 (caixa com 10 resmas)',codigo:'48025610',quantidade:'120'},{descricao:'Caixa de papelão',codigo:'48191000',quantidade:'2000'},{descricao:'Palete de madeira',codigo:'44152000',quantidade:'300'},{descricao:'Notebook',codigo:'84713012',quantidade:'15'}],
    props:[{nome:'Distribuidora Atlas',regime:'regular',comTributos:false},{nome:'Comercial Ipê ME',regime:'simples',comTributos:true},{nome:'Grupo Sul Suprimentos',regime:'regular',comTributos:true}],
    precos:[['245,00','251,00','268,00'],['4,10','4,25','4,49'],['62,00','64,00','69,90'],['4.350,00','4.480,00','4.790,00']]
  },
  servicos: {
    itens:[{descricao:'Consultoria em gestão (projeto)',codigo:'114011100',quantidade:'1'},{descricao:'Manutenção das máquinas (mês)',codigo:'120015000',quantidade:'12'},{descricao:'Limpeza das instalações (mês)',codigo:'118031000',quantidade:'12'},{descricao:'Frete rodoviário (viagem)',codigo:'105011220',quantidade:'40'}],
    props:[{nome:'Prestadora Atlas Serviços',regime:'regular',comTributos:false},{nome:'Ipê Serviços ME',regime:'simples',comTributos:true},{nome:'Grupo Sul Facilities',regime:'regular',comTributos:true}],
    precos:[['86.000,00','88.500,00','94.000,00'],['8.500,00','8.900,00','9.150,00'],['7.800,00','8.100,00','8.600,00'],['2.900,00','3.050,00','3.240,00']]
  }
};
[['exemploProd','produtos'],['exemploServ','servicos']].forEach(function(x){
  $(x[0]).addEventListener('click',function(){
    var e=JSON.parse(JSON.stringify(EXEMPLOS[x[1]])); // cópia: a grade é editável
    g.itens=e.itens; g.props=e.props; g.precos=e.precos;
    guardar(); desenhar(); F.evento('ferramenta_exemplo',{ferramenta:FERRAMENTA,tipo:x[1]});
  });
});
desenhar();
F.destino($('uf'), $('mun'));

$('go').addEventListener('click',function(){
  var btn=this, res=$('res');
  function erro(m){ res.hidden=false; res.textContent=''; res.appendChild(el('h2','Resultado')); res.appendChild(el('div',m,'info err')); res.scrollIntoView({behavior:'smooth',block:'nearest'}); }
  var usados=[]; g.itens.forEach(function(it,i){ if(it.codigo||it.descricao||g.precos[i].some(function(p){ return String(p).trim(); })) usados.push(i); });
  if(!usados.length) return erro('Preencha ao menos um item com o NCM ou o NBS e os preços das propostas.');
  for(var k=0;k<usados.length;k++){ var it=g.itens[usados[k]]; if(!/^\d{8,9}$/.test(String(it.codigo).replace(/\D/g,''))) return erro('Item '+(usados[k]+1)+(it.descricao?' ('+it.descricao+')':'')+': informe o NCM (8 dígitos) ou o NBS (9 dígitos).'); }
  if(!$('uf').value||!$('mun').value) return erro('Escolha a UF e o município de destino.');
  var premissas; try{ premissas=F.lerPremissas({cbs:'pcbs',ibsUF:'pibs',ibsMun:'pmun',simplesBens:'psb',simplesServicos:'pss',mei:'pmei'}); }catch(e){ return erro(e.message); }
  var precos=usados.map(function(i){ return g.props.map(function(p,j){ var v=String(g.precos[i][j]).trim(); return v? F.num(v) : null; }); });
  if(precos.some(function(l){ return l.some(function(v){ return v!=null && !(v>0); }); })) return erro('Revise os preços: use números maiores que zero, como 1.234,56.');
  var corpo={ data:'2027-01-01', uf:$('uf').value, municipio:$('mun').value, compradorTomaCredito: document.querySelector('input[name=cred]:checked').value==='1', premissas:premissas,
    itens: usados.map(function(i){ var it=g.itens[i]; return {descricao:it.descricao, codigo:it.codigo, quantidade: F.num(it.quantidade)||1}; }),
    fornecedores: g.props.map(function(p){ return {nome:p.nome, cnpj:p.cnpj||'', regime:p.regime, precosComTributos:!!p.comTributos}; }), precos: precos };
  btn.disabled=true; btn.textContent='Comparando…';
  F.post('/cotacoes',corpo).then(function(a){ analise=a; render(a); F.evento('ferramenta_analise',{ferramenta:FERRAMENTA,itens:a.resumo.itens,propostas:a.resumo.fornecedores}); if(window.fbq) fbq('trackCustom','FerramentaAnalise',{ferramenta:FERRAMENTA}); })
    .catch(function(e){ erro(e.status===429?'Muitas comparações seguidas. Aguarde um minuto e tente de novo.':(e.message||'Não foi possível comparar agora.')); })
    .then(function(){ btn.disabled=false; btn.textContent='Comparar pelo custo real'; });
});

// Quadro dos fornecedores conferidos pelo CNPJ (o índice da proposta no resultado é o mesmo da grade).
function rotuloReceita(i){ if(!i) return 'CNPJ não informado'; return {ativa:'Ativa', invalido:'CNPJ inválido', nao_encontrado:'Fora das ativas da base', nao_consultado:'Não consultado', consultando:'Consultando…'}[i.estado]||'—'; }
function conferidos(res, best){
  var com=g.props.filter(function(p){ return String(p.cnpj||'').trim(); });
  if(!com.length){ res.appendChild(el('div','Informe o CNPJ de cada fornecedor na grade e conferimos o cadastro na Receita, o regime e as bases de sanções antes de você fechar.','info')); return; }
  var alertas=[];
  var w=el('div',null,'tbl'), t=el('table'), h=el('tr'); t.className='homol';
  ['Proposta','CNPJ','Receita','Regime na Receita','Sanções federais','Lista suja'].forEach(function(x){ h.appendChild(el('th',x)); }); t.appendChild(h);
  g.props.forEach(function(p){
    var i=p.info, hc=(i&&i.homologacao)||{}, sa=hc.sancoes||{}, ls=hc.listaSuja||{}, tr=el('tr');
    var sanc = sa.status==='consta' ? 'Consta: '+(sa.registros||[]).map(function(x){ return x.cadastro+' ('+x.orgao+')'; }).join('; ') : (sa.status==='nada_consta'?'Nada consta':'Não consultado');
    var lista = ls.status==='consta' ? 'Consta desde '+(F.dataBR? F.dataBR(ls.inclusao):ls.inclusao) : (ls.status==='nao_consta'?'Não consta':'Não consultado');
    [p.nome, p.cnpj||'—', rotuloReceita(String(p.cnpj||'').trim()?i:null)+(i&&i.alerta?' · '+i.alerta:''), i&&i.estado==='ativa'? F.REGIMES[i.regime] : '—', sanc, lista].forEach(function(x,k){
      var td=el('td',x); if((k===4&&sa.status==='consta')||(k===5&&ls.status==='consta')||(k===2&&i&&(i.estado==='invalido'||i.alerta))) td.style.color='#b42318'; tr.appendChild(td); });
    t.appendChild(tr);
    if(sa.status==='consta') alertas.push(p.nome+' tem sanção federal vigente');
    if(ls.status==='consta') alertas.push(p.nome+' consta na lista suja do trabalho escravo');
    if(i&&i.alerta) alertas.push(p.nome+': '+i.alerta.toLowerCase());
    if(i&&i.estado==='invalido') alertas.push(p.nome+' está com CNPJ inválido');
    if(i&&i.estado==='nao_encontrado') alertas.push(p.nome+' não aparece entre as empresas ativas da Receita');
    if(i&&i.estado==='ativa'&&i.regime!==p.regime&&!(i.regime==='simples'&&(p.regime==='simples_por_fora'||p.regime==='mei'))) alertas.push(p.nome+' foi comparada como '+F.REGIMES[p.regime]+', mas a Receita indica '+F.REGIMES[i.regime]);
  });
  var h3=el('h3','Fornecedores conferidos pelo CNPJ'); h3.style.marginTop='18px'; res.appendChild(h3);
  w.appendChild(t); res.appendChild(w);
  if(best){ var bi=g.props[best.indice]&&g.props[best.indice].info; if(bi&&bi.homologacao&&(bi.homologacao.sancoes.status==='consta'||bi.homologacao.listaSuja.status==='consta')) res.appendChild(el('div','Atenção: a proposta de melhor custo real tem registro nas bases de sanções ou na lista suja. Avalie antes de fechar com ela.','info err')); }
  if(alertas.length) res.appendChild(el('div','Confira antes de fechar: '+alertas.join('; ')+'.','info warn'));
  var ref=com.map(function(p){ return p.info&&p.info.bases; }).filter(Boolean)[0];
  res.appendChild(el('p','Bases públicas consultadas: cadastro aberto do CNPJ da Receita Federal'+(ref&&ref.receita?' (base de '+ref.receita+')':'')+', sanções federais do Portal da Transparência (CEIS, CNEP, CEPIM e leniência)'+(ref&&ref.sancoes?' (atualizada em '+(F.dataBR?F.dataBR(ref.sancoes):ref.sancoes)+')':'')+' e lista suja do trabalho escravo (MTE). A base aberta traz só empresas ativas; CND, protestos e birôs de crédito ficam no Vendor Management.','muted'));
}

function kpi(c,r,v,s,cls){ var b=el('div',null,'box'+(cls?' '+cls:'')); b.appendChild(el('small',r)); b.appendChild(el('strong',v)); if(s) b.appendChild(el('em',s)); c.appendChild(b); }

function trava(i){ return !!(window.Trava && Trava.ativa(i)); } // trava "Só no Vendor": assets/trava.js

function render(a){
  var res=$('res'), r=a.resumo, fs=a.fornecedores; res.hidden=false; res.textContent='';
  res.appendChild(el('h2','Resultado da comparação'));
  var best = r.vencedorCustoReal!=null ? fs[r.vencedorCustoReal] : null, face = r.vencedorPreco!=null ? fs[r.vencedorPreco] : null;
  var lead=el('p',null,'lead');
  if(!best){ lead.textContent='Nenhuma proposta pôde ser comparada. Revise os códigos e os preços.'; }
  else if(r.inverteu){
    lead.appendChild(document.createTextNode('A proposta com o menor valor a pagar, '+face.nome+', sai '));
    lead.appendChild(el('b',F.brl(r.diferencaInversao)+' mais cara no custo real'));
    lead.appendChild(document.createTextNode('. Depois do crédito de CBS e IBS, a melhor é '+best.nome+', com custo de '+F.brl(best.custoLiquido)+'.'));
  } else {
    lead.textContent = best.nome+' tem o menor valor a pagar e também o menor custo real depois do crédito de CBS e IBS: '+F.brl(best.custoLiquido)+'.';
  }
  res.appendChild(lead);
  conferidos(res, best);
  if(r.fornecedoresCompletos < fs.filter(function(f){ return f.cotados; }).length) res.appendChild(el('div','O ranking considera só as propostas que cotaram todos os itens. As incompletas aparecem na tabela, sem posição.','info warn'));
  var k=el('div',null,'kpis');
  if(best) kpi(k,'Melhor custo real',F.brl0(best.custoLiquido),best.nome,'big');
  if(face&&best) kpi(k,'Menor valor a pagar',F.brl0(face.totalPago),face.nome+(r.inverteu?' (perde no custo real)':''), r.inverteu?'alert':'');
  var seg = a.rankingCustoReal.length>1 ? fs[a.rankingCustoReal[1]] : null;
  if(seg&&best) kpi(k,'Vantagem sobre a 2ª',F.brl0(seg.custoLiquido-best.custoLiquido),seg.nome);
  var tvDiv=trava('comp_divisao'), tvPrazo=trava('comp_prazo');
  if(!tvDiv && r.compraDividida!=null && r.economiaCompraDividida>0.005) kpi(k,'Dividindo a compra',F.brl0(r.economiaCompraDividida),'a menos, entre '+r.fornecedoresNaDivisao+' fornecedores','alert');
  res.appendChild(k);

  // Ranking
  var w=el('div',null,'tbl'), t=el('table'), h=el('tr');
  ['Posição','Proposta','Regime','Preço cotado','Total pago com tributos','Crédito','Custo real','Desconto para empatar'].concat(tvPrazo?['Entrega no prazo']:[]).forEach(function(x,i){ var th=el('th',x); if(i>=3) th.className='n'; h.appendChild(th); }); t.appendChild(h);
  var ordem = a.rankingCustoReal.concat(fs.map(function(f){ return f.indice; }).filter(function(i){ return a.rankingCustoReal.indexOf(i)<0; }));
  ordem.forEach(function(i){
    var f=fs[i], pos=a.rankingCustoReal.indexOf(i), tr=el('tr'); if(pos===0) tr.className='win';
    var c1=el('td'); if(pos===0) c1.appendChild(el('span','1º','tag w')); else c1.textContent = pos>0 ? (pos+1)+'º' : (f.cotados? 'incompleta ('+f.cotados+'/'+r.itensValidos+')' : 'sem preços');
    tr.appendChild(c1); tr.appendChild(el('td',f.nome)); var tdr=el('td'); tdr.appendChild(F.tagRegime(f.regime)); tr.appendChild(tdr);
    [F.brl(f.totalCotado),F.brl(f.totalPago),F.brl(f.credito),F.brl(f.custoLiquido), f.descontoEmpate? F.pct(f.descontoEmpate,1) : (pos===0?'—':'')].forEach(function(x){ var td=el('td',x,'n'); tr.appendChild(td); });
    if(tvPrazo){ var tp=el('td'); tp.appendChild(Trava.selo()); tr.appendChild(tp); }
    t.appendChild(tr);
  });
  w.appendChild(t); res.appendChild(w);
  res.appendChild(el('p','"Preço cotado" é o total das propostas como vieram. "Total pago" soma CBS e IBS quando o preço veio sem tributos: é o que sai do caixa. "Custo real" é o total pago menos o crédito que sua empresa recupera. "Desconto para empatar" é quanto a proposta precisaria baixar para igualar a 1ª colocada.','muted'));

  // Item a item
  var h3=el('h3',tvDiv?'Item a item':'Item a item: custo real de cada proposta'); h3.style.marginTop='22px'; res.appendChild(h3);
  var w2=el('div',null,'tbl'), t2=el('table'), h2=el('tr'); h2.appendChild(el('th','Item'));
  if(tvDiv) h2.appendChild(el('th','Quem tem o melhor custo real')); else fs.forEach(function(f){ var th=el('th',f.nome,'n'); h2.appendChild(th); }); t2.appendChild(h2);
  a.itens.forEach(function(it,i){
    var tr=el('tr'); var nome=(it.descricao||'Item '+it.numero)+' · '+it.codigo; var td=el('td',nome);
    if(it.estado!=='ok'){ td.appendChild(el('div',it.erro,'muted')); }
    else if(it.possivelReducao){ td.appendChild(el('div','Pode ter redução: '+it.possivelReducao[0].descricao,'muted')); }
    tr.appendChild(td);
    var win=a.porItem[i];
    if(tvDiv){ var ts=el('td'); ts.appendChild(Trava.selo()); tr.appendChild(ts); }
    else fs.forEach(function(f){ var c=f.celulas[i]; var td2=el('td', c? F.brl(c.liquido) : '—','n'); if(win&&c&&win.fornecedor===f.indice){ td2.style.fontWeight='700'; td2.style.background='#effaf3'; } tr.appendChild(td2); });
    t2.appendChild(tr);
  });
  w2.appendChild(t2); res.appendChild(w2);
  if(!tvDiv && r.compraDividida!=null && r.economiaCompraDividida>0.005) res.appendChild(el('div','Comprando cada item da proposta com melhor custo real (em verde), o total cai para '+F.brl(r.compraDividida)+', '+F.brl(r.economiaCompraDividida)+' a menos que a melhor proposta inteira. Vale considerar o frete e o pedido mínimo de cada fornecedor.','info ok'));
  if(window.Trava) Trava.blocos(res,'comp_divisao','comp_prazo');
  F.blocoPremissas(res, F.linhasPremissas(a.premissas, [['Destino', a.uf], ['Comprador toma crédito', a.compradorTomaCredito===false?'Não':'Sim'], F.linhaMotor(a.motor)]));
  var pr=el('button','Imprimir ou salvar em PDF','btn sec noprint'); pr.type='button'; pr.style.maxWidth='280px'; pr.addEventListener('click',function(){ window.print(); }); res.appendChild(pr);

  F.captura(res,{ ferramenta:FERRAMENTA, titulo:'Baixe o mapa comparativo', botao:'Baixar o mapa (Excel)',
    texto:(tvDiv?'O mapa das propostas':'O mapa completo, item a item')+', com preço cotado, tributos, crédito e custo real de cada proposta, pronto para anexar ao processo de compra.',
    resumo:function(){ return FERRAMENTA+': '+r.itens+' itens, '+r.fornecedores+' propostas; melhor custo real '+(best?best.nome+' ('+F.brl0(best.custoLiquido)+')':'—')+(r.inverteu?'; a de menor valor a pagar ('+face.nome+') perde por '+F.brl0(r.diferencaInversao):'')+(r.economiaCompraDividida>0?'; compra dividida economiza '+F.brl0(r.economiaCompraDividida):'')+'.'; },
    depois:baixar });
  F.cta(res,'Esse mapa, automático, em cada cotação','No Vendor Management, os fornecedores respondem pelo portal e o mapa de propostas já chega ranqueado, com critérios qualitativos com peso, várias rodadas e compra dividida.', FERRAMENTA);
  res.scrollIntoView({behavior:'smooth',block:'start'});
}

function baixar(){
  var a=analise; if(!a) return;
  var tvDiv=trava('comp_divisao'), fs=a.fornecedores, cab=['Item','NCM/NBS','Quantidade','Alíquota CBS+IBS (%)'];
  fs.forEach(function(f){ if(tvDiv) cab.push(f.nome+' — total pago (R$)'); else cab.push(f.nome+' — total pago (R$)', f.nome+' — crédito (R$)', f.nome+' — custo real (R$)'); });
  cab.push('Melhor custo real');
  var linhas=[cab];
  a.itens.forEach(function(it,i){ var l=[it.descricao||('Item '+it.numero), it.codigo, it.quantidade, it.aliquotaEfetiva==null?'':it.aliquotaEfetiva]; fs.forEach(function(f){ var c=f.celulas[i]; if(tvDiv) l.push(c?c.pago:''); else l.push(c?c.pago:'', c?c.credito:'', c?c.liquido:''); }); var w=a.porItem[i]; l.push(!w? '' : tvDiv? Trava.TXT : fs[w.fornecedor].nome); linhas.push(l); });
  var tot=['Total','','','']; fs.forEach(function(f){ if(tvDiv) tot.push(f.totalPago); else tot.push(f.totalPago,f.credito,f.custoLiquido); }); tot.push(a.resumo.vencedorCustoReal!=null? fs[a.resumo.vencedorCustoReal].nome : ''); linhas.push(tot);
  linhas.push([]); linhas.push(['Proposta','CNPJ','Receita','Sanções federais','Lista suja','Regime','Preço cotado (R$)','Total pago (R$)','Crédito (R$)','Custo real (R$)','Desconto para empatar (%)','Itens cotados']);
  fs.forEach(function(f){ var p=g.props[f.indice]||{}, i=p.info, hc=(i&&i.homologacao)||{}; linhas.push([f.nome, p.cnpj||'', String(p.cnpj||'').trim()? rotuloReceita(i) : '', hc.sancoes? (hc.sancoes.status==='consta'?'Consta':hc.sancoes.status==='nada_consta'?'Nada consta':'Não consultado') : '', hc.listaSuja? (hc.listaSuja.status==='consta'?'Consta':hc.listaSuja.status==='nao_consta'?'Não consta':'Não consultado') : '', F.REGIMES[f.regime]||f.regime, f.totalCotado, f.totalPago, f.credito, f.custoLiquido, f.descontoEmpate, f.cotados]); });
  F.baixarCSV('mapa-de-cotacoes-'+new Date().toISOString().slice(0,10)+'.csv', linhas);
}
// Jornada (16/12/2026): itens e fornecedores que vieram do pedido de cotação.
if(g.daJornada){
  var aviso=el('div','Os itens e os fornecedores vieram do seu pedido de cotação. Falta só o preço unitário de cada proposta.','info ok');
  var tb=$('grade'); var alvo=tb.closest('.tbl')||tb; alvo.parentNode.insertBefore(aviso,alvo);
  conferir(g.props.map(function(p,j){ return j; }));
  $('entrada').scrollIntoView();
}
})();
