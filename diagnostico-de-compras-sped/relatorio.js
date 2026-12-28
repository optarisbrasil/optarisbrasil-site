'use strict';
// ---- Página: leitura dos arquivos e desenho das tabelas ----
// Quadro "de onde veio": o que foi olhado, a fonte no SPED, o que o arquivo não traz e a ferramenta que completa.
const VER=document.getElementById('arquivos')?'../#quero-ver':'#quero-ver', IA=' <span class="ia" title="Usa inteligência artificial">IA</span>';
const olhar=(a,b,c,acao)=>'<div class="olhar"><p><b>O que olhamos</b>'+a+'</p><p><b>De onde veio</b>'+b+'</p><p><b>O que o SPED não traz</b>'+c+'</p>'+(acao?'<div class="acao">'+acao+'</div>':'')+'</div>';
// Faixas: conclusão (tirada do SPED) e além do SPED (outra fonte, IA ou o Vendor).
const faixa=id=>'<div class="faixa" id="fx-'+id+'"></div>';
const alem=(selo,titulo,texto,acao)=>'<div class="alem"><span class="selo">'+selo+'</span><div><b>'+titulo+'</b><p>'+texto+'</p></div><div class="acao">'+acao+'</div></div>';
const LEVA=' <small>Os dados passam por dentro do seu navegador. A ferramenta só os envia quando você pede a análise. É grátis, com um cadastro.</small>';
document.getElementById('relatorio').innerHTML=`<div class="top3">
  <div id="origem"></div>
  <div class="filtros">
    <label for="liquido"><input type="checkbox" id="liquido"> Preço líquido de ICMS, PIS e COFINS</label>
    <label for="socompra"><input type="checkbox" id="socompra" checked> Só operações de compra (CFOP)</label>
    <a class="ir" href="#leitura">Ir para o relatório de inteligência</a>
  </div>
  <p class="note" id="base"></p>
  <div id="erro" role="alert"></div>
</div>
<section class="topo" id="topo" aria-label="O que mais pesa"></section>
<section class="kpis" id="kpis" aria-label="Resumo"></section>
<p class="legenda"><span><i class="l1"></i>Conclusão tirada do SPED</span><span><i class="l2"></i>Além do SPED: outra fonte, inteligência artificial ou o Vendor</span><span><i class="l3"></i>O restante é dado do próprio arquivo</span></p>


<section class="sec" id="cubo">
  <header><h2>Cubo de gasto</h2>
    <div class="ctl"><label for="dim">Linhas</label>
      <select id="dim"><option value="tipo">Tipo de item</option><option value="forn">Fornecedor</option><option value="uf">UF do fornecedor</option><option value="ncm">Capítulo da NCM</option><option value="cfop">CFOP</option><option value="item">Item</option></select>
      <button class="btn" type="button" data-copy="tCubo">Copiar tabela</button></div></header>
  ${faixa('cubo')}
  <div class="scroll"><table id="tCubo"></table></div>
  <p class="note">Gasto por mês de entrada da nota. A intensidade da cor acompanha o valor da célula. Mostra as 15 maiores linhas e soma o restante em Outros.</p>
  ${olhar('Todos os itens das notas de entrada, mês a mês, por fornecedor, tipo, NCM e estado. É a base de uma análise de gasto (spend analysis).','Notas de entrada (C100 e C170) e cadastros de fornecedores e itens (0150 e 0200).','As compras do mês em andamento. O SPED chega depois que o mês fecha.')}
</section>

<section class="sec" id="precos">
  <header><h2>Preço e PPV por item</h2>
    <div class="ctl"><button class="btn" type="button" data-copy="tPrecos">Copiar tabela</button></div></header>
  ${faixa('precos')}
  <div class="scroll"><table id="tPrecos"></table></div>
  <p class="note">PPV é a variação do preço de compra: o quanto se pagou a mais ou a menos em relação ao preço do primeiro mês em que o item aparece, multiplicado pela quantidade comprada depois. Potencial entre fornecedores é o que se economizaria comprando tudo ao preço médio do fornecedor mais barato do item; não considera prazo, qualidade nem capacidade.</p>
  ${olhar('O preço médio de cada item, mês a mês e por fornecedor.','Quantidade e valor de cada item nas notas (C170).','O preço que estava combinado em contrato ou no orçamento. Aqui a referência é o primeiro mês de compra.','<a href="/ferramentas-de-compras/calculadora-ppv/" data-leva="ppv">Comparar com o seu preço de referência na calculadora de PPV</a>')}
</section>

<section class="sec" id="abc">
  <header><h2>Curva ABC</h2>
    <div class="ctl"><button class="btn" type="button" data-copy="tAbc">Copiar tabela</button></div></header>
  ${faixa('abc')}
  ${alem('Além do SPED'+IA,'Gasto por categoria e onde consolidar fornecedores','O Raio-x do gasto lê a descrição de cada item, separa por categoria e aponta onde há fornecedores demais.','<button type="button" class="btn" data-leva="raio-x">Levar para o Raio-x do gasto</button>'+LEVA)}
  <div class="abcbar" id="abcbar"></div>
  <div class="scroll"><table id="tAbc"></table></div>
  <p class="note">Classe A reúne os itens que somam até 80% do gasto, B até 95% e C o restante.</p>
  ${olhar('Quais itens concentram o gasto.','Os mesmos itens de nota do cubo de gasto.','A categoria de compra, como embalagem, manutenção ou limpeza. A NCM é uma classificação fiscal e não responde isso.')}
</section>

<section class="sec" id="kraljic">
  <header><h2>Matriz de Kraljic</h2>
    <div class="ctl"><button class="btn" type="button" data-copy="tKr">Copiar tabela</button></div></header>
  ${faixa('kraljic')}
  ${alem('Além do SPED'+IA,'Outros fornecedores para o item de fonte única','<span id="krBusca"></span>','<button type="button" class="btn" data-leva="busca">Procurar uma segunda fonte</button>'+LEVA)}
  <p class="note">Separa os itens por peso no gasto e por risco de fornecimento, para decidir como comprar cada um. Clique em um quadro para filtrar ou em um ponto para achar o item na tabela.</p>
  <div class="quads" id="krQuads"></div>
  <div id="krFig"><svg id="krSvg" role="group" aria-label="Itens por gasto e risco de fornecimento"></svg><div id="krDica" hidden></div></div>
  <div class="scroll"><table id="tKr"></table></div>
  <p class="note">As regras são gerais e podem ser ajustadas à sua empresa. O peso no gasto é alto para os itens da classe A. O risco vai de 0 a 100 e é alto a partir de 50: até 60 pontos pela concentração no maior fornecedor (fonte única vale 60), até 25 pela alta de preço no período e até 15 por estoque baixo. O SPED mostra de quem a empresa compra, não quem mais poderia fornecer: um item com fonte única pode ter muitos fornecedores no mercado. Por isso o comprador pode corrigir o risco na última coluna. A correção se perde ao recarregar a página.</p>
  ${olhar('O peso de cada item no gasto e três sinais de risco: dependência de um fornecedor, alta de preço e estoque baixo.','Notas de entrada (C170) e inventário (H010).','Quem mais poderia fornecer o item.')}
</section>

<section class="sec" id="fornecedores">
  <header><h2>Fornecedores</h2>
    <div class="ctl"><button class="btn" type="button" data-copy="tForn">Copiar tabela</button></div></header>
  ${faixa('fornecedores')}
  ${alem('Só no Vendor','Regime e retorno tributário de cada fornecedor','No Vendor Management, a homologação guarda o regime de cada fornecedor, e as propostas são comparadas pelo custo depois do crédito.','<a class="btn" href="'+VER+'">Quero ver com os meus dados</a>')}
  <div class="scroll"><table id="tForn"></table></div>
  <p class="note">Os impostos são os valores destacados nos itens das notas de cada fornecedor. Mostram o teto do crédito, não o crédito efetivo: o que a empresa pode de fato aproveitar depende do regime dela e do fornecedor, da situação tributária de cada item e do destino da mercadoria. Material de uso e consumo, por exemplo, em regra não gera crédito de ICMS.</p>
  ${olhar('Gasto, número de notas e impostos destacados de cada fornecedor.','Cadastro (0150) e itens das notas (C170).','O regime tributário do fornecedor. Ele muda o crédito da sua empresa e o custo real da compra. Esta demonstração não confere o regime.')}
</section>

<section class="sec" id="estoque">
  <header><h2>Estoque e cobertura</h2>
    <div class="ctl"><button class="btn" type="button" data-copy="tEst">Copiar tabela</button></div></header>
  ${faixa('estoque')}
  <div class="scroll"><table id="tEst"></table></div>
  <p class="note" id="estNote"></p>
  ${olhar('Quanto há de cada item e por quantos dias ele dura no ritmo das compras.','Inventário (H005 e H010) e quantidade comprada (C170).','O consumo da produção e os pedidos que ainda vão chegar.')}
</section>

<section class="sec" id="projecao">
  <header><h2>Projeção das compras</h2>
    <div class="ctl"><label for="reaj">Reajuste esperado (%)</label><input type="number" id="reaj" value="0" min="-50" max="100" step="0.5"><button class="btn" type="button" data-copy="tProj">Copiar tabela</button></div></header>
  ${faixa('projecao')}
  <div class="scroll"><table id="tProj"></table></div>
  <p class="note" id="projNote"></p>
  ${olhar('A quantidade comprada de cada item e o último preço médio mensal pago.','Notas de entrada (C170).','O plano de produção, os contratos e o preço de mercado. A projeção repete o volume do período e não prevê alta nem queda da demanda.')}
</section>

<section class="sec" id="leitura">
  <header><h2>Relatório de inteligência</h2>
    <div class="ctl"><button class="btn" type="button" id="btnLeitura">Copiar relatório</button></div></header>
  <p id="resumoLeitura"></p>
  <ul class="achados" id="achados"></ul>
  <p class="note">Texto montado por regras fixas a partir das tabelas acima, neste navegador, sem enviar dados a lugar nenhum. Muda junto com os filtros e com o risco corrigido pelo comprador. Os valores não se somam: o mesmo item pode aparecer em mais de um ponto. Confira cada ponto antes de decidir.</p>
  ${olhar('Os quadros desta página, cruzados entre si: preço com volume, estoque com alta de preço, fornecedor único com peso no gasto.','Só do arquivo. As conclusões saem de regras fixas, sem inteligência artificial e sem consulta a outra fonte.','Preço de mercado, contratos e pedidos em aberto.')}
  ${alem('Só no Vendor','O gasto classificado a cada pedido, sem esperar o mês fechar','No Vendor Management, cada pedido já nasce classificado e o gasto por categoria e fornecedor fica atualizado.','<a class="btn" href="'+VER+'">Quero ver com os meus dados</a>')}
</section>
<section class="sec">
  <h2>O que esta leitura cobre</h2>
  <p class="note">Usa os registros 0000, 0150, 0200, C100 e C170 (itens das notas de entrada) e H005 e H010 (inventário) da EFD ICMS/IPI. Prazo de entrega e pontualidade do fornecedor não aparecem aqui, porque dependem do pedido de compra, que o SPED não traz. Notas canceladas, denegadas e complementares ficam de fora. O IPI não entra no valor do item. Esta página não consulta nenhuma fonte fora do arquivo.</p>
</section>`;
const $=id=>document.getElementById(id);
const fR=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const fP=n=>n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:n<10?4:2});
const fN=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:0});
const fPct=n=>(n>0?'+':'')+(n*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mesBR=m=>m.slice(5)+'/'+m.slice(2,4);
const dataBR=d=>d?d.slice(0,2)+'/'+d.slice(2,4)+'/'+d.slice(4):'';
const docBR=c=>c.length===14?c.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,'$1.$2.$3/$4-$5'):c.length===11?c.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,'$1.$2.$3-$4'):c;
let dados=null, exemplo=true;

