/* Seus fornecedores na Reforma Tributária — lê a planilha no navegador, envia ao serviço só
   código, valor e regime de cada linha e mostra crédito recuperável e crédito perdido por fornecedor. */
(function(){
'use strict';
var F = window.Ferramentas, $ = F.$, el = F.el;
var LIMITE = 500;
var FERRAMENTA = 'Fornecedores na Reforma';
var estado = { itens: [], total: 0, origem: '', analise: null };

var MAPA = {
  cClassTrib: [/cclasstrib/, /class\.? ?trib/, /classificacao tributaria/],
  cnpj: [/cnpj/],
  regime: [/regime/, /simples/, /\bcrt\b/, /enquadramento/],
  codigo: [/ncm/, /nbs/, /classificacao fiscal/, /codigo fiscal/],
  valor: [/valor/, /total/, /montante/, /gasto/, /^r\$/],
  descricao: [/descri/, /^itens?$/, /^produto/, /^servico/, /material/],
  uf: [/^uf\b/, /uf (do|de) (fornecedor|origem)/, /^estado/, /estado (do|de) (fornecedor|origem)/, /^origem$/],
  fornecedor: [/fornecedor/, /razao social/, /^nome/, /emitente/, /prestador/],
};
var ORDEM = ['fornecedor','cnpj','regime','codigo','descricao','valor','cClassTrib','uf'];

// UF do fornecedor (opcional, 06/12/2026): entra na projeção de 2026 a 2033 (ICMS interestadual e incentivos).
var CABECALHO = ['Fornecedor','CNPJ','Regime do fornecedor','NCM ou NBS','Descrição','Valor pago (R$)','UF do fornecedor'];
// Dois exemplos: um só com produtos (NCM, 8 dígitos) e outro só com serviços (NBS, 9 dígitos).
var EXEMPLOS = {
  produtos: [CABECALHO,
    ['Siderúrgica Paulista S.A.','','Regime regular','72142000','Barras de aço','1.250.000','MG'],
    ['Embalagens Vale Ltda','','Simples Nacional','48191000','Caixas de papelão','186.000','SC'],
    ['Embalagens Vale Ltda','','Simples Nacional','39232190','Sacos plásticos','42.000','SC'],
    ['Paletes Madeira Forte ME','','Simples Nacional','44152000','Paletes de madeira','97.000','PR'],
    ['Distribuidora Química Brasil','','Lucro Real','29023000','Tolueno (solvente)','415.000','BA'],
    ['Móveis Escritório Ideal','','Simples Nacional','94033000','Mesas de escritório','58.000','SP'],
    ['Papelaria Central','','MEI','48025610','Papel A4','12.400','SP'],
    ['Cerealista Bom Grão','','Regime regular','10063021','Arroz para o refeitório','38.000','GO'],
    ['Tech Parts Comércio','','','84713012','Notebooks','264.000','ES'],
  ],
  servicos: [CABECALHO,
    ['Transportadora Rota Sul','','Regime regular','105011220','Frete rodoviário','310.000','RS'],
    ['Manutenção Industrial MK','','Simples Nacional','120015000','Manutenção de máquinas','228.000','SP'],
    ['Consultoria Fiscal Prisma','','Simples Nacional','113031000','Consultoria tributária','144.000','SP'],
    ['Estratégia Gestão Consultores','','Lucro Presumido','114011100','Consultoria em gestão','180.000','RJ'],
    ['Infra TI Consultoria','','Regime regular','115011000','Consultoria em TI','132.000','SP'],
    ['Contábil Horizonte','','Simples Nacional','113022100','Contabilidade','84.000','SP'],
    ['Limpeza Total Serviços','','','118031000','Limpeza das instalações','96.000','SP'],
    ['Alarme Seguro Sistemas','','MEI','118023000','Sistemas de segurança','18.000','SP'],
    ['Talentos RH Seleção','','','118011200','Recrutamento e seleção','46.000','SP'],
  ]
};

function lerLinhas(linhas, origem){
  var m = F.mapear(linhas, MAPA, ORDEM), c = m.colunas;
  var itens = m.linhas.map(function(l, i){
    function v(k){ return c[k]==null ? '' : l[c[k]]; }
    return { linha: m.linhaInicial + i, fornecedor: String(v('fornecedor')).trim(), cnpj: String(v('cnpj')).trim(), regime: String(v('regime')).trim(),
      codigo: String(v('codigo')).replace(/\D/g,''), descricao: String(v('descricao')).trim(), valor: F.num(v('valor')), cClassTrib: String(v('cClassTrib')).replace(/\D/g,''), uf: String(v('uf')).trim().toUpperCase().slice(0,2).replace(/[^A-Z]/g,'') };
  }).filter(function(it){ return it.fornecedor || it.codigo || it.valor; });
  estado.itens = itens; estado.total = itens.length; estado.origem = origem;
  mostrarLeitura(m);
}

function mostrarLeitura(m){
  var box = $('leitura'); box.textContent = '';
  var its = estado.itens;
  if(!its.length){ box.appendChild(el('div','Não encontramos linhas com dados. Confira se a planilha tem as colunas do modelo.','info err')); $('go').disabled = true; return; }
  var faltam = ['fornecedor','codigo','valor'].filter(function(k){ return m.colunas[k]==null; });
  var semCodigo = its.filter(function(i){ return !/^\d{8,9}$/.test(i.codigo); }).length;
  var semValor = its.filter(function(i){ return !(i.valor>0); }).length;
  var forn = {}; its.forEach(function(i){ forn[F.norm(i.fornecedor)]=1; });
  var soma = its.reduce(function(s,i){ return s+(i.valor>0?i.valor:0); },0);
  var ok = el('div',null,'info ok');
  ok.appendChild(el('b', its.length.toLocaleString('pt-BR')+' linhas lidas'));
  ok.appendChild(document.createTextNode(' '+estado.origem+': '+Object.keys(forn).length.toLocaleString('pt-BR')+' fornecedores, '+F.brl0(soma)+' em compras.'));
  box.appendChild(ok);
  if(faltam.length){ box.appendChild(el('div','Não achamos a coluna de '+faltam.map(function(k){ return {fornecedor:'fornecedor',codigo:'NCM/NBS',valor:'valor'}[k]; }).join(', ')+'. Usamos a ordem do modelo; confira o resultado ou ajuste os títulos das colunas.','info warn')); }
  if(semCodigo||semValor){ box.appendChild(el('div',(semCodigo?semCodigo+' linha(s) sem NCM (8 dígitos) ou NBS (9 dígitos)':'')+(semCodigo&&semValor?' e ':'')+(semValor?semValor+' sem valor':'')+': elas aparecem no resultado como não calculadas.','info warn')); }
  if(its.length>LIMITE){ box.appendChild(el('div','O arquivo tem '+its.length.toLocaleString('pt-BR')+' linhas. A análise na hora considera as '+LIMITE+' primeiras; para o arquivo inteiro, fale com a nossa equipe no fim do resultado.','info warn')); }
  // prévia das 4 primeiras linhas, como foram entendidas
  var t = el('table'), h = el('tr'); ['Linha','Fornecedor','Regime','NCM/NBS','Valor'].forEach(function(x,i){ var th=el('th',x); if(i===4) th.className='n'; h.appendChild(th); }); t.appendChild(h);
  its.slice(0,4).forEach(function(i){ var tr=el('tr'); [String(i.linha), i.fornecedor||'—', i.regime||'(não informado)', i.codigo||'—', i.valor>0?F.brl(i.valor):'—'].forEach(function(x,k){ var td=el('td',x); if(k===4) td.className='n'; tr.appendChild(td); }); t.appendChild(tr); });
  var d = el('details'); d.appendChild(el('summary','Como lemos a planilha')); var w=el('div',null,'tbl'); w.appendChild(t); d.appendChild(w); box.appendChild(d);
  $('go').disabled = false;
}

function falhaLeitura(e){ var box=$('leitura'); box.textContent=''; box.appendChild(el('div', e.message || 'Não foi possível ler o arquivo.','info err')); $('go').disabled=true; }

function abrirArquivo(file){
  if(!file) return;
  if(file.size > 15*1024*1024) return falhaLeitura(new Error('Arquivo grande demais (máximo 15 MB).'));
  $('leitura').textContent=''; $('leitura').appendChild(el('div','Lendo '+file.name+'…','info'));
  F.lerArquivo(file).then(function(l){ lerLinhas(l, 'do arquivo '+file.name); F.evento('ferramenta_planilha',{ferramenta:FERRAMENTA,linhas:estado.total}); }).catch(falhaLeitura);
}

$('arq').addEventListener('change', function(){ abrirArquivo(this.files[0]); });
var drop = $('drop');
['dragenter','dragover'].forEach(function(t){ drop.addEventListener(t,function(e){ e.preventDefault(); drop.classList.add('over'); }); });
['dragleave','drop'].forEach(function(t){ drop.addEventListener(t,function(e){ e.preventDefault(); drop.classList.remove('over'); }); });
drop.addEventListener('drop', function(e){ var f=e.dataTransfer&&e.dataTransfer.files[0]; abrirArquivo(f); });
$('modelo').addEventListener('click', function(e){ e.stopPropagation(); F.evento('ferramenta_modelo',{ferramenta:FERRAMENTA}); });
$('usarCola').addEventListener('click', function(){ var t=$('cola').value; if(!t.trim()) return falhaLeitura(new Error('Cole as linhas copiadas do Excel, com o cabeçalho.')); lerLinhas(F.lerTexto(t),'das linhas coladas'); });
[['exemploProd','produtos','do exemplo de produtos'],['exemploServ','servicos','do exemplo de serviços']].forEach(function(x){
  $(x[0]).addEventListener('click', function(){ lerLinhas(EXEMPLOS[x[1]], x[2]); F.evento('ferramenta_exemplo',{ferramenta:FERRAMENTA,tipo:x[1]}); });
});

F.destino($('uf'), $('mun'));

$('go').addEventListener('click', function(){
  var btn=this, res=$('res');
  function erro(msg){ res.hidden=false; res.textContent=''; res.appendChild(el('h2','Resultado')); res.appendChild(el('div',msg,'info err')); res.scrollIntoView({behavior:'smooth',block:'nearest'}); }
  if(!estado.itens.length) return erro('Escolha a planilha ou cole as linhas primeiro.');
  if(!$('uf').value || !$('mun').value) return erro('Escolha a UF e o município de destino.');
  var premissas;
  try{ premissas = F.lerPremissas({cbs:'pcbs',ibsUF:'pibs',ibsMun:'pmun',simplesBens:'psb',simplesServicos:'pss',mei:'pmei'}); }catch(e){ return erro(e.message); }
  var toma = document.querySelector('input[name=cred]:checked').value==='1';
  var corpo = { data:'2027-01-01', uf:$('uf').value, municipio:$('mun').value, compradorTomaCredito:toma, premissas:premissas,
    itens: estado.itens.slice(0,LIMITE).map(function(i){ return {linha:i.linha, fornecedor:i.fornecedor, cnpj:i.cnpj, regime:i.regime, codigo:i.codigo, descricao:i.descricao, valor:i.valor>0?i.valor:0, cClassTrib:i.cClassTrib}; }) };
  btn.disabled=true; btn.textContent='Analisando…';
  F.post('/carteira', corpo).then(function(a){ estado.analise=a; render(a); F.evento('ferramenta_analise',{ferramenta:FERRAMENTA,linhas:a.resumo.itens}); if(window.fbq) fbq('trackCustom','FerramentaAnalise',{ferramenta:FERRAMENTA}); })
    .catch(function(e){ erro(e.status===429 ? 'Muitas análises seguidas. Aguarde um minuto e tente de novo.' : (e.message||'Não foi possível analisar agora.')); })
    .then(function(){ btn.disabled=false; btn.textContent='Analisar meus fornecedores'; });
});

function kpi(cont, rot, val, sub, cls){ var b=el('div',null,'box'+(cls?' '+cls:'')); b.appendChild(el('small',rot)); b.appendChild(el('strong',val)); if(sub) b.appendChild(el('em',sub)); cont.appendChild(b); }
function tabela(cab, linhas, numCols, classe){
  var w=el('div',null,'tbl'), t=el('table'), h=el('tr');
  cab.forEach(function(x,i){ var th=el('th',x); if(numCols.indexOf(i)>-1) th.className='n'; h.appendChild(th); }); t.appendChild(h);
  linhas.forEach(function(l){ var tr=el('tr'); if(classe) { var c=classe(l); if(c) tr.className=c; } l.cel.forEach(function(x,i){ var td=el('td'); if(x instanceof Node) td.appendChild(x); else td.textContent=x; if(numCols.indexOf(i)>-1) td.className='n'; tr.appendChild(td); }); t.appendChild(tr); });
  w.appendChild(t); return w;
}

function render(a){
  var res=$('res'), r=a.resumo, toma=a.compradorTomaCredito; res.hidden=false; res.textContent='';
  res.appendChild(el('h2','Resultado da análise'));
  var lead=el('p',null,'lead');
  var simples = r.gastoPorRegime.simples + r.gastoPorRegime.mei;
  if(!toma){
    lead.textContent='Como sua empresa não toma crédito de CBS e IBS, o regime do fornecedor não muda o custo dos tributos para você. Abaixo estão os tributos estimados sobre as suas compras em 2027.';
  } else if(r.creditoPerdido>0){
    lead.appendChild(document.createTextNode('Em 2027, sua empresa recupera '+F.brl0(r.creditoRecuperavel)+' de crédito de CBS e IBS sobre '+F.brl0(r.gastoCalculado)+' em compras. Os fornecedores do Simples Nacional e MEI ('+F.pct(r.participacaoSimplesOuMei,1)+' do valor) geram '));
    lead.appendChild(el('b',F.brl0(r.creditoPerdido)+' a menos de crédito'));
    lead.appendChild(document.createTextNode(' do que o mesmo valor pago a fornecedores do regime regular.'));
  } else {
    lead.textContent='Em 2027, sua empresa recupera '+F.brl0(r.creditoRecuperavel)+' de crédito de CBS e IBS sobre '+F.brl0(r.gastoCalculado)+' em compras. Nenhum fornecedor da lista foi informado como Simples Nacional ou MEI.';
  }
  res.appendChild(lead);
  var k=el('div',null,'kpis');
  kpi(k,'Valor analisado',F.brl0(r.gastoCalculado), r.itensCalculados.toLocaleString('pt-BR')+' de '+r.itens.toLocaleString('pt-BR')+' linhas calculadas');
  kpi(k, toma?'Crédito recuperável':'Tributos estimados', F.brl0(toma?r.creditoRecuperavel:r.tributos), 'CBS e IBS em 2027', 'big');
  kpi(k,'Crédito perdido com Simples e MEI',F.brl0(r.creditoPerdido), r.fornecedoresSimplesOuMei+' fornecedor(es), '+F.pct(r.participacaoSimplesOuMei,1)+' do valor', r.creditoPerdido>0?'alert':'');
  kpi(k,'Itens com possível redução',String(r.itensComPossivelReducao), r.itensComPossivelReducao? F.brl0(r.gastoComPossivelReducao)+' em compras':'nenhum encontrado');
  res.appendChild(k);
  if(toma && r.fornecedoresSemRegime){
    res.appendChild(el('div',r.fornecedoresSemRegime+' fornecedor(es), com '+F.brl0(r.gastoPorRegime.nao_sei)+' em compras, estão sem regime informado e foram calculados como regime regular. Se forem do Simples Nacional, o crédito perdido sobe até '+F.brl0(r.perdidoSeNaoInformadosForemSimples)+'. Vale confirmar o regime deles.','info warn'));
  }

  // Fornecedores
  var fs=a.fornecedores.filter(function(f){ return f.creditoPerdido>0 || f.perdidoSeSimples>0; });
  var lista = (fs.length? fs : a.fornecedores).slice(0,15);
  var h3=el('h3', fs.length? 'Fornecedores que mais pesam no custo':'Maiores fornecedores'); h3.style.marginTop='22px'; res.appendChild(h3);
  if(toma && fs.length) res.appendChild(el('p','"Crédito perdido" é quanto sua empresa recuperaria a mais se pagasse o mesmo valor a um fornecedor do regime regular. "Desconto para empatar" é a redução de preço que deixaria o custo líquido igual.','muted'));
  res.appendChild(tabela(['Fornecedor','Regime','Valor pago','Crédito recuperável','Crédito perdido','Desconto para empatar'],
    lista.map(function(f){ return {f:f, cel:[f.nome, F.tagRegime(f.regime), F.brl(f.gasto), F.brl(f.credito), f.creditoPerdido? F.brl(f.creditoPerdido) : (f.perdidoSeSimples? 'até '+F.brl(f.perdidoSeSimples)+' se for do Simples':'—'), f.descontoEmpate? F.pct(f.descontoEmpate,1):'—']}; }),
    [2,3,4,5], function(l){ return l.f.creditoPerdido>0?'lose':''; }));
  if(a.fornecedores.length>lista.length) res.appendChild(el('p','Mostrando '+lista.length+' de '+a.fornecedores.length+' fornecedores. O relatório completo traz todos.','muted'));

  // Possível redução
  var red=a.itens.filter(function(i){ return i.possivelReducao; });
  if(red.length){
    var h=el('h3','Itens que podem ter alíquota reduzida'); h.style.marginTop='22px'; res.appendChild(h);
    res.appendChild(el('p','No cadastro oficial da Receita, estes códigos estão ligados a regimes com redução de CBS e IBS. O cálculo acima usou a regra geral; se a sua compra se enquadrar, o tributo e o crédito são menores. Confirme com o fornecedor e o contador.','muted'));
    res.appendChild(tabela(['Linha','Item','Fornecedor','Valor','Possível enquadramento'],
      red.slice(0,10).map(function(i){ var p=i.possivelReducao[0]; return {cel:[String(i.linha), (i.descricao? i.descricao+' · ':'')+i.codigo, i.fornecedor, F.brl(i.valor), p.descricao+' (cClassTrib '+p.cClassTrib+', redução de '+p.reducaoCbs+'%)']}; }), [3]));
  }

  // Linhas não calculadas
  var errs=a.itens.filter(function(i){ return i.estado!=='ok'; });
  if(errs.length){
    var d=el('details'); d.appendChild(el('summary',errs.length+' linha(s) não calculada(s)'));
    d.appendChild(tabela(['Linha','Fornecedor','Código','Motivo'], errs.slice(0,50).map(function(i){ return {cel:[String(i.linha), i.fornecedor, i.codigo||'—', i.erro]}; }), []));
    res.appendChild(d);
  }
  estado.premissasAnalise = F.linhasPremissas(a.premissas, [['Destino', a.uf||''], ['Comprador toma crédito', a.compradorTomaCredito===false?'Não':'Sim'], F.linhaMotor(a.motor)]);
  F.blocoPremissas(res, estado.premissasAnalise);
  renderProjecao(res, a);
  var pr=el('button','Imprimir ou salvar em PDF','btn sec noprint'); pr.type='button'; pr.style.maxWidth='280px'; pr.addEventListener('click',function(){ window.print(); }); res.appendChild(pr);

  if(estado.total>LIMITE) res.appendChild(el('div','Analisamos as '+LIMITE+' primeiras de '+estado.total.toLocaleString('pt-BR')+' linhas. Para analisar o arquivo inteiro, deixe seu e-mail abaixo e mande o arquivo para comercial@optarisbrasil.com: nossa equipe processa e devolve o resultado.','info warn'));
  F.captura(res, { ferramenta:FERRAMENTA, titulo:'Baixe o relatório completo', botao:'Baixar o relatório (Excel)',
    texto:'Todos os fornecedores e todas as linhas, com crédito recuperável, crédito perdido e desconto para empatar, e a projeção do custo líquido de 2026 a 2033 no cenário escolhido, prontos para abrir no Excel e levar à negociação e à área tributária.',
    resumo:function(){ return FERRAMENTA+': '+r.itens+' linhas'+(estado.total>LIMITE?' (arquivo com '+estado.total+')':'')+', '+r.fornecedores+' fornecedores, '+F.brl0(r.gastoCalculado)+' analisados; crédito recuperável '+F.brl0(r.creditoRecuperavel)+'; crédito perdido com Simples/MEI '+F.brl0(r.creditoPerdido)+' ('+F.pct(r.participacaoSimplesOuMei,1)+' do valor). Destino '+a.uf+'.'; },
    depois:baixar });
  F.cta(res,'O regime de cada fornecedor no cadastro, o custo real em cada cotação','No Vendor Management, a homologação guarda o regime tributário do fornecedor e o mapa de propostas compara cotações pelo custo depois do crédito, com critérios de peso, rodadas e compra dividida.', FERRAMENTA);
  res.scrollIntoView({behavior:'smooth',block:'start'});
}

function baixar(){
  var a=estado.analise; if(!a) return;
  var d=new Date().toISOString().slice(0,10);
  F.baixarCSV('fornecedores-na-reforma-'+d+'-fornecedores.csv', [['Fornecedor','CNPJ','Regime','Valor pago (R$)','Crédito recuperável (R$)','Crédito perdido (R$)','Desconto para empatar (%)','Crédito perdido se for do Simples (R$)','Linhas']].concat(
    a.fornecedores.map(function(f){ return [f.nome,f.cnpj,F.REGIMES[f.regime]||f.regime,f.gasto,f.credito,f.creditoPerdido,f.descontoEmpate,f.perdidoSeSimples,f.itens]; })));
  setTimeout(function(){
    F.baixarCSV('fornecedores-na-reforma-'+d+'-itens.csv', [['Linha','Fornecedor','CNPJ','Regime','NCM/NBS','Descrição','Valor pago (R$)','Alíquota efetiva CBS+IBS (%)','Tributos (R$)','Crédito (R$)','Crédito perdido (R$)','Custo líquido (R$)','Desconto para empatar (%)','Possível redução','Situação']].concat(
      a.itens.map(function(i){ var p=i.possivelReducao&&i.possivelReducao[0]; return [i.linha,i.fornecedor,i.cnpj,F.REGIMES[i.regime]||i.regime,i.codigo,i.descricao,i.valor,i.aliquotaEfetiva,i.tributos,i.credito,i.creditoPerdido,i.custoLiquido,i.descontoEmpate,p? p.descricao+' (cClassTrib '+p.cClassTrib+', -'+p.reducaoCbs+'%)':'', i.estado==='ok'?'Calculado':i.erro]; })));
  }, 400);
  var pj=estado.projecao; if(!pj) return;
  setTimeout(function(){
    var anos=pj.r.anos.map(function(x){ return String(x.ano); });
    var linhas=[['Projeção do custo líquido 2026-2033 — cenário: '+pj.nomeCenario],[],['Total']. concat(anos)];
    linhas.push(['Preço pago (R$)'].concat(pj.r.anos.map(function(x){ return x.pago; })));
    linhas.push(['Créditos (R$)'].concat(pj.r.anos.map(function(x){ return x.credito; })));
    linhas.push(['Custo líquido (R$)'].concat(pj.r.anos.map(function(x){ return x.liquido; })));
    linhas.push(['Variação sobre 2026 (%)'].concat(pj.r.anos.map(function(x){ return x.variacao; })));
    linhas.push([]); linhas.push(['Tabela de alíquotas do cenário'].concat(anos));
    linhas.push(['ICMS e ISS (% do atual)'].concat(pj.cfg.anos.map(function(x){ return x.fracao; })));
    linhas.push(['CBS (%)'].concat(pj.cfg.anos.map(function(x){ return x.cbs; })));
    linhas.push(['IBS (%)'].concat(pj.cfg.anos.map(function(x){ return x.ibs; })));
    linhas.push([]); linhas.push(['Custo líquido por fornecedor (R$)','Regime','UF'].concat(anos).concat(['Variação 2026-2033 (%)']));
    pj.r.fornecedores.forEach(function(f){ linhas.push([f.nome, F.REGIMES[f.regime]||f.regime, f.uf].concat(f.liquido).concat([f.variacao])); });
    F.baixarCSV('fornecedores-na-reforma-'+d+'-projecao-2026-2033.csv', linhas);
  }, 800);
}

// ---- Projeção do custo líquido de 2026 a 2033 (06/12/2026)
// Para o comprador planejar: cenários de alíquota editáveis ano a ano, ICMS interestadual pela UF do fornecedor,
// regime do fornecedor e incentivos de ICMS. A conta roda no navegador (projecao.js) sobre a alíquota efetiva de
// cada item devolvida pelo motor da Receita; mudar uma premissa recalcula na hora, sem nova consulta.
var P = window.Projecao;
var NOME_GRUPO = { bensMesmoEstado:'Produtos de fornecedores do seu estado (regime regular)', bensOutroEstado:'Produtos de fornecedores de outros estados (regime regular)', servicos:'Serviços (regime regular)', simples:'Fornecedores do Simples Nacional e MEI' };

function campoNum(id, rot, val, dica){
  var w=el('div'), l=el('label',rot); l.htmlFor=id; var i=document.createElement('input'); i.id=id; i.inputMode='decimal'; i.value=String(val).replace('.',','); w.appendChild(l); w.appendChild(i);
  if(dica){ var h=el('div',dica,'hint'); h.style.marginTop='4px'; w.appendChild(h); }
  return w;
}
function seg(nome, rot, opcoes){
  var w=el('div'); var lb=el('div',rot,'lbl'); lb.id=nome+'Lbl'; w.appendChild(lb);
  var g=el('div',null,'seg'); g.setAttribute('role','radiogroup'); g.setAttribute('aria-labelledby',lb.id);
  opcoes.forEach(function(o,i){ var l=el('label'), r=document.createElement('input'); r.type='radio'; r.name=nome; r.value=o[0]; if(i===0) r.checked=true; l.appendChild(r); l.appendChild(document.createTextNode(' '+o[1])); g.appendChild(l); });
  w.appendChild(g); return w;
}
function radio(nome){ var r=document.querySelector('input[name='+nome+']:checked'); return r? r.value==='1' : true; }
function sinal(v, fmt){ return (v>0?'+':v<0?'−':'')+fmt(Math.abs(v)); }

function renderProjecao(res, a){
  if(!P){ return; }
  var box=el('div',null,'proj'); box.id='proj'; box.style.marginTop='34px';
  var h=el('h3','Projeção do custo líquido, 2026 a 2033'); box.appendChild(h);
  box.appendChild(el('p','Quanto as compras desta lista vão custar para a sua empresa em cada ano da transição, depois dos créditos. Escolha um cenário, ajuste as alíquotas ano a ano e as premissas, e leve o resultado para a área tributária.','muted'));

  var semUF = estado.itens.slice(0,LIMITE).filter(function(i){ return !/^[A-Z]{2}$/.test(i.uf||''); }).length;
  if(semUF) box.appendChild(el('div', semUF+' linha(s) sem a UF do fornecedor: foram tratadas como compras dentro do seu estado. Para ver o efeito do ICMS interestadual e dos incentivos, inclua a coluna "UF do fornecedor" na planilha.','info warn'));

  var ctr=el('div',null,'row');
  var wc=el('div'), lc=el('label','Cenário de alíquotas'); lc.htmlFor='pjCen'; var sc=document.createElement('select'); sc.id='pjCen';
  Object.keys(P.CENARIOS).forEach(function(k){ sc.appendChild(new Option(P.CENARIOS[k].nome, k)); });
  wc.appendChild(lc); wc.appendChild(sc); ctr.appendChild(wc);
  ctr.appendChild(campoNum('pjIcms','ICMS interno do seu estado (%)', 18, 'Alíquota modal da UF de destino ('+a.uf+'). Interestadual: 7% ou 12%, pela regra da origem.'));
  box.appendChild(ctr);

  // Tabela ano a ano (editável)
  var dt=el('details'); dt.appendChild(el('summary','Alíquotas ano a ano (editáveis)'));
  dt.appendChild(el('p','Preenchidas pelo cenário. ICMS e ISS caem para 90%, 80%, 70% e 60% de 2029 a 2032 e acabam em 2033 (LC 214/2025); o IBS ocupa esse espaço. A CBS de 2027 e 2028 vem das premissas de 2027 acima; de 2029 a 2032 ela vai, em linha reta, até a de 2033. Mude qualquer célula para simular.','muted'));
  var tw=el('div',null,'tbl'), tt=el('table'), th=el('tr'); ['Ano','ICMS e ISS (% do atual)','CBS (%)','IBS (%)'].forEach(function(x,i){ var c=el('th',x); if(i) c.className='n'; th.appendChild(c); }); tt.appendChild(th);
  P.ANOS.forEach(function(ano){ var tr=el('tr'); tr.appendChild(el('td',String(ano)));
    ['fracao','cbs','ibs'].forEach(function(k){ var td=el('td'); td.className='n'; var i=document.createElement('input'); i.id='pj_'+k+'_'+ano; i.inputMode='decimal'; i.setAttribute('aria-label',k.toUpperCase()+' '+ano); i.style.maxWidth='90px'; i.style.textAlign='right'; if(ano===2026 && k!=='fracao'){ i.disabled=true; i.title='Em 2026 a CBS e o IBS de teste são compensados com PIS/Cofins: não mudam o custo.'; } td.appendChild(i); tr.appendChild(td); });
    tt.appendChild(tr); });
  tw.appendChild(tt); dt.appendChild(tw);
  var rest=el('button','Voltar aos valores do cenário','link'); rest.type='button'; dt.appendChild(rest);
  box.appendChild(dt);

  // Premissas da compra
  var dp=el('details'); dp.appendChild(el('summary','Premissas da projeção (editáveis)'));
  dp.appendChild(seg('pjCi','Sua empresa toma crédito de ICMS nessas compras?', [['1','Sim (insumo ou revenda)'],['0','Não (uso e consumo)']]));
  dp.appendChild(seg('pjCp','Sua empresa toma crédito de PIS/Cofins hoje?', [['1','Sim (Lucro Real)'],['0','Não (Lucro Presumido)']]));
  var r1=el('div',null,'row3'); r1.style.marginTop='13px';
  r1.appendChild(campoNum('pjIss','ISS dos serviços (%)', 5));
  r1.appendChild(campoNum('pjPis','PIS/Cofins nos preços do regime regular (%)', 9.25, 'Linhas com "Lucro Presumido" usam 3,65%.'));
  r1.appendChild(campoNum('pjBen','Incentivo de ICMS de fornecedores de outro estado (% do ICMS)', 0, 'Parte do ICMS que eles deixam de pagar hoje. A perda entra em 2033.'));
  dp.appendChild(r1);
  var r2=el('div',null,'row3');
  r2.appendChild(campoNum('pjSicms','Crédito de ICMS nas compras do Simples (% do valor)', 0));
  r2.appendChild(campoNum('pjSibs','Parcela de IBS no Simples em 2033 (% do valor)', 2, 'Estimativa; cresce com a transição.'));
  dp.appendChild(r2);
  box.appendChild(dp);

  var out=el('div'); out.id='pjOut'; box.appendChild(out);
  res.appendChild(box);

  var entrada={}; estado.itens.forEach(function(i){ entrada[i.linha]=i; });
  var nominal = (a.premissas.cbs||0)+(a.premissas.ibsUF||0)+(a.premissas.ibsMun||0);
  function preencher(){ P.anosDoCenario(sc.value, a.premissas).forEach(function(y){ ['fracao','cbs','ibs'].forEach(function(k){ $('pj_'+k+'_'+y.ano).value=String(y[k]).replace('.',','); }); }); }
  var tm=null, eventoEnviado=false;
  function calcular(){
    var erro=null;
    function n(id){ var v=F.num($(id).value); if(!(v>=0) || v>100){ erro='Revise as premissas da projeção: valor inválido.'; return 0; } return v; }
    var anos=P.ANOS.map(function(ano){ return { ano:ano, fracao:n('pj_fracao_'+ano), cbs: ano===2026?0:n('pj_cbs_'+ano), ibs: ano===2026?0:n('pj_ibs_'+ano) }; });
    var cfg={ ufDestino:a.uf, tomaCredito:a.compradorTomaCredito!==false, creditoIcms: a.compradorTomaCredito!==false && radio('pjCi'), creditoPisCofins: a.compradorTomaCredito!==false && radio('pjCp'),
      icmsInterno:n('pjIcms'), iss:n('pjIss'), pisCofins:n('pjPis'), beneficioIcms:n('pjBen'), simplesIcms:n('pjSicms'), simplesIbs:n('pjSibs'),
      simplesBens:a.premissas.simplesBens, simplesServicos:a.premissas.simplesServicos, mei:a.premissas.mei, nominal2027:nominal, anos:anos };
    out.textContent='';
    if(erro){ out.appendChild(el('div',erro,'info err')); return; }
    var itens=a.itens.map(function(i){ var e=entrada[i.linha]||{}; return { linha:i.linha, fornecedor:i.fornecedor, regime:i.regime, regimeTexto:e.regime||'', tipo:i.tipo, valor:i.valor, ufFornecedor:/^[A-Z]{2}$/.test(e.uf||'')?e.uf:'', aliquotaEfetiva:i.aliquotaEfetiva, estado:i.estado }; });
    var r=P.projetar(itens, cfg);
    estado.projecao={ r:r, cfg:cfg, nomeCenario:P.CENARIOS[sc.value].nome };
    desenhar(out, r, cfg, P.CENARIOS[sc.value]);
    if(!eventoEnviado){ eventoEnviado=true; F.evento('ferramenta_projecao',{ferramenta:FERRAMENTA}); }
  }
  function agendar(){ clearTimeout(tm); tm=setTimeout(calcular, 250); }
  sc.addEventListener('change', function(){ preencher(); calcular(); F.evento('ferramenta_projecao_cenario',{ferramenta:FERRAMENTA,cenario:sc.value}); });
  rest.addEventListener('click', function(){ preencher(); calcular(); });
  box.addEventListener('input', function(e){ if(e.target.tagName==='INPUT') agendar(); });
  box.addEventListener('change', function(e){ if(e.target.type==='radio') calcular(); });
  preencher(); calcular();
}

function grafico(r){
  // Barras da variação do custo líquido sobre 2026, com sinal (positivo = custa mais).
  var W=680, H=178, m={t:21,r:13,b:34,l:13}, n=r.anos.length, bw=(W-m.l-m.r)/n;
  var vals=r.anos.map(function(x){ return x.liquido - r.anos[0].liquido; });
  var pos=Math.max.apply(null, vals.concat([0])), neg=-Math.min.apply(null, vals.concat([0]));
  if(pos+neg<=0) pos=1;
  var alt=H-m.t-m.b-(pos>0&&neg>0?13:0), esc=alt/(pos+neg), y0=m.t+pos*esc+(pos>0&&neg>0?6:0);
  var NS='http://www.w3.org/2000/svg';
  function nd(tag, at, txt){ var e=document.createElementNS(NS,tag); Object.keys(at).forEach(function(k){ e.setAttribute(k, at[k]); }); if(txt!=null) e.textContent=txt; return e; }
  var svg=nd('svg',{viewBox:'0 0 '+W+' '+H, width:'100%', role:'img', 'aria-label':'Variação do custo líquido sobre 2026, por ano'}); svg.style.maxWidth='680px'; svg.style.display='block';
  svg.appendChild(nd('line',{x1:m.l, x2:W-m.r, y1:y0, y2:y0, stroke:'#9aa7b6', 'stroke-width':1}));
  vals.forEach(function(v,i){
    var x=m.l+i*bw+bw*0.19, w=bw*0.62, hh=Math.abs(v)*esc, y=v>=0? y0-hh : y0;
    svg.appendChild(nd('rect',{x:x, y:y, width:w, height:Math.max(hh, v?1:0), rx:3, fill: v>0?'#c2410c':'#0496ff'}));
    var pct=r.anos[i].variacao;
    if(i>0) svg.appendChild(nd('text',{x:x+w/2, y: v>=0? y-5 : y+hh+13, 'text-anchor':'middle', 'font-size':12, fill:'#02132d', 'font-family':'Roboto,sans-serif'}, (pct>0?'+':pct<0?'−':'')+Math.abs(pct).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%'));
    svg.appendChild(nd('text',{x:x+w/2, y:H-13, 'text-anchor':'middle', 'font-size':12, fill:'#5b6675', 'font-family':'Roboto,sans-serif'}, String(r.anos[i].ano)));
  });
  var w=el('div'); w.style.margin='13px 0 8px'; w.appendChild(svg);
  w.appendChild(el('p','Variação do custo líquido sobre 2026. Laranja: custa mais; azul: custa menos.','muted'));
  return w;
}

function a_presumido(){ return estado.itens.slice(0,LIMITE).filter(function(i){ return /presumido/i.test(i.regime||''); }).length; }
function desenhar(out, r, cfg, cen){
  var A=r.anos, L0=A[0].liquido, L1=A[1].liquido, L7=A[A.length-1].liquido;
  if(!r.usados){ out.appendChild(el('div','Nenhuma linha calculada para projetar.','info err')); return; }
  var lead=el('p',null,'lead');
  lead.appendChild(document.createTextNode('No cenário "'+cen.nome+'", o custo líquido destas compras sai de '+F.brl0(L0)+' em 2026 para '+F.brl0(L1)+' em 2027 ('+sinal(A[1].variacao,function(v){ return F.pct(v,1); })+') e '));
  lead.appendChild(el('b',F.brl0(L7)+' em 2033 ('+sinal(A[A.length-1].variacao,function(v){ return F.pct(v,1); })+')'));
  lead.appendChild(document.createTextNode(', com os mesmos volumes e a receita dos fornecedores preservada.'));
  out.appendChild(lead);
  // Para quem toma crédito integral, a alíquota muda o desembolso (o crédito volta depois), não o custo líquido.
  if(cfg.tomaCredito){
    out.appendChild(el('p','O preço pago, antes dos créditos, vai de '+F.brl0(A[0].pago)+' em 2026 para '+F.brl0(A[A.length-1].pago)+' em 2033: é o desembolso, que pesa no caixa até o crédito ser usado. Nas compras do regime regular com crédito integral, o cenário de alíquota muda esse desembolso, não o custo líquido; o custo muda onde o crédito é parcial ou não existe (Simples, ICMS e ISS sem crédito, incentivos).','muted'));
  }
  // O que mais pesa: grupos com mudança relevante
  var motivos=r.grupos.filter(function(g){ return Math.abs(g.delta)>=Math.max(1, L0*0.002) || Math.abs(g.liquido[1]-g.liquido[0])>=Math.max(1,L0*0.002); })
    .sort(function(x,y){ return Math.abs(y.delta)-Math.abs(x.delta); });
  if(motivos.length){
    var ul=el('ul'); ul.style.margin='8px 0 13px';
    motivos.forEach(function(g){
      var d27=g.liquido[1]-g.liquido[0], txt;
      if(g.grupo==='simples') txt='Simples e MEI: '+sinal(d27,F.brl0)+' já em 2027, porque o crédito de PIS/Cofins de hoje (9,25%) dá lugar ao crédito pequeno do Simples. Em 2033: '+sinal(g.delta,F.brl0)+'.';
      else if(g.grupo==='servicos') txt='Serviços: '+sinal(g.delta,F.brl0)+' até 2033, com o fim do ISS, que hoje não gera crédito, e a CBS e o IBS creditáveis.';
      else if(g.grupo==='bensOutroEstado') txt='Produtos de outros estados: '+sinal(g.delta,F.brl0)+' até 2033'+(cfg.beneficioIcms>0?', incluindo a perda do incentivo de ICMS em 2033':'')+(cfg.creditoIcms?'':', com o DIFAL deixando de existir junto com o ICMS')+'.';
      else txt='Produtos do seu estado: '+sinal(g.delta,F.brl0)+' até 2033.';
      if(g.grupo!=='simples' && Math.abs(d27)>=Math.max(1,L0*0.002)) txt+=' Em 2027: '+sinal(d27,F.brl0)+', com a troca do PIS/Cofins pela CBS.';
      ul.appendChild(el('li',txt));
    });
    out.appendChild(ul);
  }
  var presumido=a_presumido();
  if(presumido && cfg.creditoPisCofins) out.appendChild(el('div',presumido+' linha(s) de fornecedores do Lucro Presumido: hoje eles embutem 3,65% de PIS/Cofins no preço, mas sua empresa toma 9,25% de crédito. Com a CBS, o crédito passa a ser só o tributo cobrado, e o custo líquido dessas compras sobe a partir de 2027. Vale incluir isso na negociação.','info warn'));
  out.appendChild(grafico(r));
  var tbl=tabela(['Ano','Preço pago','Créditos','Custo líquido','Sobre 2026'], A.map(function(x){ return {cel:[String(x.ano), F.brl0(x.pago), F.brl0(x.credito), F.brl0(x.liquido), x.ano===2026?'—':(x.variacao>0?'+':'')+F.pct(x.variacao,1)]}; }), [1,2,3,4]);
  out.appendChild(tbl);

  var fs=r.fornecedores.filter(function(f){ return Math.abs(f.delta)>=1; }).slice(0,12);
  if(fs.length){
    var h=el('h3','Fornecedores que mais mudam até 2033'); h.style.marginTop='21px'; out.appendChild(h);
    out.appendChild(tabela(['Fornecedor','Regime','UF','Custo líquido 2026','2027','2033','Variação'],
      fs.map(function(f){ return {f:f, cel:[f.nome, F.tagRegime(f.regime), f.uf, F.brl0(f.liquido[0]), F.brl0(f.liquido[1]), F.brl0(f.liquido[f.liquido.length-1]), (f.variacao>0?'+':'')+F.pct(f.variacao,1)]}; }),
      [3,4,5,6], function(l){ return l.f.variacao>0.05?'lose':''; }));
  }
  if(r.ufs.length>1){
    var h2=el('h3','Por estado do fornecedor'); h2.style.marginTop='21px'; out.appendChild(h2);
    out.appendChild(tabela(['UF','Custo líquido 2026','2029','2032','2033','Variação 2026–2033'],
      r.ufs.map(function(u){ return {cel:[u.uf+(u.uf===cfg.ufDestino?' (seu estado)':''), F.brl0(u.liquido[0]), F.brl0(u.liquido[3]), F.brl0(u.liquido[6]), F.brl0(u.liquido[7]), (u.variacao>0?'+':'')+F.pct(u.variacao,1)]}; }), [1,2,3,4,5]));
  }
  // Premissas e aviso: as da análise e as da projeção vão juntas para os arquivos exportados
  var lp=[['Cenário', cen.nome], ['Alíquotas ano a ano (ICMS/ISS % do atual · CBS · IBS)', cfg.anos.map(function(y){ return y.ano+': '+y.fracao+'% · '+(y.ano===2026?'—':String(y.cbs).replace('.',',')+'% · '+String(y.ibs).replace('.',',')+'%'); }).join('; ')],
    ['ICMS interno do destino', F.pct(cfg.icmsInterno,1)+' (interestadual 7% ou 12% pela origem)'], ['ISS dos serviços', F.pct(cfg.iss,1)], ['PIS/Cofins nos preços do regime regular', F.pct(cfg.pisCofins,2)+' (3,65% nas linhas do Lucro Presumido)'],
    ['Crédito de ICMS', cfg.creditoIcms?'Sim':'Não (com DIFAL nas compras de outro estado)'], ['Crédito de PIS/Cofins em 2026', cfg.creditoPisCofins?'Sim, 9,25%':'Não'], ['Incentivo de ICMS de fornecedores de outro estado', cfg.beneficioIcms>0? F.pct(cfg.beneficioIcms,0)+' do ICMS, perdido em 2033':'não considerado'],
    ['Simples Nacional', 'preço mantido; crédito de ICMS '+F.pct(cfg.simplesIcms,1)+'; parcela de IBS em 2033 '+F.pct(cfg.simplesIbs,1)],
    ['Linhas na projeção', r.usados+(r.ignorados?' ('+r.ignorados+' sem cálculo, fora da projeção)':'')]];
  var fonte=cen.fonte+' Fornecedores do regime regular mantêm a receita líquida e repassam ao preço só a troca de tributos; fornecedores do Simples mantêm o preço. Reduções de alíquota de cada item vêm do motor da Receita. Não inclui IPI, Imposto Seletivo, importação, substituição tributária nem regimes específicos.';
  F.blocoPremissas(out, lp, fonte);
  F.metaCSV=(estado.premissasAnalise||[]).concat(lp);
}
})();