function spark(serie){
  if(serie.length<2) return '';
  const w=96,h=24,ps=serie.map(s=>s.p),mn=Math.min(...ps),mx=Math.max(...ps),r=mx-mn||1;
  const pt=serie.map((s,i)=>[(i/(serie.length-1))*(w-6)+3,h-3-((s.p-mn)/r)*(h-6)]);
  const up=ps[ps.length-1]>ps[0];
  return '<svg class="sp" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Preço mensal"><polyline fill="none" stroke="var('+(up?'--crit':'--good')+')" stroke-width="1.5" points="'+pt.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'"/><circle cx="'+pt[pt.length-1][0].toFixed(1)+'" cy="'+pt[pt.length-1][1].toFixed(1)+'" r="2.5" fill="var('+(up?'--crit':'--good')+')"/></svg>';
}

function desenhar(){
  const an=analisar(dados,{liquido:$('liquido').checked,soCompra:$('socompra').checked});
  const e=dados.empresa||{};
  $('origem').innerHTML=(exemplo?'<span class="tag warn">Exemplo fictício</span>':'<span class="tag">Seu arquivo</span>')+'<span>'+esc(e.nome||'Empresa não identificada')+'</span><span class="muted">'+dataBR(e.dtIni)+' a '+dataBR(e.dtFin)+' · '+dados.arquivos+' arquivo(s)</span>';
  $('base').textContent=($('liquido').checked?'Valores dos itens sem o ICMS, o PIS e a COFINS destacados nas notas.':'Valores dos itens com ICMS, PIS e COFINS inclusos.')+' IPI, ICMS-ST e frete ficam de fora. Ao comparar com um orçamento, veja se ele está com ou sem impostos: o que interessa é o valor total pago.';
  if(!an.linhas.length){ $('erro').textContent='Nenhum item de nota de entrada foi encontrado com os filtros atuais. Confira se o arquivo é da EFD ICMS/IPI e se traz o registro C170, ou desmarque o filtro de CFOP.'; }
  const k=[['Gasto analisado',fR(an.total),an.meses.length+' meses',''],
    ['Fornecedores',fN(an.forn.length),an.forn[0]?'Maior: '+fPct(an.forn[0].part).replace('+','')+' do gasto':'',''],
    ['Itens comprados',fN(an.itens.length),fN(an.notas)+' notas de entrada',''],
    ['PPV no período',fR(an.ppv),an.total?fPct(an.ppv/an.total)+' do gasto':'',an.ppv>0?'bad':'ok'],
    ['Potencial entre fornecedores',fR(an.pot),'Itens com mais de um fornecedor',''],
    ['Impostos destacados',fR(an.impostos),an.bruto?fPct(an.impostos/an.bruto).replace('+','')+' do valor comprado':'',''],
    ['Estoque no inventário',an.vlEstoque?fR(an.vlEstoque):'Sem inventário',an.dtInv?'Em '+dataBR(an.dtInv):'Bloco H ausente','']];
  $('kpis').innerHTML=k.map(x=>'<div class="kpi '+x[3]+'"><span>'+x[0]+'</span><b>'+x[1]+'</b><small class="muted">'+x[2]+'</small></div>').join('');

  // Cubo
  const rows=cubo(dados,an,$('dim').value,15); const mx=Math.max(1,...rows.flatMap(r=>an.meses.map(m=>r.mes[m]||0)));
  $('tCubo').innerHTML='<thead><tr><th>'+esc($('dim').selectedOptions[0].textContent)+'</th>'+an.meses.map(m=>'<th class="num">'+mesBR(m)+'</th>').join('')+'<th class="num">Total</th><th class="num">%</th></tr></thead><tbody>'+
    rows.map(r=>'<tr><td class="t">'+esc(r.nome)+'</td>'+an.meses.map(m=>{const v=r.mes[m]||0;return '<td class="num" style="background:color-mix(in srgb,var(--accent) '+Math.round(v/mx*38)+'%,transparent)">'+(v?fN(v):'')+'</td>';}).join('')+'<td class="num"><b>'+fN(r.tot)+'</b></td><td class="num">'+(an.total?(r.tot/an.total*100).toFixed(1).replace('.',','):'0')+'</td></tr>').join('')+
    '<tr class="tot"><td>Total</td>'+an.meses.map(m=>'<td class="num">'+fN(rows.reduce((s,r)=>s+(r.mes[m]||0),0))+'</td>').join('')+'<td class="num">'+fN(an.total)+'</td><td class="num">100</td></tr></tbody>';

  // Preço e PPV
  const pr=[...an.itens].sort((a,b)=>Math.abs(b.ppv)+b.pot-(Math.abs(a.ppv)+a.pot)).slice(0,40);
  $('tPrecos').innerHTML='<thead><tr><th>Item</th><th>Un</th><th class="num">Gasto</th><th class="num">Preço inicial</th><th class="num">Preço final</th><th class="num">Variação</th><th>Preço por mês</th><th class="num">PPV</th><th class="num">Fornec.</th><th>Mais barato</th><th class="num">Potencial</th></tr></thead><tbody>'+
    pr.map(x=>'<tr><td class="t">'+esc(x.descr)+'</td><td>'+esc(x.un)+'</td><td class="num">'+fN(x.v)+'</td><td class="num">'+fP(x.base)+'</td><td class="num">'+fP(x.ult)+'</td><td class="num '+(x.varp>0.005?'up':x.varp<-0.005?'down':'')+'">'+fPct(x.varp)+'</td><td>'+spark(x.serie)+'</td><td class="num '+(x.ppv>0?'up':x.ppv<0?'down':'')+'">'+fN(x.ppv)+'</td><td class="num">'+x.nForn+'</td><td class="t">'+(x.nForn>1?esc((dados.parts[x.melhor]||{}).nome||x.melhor):'<span class="muted">Fonte única</span>')+'</td><td class="num">'+(x.pot?fN(x.pot):'')+'</td></tr>').join('')+'</tbody>';

  // ABC
  const cls={A:{n:0,v:0},B:{n:0,v:0},C:{n:0,v:0}}; for(const x of an.itens){cls[x.classe].n++;cls[x.classe].v+=x.v;}
  $('abcbar').innerHTML=['A','B','C'].map(c=>'<div class="p'+c+'" style="flex:'+Math.max(cls[c].v,an.total*.04)+'">'+c+': '+cls[c].n+' itens, '+(an.total?Math.round(cls[c].v/an.total*100):0)+'%</div>').join('');
  $('tAbc').innerHTML='<thead><tr><th>Classe</th><th>Item</th><th>Tipo</th><th class="num">Quantidade</th><th>Un</th><th class="num">Gasto</th><th class="num">% acumulado</th></tr></thead><tbody>'+
    an.itens.slice(0,60).map(x=>'<tr><td><span class="pill p'+x.classe+'">'+x.classe+'</span></td><td class="t">'+esc(x.descr)+'</td><td>'+esc(TIPO[x.tipo]||'')+'</td><td class="num">'+fN(x.q)+'</td><td>'+esc(x.un)+'</td><td class="num">'+fN(x.v)+'</td><td class="num">'+(x.acum*100).toFixed(1).replace('.',',')+'</td></tr>').join('')+'</tbody>';

  desenharKraljic(an);

  // Fornecedores
  $('tForn').innerHTML='<thead><tr><th>Fornecedor</th><th>CNPJ ou CPF</th><th>UF</th><th class="num">Gasto</th><th class="num">% do gasto</th><th class="num">ICMS</th><th class="num">PIS e COFINS</th><th class="num">IPI</th><th class="num">Impostos</th><th class="num">% da compra</th><th class="num">Itens</th><th class="num">Notas</th><th>Regime e<br>retorno tributário</th></tr></thead><tbody>'+
    an.forn.slice(0,40).map(x=>'<tr><td class="t">'+esc(x.nome)+'</td><td class="num">'+esc(docBR(x.doc))+'</td><td>'+esc(x.uf)+'</td><td class="num">'+fN(x.v)+'</td><td class="num">'+(x.part*100).toFixed(1).replace('.',',')+'</td><td class="num">'+fN(x.icms)+'</td><td class="num">'+fN(x.pc)+'</td><td class="num">'+fN(x.ipi)+'</td><td class="num"><b>'+fN(x.imp)+'</b></td><td class="num">'+(x.carga*100).toFixed(1).replace('.',',')+'</td><td class="num">'+x.itens+'</td><td class="num">'+x.notas+'</td><td><span class="so">Só no Vendor</span></td></tr>').join('')+
    '<tr class="tot"><td>Total</td><td></td><td></td><td class="num">'+fN(an.total)+'</td><td class="num">100</td><td class="num">'+fN(an.forn.reduce((s,x)=>s+x.icms,0))+'</td><td class="num">'+fN(an.forn.reduce((s,x)=>s+x.pc,0))+'</td><td class="num">'+fN(an.forn.reduce((s,x)=>s+x.ipi,0))+'</td><td class="num">'+fN(an.impostos)+'</td><td class="num">'+(an.bruto?(an.impostos/an.bruto*100).toFixed(1).replace('.',','):'0')+'</td><td></td><td></td><td></td></tr></tbody>';

  // Estoque
  if(an.estoque.length){
    $('tEst').innerHTML='<thead><tr><th>Item</th><th class="num">Quantidade</th><th>Un</th><th class="num">Valor</th><th class="num">Cobertura (dias)</th><th>Leitura</th></tr></thead><tbody>'+
      an.estoque.slice(0,40).map(x=>{const c=x.cobertura;return '<tr><td class="t">'+esc(x.descr)+'</td><td class="num">'+fN(x.qtd)+'</td><td>'+esc(x.un)+'</td><td class="num">'+fN(x.vl)+'</td><td class="num">'+(c==null?'':fN(c))+'</td><td>'+(c==null?'<span class="muted">Sem compra no período</span>':c>90?'<span class="flag">Acima de 90 dias</span>':'')+'</td></tr>';}).join('')+'</tbody>';
    $('estNote').textContent='Inventário de '+dataBR(an.dtInv)+'. A cobertura divide a quantidade em estoque pela compra média diária do período; é uma aproximação do consumo, porque usa compras e não produção.';
  } else { $('tEst').innerHTML=''; $('estNote').textContent='Estes arquivos não trazem o Bloco H. O inventário costuma vir na escrituração de fevereiro, com a posição de 31 de dezembro.'; }
}

// Matriz de Kraljic: quadros, gráfico e tabela
const QUAD={estrategico:['Estratégico','Gasto alto, risco alto','Contrato longo, segunda fonte em homologação e acompanhamento próximo.'],
  alavancagem:['Alavancagem','Gasto alto, risco baixo','Cotação competitiva e volume concentrado para baixar preço.'],
  gargalo:['Gargalo','Gasto menor, risco alto','Garantir o abastecimento: estoque de segurança e fonte alternativa.'],
  rotina:['Não crítico','Gasto menor, risco baixo','Simplificar: catálogo, pedido automático e menos fornecedores.']};
let krAjuste={}, krFiltro='', krSel='', krAn=null, krBuscaItem='';
const f1=n=>n.toFixed(1).replace('.',',');
function desenharKraljic(an){
  krAn=an;
  const K=kraljic(an,krAjuste);
  desenharLeitura(an,K); desenharDestaques(an,K);
  $('krQuads').innerHTML=Object.keys(QUAD).map(q=>{const l=K.filter(x=>x.quad===q),v=l.reduce((s,x)=>s+x.v,0);
    return '<button type="button" class="quad" data-quad="'+q+'" aria-pressed="'+(krFiltro===q)+'"><b>'+QUAD[q][0]+'</b><span>'+QUAD[q][1]+'</span><div>'+l.length+(l.length===1?' item, ':' itens, ')+fR(v)+' ('+(an.total?f1(v/an.total*100):0)+'%)</div><span>'+QUAD[q][2]+'</span></button>';}).join('');
  const uns=K.filter(x=>x.nForn===1), alvo=uns.find(x=>x.cod===krSel)||uns.filter(x=>x.alto)[0]||uns[0];
  krBuscaItem=alvo?alvo.descr:''; $('kraljic').querySelector('[data-leva="busca"]').disabled=!alvo;
  $('krBusca').textContent=alvo?'A busca abre com '+alvo.descr+', que só tem um fornecedor nas notas. Clique em outro item de fonte única para trocar.':'Nenhum item tem fornecedor único nas notas.';
  if(!K.length){ $('krSvg').innerHTML=''; $('tKr').innerHTML=''; return; }
  // Gráfico: risco na horizontal, gasto na vertical em escala logarítmica. No celular o desenho é mais estreito.
  const W=innerWidth<600?380:900,H=W<600?420:460,l=W<600?52:58,rr=W-12,t=28,b=H-44;
  const vs=K.map(x=>x.v),mn=Math.log10(Math.min(...vs))-.15,mx=Math.log10(Math.max(...vs))+.2;
  const X=v=>l+v/100*(rr-l),Y=v=>b-(Math.log10(v)-mn)/(mx-mn)*(b-t);
  const A=K.filter(x=>x.impacto).map(x=>x.v),R=K.filter(x=>!x.impacto).map(x=>x.v);
  const yc=R.length?Y(Math.sqrt(Math.min(...A)*Math.max(...R))):b, xc=X(RISCO_CORTE);
  const compacto=n=>n>=1e6?f1(n/1e6).replace(',0','')+' mi':n>=1e3?fN(n/1e3)+' mil':fN(n);
  let g='<text x="2" y="13">Gasto no período (R$, escala logarítmica)</text>';
  for(let e=Math.ceil(mn);e<=mx;e++) g+='<line x1="'+l+'" x2="'+rr+'" y1="'+Y(10**e)+'" y2="'+Y(10**e)+'" stroke="var(--line)" stroke-width="1"/><text x="'+(l-6)+'" y="'+(Y(10**e)+4)+'" text-anchor="end">'+compacto(10**e)+'</text>';
  for(const v of [0,25,50,75,100]) g+='<text x="'+X(v)+'" y="'+(b+17)+'" text-anchor="'+(v===100?'end':'middle')+'">'+v+'</text>';
  g+='<text x="'+(l+rr)/2+'" y="'+(b+36)+'" text-anchor="middle">Risco de fornecimento (pontos)</text>';
  g+='<path d="M'+xc+' '+t+'V'+b+'M'+l+' '+yc+'H'+rr+'" stroke="var(--muted)" stroke-width="1.5" fill="none"/>';
  g+='<text class="qn" x="'+(l+8)+'" y="'+(t+14)+'">Alavancagem</text><text class="qn" x="'+(rr-4)+'" y="'+(t+14)+'" text-anchor="end">Estratégico</text><text class="qn" x="'+(l+8)+'" y="'+(b-8)+'">Não crítico</text><text class="qn" x="'+(rr-4)+'" y="'+(b-8)+'" text-anchor="end">Gargalo</text>';
  const ocup=K.map(x=>[X(x.risco)-7,Y(x.v)-7,X(x.risco)+7,Y(x.v)+7]);
  ocup.push([l,t,l+95,t+20],[rr-80,t,rr,t+20],[l,b-22,l+85,b],[rr-60,b-22,rr,b]);
  const bate=(q,i)=>ocup.some((o,j)=>j!==i&&q[0]<o[2]&&q[2]>o[0]&&q[1]<o[3]&&q[3]>o[1]);
  let pts='';
  K.forEach((x,i)=>{
    const cx=X(x.risco),cy=Y(x.v),w=x.descr.length*6.4; let rot='';
    for(const [x0,anc] of [[cx+10,'start'],[cx-10-w,'end']]){
      const q=[x0,cy-8,x0+w,cy+8]; const cruza=q[0]<xc&&q[2]>xc||q[1]<yc&&q[3]>yc;
      if(q[0]>=l&&q[2]<=rr&&!cruza&&!bate(q,i)){ ocup.push(q); rot='<text class="rot" x="'+(anc==='start'?cx+10:cx-10)+'" y="'+(cy+4)+'" text-anchor="'+anc+'">'+esc(x.descr)+'</text>'; break; }
    }
    pts+='<g class="pt'+(krSel===x.cod?' sel':'')+(krFiltro&&krFiltro!==x.quad?' fora':'')+'" data-item="'+esc(x.cod)+'" tabindex="0" role="button" aria-label="'+esc(x.descr+', '+QUAD[x.quad][0]+', risco '+Math.round(x.risco)+', gasto '+fR(x.v))+'"><circle cx="'+cx+'" cy="'+cy+'" r="14" fill="transparent"/><circle class="m" cx="'+cx+'" cy="'+cy+'" r="6"/>'+rot+'</g>';
  });
  $('krSvg').setAttribute('viewBox','0 0 '+W+' '+H); $('krSvg').innerHTML=g+pts;
  const vis=K.filter(x=>!krFiltro||x.quad===krFiltro);
  $('tKr').innerHTML='<thead><tr><th>Item</th><th>Quadro</th><th class="num">Gasto</th><th>Classe</th><th class="num">Fornec.</th><th class="num">Maior fornec.</th><th class="num">Variação do preço</th><th class="num">Cobertura (dias)</th><th class="num">Risco</th><th>Risco pelo comprador</th></tr></thead><tbody>'+
    vis.map(x=>'<tr data-linha="'+esc(x.cod)+'"'+(krSel===x.cod?' class="sel"':'')+'><td class="t">'+esc(x.descr)+'</td><td>'+QUAD[x.quad][0]+'</td><td class="num">'+fN(x.v)+'</td><td><span class="pill p'+x.classe+'">'+x.classe+'</span></td><td class="num">'+x.nForn+'</td><td class="num">'+fN(x.maior*100)+'%</td><td class="num">'+fPct(x.varp)+'</td><td class="num">'+(x.cobertura==null?'':fN(x.cobertura))+'</td><td class="num" title="Concentração '+fN(x.pConc)+', preço '+fN(x.pPreco)+', estoque '+fN(x.pEst)+'">'+fN(x.auto)+'</td><td><select data-risco="'+esc(x.cod)+'" aria-label="Risco de '+esc(x.descr)+'">'+[['','Automático'],['alto','Alto'],['baixo','Baixo']].map(o=>'<option value="'+o[0]+'"'+(x.aj===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></td></tr>').join('')+'</tbody>';
}
function krEscolher(cod,rolar){
  krSel=krSel===cod?'':cod;
  const x=kraljic(krAn,krAjuste).find(k=>k.cod===cod); if(x&&krFiltro&&krFiltro!==x.quad) krFiltro='';
  $('krDica').hidden=true; desenharKraljic(krAn);
  const tr=[...$('tKr').rows].find(r=>r.dataset.linha===cod); if(rolar&&krSel&&tr) tr.scrollIntoView({block:'nearest'});
}
function krDica(ev){
  const p=ev.target.closest('.pt'),d=$('krDica'); if(!p){ d.hidden=true; return; }
  const x=kraljic(krAn,krAjuste).find(k=>k.cod===p.dataset.item); if(!x) return;
  d.innerHTML='<b>'+esc(x.descr)+'</b><br>'+QUAD[x.quad][0]+' · '+fR(x.v)+'<br>Risco '+(x.aj?'definido pelo comprador: '+x.aj:fN(x.auto)+' (concentração '+fN(x.pConc)+', preço '+fN(x.pPreco)+', estoque '+fN(x.pEst)+')');
  d.hidden=false;
  const f=$('krFig').getBoundingClientRect(),c=p.querySelector('.m').getBoundingClientRect(),dx=c.left-f.left;
  d.style.left=Math.max(0,dx+250>f.width?dx-240:dx+22)+'px'; d.style.top=(c.top-f.top-10)+'px';
}
$('krSvg').addEventListener('pointerover',krDica); $('krSvg').addEventListener('focusin',krDica);
$('krSvg').addEventListener('pointerleave',()=>$('krDica').hidden=true); $('krSvg').addEventListener('focusout',()=>$('krDica').hidden=true);
$('krSvg').addEventListener('click',ev=>{const p=ev.target.closest('.pt'); if(p) krEscolher(p.dataset.item,true);});
$('krSvg').addEventListener('keydown',ev=>{const p=ev.target.closest('.pt'); if(p&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();krEscolher(p.dataset.item,true);}});
$('krQuads').addEventListener('click',ev=>{const q=ev.target.closest('[data-quad]'); if(!q) return; krFiltro=krFiltro===q.dataset.quad?'':q.dataset.quad; krSel=''; desenharKraljic(krAn); $('krQuads').querySelector('[data-quad="'+q.dataset.quad+'"]').focus();});
$('tKr').addEventListener('click',ev=>{const r=ev.target.closest('tr[data-linha]'); if(r&&!ev.target.closest('select')) krEscolher(r.dataset.linha,false);});
$('tKr').addEventListener('change',ev=>{const c=ev.target.dataset.risco; if(c==null) return; if(ev.target.value) krAjuste[c]=ev.target.value; else delete krAjuste[c]; desenharKraljic(krAn);});
// ---- Relatório de inteligência: cruza as tabelas e escreve o que elas mostram ----
const pc=n=>(Math.abs(n)*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
const listaMax=(a,n)=>lista(a.length>n?a.slice(0,n).concat('mais '+(a.length-n)):a);
const conta=(n,um,varios)=>n===1?'1 '+um:fN(n)+' '+varios;
function leitura(d,an,K){
  const R=[], add=(tipo,sec,titulo,texto,acao,valor,rotulo)=>R.push({tipo,sec,titulo,texto,acao,valor:valor||0,rotulo});
  const nomeF=c=>(d.parts[c]||{}).nome||c, est={}; for(const e of an.estoque) est[e.cod]=e;
  const varios=an.meses.length>1;
  // 1. Preço: quem puxou o PPV
  const sobe=an.itens.filter(x=>x.ppv>0).sort((a,b)=>b.ppv-a.ppv), somaSobe=sobe.reduce((s,x)=>s+x.ppv,0), top=sobe.slice(0,3);
  if(varios&&top.length&&somaSobe>an.total*.002){
    const cai=an.itens.filter(x=>x.ppv<0).sort((a,b)=>a.ppv-b.ppv)[0];
    add('agir','precos',(top.length===1?'Um item concentra':'Poucos itens concentram')+' o aumento de preço',
      lista(top.map(x=>x.descr+' ('+fR(x.ppv)+')'))+(top.length===1?' responde':' respondem')+' por '+pc(top.reduce((s,x)=>s+x.ppv,0)/somaSobe)+' do que se pagou a mais em relação ao primeiro mês.'+(cai?' Na direção contrária, '+cai.descr+' ficou '+fR(-cai.ppv)+' mais barato.':''),
      'Comece a renegociação por esses itens e peça ao fornecedor a justificativa da alta.',top[0].ppv,'a mais só em '+top[0].descr);
    // o que engana: maior alta em % x maior custo
    const pct=[...an.itens].filter(x=>x.serie.length>1).sort((a,b)=>b.varp-a.varp);
    const peq=pct.slice(0,6).find(x=>x.varp>.05&&x.ppv<top[0].ppv*.1), gr=sobe.find(x=>peq&&x.varp<peq.varp&&x.ppv>peq.ppv*5);
    if(peq&&gr) add('acompanhar','precos','A alta em percentual engana',
      peq.descr+' subiu '+pc(peq.varp)+', mas isso custou só '+fR(peq.ppv)+'. '+gr.descr+' subiu menos, '+pc(gr.varp)+', e custou '+fR(gr.ppv)+'.',
      'Priorize pelo valor em reais, não pela variação.',gr.ppv,'custo da alta de '+gr.descr);
  }
  // 2. Degrau de preço entre dois meses seguidos
  let dg=null; for(const x of an.itens) if(x.classe!=='C') for(let i=1;i<x.serie.length;i++){ const v=x.serie[i].p/x.serie[i-1].p-1; if(v>=.08&&(!dg||v*x.v>dg.v*dg.x.v)) dg={x,v,de:x.serie[i-1].mes,m:x.serie[i].mes}; }
  if(dg) add('agir','precos','Salto de preço em '+dg.x.descr,'De '+mesBR(dg.de)+' para '+mesBR(dg.m)+' o preço médio subiu '+pc(dg.v)+'. Um aumento desse tamanho de um mês para o outro costuma ter uma causa específica.','Veja o que mudou nesse mês: reajuste de contrato, troca de fornecedor ou compra de urgência.',dg.x.ppv,'a mais em '+dg.x.descr+' no período');
  // 3. Diferença entre fornecedores do mesmo item
  const dif=an.itens.filter(x=>x.nForn>1&&x.pot>0).sort((a,b)=>b.pot-a.pot).slice(0,3);
  if(dif.length&&an.pot>an.total*.001) add('agir','precos','Mesmo item, preços diferentes',
    'Comprar tudo do fornecedor de menor preço médio economizaria até '+fR(an.pot)+' no período. '+(dif.length===1?'O item é ':'Os maiores são ')+lista(dif.map(x=>x.descr+' ('+fR(x.pot)+', mais barato em '+nomeF(x.melhor)+')'))+'.',
    'Leve essa diferença para a próxima cotação. Antes, confira prazo, qualidade e se o fornecedor mais barato tem capacidade.',an.pot,'de diferença no período');
  // 4. Fornecedor único com peso no gasto
  const unA=K.filter(x=>x.quad==='estrategico'&&x.nForn===1), vUn=unA.reduce((s,x)=>s+x.v,0);
  if(unA.length) add('agir','kraljic',unA.length===1?'Um item importante depende de um só fornecedor':'Itens importantes dependem de um só fornecedor',
    listaMax(unA.map(x=>x.descr),4)+(unA.length===1?' soma ':' somam ')+fR(vUn)+', ou '+pc(vUn/an.total)+' do gasto, sem segunda fonte nas notas.',
    'Procure uma segunda fonte, mesmo que com volume pequeno, e proteja o preço em contrato.',vUn,'comprados sem segunda fonte');
  // 5. Concentração por fornecedor
  const f0=an.forn[0], t3=an.forn.slice(0,3).reduce((s,x)=>s+x.part,0);
  if(f0&&an.forn.length>3) add(f0.part>=.3?'agir':'acompanhar','fornecedores','Três fornecedores ficam com '+pc(t3)+' do gasto',
    lista(an.forn.slice(0,3).map(x=>x.nome+' ('+pc(x.part)+')'))+'. São '+fN(an.forn.length)+' fornecedores no total.',
    'Trate esses três em uma conversa anual de volume e condição, não pedido a pedido.',f0.v,'com o maior fornecedor');
  // 6. Estoque parado, com destaque para o que também encareceu
  const alto=parado(an);
  if(alto.length){
    const vE=alto.reduce((s,e)=>s+e.exc,0), caro=alto.map(e=>an.itens.find(x=>x.cod===e.cod)).filter(x=>x&&x.varp>=.1).slice(0,3);
    add('agir','estoque','Dinheiro parado em estoque','Há '+fR(vE)+' acima de 90 dias de consumo (estimado pelas compras) em '+conta(alto.length,'item','itens')+'. '+(alto.length===1?'É ':'O maior é ')+alto[0].descr+', com '+fN(alto[0].cobertura)+' dias de cobertura.'+
      (caro.length?' Atenção: '+lista(caro.map(x=>x.descr+' (+'+pc(x.varp)+')'))+(caro.length===1?' também ficou mais caro':' também ficaram mais caros')+' no período.':''),
      caro.length?'Reduza as próximas compras desses itens. Se o estoque alto foi antecipação de alta, confira se a conta fechou.':'Reduza as próximas compras desses itens até a cobertura voltar ao normal.',vE,'acima de 90 dias');
  }
  // 7. Pouco estoque e um só fornecedor
  const falta=K.filter(x=>x.nForn===1&&x.cobertura!=null&&x.cobertura<21).sort((a,b)=>a.cobertura-b.cobertura);
  if(falta.length) add('agir','kraljic','Risco de faltar material',
    listaMax(falta.map(x=>x.descr+' ('+fN(x.cobertura)+' dias)'),4)+(falta.length===1?' tem':' têm')+' menos de 21 dias de estoque e um só fornecedor.',
    'Confirme as próximas entregas e defina um estoque mínimo. Um item barato também pode parar a produção.',falta.reduce((s,x)=>s+x.v,0),'em compras desses itens');
  // 8. Cauda
  const cauda=an.itens.filter(x=>x.classe==='C'), vC=cauda.reduce((s,x)=>s+x.v,0);
  if(cauda.length>=5) add('acompanhar','abc','Muito item para pouco gasto',conta(cauda.length,'item','itens')+' da classe C, '+pc(cauda.length/an.itens.length)+' dos itens comprados, somam só '+pc(vC/an.total)+' do gasto.','Automatize esses pedidos por catálogo ou contrato e guarde o tempo do comprador para a classe A.',vC,'em itens da classe C');
  // 9. Dados a conferir antes de usar
  const est2=an.itens.filter(x=>x.serie.length>1&&(Math.max(...x.serie.map(q=>q.p))/Math.min(...x.serie.map(q=>q.p))>3));
  if(est2.length) add('conferir','precos','Preço que varia mais de três vezes',listaMax(est2.map(x=>x.descr),3)+(est2.length===1?' tem':' têm')+' preço mensal com diferença grande demais para ser só mercado.','Confira se o item foi comprado em unidades diferentes, como caixa e quilo.');
  if(!an.estoque.length) add('conferir','estoque','Sem inventário nestes arquivos','O relatório não avalia estoque parado nem risco de falta, porque o Bloco H não veio.','Inclua o arquivo de fevereiro, que costuma trazer a posição de 31 de dezembro.');
  if(an.meses.length<6) add('conferir','precos','Período curto',(an.meses.length===1?'Há só 1 mês':'Há só '+an.meses.length+' meses')+' de compras. A variação de preço e a cobertura de estoque ficam pouco confiáveis.','Carregue 12 meses para uma leitura mais segura.');
  const ord={agir:0,acompanhar:1,conferir:2};
  R.sort((a,b)=>ord[a.tipo]-ord[b.tipo]||b.valor-a.valor);
  const cA=an.itens.filter(x=>x.classe==='A');
  const resumo='Em '+conta(an.meses.length,'mês','meses')+' foram '+fR(an.total)+' em compras. '+conta(cA.length,'item concentra','itens concentram')+' '+pc(cA.reduce((s,x)=>s+x.v,0)/an.total)+' do gasto.'+
    (varios?(Math.abs(an.ppv)<an.total*.002?' O preço de compra ficou estável.':' Em relação ao primeiro mês de cada item, a empresa pagou '+fR(Math.abs(an.ppv))+(an.ppv>0?' a mais':' a menos')+' pelo que comprou depois.'):'')+
    (an.vlEstoque?' O estoque no inventário é de '+fR(an.vlEstoque)+'.':'')+' '+conta(R.filter(x=>x.tipo==='agir').length,'ponto pede','pontos pedem')+' ação.';
  return {resumo,achados:R};
}
// Estoque acima de 90 dias de compra média, com o valor que passa desse limite.
function parado(an){ return an.estoque.filter(e=>e.cobertura!=null&&e.cobertura>90).map(e=>({...e,exc:e.vl*(1-90/e.cobertura)})).sort((a,b)=>b.exc-a.exc); }
// Próximos 12 meses: volume do período, levado a 12 meses, ao último preço médio pago e com o reajuste informado.
function desenharProjecao(an){
  const m=an.meses.length, f=m?12/m:0, r=Math.min(1,Math.max(-.5,(parseFloat($('reaj').value)||0)/100));
  const L=an.itens.map(x=>({x,q:x.q*f,hoje:x.v*f,fut:x.q*f*x.ult*(1+r)})).sort((a,b)=>b.fut-a.fut), H=L.reduce((s,l)=>s+l.hoje,0), T=L.reduce((s,l)=>s+l.fut,0);
  const linha=(n,un,q,h,p,t,c)=>'<tr'+c+'><td class="t">'+n+'</td><td class="num">'+q+'</td><td>'+un+'</td><td class="num">'+fN(h)+'</td><td class="num">'+p+'</td><td class="num"><b>'+fN(t)+'</b></td><td class="num '+(t-h>=1?'up':t-h<=-1?'down':'')+'">'+fN(t-h)+'</td></tr>', resto=L.slice(20);
  $('tProj').innerHTML=m?'<thead><tr><th>Item</th><th class="num">Quantidade em 12 meses</th><th>Un</th><th class="num">Gasto ao preço médio</th><th class="num">Preço usado</th><th class="num">Projeção</th><th class="num">Diferença</th></tr></thead><tbody>'+
    L.slice(0,20).map(l=>linha(esc(l.x.descr),esc(l.x.un),fN(l.q),l.hoje,fP(l.x.ult*(1+r)),l.fut,'')).join('')+
    (resto.length?linha('Outros ('+resto.length+')','','',resto.reduce((s,l)=>s+l.hoje,0),'',resto.reduce((s,l)=>s+l.fut,0),''):'')+linha('Total','','',H,'',T,' class="tot"')+'</tbody>':'';
  $('projNote').textContent='A projeção repete o volume '+(m===12?'dos 12 meses do arquivo':'de '+conta(m,'mês','meses')+', levado a 12 meses')+' ao último preço pago por item'+(r?', com '+fPct(r)+' de reajuste':'')+'. É uma simulação para planejar o caixa e a negociação, não uma previsão.'+(m&&m<12?' Com menos de 12 meses, a sazonalidade distorce o resultado.':'');
  return m?{T,dif:T-H,top:[...L].sort((a,b)=>(b.fut-b.hoje)-(a.fut-a.hoje))[0],r}:null;
}
// ---- Faixas de destaque: a conclusão de cada quadro, com o valor na frente ----
function desenharDestaques(an,K){
  const poe=(id,valor,titulo,texto)=>{ const d=$('fx-'+id); d.hidden=!valor; d.innerHTML=valor?'<strong>'+esc(valor)+'</strong><div><b>'+esc(titulo)+'</b><p>'+esc(texto)+'</p></div>':''; };
  const pj=desenharProjecao(an);
  if(!an.linhas.length){ for(const id of ['projecao','cubo','precos','abc','kraljic','fornecedores','estoque']) poe(id,''); $('topo').innerHTML=''; return; }
  const P=v=>fN(v*100)+'%', tipo=cubo(dados,an,'tipo',99)[0], sobe=an.itens.filter(x=>x.ppv>0).sort((a,b)=>b.ppv-a.ppv)[0], A=an.itens.filter(x=>x.classe==='A');
  const un=K.filter(x=>x.impacto&&x.nForn===1), vUn=un.reduce((s,x)=>s+x.v,0), t3=an.forn.slice(0,3), p3=t3.reduce((s,x)=>s+x.part,0), alto=parado(an), exc=alto.reduce((s,e)=>s+e.exc,0);
  const pior=an.ppv>0;
  poe('cubo',P(tipo.tot/an.total),'do gasto está em '+tipo.nome.toLowerCase(),fR(tipo.tot)+' de '+fR(an.total)+' no período. É aí que uma negociação rende mais.');
  poe('precos',an.meses.length>1&&Math.abs(an.ppv)>=1?fR(Math.abs(an.ppv)):'',pior?'a mais por causa do preço':'a menos por causa do preço',(sobe?sobe.descr+' foi o que mais pesou: '+fR(sobe.ppv)+'. ':'')+'A conta compara cada compra com o preço do primeiro mês.');
  poe('abc',conta(A.length,'item','itens'),(A.length===1?'responde':'respondem')+' por '+P(A.reduce((s,x)=>s+x.v,0)/an.total)+' do gasto','São '+fN(an.itens.length)+' itens comprados. Comece por '+listaMax(A.map(x=>x.descr),3)+'.');
  poe('kraljic',vUn?fR(vUn):'','em itens de peso com um só fornecedor',listaMax(un.map(x=>x.descr),3)+(un.length===1?' não tem':' não têm')+' segunda fonte nas notas.');
  poe('fornecedores',an.forn.length>3?P(p3):'','do gasto fica com três fornecedores',lista(t3.map(x=>x.nome))+'. Trate os três em uma negociação anual, não pedido a pedido.');
  poe('estoque',exc?fR(exc):'','parados acima de 90 dias de estoque',alto.length?'O maior é '+alto[0].descr+', com '+fN(alto[0].cobertura)+' dias de cobertura.':'');
  poe('projecao',fR(pj.T),'é o que custam os próximos 12 meses, se o volume se repetir','São '+fR(Math.abs(pj.dif))+(pj.dif>=0?' a mais':' a menos')+' que o mesmo volume ao preço médio do período.'+(pj.top.fut-pj.top.hoje>=1?' '+pj.top.x.descr+' é o item que mais aumenta a conta.':''));
  const c=[]; if(pior&&an.meses.length>1) c.push([fR(an.ppv),'pagos a mais por alta de preço','precos']); if(an.pot>=1) c.push([fR(an.pot),'de diferença entre fornecedores do mesmo item','precos']); if(exc) c.push([fR(exc),'parados em estoque acima de 90 dias','estoque']); if(vUn) c.push([fR(vUn),'em itens de peso com um só fornecedor','kraljic']);
  $('topo').innerHTML=c.length?'<h2>Diagnóstico dos gastos</h2><div>'+c.map(x=>'<a href="#'+x[2]+'"><strong>'+x[0]+'</strong><span>'+x[1]+'</span></a>').join('')+'</div><p>Conclusões calculadas a partir do arquivo. Os valores não se somam. <a href="#leitura">Ver o que fazer em cada ponto</a> ou <a href="#projecao">ver a projeção das próximas compras</a></p>':'';
}
const TIPOA={agir:['Agir','warn'],acompanhar:['Acompanhar',''],conferir:['Conferir o dado','']};
const SECN={precos:'Preço e PPV por item',kraljic:'Matriz de Kraljic',fornecedores:'Fornecedores',estoque:'Estoque e cobertura',abc:'Curva ABC'};
let lt=null;
function desenharLeitura(an,K){
  if(!an.linhas.length){ lt=null; $('resumoLeitura').textContent='Sem compras para analisar com os filtros atuais.'; $('achados').innerHTML=''; return; }
  lt=leitura(dados,an,K);
  $('resumoLeitura').textContent=lt.resumo;
  $('achados').innerHTML=lt.achados.map(x=>'<li class="achado"><span class="tag '+TIPOA[x.tipo][1]+'">'+TIPOA[x.tipo][0]+'</span><h3>'+esc(x.titulo)+'</h3>'+(x.valor>=1&&x.rotulo?'<div class="val"><strong>'+fR(x.valor)+'</strong> '+esc(x.rotulo)+'</div>':'')+'<p>'+esc(x.texto)+'</p><p><b>O que fazer:</b> '+esc(x.acao)+'</p><a href="#'+x.sec+'">Ver em '+SECN[x.sec]+'</a></li>').join('');
}
document.addEventListener('click',ev=>{const a=ev.target.closest('a[href^="#"]'),t=a&&$(a.getAttribute('href').slice(1)); if(t){ev.preventDefault();t.scrollIntoView({block:'start'});}});
$('btnLeitura').addEventListener('click',()=>{
  if(!lt) return; const b=$('btnLeitura');
  const txt=['Diagnóstico dos gastos e das compras'+(exemplo?' (exemplo fictício)':''),(dados.empresa||{}).nome||'',$('base').textContent,'',lt.resumo,''].concat(lt.achados.map((x,i)=>(i+1)+'. ['+TIPOA[x.tipo][0]+'] '+x.titulo+'\n'+x.texto+'\nO que fazer: '+x.acao+'\n'),['Fonte: SPED Fiscal da empresa (notas de entrada, cadastros e inventário). Conclusões por regras fixas, sem IA. O regime tributário dos fornecedores não foi conferido.','Os valores não se somam: o mesmo item pode aparecer em mais de um ponto. Simulação para apoiar compras, não é apuração fiscal. Confira os valores com um contador.']).join('\n');
  navigator.clipboard.writeText(txt).then(()=>{b.textContent='Copiado';},()=>{b.textContent='Não foi possível copiar';}).finally(()=>setTimeout(()=>b.textContent='Copiar relatório',1600));
});
// Leva as compras para outra ferramenta do site, pelo sessionStorage da aba nova. Nada é enviado aqui.
function somar(chave,valor){
  const m=new Map(); for(const l of krAn.linhas){ const k=l.item+'|'+l.part, a=m.get(k)||{l,v:0}; a.v+=valor(l); m.set(k,a); }
  return [...m.values()].sort((a,b)=>b.v-a.v).slice(0,chave).map(a=>({v:Math.round(a.v*100)/100,i:dados.itens[a.l.item]||{},f:dados.parts[a.l.part]||{},cod:a.l.item,part:a.l.part}));
}
function levar(url,chave,valor){
  try{ sessionStorage.setItem(chave,JSON.stringify(valor)); }catch(e){ $('erro').textContent='Não consegui levar os dados para a outra ferramenta neste navegador.'; $('erro').scrollIntoView({block:'center'}); return; }
  const w=window.open(url,'_blank'); if(w) sessionStorage.removeItem(chave); else location.href=url;
}
$('relatorio').addEventListener('click',ev=>{
  const b=ev.target.closest('button[data-leva]'); if(!b||!krAn||!krAn.linhas.length) return;
  const P='/ferramentas-de-compras/';
  if(b.dataset.leva==='raio-x') levar(P+'spend-analysis/','sped_spend',[['Descrição','Fornecedor','Valor (R$)']].concat(somar(5000,l=>l.v).map(x=>[x.i.descr||x.cod,x.f.nome||x.part,x.v])));
  if(b.dataset.leva==='busca'&&krBuscaItem) levar(P+'buscador-de-fornecedores/','ob_jornada',{item:krBuscaItem});
});
let krLarg=innerWidth<600; addEventListener('resize',()=>{const n=innerWidth<600; if(n!==krLarg){krLarg=n; if(krAn) desenharKraljic(krAn);}});

async function lerArquivo(f){
  const buf=await f.arrayBuffer();
  try{ return new TextDecoder('utf-8',{fatal:true}).decode(buf); }catch(e){ return new TextDecoder('windows-1252').decode(buf); }
}
function usarExemplo(){ exemplo=true; krAjuste={}; krFiltro=''; krSel=''; $('erro').textContent=''; dados=juntar([parseSped(gerarExemplo())]); desenhar(); }

// A página de teste (testar/) tem o campo de arquivo; a página principal mostra só o exemplo.
if($('arquivos')){
$('arquivos').addEventListener('change',async ev=>{
  const fs=[...ev.target.files]; if(!fs.length) return;
  $('erro').textContent='';
  try{
    const partes=[]; for(const f of fs) partes.push(parseSped(await lerArquivo(f)));
    const j=juntar(partes);
    if(!j.empresa){ $('erro').textContent='Não reconheci estes arquivos como SPED. Eles precisam ser o .txt da EFD ICMS/IPI (o SPED Fiscal; EFD-Contribuições e ECD não servem), com linhas que começam por |0000|, |C100| e |C170|.'; return; }
    dados=j; exemplo=false; document.dispatchEvent(new Event('sped-lido')); krAjuste={}; krFiltro=''; krSel=''; desenhar();
  }catch(e){ $('erro').textContent='Não consegui ler os arquivos: '+e.message; }
});
$('btnExemplo').addEventListener('click',usarExemplo);
}
$('reaj').addEventListener('input',()=>krAn&&desenharDestaques(krAn,kraljic(krAn,krAjuste)));
for(const id of ['liquido','socompra','dim']) $(id).addEventListener('change',()=>dados&&desenhar());
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-copy]'); if(!b) return;
  const t=$(b.dataset.copy); if(!t) return;
  const txt=[...t.rows].map(r=>[...r.cells].map(c=>{const s=c.querySelector('select');return s?s.selectedOptions[0].textContent:c.textContent.trim();}).join('\t')).join('\n');
  const rot=b.textContent;
  navigator.clipboard.writeText(txt).then(()=>{b.textContent='Copiado';},()=>{b.textContent='Não foi possível copiar';}).finally(()=>setTimeout(()=>b.textContent=rot,1600));
});
usarExemplo();
