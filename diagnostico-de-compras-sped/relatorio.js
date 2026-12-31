'use strict';
// ---- Página: leitura dos arquivos e desenho das tabelas ----
// Quadro "de onde veio": o que foi olhado, a fonte no SPED, o que o arquivo não traz e a ferramenta que completa.
const VER=document.getElementById('arquivos')?'../#quero-ver':'#quero-ver', IA=' <span class="ia" title="Usa inteligência artificial">IA</span>';
const olhar=(a,b,c,acao)=>'<div class="olhar"><p><b>O que olhamos</b>'+a+'</p><p><b>De onde veio</b>'+b+'</p><p><b>O que o SPED não traz</b>'+c+'</p>'+(acao?'<div class="acao">'+acao+'</div>':'')+'</div>';
// Faixas: conclusão (tirada do SPED) e além do SPED (outra fonte, IA ou o Vendor).
const faixa=id=>'<div class="faixa" id="fx-'+id+'"></div>';
const alem=(selo,titulo,texto,acao)=>'<div class="alem"><span class="selo">'+selo+'</span><div><b>'+titulo+'</b><p>'+texto+'</p></div><div class="acao">'+acao+'</div></div>';
const LEVA=' <small>Está liberada por tempo limitado e só pede um cadastro. A ferramenta abre já preenchida, e os dados só são enviados quando você pedir a análise.</small>';
document.getElementById('relatorio').innerHTML=`<div class="top3">
  <div id="origem"></div>
  <div class="filtros">
    <label for="liquido"><input type="checkbox" id="liquido"> Mostrar os preços sem ICMS, PIS e COFINS</label>
    <label for="socompra"><input type="checkbox" id="socompra" checked> Contar só compras (sem devoluções, transferências e remessas)</label>
    <a class="ir" href="#leitura">Ir direto para o que fazer</a>
  </div>
  <p class="note" id="base"></p>
  <div id="erro" role="alert"></div>
</div>
<section class="topo" id="topo" aria-label="O que mais pesa"></section>
<section class="kpis" id="kpis" aria-label="Resumo"></section>
<p class="legenda"><span><i class="l1"></i>O que concluímos a partir do SPED</span><span><i class="l2"></i>O que fazemos além do SPED, com inteligência artificial ou no Vendor</span><span><i class="l3"></i>Os números que estão no próprio arquivo</span></p>


<section class="sec" id="cubo">
  <header><h2>Onde a empresa gasta, mês a mês</h2>
    <div class="ctl"><label for="dim">Linhas</label>
      <select id="dim"><option value="tipo">Tipo de item</option><option value="forn">Fornecedor</option><option value="uf">UF do fornecedor</option><option value="ncm">Capítulo da NCM</option><option value="cfop">CFOP</option><option value="item">Item</option></select>
      <button class="btn" type="button" data-copy="tCubo">Copiar tabela</button></div></header>
  ${faixa('cubo')}
  <div class="scroll"><table id="tCubo"></table></div>
  <p class="note">Cada linha mostra quanto a empresa gastou por mês. Quanto mais escura a cor, maior o gasto. No campo Linhas, você troca a visão para fornecedor, estado ou item.</p>
  ${olhar('Todos os itens de todas as notas de compra, somados por mês. É o que o mercado chama de análise de gastos, ou spend analysis.','Das notas de compra e dos cadastros de fornecedores e itens que estão no SPED.','As compras do mês em andamento. O SPED chega depois que o mês fecha.')}
</section>

<section class="sec" id="precos">
  <header><h2>Quais preços subiram e quanto isso custou</h2>
    <div class="ctl"><button class="btn" type="button" data-copy="tPrecos">Copiar tabela</button></div></header>
  ${faixa('precos')}
  ${alem('Função sob medida','Compare os seus preços com os do mercado','O SPED mostra que o preço subiu, mas não se subiu para todo mundo. A comparação com o mercado é uma função customizada: nossa equipe a configura no Vendor para cada cliente. Este relatório não faz essa conta.','<a class="btn" href="'+VER+'">Quero conversar sobre isso</a>')}
  <div class="scroll"><table id="tPrecos"></table></div>
  <p class="note">Como ler: "Pago por causa do preço" compara o preço de cada mês com o do primeiro mês e multiplica a diferença pela quantidade comprada. Em vermelho, você pagou a mais. Em verde, pagou a menos. Os compradores chamam essa conta de PPV. "Economia possível" é quanto você pouparia comprando tudo do fornecedor mais barato daquele item. Antes de trocar, confira prazo, qualidade e capacidade de entrega.</p>
  ${olhar('O preço médio de cada item, mês a mês e por fornecedor.','Da quantidade e do valor de cada item nas notas de compra.','O preço que você combinou em contrato ou previu no orçamento. Por isso comparamos com o primeiro mês de compra.','<a href="/ferramentas-de-compras/calculadora-ppv/" data-leva="ppv">Comparar com o preço do seu contrato ou orçamento, na nossa calculadora</a>')}
</section>

<section class="sec" id="abc">
  <header><h2>Os itens que mais pesam no gasto (curva ABC)</h2>
    <div class="ctl"><button class="btn" type="button" data-copy="tAbc">Copiar tabela</button></div></header>
  ${faixa('abc')}
  ${alem('Além do SPED'+IA,'Veja o gasto por categoria e onde você tem fornecedores demais','A inteligência artificial lê a descrição de cada item, separa em categorias, como embalagem ou manutenção, e mostra onde vale juntar compras em menos fornecedores.','<button type="button" class="btn" data-leva="raio-x">Levar para o Raio-x do gasto</button>'+LEVA)}
  <div class="abcbar" id="abcbar"></div>
  <div class="scroll"><table id="tAbc"></table></div>
  <p class="note">Como ler: a classe A reúne os poucos itens que somam cerca de 80% do gasto. É neles que vale gastar tempo negociando. A classe B vai até 95%, e a C é o restante: muitos itens de pouco valor.</p>
  ${olhar('Quais itens concentram o gasto.','Das mesmas notas de compra do primeiro quadro.','A categoria de cada compra, como embalagem, manutenção ou limpeza. O SPED só traz o código fiscal do produto.')}
</section>

<section class="sec" id="kraljic">
  <header><h2>Quais itens pedem mais cuidado na compra (matriz de Kraljic)</h2>
    <div class="ctl"><button class="btn" type="button" data-copy="tKr">Copiar tabela</button></div></header>
  ${faixa('kraljic')}
  ${alem('Além do SPED'+IA,'Encontre outros fornecedores para um item que só tem um','<span id="krBusca"></span>','<button type="button" class="btn" data-leva="busca">Buscar outros fornecedores</button>'+LEVA)}
  <p class="note">Este quadro separa os itens por duas perguntas: ele pesa no gasto? Há risco de faltar ou de encarecer? A resposta indica como comprar cada um. Clique em um dos quatro grupos para ver só os itens dele, ou em um ponto do gráfico para achar o item na tabela.</p>
  <div class="quads" id="krQuads"></div>
  <div id="krFig"><svg id="krSvg" role="group" aria-label="Itens por gasto e risco de fornecimento"></svg><div id="krDica" hidden></div></div>
  <div class="scroll"><table id="tKr"></table></div>
  <p class="note">Como o risco é calculado: a nota vai de 0 a 100, e a partir de 50 o risco é alto. Depender de um só fornecedor soma até 60 pontos, a alta de preço soma até 25 e o estoque baixo, até 15. Se você sabe que há outros fornecedores no mercado, corrija o risco na última coluna. A correção vale até você recarregar a página.</p>
  ${olhar('O peso de cada item no gasto e três sinais de risco: dependência de um fornecedor, alta de preço e estoque baixo.','Das notas de compra e do inventário.','Quem mais poderia fornecer o item.')}
</section>

<section class="sec" id="fornecedores">
  <header><h2>Quanto você compra de cada fornecedor</h2>
    <div class="ctl"><button class="btn" type="button" data-copy="tForn">Copiar tabela</button></div></header>
  ${faixa('fornecedores')}
  ${alem('Além do SPED','Quanto de CBS e IBS você recupera em 2027, se continuar com os mesmos fornecedores','<span id="crTxt" aria-live="polite"></span>','<button type="button" class="btn" id="crBusca" hidden>Buscar o regime dos fornecedores</button><small id="crAviso">A busca envia só o CNPJ dos fornecedores.</small>')}
  <div class="scroll"><table id="tForn"></table></div>
  <p class="note">Os impostos desta tabela são os que aparecem nas notas de cada fornecedor. Isso não quer dizer que a sua empresa recupera tudo: o crédito depende do regime tributário dela e do fornecedor, e do uso que ela dá ao material. Um contador deve conferir.</p>
  <p class="note"><b>Como estimamos o crédito de CBS e IBS.</b> Tiramos do valor comprado o ICMS, o PIS e a COFINS que estão nas notas e aplicamos 10,5% (CBS de 10,4% e IBS de 0,1%, regras de 2027) quando o fornecedor é do regime regular. Para o fornecedor do Simples Nacional, usamos 0,62% do valor da nota, uma média para produtos. O MEI entra sem crédito. A conta supõe que a sua empresa toma crédito e não considera produtos com alíquota reduzida ou zero, como parte dos alimentos: neles, o crédito é menor. Se a nota não informa PIS e COFINS, a estimativa sai um pouco maior.</p>
  ${olhar('Quanto foi comprado de cada fornecedor, em quantas notas e com quanto de imposto.','Do cadastro de fornecedores e das notas de compra.','O regime tributário do fornecedor, que muda o crédito da sua empresa. O regime vem da base da Receita Federal, consultada pelo CNPJ.','<a href="/ferramentas-de-compras/fornecedores-na-reforma/">Ver o custo de cada fornecedor até 2033, em outra ferramenta nossa</a>')}
</section>

<section class="sec" id="consumo">
  <header><h2>Consumo: quanto a empresa usa de cada item</h2>
    <div class="ctl"><button class="btn" type="button" data-copy="tUso">Copiar tabela</button></div></header>
  ${faixa('consumo')}
  <p class="como" id="usoComo"></p>
  <div class="scroll"><table id="tUso"></table></div>
  <p class="note" id="usoNote"></p>
  ${alem('Função sob medida','Preveja o que comprar, quanto e até quando','Este relatório mostra o consumo que já aconteceu, quando o SPED traz o estoque de cada mês. A previsão de compras não é uma função padrão: nossa equipe a configura para cada empresa. Ela usa dados do ERP, como plano de produção, pedidos em aberto e prazo dos fornecedores.','<a class="btn" href="'+VER+'">Quero ver com os meus dados</a>')}
  ${olhar('O que saiu do estoque de cada item, mês a mês.','Do estoque no fim de cada mês, que está no Bloco K, e da quantidade comprada nas notas.','O motivo da saída. O consumo calculado aqui soma o que foi para a produção, o que foi vendido e o que se perdeu.')}
</section>

<section class="sec" id="estoque">
  <header><h2>Estoque: o que parece sobrar e o que pode faltar (estimativa)</h2>
    <div class="ctl"><button class="btn" type="button" data-copy="tEst">Copiar tabela</button></div></header>
  ${faixa('estoque')}
  <p class="como" id="estComo"></p>
  <div class="scroll"><table id="tEst"></table></div>
  <p class="note" id="estNote"></p>
  ${olhar('Quanto há de cada item e por quantos dias ele dura.','Do Bloco K, do inventário e das notas de compra.','Os pedidos que ainda vão chegar e o prazo de entrega de cada fornecedor.')}
  ${alem('Função sob medida','Do consumo à próxima compra','O SPED mostra o que já aconteceu. Com o plano de produção, as vendas previstas, os pedidos em aberto e o prazo de cada fornecedor, dá para calcular quando pedir e quanto pedir. Esses dados vêm do ERP, e nossa equipe configura a função para cada cliente. Este relatório não faz essa conta.','<a class="btn" href="'+VER+'">Quero conversar sobre isso</a>')}
</section>

<section class="sec" id="projecao">
  <header><h2>Projeção: quanto custam as próximas compras</h2>
    <div class="ctl"><label for="reaj">Reajuste esperado (%)</label><input type="number" id="reaj" value="0" min="-50" max="100" step="0.5"><button class="btn" type="button" data-copy="tProj">Copiar tabela</button></div></header>
  ${faixa('projecao')}
  <div class="scroll"><table id="tProj"></table></div>
  <p class="note" id="projNote"></p>
  ${olhar('A quantidade comprada de cada item e o último preço médio mensal pago.','Das notas de compra.','O plano de produção, os contratos e o preço de mercado. A projeção repete o volume do período e não prevê alta nem queda da demanda.')}
</section>

<section class="sec" id="meta" data-clarity-mask="true">
  <header><h2>Meta de economia: quanto falta para voltar ao orçamento</h2>
    <div class="ctl"><button class="btn" type="button" data-copy="tMeta">Copiar tabela</button></div></header>
  <div class="metaform">
    <div class="modos" role="group" aria-label="Como você quer informar o orçamento"><button type="button" class="btn" data-modo="total" aria-pressed="true">Orçamento total</button><button type="button" class="btn" data-modo="item" aria-pressed="false">Preço orçado por item</button><button type="button" class="btn" data-modo="reduz" aria-pressed="false">Não tenho orçamento</button></div>
    <div id="mTotal"><label for="orc">Orçamento de compras para 12 meses (R$)</label><input type="text" inputmode="decimal" id="orc" placeholder="Ex.: 37.500.000"></div>
    <div id="mReduz" hidden><label for="reduz">Quero gastar quantos % a menos que no período do arquivo?</label><input type="number" id="reduz" value="5" min="0" max="90" step="0.5"></div>
    <div id="mDiv"><label for="divisao">Como dividir a meta pelos itens</label><select id="divisao"><option value="peso">Pelo peso de cada item no gasto</option><option value="menor">Pelo menor preço que a empresa já pagou</option></select></div>
    <div id="mItem" hidden><label for="orcItens">Um item por linha: descrição ou código, ponto e vírgula, preço orçado. Também aceita colar duas colunas do Excel.</label><textarea id="orcItens" rows="6" spellcheck="false" placeholder="Açúcar cristal; 3,30"></textarea><button type="button" class="btn" id="orcPreenche">Preencher com os 20 itens de maior gasto, ao preço médio do período</button></div>
    <div><label for="receita">Receita líquida prevista para 12 meses (R$), se quiser ver o efeito na margem</label><input type="text" inputmode="decimal" id="receita" placeholder="Opcional"></div>
  </div>
  <p class="note" id="metaAviso" role="status"></p>
  ${faixa('meta')}
  <div class="kpis" id="metaKpis"></div>
  <div class="scroll"><table id="tMeta"></table></div>
  <p class="note" id="metaNote"></p>
  ${alem('Além do SPED'+IA,'Do item para a negociação','A inteligência artificial busca fornecedores para o item e escreve o pedido de cotação. Use os botões de cada linha da tabela. O seu preço-alvo não é levado para a outra ferramenta nem aparece no pedido.','<small>Está liberada por tempo limitado e só pede um cadastro. A ferramenta abre já com o nome do item.</small>')}
  ${olhar('A diferença entre o que as compras vão custar em 12 meses e o que estava no orçamento.','O gasto previsto vem do SPED e é o mesmo da projeção acima. O orçamento é o que você informa aqui, e ele não sai do seu navegador.','O orçamento, os serviços contratados, o frete e o IPI. Use um orçamento só de mercadorias, na mesma base de impostos escolhida no alto da página.')}
</section>

<section class="sec" id="leitura">
  <header><h2>O que fazer com tudo isso: relatório de inteligência</h2>
    <div class="ctl"><button class="btn" type="button" id="btnLeitura">Copiar relatório</button></div></header>
  <p id="resumoLeitura"></p>
  <ul class="achados" id="achados"></ul>
  <p class="note">Não some os valores: o mesmo item pode aparecer em mais de um ponto. Confira cada ponto antes de decidir. Se você mudar os filtros ou corrigir o risco de um item, este relatório muda junto.</p>
  ${olhar('Todos os quadros desta página juntos. Por exemplo: um item que ficou mais caro e também tem estoque alto.','Só do seu arquivo. As conclusões seguem regras fixas, iguais para todas as empresas. Aqui não usamos inteligência artificial.','Preço de mercado, contratos e pedidos em aberto.')}
  ${alem('No Vendor','Acompanhe os gastos todo dia, sem esperar o SPED do mês','No Vendor, cada pedido de compra já entra na categoria certa. Você vê o gasto por categoria e por fornecedor sempre atualizado.','<a class="btn" href="'+VER+'">Quero ver com os meus dados</a>')}
</section>
<section class="sec">
  <h2>De onde vieram estes números</h2>
  <p class="note">Tudo o que está nesta página foi calculado só com o arquivo do SPED Fiscal: as notas de compra, o cadastro de fornecedores e itens, o inventário e o estoque mensal, quando informado. A exceção é o crédito de CBS e IBS, que usa o regime de cada fornecedor. O relatório fica mais preciso quando o SPED é cruzado com outros dados da empresa, como o plano de produção, o relatório de vendas e os pedidos em aberto. Prazo e pontualidade de entrega não aparecem, porque dependem do pedido de compra, que não está no SPED. Notas canceladas e complementares ficam de fora, e o IPI não entra no valor dos itens. Para a sua equipe fiscal: usamos os registros 0000, 0150, 0200, 0220, C100, C170, H005 e H010. O Bloco K, de produção e estoque, não é lido.</p>
</section>`;
const $=id=>document.getElementById(id);
const fR=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const fP=n=>n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:n<10?4:2});
const fN=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:0});
const fPct=n=>(n>0?'+':'')+(n*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
// Ganho e perda sem sinal: a cor e a palavra dizem o sentido (verde, a menos; vermelho, a mais).
const maisMenos=n=>Math.abs(n)<.5?'<td class="num">0</td>':'<td class="num '+(n>0?'up':'down')+'">'+fN(Math.abs(n))+' <small>a '+(n>0?'mais':'menos')+'</small></td>';
const subiuCaiu=(n,cor)=>Math.abs(n)<.0005?'<td class="num">igual</td>':'<td class="num'+(cor?n>0?' up':' down':'')+'"><small>'+(n>0?'subiu':'caiu')+'</small> '+fPct(Math.abs(n)).replace('+','')+'</td>';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mesBR=m=>m.slice(5)+'/'+m.slice(2,4);
const dataBR=d=>d?d.slice(0,2)+'/'+d.slice(2,4)+'/'+d.slice(4):'';
const docBR=c=>c.length===14?c.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,'$1.$2.$3/$4-$5'):c.length===11?c.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,'$1.$2.$3-$4'):c;
let dados=null, exemplo=true;

// ---- Crédito de CBS e IBS por fornecedor, com as regras de 2027 e supondo que a empresa continue com ele ----
// Mesmas premissas da ferramenta Fornecedores na Reforma. Antes da busca, a conta supõe o regime regular e a tela diz "até".
const ALIQ={regular:.105,simples:.0062,mei:0}, NOME_REG={regular:'Regime regular',simples:'Simples Nacional',mei:'MEI'};
const EX_REG={F04:'simples',F09:'simples',F12:'simples'}; // regimes do exemplo fictício
const MAX_BUSCA=40, LOTE=5; // a tabela mostra 40 fornecedores; o serviço recebe 5 CNPJs por vez
let regimes={}, buscando=false, avisoBusca='';
const cnpjDe=x=>{const c=String(x.doc||'').toUpperCase().replace(/[^0-9A-Z]/g,'');return /^[0-9A-Z]{12}\d{2}$/.test(c)?c:'';};
function credito(x){
  const temNota=exemplo||cnpjDe(x); if(!temNota) return {tipo:'fora'}; // pessoa física, estrangeiro ou cadastro sem CNPJ
  const r=exemplo?EX_REG[x.cod]||'regular':regimes[cnpjDe(x)], certo=r in ALIQ, k=certo?r:'regular';
  const base=k==='regular'?Math.max(0,x.bruto-x.icms-x.pc):x.bruto;
  return {tipo:certo?r:'sem',v:base*ALIQ[k],procurado:!!r};
}
function celCredito(x){
  const c=credito(x);
  if(c.tipo==='fora') return '<td><span class="muted">Sem CNPJ</span></td><td class="num"><span class="muted">Não calculado</span></td>';
  if(c.tipo==='sem') return '<td><span class="muted">'+(c.procurado?'Não encontrado':'A buscar')+'</span></td><td class="num">até '+fN(c.v)+'</td>';
  return '<td>'+(c.tipo==='regular'?NOME_REG.regular:'<span class="flag">'+NOME_REG[c.tipo]+'</span>')+'</td><td class="num"><b>'+fN(c.v)+'</b></td>';
}
function somaCredito(an){
  const s={v:0,sem:0,fora:0,peq:[]};
  for(const x of an.forn){ const c=credito(x); if(c.tipo==='fora'){ s.fora++; continue; } s.v+=c.v; if(c.tipo==='sem') s.sem++; else if(c.tipo!=='regular') s.peq.push({x,v:c.v}); }
  return s;
}
const totCredito=an=>{const s=somaCredito(an);return (s.sem?'até ':'')+fN(s.v);};
const aBuscar=an=>[...new Set(an.forn.slice(0,MAX_BUSCA).map(cnpjDe).filter(c=>c&&!regimes[c]))];
function textoCredito(an){
  const s=somaCredito(an), n=s.peq.length, falta=exemplo?0:aBuscar(an).length;
  // Capítulos 01 a 21 (alimentos e agropecuários) e 30 (medicamentos): parte deles tem alíquota reduzida ou zero.
  const red=an.linhas.reduce((v,l)=>{const c=+((dados.itens[l.item]||{}).ncm||'').slice(0,2);return v+(c>=1&&c<=21||c===30?l.v:0);},0);
  let t='Nas compras deste relatório, a sua empresa recupera '+(s.sem||red>0?'até ':'cerca de ')+'<b>'+fR(s.v)+'</b>.';
  if(n){ const g=s.peq.reduce((a,p)=>a+p.x.v,0), a=s.peq.reduce((a,p)=>a+Math.max(0,Math.max(0,p.x.bruto-p.x.icms-p.x.pc)*ALIQ.regular-p.v),0);
    t+=' '+(n===1?'Um fornecedor do Simples Nacional ou MEI recebe':n+' fornecedores do Simples Nacional ou MEI recebem')+' '+(an.total?fPct(g/an.total).replace('+',''):'0%')+' do gasto e '+(n===1?'gera':'geram')+' <b>'+fR(a)+' a menos</b> de crédito do que fornecedores do regime regular.'; }
  if(red>0) t+=' Atenção: '+fPct(red/an.total).replace('+','')+' do gasto é com alimentos, produtos agropecuários ou medicamentos. Parte deles tem alíquota reduzida ou zero e gera menos crédito do que está aqui.';
  if(falta) t+=' Busque o regime de cada fornecedor para trocar o "até" pelo valor estimado de cada um.';
  else if(s.sem) t+=' O "até" vale para os fornecedores cujo regime não foi encontrado ou que estão depois dos '+MAX_BUSCA+' maiores.';
  if(avisoBusca) t+=' <span class="flag">'+avisoBusca+'</span>';
  $('crTxt').innerHTML=an.forn.length?t:'';
  const b=$('crBusca'); b.hidden=!falta; b.disabled=buscando; b.textContent=buscando?'Buscando…':avisoBusca?'Buscar de novo':'Buscar o regime dos fornecedores';
  $('crAviso').textContent=exemplo?'Neste exemplo, os regimes são fictícios.':falta?'A busca envia só o CNPJ dos fornecedores.':'';
}
async function buscarRegimes(){
  if(buscando||exemplo||!krAn) return;
  const de=dados, fila=aBuscar(krAn), cod=window.Acesso&&Acesso.codigo?Acesso.codigo():''; let achou=0;
  buscando=true; avisoBusca=''; textoCredito(krAn);
  try{
    for(let i=0;i<fila.length&&dados===de;i+=LOTE){
      const lote=fila.slice(i,i+LOTE);
      const r=await fetch(window.FERRAMENTAS_API+'/cnpj',{method:'POST',headers:{'Content-Type':'application/json','X-Acesso':cod},body:JSON.stringify({cnpjs:lote})});
      if(!r.ok) throw r.status;
      const j=await r.json();
      for(const c of j.cnpjs||[]){ const d=cnpjDe({doc:c&&c.cnpj}); if(!lote.includes(d)) continue;
        if(c.estado==='ativa'&&c.regime in ALIQ){ regimes[d]=c.regime; achou++; } else if(c.estado!=='nao_consultado') regimes[d]='nao'; }
    }
    if(dados===de&&fila.some(c=>!regimes[c])) avisoBusca='A consulta não respondeu para alguns fornecedores.';
  }catch(e){ if(dados===de) avisoBusca=e===401?'O seu acesso não foi reconhecido. Abra de novo o link que chegou no seu e-mail.':e===429?'Muitas consultas seguidas. Espere um minuto e continue.':'A consulta não respondeu agora. Tente de novo em alguns minutos.'; }
  buscando=false; desenhar();
  if(achou) document.dispatchEvent(new Event('sped-regimes'));
}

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
  if(!an.linhas.length){ $('erro').textContent='Nenhum item de nota de entrada foi encontrado com os filtros atuais. Confira se o arquivo é o SPED Fiscal e se ele traz os itens das notas (registro C170), ou desmarque a opção "Contar só compras".'; }
  const k=[['Gasto analisado',fR(an.total),an.meses.length+' meses',''],
    ['Fornecedores',fN(an.forn.length),an.forn[0]?'Maior: '+fPct(an.forn[0].part).replace('+','')+' do gasto':'',''],
    ['Itens comprados',fN(an.itens.length),fN(an.notas)+' notas de entrada',''],
    ['Pago a '+(an.ppv>=0?'mais':'menos')+' por preço',fR(Math.abs(an.ppv)),an.total?fPct(Math.abs(an.ppv/an.total)).replace('+','')+' do gasto':'',an.ppv>0?'bad':'ok'],
    ['Economia possível',fR(an.pot),'Comprando do mais barato de cada item',''],
    ['Impostos nas notas',fR(an.impostos),an.bruto?fPct(an.impostos/an.bruto).replace('+','')+' do valor comprado':'',''],
    ['Estoque no inventário',an.vlEstoque?fR(an.vlEstoque):'Sem inventário',an.dtInv?'Em '+dataBR(an.dtInv):'O arquivo não traz','']];
  $('kpis').innerHTML=k.map(x=>'<div class="kpi '+x[3]+'"><span>'+x[0]+'</span><b>'+x[1]+'</b><small class="muted">'+x[2]+'</small></div>').join('');

  // Cubo
  const rows=cubo(dados,an,$('dim').value,15); const mx=Math.max(1,...rows.flatMap(r=>an.meses.map(m=>r.mes[m]||0)));
  $('tCubo').innerHTML='<thead><tr><th>'+esc($('dim').selectedOptions[0].textContent)+'</th>'+an.meses.map(m=>'<th class="num">'+mesBR(m)+'</th>').join('')+'<th class="num">Total</th><th class="num">%</th></tr></thead><tbody>'+
    rows.map(r=>'<tr><td class="t">'+esc(r.nome)+'</td>'+an.meses.map(m=>{const v=r.mes[m]||0;return '<td class="num" style="background:color-mix(in srgb,var(--accent) '+Math.round(v/mx*38)+'%,transparent)">'+(v?fN(v):'')+'</td>';}).join('')+'<td class="num"><b>'+fN(r.tot)+'</b></td><td class="num">'+(an.total?(r.tot/an.total*100).toFixed(1).replace('.',','):'0')+'</td></tr>').join('')+
    '<tr class="tot"><td>Total</td>'+an.meses.map(m=>'<td class="num">'+fN(rows.reduce((s,r)=>s+(r.mes[m]||0),0))+'</td>').join('')+'<td class="num">'+fN(an.total)+'</td><td class="num">100</td></tr></tbody>';

  // Preço e PPV
  const pr=[...an.itens].sort((a,b)=>Math.abs(b.ppv)+b.pot-(Math.abs(a.ppv)+a.pot)).slice(0,40);
  $('tPrecos').innerHTML='<thead><tr><th>Item</th><th>Un</th><th class="num">Gasto</th><th class="num">Preço inicial</th><th class="num">Preço final</th><th class="num">Variação</th><th>Preço por mês</th><th class="num">Pago por causa do preço</th><th class="num">Fornec.</th><th>Mais barato</th><th class="num">Economia possível</th></tr></thead><tbody>'+
    pr.map(x=>'<tr><td class="t">'+esc(x.descr)+'</td><td>'+esc(x.un)+'</td><td class="num">'+fN(x.v)+'</td><td class="num">'+fP(x.base)+'</td><td class="num">'+fP(x.ult)+'</td>'+subiuCaiu(x.varp,true)+'<td>'+spark(x.serie)+'</td>'+maisMenos(x.ppv)+'<td class="num">'+x.nForn+'</td><td class="t">'+(x.nForn>1?esc((dados.parts[x.melhor]||{}).nome||x.melhor):'<span class="muted">Um só fornecedor</span>')+'</td><td class="num">'+(x.pot?fN(x.pot):'')+'</td></tr>').join('')+'</tbody>';

  // ABC
  const cls={A:{n:0,v:0},B:{n:0,v:0},C:{n:0,v:0}}; for(const x of an.itens){cls[x.classe].n++;cls[x.classe].v+=x.v;}
  $('abcbar').innerHTML=['A','B','C'].map(c=>'<div class="p'+c+'" style="flex:'+Math.max(cls[c].v,an.total*.04)+'">'+c+': '+cls[c].n+' itens, '+(an.total?Math.round(cls[c].v/an.total*100):0)+'%</div>').join('');
  $('tAbc').innerHTML='<thead><tr><th>Classe</th><th>Item</th><th>Tipo</th><th class="num">Quantidade</th><th>Un</th><th class="num">Gasto</th><th class="num">% acumulado</th></tr></thead><tbody>'+
    an.itens.slice(0,60).map(x=>'<tr><td><span class="pill p'+x.classe+'">'+x.classe+'</span></td><td class="t">'+esc(x.descr)+'</td><td>'+esc(TIPO[x.tipo]||'')+'</td><td class="num">'+fN(x.q)+'</td><td>'+esc(x.un)+'</td><td class="num">'+fN(x.v)+'</td><td class="num">'+(x.acum*100).toFixed(1).replace('.',',')+'</td></tr>').join('')+'</tbody>';

  desenharKraljic(an);

  // Fornecedores
  $('tForn').innerHTML='<thead><tr><th>Fornecedor</th><th>CNPJ ou CPF</th><th>UF</th><th class="num">Gasto</th><th class="num">% do gasto</th><th>Regime</th><th class="num">Crédito de CBS<br>e IBS em 2027</th><th class="num">ICMS</th><th class="num">PIS e COFINS</th><th class="num">IPI</th><th class="num">Impostos</th><th class="num">% da compra</th><th class="num">Itens</th><th class="num">Notas</th></tr></thead><tbody>'+
    an.forn.slice(0,40).map(x=>'<tr><td class="t">'+esc(x.nome)+'</td><td class="num">'+esc(docBR(x.doc))+'</td><td>'+esc(x.uf)+'</td><td class="num">'+fN(x.v)+'</td><td class="num">'+(x.part*100).toFixed(1).replace('.',',')+'</td>'+celCredito(x)+'<td class="num">'+fN(x.icms)+'</td><td class="num">'+fN(x.pc)+'</td><td class="num">'+fN(x.ipi)+'</td><td class="num"><b>'+fN(x.imp)+'</b></td><td class="num">'+(x.carga*100).toFixed(1).replace('.',',')+'</td><td class="num">'+x.itens+'</td><td class="num">'+x.notas+'</td></tr>').join('')+
    '<tr class="tot"><td>Total</td><td></td><td></td><td class="num">'+fN(an.total)+'</td><td class="num">100</td><td></td><td class="num"><b>'+totCredito(an)+'</b></td><td class="num">'+fN(an.forn.reduce((s,x)=>s+x.icms,0))+'</td><td class="num">'+fN(an.forn.reduce((s,x)=>s+x.pc,0))+'</td><td class="num">'+fN(an.forn.reduce((s,x)=>s+x.ipi,0))+'</td><td class="num">'+fN(an.impostos)+'</td><td class="num">'+(an.bruto?(an.impostos/an.bruto*100).toFixed(1).replace('.',','):'0')+'</td><td></td><td></td></tr></tbody>';
  textoCredito(an);

  // Estoque
  desenharConsumo(an);
  const temUso=an.estoque.some(x=>x.medido);
  if(an.estoque.length){
    $('tEst').innerHTML='<thead><tr><th>Item</th><th class="num">Quantidade</th><th>Un</th><th class="num">Valor</th><th class="num">Dura quantos dias</th><th>Atenção</th>'+(temUso?'<th>Calculado por</th>':'')+'</tr></thead><tbody>'+
      an.estoque.slice(0,40).map(x=>{const c=x.cobertura;return '<tr><td class="t">'+esc(x.descr)+'</td><td class="num">'+fN(x.qtd)+'</td><td>'+esc(x.un)+'</td><td class="num">'+fN(x.vl)+'</td><td class="num">'+(c==null?'':fN(c))+'</td><td>'+(x.semUn?'<span class="muted">Conferir unidade</span>':c==null?'<span class="muted">'+(x.medido?'Sem uso recente':'Sem compra no período')+'</span>':c>90?'<span class="flag">Acima de 90 dias</span>':'')+'</td>'+(temUso?'<td class="muted">'+(x.medido?'Consumo':'Compras')+'</td>':'')+'</tr>';}).join('')+'</tbody>';
    $('estNote').textContent=(temUso&&an.kNovo?'O estoque dos itens calculados por consumo é o do fim de '+mesBR(an.uso.mes)+(an.dtInv?'. O dos outros itens é o do inventário de '+dataBR(an.dtInv):'')+'.':'O inventário é a foto de um só dia: '+dataBR(an.dtInv)+'.')+' O que entrou ou saiu depois não aparece aqui.';
    const e=parado(an).find(x=>!x.medido)||an.estoque.find(x=>x.cobertura!=null&&!x.medido);
    $('estComo').innerHTML=(temUso?'<b>Como calculamos.</b> Nos itens em que o consumo foi medido, dividimos o estoque pelo consumo médio por dia dos últimos '+MESES_RITMO+' meses. '+(e?'Nos outros, usamos o ritmo das compras: dividimos a quantidade no inventário pela média comprada por dia.':''):'<b>Como estimamos.</b> Estes arquivos não trazem o estoque de cada mês. Usamos o ritmo das compras no lugar do consumo: dividimos a quantidade no inventário pela média comprada por dia.')+
      (e?' Exemplo: há '+fN(e.qtd)+' '+esc(e.un)+' de '+esc(e.descr)+' e a empresa compra, em média, '+fP(e.qtd/e.cobertura)+' '+esc(e.un)+' por dia. Dá para '+fN(e.cobertura)+' dias.':'')+
      (e?' Se a empresa comprou muito mais ou muito menos do que usou, a conta erra.':'')+' Confirme com as saídas do seu sistema antes de decidir.';
  } else { $('tEst').innerHTML=''; $('estComo').textContent=''; $('estNote').textContent='Estes arquivos não trazem o inventário. Ele costuma vir na escrituração de fevereiro, com a posição de 31 de dezembro.'; }
}

// Consumo medido pelo estoque de cada mês. comprouMais: o que entrou além do que saiu, ao preço médio do período.
function comprouMais(an){ return an.itens.map(x=>{const u=an.uso.itens[x.cod]; return u?{x,u,v:(u.entrou-u.usou)*x.medio}:null;}).filter(Boolean); }
function barras(serie){
  const w=96,h=24,mx=Math.max(...serie.map(s=>s.q))||1,p=w/serie.length;
  return '<svg class="sp" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Consumo mensal">'+serie.map((s,i)=>'<rect x="'+(i*p+.5).toFixed(1)+'" y="'+(h-s.q/mx*h).toFixed(1)+'" width="'+(p-1).toFixed(1)+'" height="'+(s.q/mx*h).toFixed(1)+'" fill="var(--accent)"><title>'+mesBR(s.mes)+': '+fN(s.q)+'</title></rect>').join('')+'</svg>';
}
function desenharConsumo(an){
  const U=comprouMais(an), n=an.uso.meses.length;
  if(!U.length){
    $('tUso').innerHTML=''; $('usoNote').textContent='';
    $('usoComo').innerHTML='<b>Consumo não calculado.</b> '+(!an.uso.temK?'Estes arquivos não trazem o estoque de cada mês, que fica no Bloco K do SPED. Nem toda empresa é obrigada a informar.':!n?'Para calcular, precisamos do estoque no fim de '+(MESES_RITMO+1)+' meses seguidos. Carregue mais meses.':'O estoque e as compras destes arquivos não fecham. Confira os itens com a sua equipe fiscal.')+' Por isso, os dias de estoque do próximo quadro usam o ritmo das compras.';
    return;
  }
  const e=U[0], s=e.u.serie[e.u.serie.length-1];
  $('usoComo').innerHTML='<b>Como calculamos.</b> Consumo é o estoque no começo do mês, mais o que a empresa comprou, menos o estoque no fim do mês. Exemplo de '+mesBR(s.mes)+', em '+esc(e.x.un)+' de '+esc(e.x.descr)+': '+fN(s.ini)+' + '+fN(s.ent)+' - '+fN(s.fim)+' = '+fN(s.q)+'.';
  $('tUso').innerHTML='<thead><tr><th>Item</th><th>Un</th><th class="num">Estoque</th><th class="num">Usa por mês</th><th class="num">Acaba em</th><th>Consumo por mês</th><th class="num">Mudança recente</th><th class="num">Comprou</th><th class="num">Usou</th><th class="num">Diferença</th></tr></thead><tbody>'+
    U.slice(0,40).map(({x,u})=>{const d=u.entrou-u.usou; return '<tr><td class="t">'+esc(x.descr)+'</td><td>'+esc(x.un)+'</td><td class="num">'+fN(u.estoque)+'</td><td class="num">'+fN(u.diario*30)+'</td><td class="num">'+(u.dias==null?'<span class="muted">Sem uso recente</span>':u.dias>730?'Mais de 2 anos':'<b>'+acabaEm(an.uso.mes,u.dias).toLocaleDateString('pt-BR')+'</b> <small>'+conta(Math.round(u.dias),'dia','dias')+'</small>')+'</td><td>'+barras(u.serie)+'</td>'+(u.varia==null?'<td></td>':subiuCaiu(u.varia,false))+'<td class="num">'+fN(u.entrou)+'</td><td class="num">'+fN(u.usou)+'</td><td class="num">'+(Math.abs(d)<.5?'0':fN(Math.abs(d))+' <small>'+(d>0?'a mais no estoque':'a menos no estoque')+'</small>')+'</td></tr>';}).join('')+'</tbody>';
  const fora=an.itens.filter(x=>!an.uso.itens[x.cod]).length;
  $('usoNote').textContent='Período medido: '+mesBR(an.uso.meses[0])+' a '+mesBR(an.uso.mes)+'. "Usa por mês" é a média dos últimos '+MESES_RITMO+' meses. "Mudança recente" compara esses meses com os '+MESES_RITMO+' anteriores. "Acaba em" supõe que o consumo continue igual e que nada mais chegue: não é uma previsão de demanda.'+(fora?' '+conta(fora,'item comprado ficou','itens comprados ficaram')+' de fora, porque o arquivo não traz o estoque mensal deles ou porque a conta não fecha.':'');
}

// Matriz de Kraljic: quadros, gráfico e tabela
const QUAD={estrategico:['Estratégico','Gasto alto, risco alto','Feche contrato longo, prepare um segundo fornecedor e acompanhe de perto.'],
  alavancagem:['Alavancagem','Gasto alto, risco baixo','Peça várias cotações e compre volumes maiores para baixar o preço.'],
  gargalo:['Gargalo','Gasto menor, risco alto','Não deixe faltar: guarde um estoque de segurança e tenha outro fornecedor.'],
  rotina:['Não crítico','Gasto menor, risco baixo','Gaste pouco tempo: use catálogo, pedido automático e menos fornecedores.']};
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
  $('krBusca').textContent=alvo?'A inteligência artificial procura empresas que vendem '+alvo.descr+', que hoje você compra de um só fornecedor. Para buscar outro item, clique nele no gráfico abaixo.':'Todos os itens do arquivo já têm mais de um fornecedor.';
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
  $('tKr').innerHTML='<thead><tr><th>Item</th><th>Quadro</th><th class="num">Gasto</th><th>Classe</th><th class="num">Fornec.</th><th class="num">Maior fornec.</th><th class="num">Variação do preço</th><th class="num">Estoque (dias, estimado)</th><th class="num">Risco</th><th>Corrigir o risco</th></tr></thead><tbody>'+
    vis.map(x=>'<tr data-linha="'+esc(x.cod)+'"'+(krSel===x.cod?' class="sel"':'')+'><td class="t">'+esc(x.descr)+'</td><td>'+QUAD[x.quad][0]+'</td><td class="num">'+fN(x.v)+'</td><td><span class="pill p'+x.classe+'">'+x.classe+'</span></td><td class="num">'+x.nForn+'</td><td class="num">'+fN(x.maior*100)+'%</td>'+subiuCaiu(x.varp,false)+'<td class="num">'+(x.cobertura==null?'':fN(x.cobertura))+'</td><td class="num" title="Concentração '+fN(x.pConc)+', preço '+fN(x.pPreco)+', estoque '+fN(x.pEst)+'">'+fN(x.auto)+'</td><td><select data-risco="'+esc(x.cod)+'" aria-label="Risco de '+esc(x.descr)+'">'+[['','Automático'],['alto','Alto'],['baixo','Baixo']].map(o=>'<option value="'+o[0]+'"'+(x.aj===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></td></tr>').join('')+'</tbody>';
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
// Em que conta se apoiam os dias de estoque destes itens: consumo medido, ritmo das compras ou os dois.
const baseDias=l=>l.every(e=>e.medido)?'pelo consumo medido':l.some(e=>e.medido)?'pelo consumo medido ou, onde ele falta, pelo ritmo das compras':'pelo ritmo das compras';
const maiuscula=t=>t[0].toUpperCase()+t.slice(1);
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
    listaMax(unA.map(x=>x.descr),4)+(unA.length===1?' soma ':' somam ')+fR(vUn)+', ou '+pc(vUn/an.total)+' do gasto, sem outro fornecedor nas notas.',
    'Procure um segundo fornecedor, mesmo que para comprar pouco dele, e combine o preço em contrato.',vUn,'comprados de um só fornecedor');
  // 5. Concentração por fornecedor
  const f0=an.forn[0], t3=an.forn.slice(0,3).reduce((s,x)=>s+x.part,0);
  if(f0&&an.forn.length>3) add(f0.part>=.3?'agir':'acompanhar','fornecedores','Três fornecedores ficam com '+pc(t3)+' do gasto',
    lista(an.forn.slice(0,3).map(x=>x.nome+' ('+pc(x.part)+')'))+'. São '+fN(an.forn.length)+' fornecedores no total.',
    'Trate esses três em uma conversa anual de volume e condição, não pedido a pedido.',f0.v,'com o maior fornecedor');
  // 6. Estoque parado, com destaque para o que também encareceu
  const alto=parado(an);
  if(alto.length){
    const vE=alto.reduce((s,e)=>s+e.exc,0), caro=alto.map(e=>an.itens.find(x=>x.cod===e.cod)).filter(x=>x&&x.varp>=.1).slice(0,3);
    add('agir','estoque','Estoque acima de 90 dias (estimativa)',maiuscula(baseDias(alto))+', há '+fR(vE)+' além do necessário para 90 dias em '+conta(alto.length,'item','itens')+'. '+(alto.length===1?'É ':'O maior é ')+alto[0].descr+', com estoque para '+fN(alto[0].cobertura)+' dias.'+
      (caro.length?' Atenção: '+lista(caro.map(x=>x.descr+' (+'+pc(x.varp)+')'))+(caro.length===1?' também ficou mais caro':' também ficaram mais caros')+' no período.':''),
      caro.length?'Confirme com as saídas de estoque do seu sistema. Se sobrar mesmo, reduza as próximas compras desses itens. Se você comprou antes para fugir de um aumento, confira se valeu a pena.':'Confirme com as saídas de estoque do seu sistema. Se sobrar mesmo, compre menos desses itens até o estoque voltar ao normal.',vE,'acima de 90 dias');
  }
  // 7. Pouco estoque e um só fornecedor
  const falta=K.filter(x=>x.nForn===1&&x.cobertura!=null&&x.cobertura<21).sort((a,b)=>a.cobertura-b.cobertura);
  if(falta.length) add('agir','kraljic','Risco de faltar material',
    listaMax(falta.map(x=>x.descr+' ('+fN(x.cobertura)+' dias)'),4)+(falta.length===1?' tem':' têm')+' estoque para menos de 21 dias, '+baseDias(falta.map(x=>est[x.cod]))+', e um só fornecedor.',
    'Confirme as próximas entregas e defina um estoque mínimo. Um item barato também pode parar a produção.',falta.reduce((s,x)=>s+x.v,0),'em compras desses itens');
  // 7b. Comprou mais do que usou, e consumo que mudou de ritmo
  const mais=comprouMais(an).filter(l=>l.v>0).sort((a,b)=>b.v-a.v), vM=mais.reduce((s,l)=>s+l.v,0), g=mais.filter(l=>l.u.entrou>l.u.usou*1.1);
  if(g.length&&vM>an.total*.001) add('agir','consumo','A empresa comprou mais do que usou',
    listaMax(g.map(l=>l.x.descr+' ('+fR(l.v)+')'),3)+(g.length===1?' ficou':' ficaram')+' com compras pelo menos 10% acima do consumo entre '+mesBR(an.uso.meses[0])+' e '+mesBR(an.uso.mes)+'. A diferença foi para o estoque.',
    'Antes da próxima compra, use o consumo por mês como referência de quantidade.',g.reduce((s,l)=>s+l.v,0),'comprados além do consumo');
  const rit=comprouMais(an).filter(l=>l.x.classe!=='C'&&l.u.varia!=null&&Math.abs(l.u.varia)>=.15).sort((a,b)=>b.x.v-a.x.v);
  if(rit.length) add('acompanhar','consumo','O consumo mudou de ritmo',listaMax(rit.map(l=>l.x.descr+' ('+(l.u.varia>0?'subiu ':'caiu ')+pc(l.u.varia)+')'),3)+': é a diferença entre os últimos '+MESES_RITMO+' meses e os '+MESES_RITMO+' anteriores.','Pergunte à produção se a mudança continua antes de fechar o volume com o fornecedor.',rit[0].x.v,'em compras de '+rit[0].x.descr);
  // 8. Cauda
  const cauda=an.itens.filter(x=>x.classe==='C'), vC=cauda.reduce((s,x)=>s+x.v,0);
  if(cauda.length>=5) add('acompanhar','abc','Muito item para pouco gasto',conta(cauda.length,'item','itens')+' da classe C, '+pc(cauda.length/an.itens.length)+' dos itens comprados, somam só '+pc(vC/an.total)+' do gasto.','Automatize esses pedidos por catálogo ou contrato e guarde o tempo do comprador para a classe A.',vC,'em itens da classe C');
  // 9. Dados a conferir antes de usar
  const est2=an.itens.filter(x=>x.serie.length>1&&(Math.max(...x.serie.map(q=>q.p))/Math.min(...x.serie.map(q=>q.p))>3));
  if(est2.length) add('conferir','precos','Preço que varia mais de três vezes',listaMax(est2.map(x=>x.descr),3)+(est2.length===1?' tem':' têm')+' preço mensal com diferença grande demais para ser só mercado.','Confira se o item foi comprado em unidades diferentes, como caixa e quilo.');
  const nomeI=c=>(d.itens[c]||{}).descr||c;
  if(an.semConv.length) add('conferir','estoque','Unidade da compra diferente da do estoque',listaMax(an.semConv.map(nomeI),3)+(an.semConv.length===1?' foi comprado':' foram comprados')+' numa unidade e '+(an.semConv.length===1?'está':'estão')+' no cadastro em outra, sem a conversão no arquivo. Por isso, não calculamos os dias de estoque.','Peça ao responsável pelo cadastro quantas unidades de estoque vêm em cada unidade de compra, como quantos quilos tem a caixa.');
  if(an.uso.erro.length) add('conferir','consumo','Estoque e compras que não fecham',listaMax(an.uso.erro.map(nomeI),3)+(an.uso.erro.length===1?' tem':' têm')+' no fim do mês mais estoque do que seria possível com as compras do arquivo. Por isso, não calculamos o consumo.','Peça à equipe fiscal para conferir o Bloco K e as notas de importação ou de produtor rural, que às vezes vêm sem os itens.');
  if(an.uso.igual.length) add('conferir','consumo','Estoque igual todos os meses',listaMax(an.uso.igual.map(nomeI),3)+(an.uso.igual.length===1?' aparece':' aparecem')+' com a mesma quantidade em estoque em todos os meses.','Confirme se a quantidade foi contada ou só repetida de um mês para o outro. Se foi repetida, o consumo desse item não vale.');
  if(!an.estoque.length) add('conferir','estoque','Sem inventário nestes arquivos','O relatório não estima sobra de estoque nem risco de falta, porque o arquivo não traz o inventário.','Inclua o arquivo de fevereiro, que costuma trazer a posição de 31 de dezembro.');
  if(an.meses.length<6) add('conferir','precos','Período curto',(an.meses.length===1?'Há só 1 mês':'Há só '+an.meses.length+' meses')+' de compras. Com tão pouco tempo, a variação de preço e os dias de estoque ficam pouco confiáveis.','Carregue 12 meses para uma leitura mais segura.');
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
  const linha=(n,un,q,h,p,t,c)=>'<tr'+c+'><td class="t">'+n+'</td><td class="num">'+q+'</td><td>'+un+'</td><td class="num">'+fN(h)+'</td><td class="num">'+p+'</td><td class="num"><b>'+fN(t)+'</b></td>'+maisMenos(t-h)+'</tr>', resto=L.slice(20);
  $('tProj').innerHTML=m?'<thead><tr><th>Item</th><th class="num">Quantidade em 12 meses</th><th>Un</th><th class="num">Gasto ao preço médio</th><th class="num">Preço usado</th><th class="num">Projeção</th><th class="num">Diferença</th></tr></thead><tbody>'+
    L.slice(0,20).map(l=>linha(esc(l.x.descr),esc(l.x.un),fN(l.q),l.hoje,fP(l.x.ult*(1+r)),l.fut,'')).join('')+
    (resto.length?linha('Outros ('+resto.length+')','','',resto.reduce((s,l)=>s+l.hoje,0),'',resto.reduce((s,l)=>s+l.fut,0),''):'')+linha('Total','','',H,'',T,' class="tot"')+'</tbody>':'';
  $('projNote').textContent='A projeção repete o volume '+(m===12?'dos 12 meses do arquivo':'de '+conta(m,'mês','meses')+', levado a 12 meses')+' ao último preço pago por item'+(r?', com '+fPct(r)+' de reajuste':'')+'. É uma simulação para planejar o caixa e a negociação, não uma previsão. Ela segue o que a empresa comprou, e não o que ela usou.'+(m&&m<12?' Com menos de 12 meses, a sazonalidade distorce o resultado.':'');
  return m?{T,dif:T-H,top:[...L].sort((a,b)=>(b.fut-b.hoje)-(a.fut-a.hoje))[0],r}:null;
}
// ---- Faixas de destaque: a conclusão de cada quadro, com o valor na frente ----
function desenharDestaques(an,K){
  const poe=(id,valor,titulo,texto)=>{ const d=$('fx-'+id); d.hidden=!valor; d.innerHTML=valor?'<strong>'+esc(valor)+'</strong><div><b>'+esc(titulo)+'</b><p>'+esc(texto)+'</p></div>':''; };
  const pj=desenharProjecao(an); desenharMeta(an);
  if(!an.linhas.length){ for(const id of ['projecao','consumo','cubo','precos','abc','kraljic','fornecedores','estoque']) poe(id,''); $('topo').innerHTML=''; return; }
  const P=v=>fN(v*100)+'%', tipo=cubo(dados,an,'tipo',99)[0], sobe=an.itens.filter(x=>x.ppv>0).sort((a,b)=>b.ppv-a.ppv)[0], A=an.itens.filter(x=>x.classe==='A');
  const un=K.filter(x=>x.impacto&&x.nForn===1), vUn=un.reduce((s,x)=>s+x.v,0), t3=an.forn.slice(0,3), p3=t3.reduce((s,x)=>s+x.part,0), alto=parado(an), exc=alto.reduce((s,e)=>s+e.exc,0);
  const pior=an.ppv>0;
  poe('cubo',P(tipo.tot/an.total),'do gasto está em '+tipo.nome.toLowerCase(),fR(tipo.tot)+' de '+fR(an.total)+' no período. É aí que uma negociação rende mais.');
  poe('precos',an.meses.length>1&&Math.abs(an.ppv)>=1?fR(Math.abs(an.ppv)):'',pior?'foi o que você pagou a mais porque os preços subiram':'foi o que você pagou a menos porque os preços caíram',(sobe?sobe.descr+' foi o que mais pesou: '+fR(sobe.ppv)+'. ':'')+'Comparamos cada compra com o preço do primeiro mês.');
  poe('abc',conta(A.length,'item','itens'),(A.length===1?'responde':'respondem')+' por '+P(A.reduce((s,x)=>s+x.v,0)/an.total)+' do gasto','São '+fN(an.itens.length)+' itens comprados. Comece por '+listaMax(A.map(x=>x.descr),3)+'.');
  poe('kraljic',vUn?fR(vUn):'','em itens importantes que você compra de um só fornecedor',listaMax(un.map(x=>x.descr),3)+(un.length===1?' não tem':' não têm')+' outro fornecedor nas notas do período.');
  poe('fornecedores',an.forn.length>3?P(p3):'','do gasto fica com três fornecedores',lista(t3.map(x=>x.nome))+'. Trate os três em uma negociação anual, não pedido a pedido.');
  poe('estoque',exc?fR(exc):'','em estoque acima de 90 dias (estimativa)',alto.length?'O maior é '+alto[0].descr+', com estoque para '+fN(alto[0].cobertura)+' dias, '+baseDias([alto[0]])+'.':'');
  const cm=comprouMais(an).filter(l=>l.v>0).sort((a,b)=>b.v-a.v), vCm=cm.reduce((s,l)=>s+l.v,0);
  poe('consumo',vCm>=1?fR(vCm):'','é o que a empresa comprou além do que usou',cm.length?cm[0].x.descr+' é o maior caso: '+fR(cm[0].v)+'. Essa diferença foi para o estoque.':'');
  poe('projecao',fR(pj.T),'é o que custam os próximos 12 meses, se o volume se repetir','São '+fR(Math.abs(pj.dif))+(pj.dif>=0?' a mais':' a menos')+' que o mesmo volume ao preço médio do período.'+(pj.top.fut-pj.top.hoje>=1?' '+pj.top.x.descr+' é o item que mais aumenta a conta.':''));
  const c=[]; if(pior&&an.meses.length>1) c.push([fR(an.ppv),'pagos a mais porque os preços subiram','precos']); if(an.pot>=1) c.push([fR(an.pot),'que você pouparia comprando do fornecedor mais barato','precos']); if(exc) c.push([fR(exc),'em estoque acima de 90 dias (estimativa)','estoque']); if(vUn) c.push([fR(vUn),'em itens importantes comprados de um só fornecedor','kraljic']);
  $('topo').innerHTML=c.length?'<h2>Diagnóstico dos gastos</h2><div>'+c.map(x=>'<a href="#'+x[2]+'"><strong>'+x[0]+'</strong><span>'+x[1]+'</span></a>').join('')+'</div><p>Calculamos estes valores com o que está no arquivo. Não some um com o outro, porque o mesmo item pode aparecer em mais de um. <a href="#leitura">Ver o que fazer em cada ponto</a>, <a href="#projecao">ver a projeção das próximas compras</a> ou <a href="#meta">calcular a sua meta de economia</a></p>':'';
}
// ---- Meta de economia: o orçamento informado contra a projeção ----
const ORC_EXEMPLO='37.500.000';
let metaModo='total';
function desenharMeta(an){
  $('mTotal').hidden=metaModo!=='total'; $('mItem').hidden=metaModo!=='item'; $('mReduz').hidden=metaModo!=='reduz'; $('mDiv').hidden=metaModo==='item';
  for(const b of $('meta').querySelectorAll('[data-modo]')) b.setAttribute('aria-pressed',b.dataset.modo===metaModo);
  const limpa=t=>{ $('metaAviso').textContent=t; $('fx-meta').hidden=true; $('metaKpis').innerHTML=''; $('tMeta').innerHTML=''; $('metaNote').textContent=''; };
  if(!an||!an.linhas.length) return limpa('');
  const r=Math.min(1,Math.max(-.5,(parseFloat($('reaj').value)||0)/100)), reduz=metaModo==='reduz', red=parseFloat($('reduz').value)/100, orc=numeroBR($('orc').value), menor=$('divisao').value==='menor', li=metaModo==='item'?lerPrecosOrcados($('orcItens').value,an.itens):null;
  if(reduz&&!(red>=0&&red<=.9)) return limpa('Informe uma redução entre 0% e 90%.');
  if(!li&&!reduz&&!orc) return limpa('Informe o orçamento para calcular a meta.');
  if(li&&!Object.keys(li.precos).length) return limpa(li.fora.length?'Nenhuma linha bateu com os itens do arquivo. Use a descrição ou o código que aparece nas tabelas acima.':'Informe pelo menos um preço orçado para calcular a meta.');
  const M=metaEconomia(an,li?{precos:li.precos,r}:{orcamento:orc,reducao:reduz?red:null,divisao:$('divisao').value,r}), rec=numeroBR($('receita').value);
  $('metaAviso').textContent=li&&li.fora.length?conta(li.fora.length,'linha não foi usada','linhas não foram usadas')+', porque o item não está no arquivo ou falta o preço: '+listaMax(li.fora,3)+'.':'';
  const ok=M.meta<1, fx=$('fx-meta'); fx.hidden=false;
  const margem=rec&&!ok?' Isso equivale a '+(M.meta/rec*100).toLocaleString('pt-BR',{maximumFractionDigits:2})+' ponto(s) percentual(is) da receita, antes do efeito do estoque.':'';
  const top=M.itens[0], igual=!li&&!menor;
  fx.innerHTML='<strong>'+(ok?(li?'Dentro do orçado':fR(-M.falta)):fR(M.meta))+'</strong><div><b>'+(ok?(li?'nenhum item informado está acima do preço orçado':'é a sobra: as compras cabem '+(reduz?'na redução pedida':'no orçamento')):li?'é o que falta economizar nos itens acima do preço orçado':reduz?'é o que falta economizar em 12 meses para chegar lá':'é o que falta economizar em 12 meses para voltar ao orçamento')+'</b><p>'+
    esc((ok?'':'São '+pc(M.meta/M.previsto)+' do gasto previsto.'+(top?' '+top.descr+' tem a maior meta'+(igual?', por pesar mais no gasto':'')+': '+fR(top.meta)+'.':''))+margem)+'</p></div>';
  const k=li?[['Itens com preço orçado',fN(M.comPreco)+' de '+fN(an.itens.length),''],['Acima do orçado',fR(M.meta),M.meta>=1?'bad':''],['Abaixo do orçado',fR(M.abaixo),M.abaixo>=1?'ok':'']]
    :[[reduz?'Gasto do período, menos '+pc(red):'Orçamento',fR(M.orcamento),''],['Gasto previsto em 12 meses',fR(M.previsto),''],[M.falta>0?'Falta economizar':'Sobra',fR(Math.abs(M.falta)),M.falta>0?'bad':'ok']];
  if(M.semRef>=1) k.push(['Sem referência no arquivo',fR(M.semRef),'bad']);
  $('metaKpis').innerHTML=k.map(x=>'<div class="kpi '+x[2]+'"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('');
  const V=M.itens.slice(0,10), resto=M.itens.slice(10), soma=a=>a.reduce((s,l)=>s+l.meta,0);
  $('tMeta').innerHTML=V.length?'<thead><tr><th>Item</th><th class="num">Meta em 12 meses</th><th>Un</th><th class="num">Preço atual</th><th class="num">Preço-alvo</th><th class="num">Reduzir</th><th class="num">Menor preço já pago</th><th>Próximo passo</th></tr></thead><tbody>'+
    V.map(l=>'<tr><td class="t">'+esc(l.descr)+'</td><td class="num"><b>'+fN(l.meta)+'</b></td><td>'+esc(l.un)+'</td><td class="num">'+fP(l.preco)+'</td><td class="num"><b>'+fP(l.alvo)+'</b></td><td class="num">'+pc(1-l.alvo/l.preco)+'</td><td class="num">'+(l.temRef?fP(l.ref):'<span class="muted">Conferir unidade</span>')+'</td><td class="passo"><button type="button" class="btn" data-leva="busca" data-item="'+esc(l.descr)+'">Buscar fornecedores</button> <button type="button" class="btn" data-leva="rfq" data-item="'+esc(l.descr)+'">Pedir cotação</button></td></tr>').join('')+
    (resto.length?'<tr><td>Outros ('+resto.length+')</td><td class="num">'+fN(soma(resto))+'</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>':'')+
    '<tr class="tot"><td>Total</td><td class="num">'+fN(soma(M.itens))+'</td><td></td><td></td><td></td><td></td><td></td><td></td></tr></tbody>':'';
  $('metaNote').textContent=li?'Como ler: o preço-alvo é o preço orçado. Itens sem preço informado não entram na conta. O que ficou abaixo do orçado não foi descontado da meta.'
    :ok?'':!menor?'Como ler: é uma sugestão. Cada item recebe uma parte da meta igual ao peso dele no gasto previsto, por isso a redução em % é a mesma para todos. Compare o preço-alvo com o menor preço que a empresa já pagou: se o alvo ficar abaixo dele, a negociação é mais difícil.':'Como ler: dividimos a meta pelos itens que hoje custam mais do que o menor preço que a sua empresa já pagou no período, no melhor mês ou no fornecedor mais barato. Quanto maior essa diferença, maior a meta do item.'+(M.semRef>=1?' Mesmo voltando todos ao menor preço, ainda faltam '+fR(M.semRef)+'. Para essa parte, será preciso buscar outros fornecedores, rever volumes ou trocar a especificação.':'')+' O preço-alvo é um ponto de partida para a negociação, não uma garantia.';
}
$('meta').addEventListener('input',()=>desenharMeta(krAn));
$('meta').addEventListener('click',ev=>{
  const b=ev.target.closest('[data-modo]'); if(b){ metaModo=b.dataset.modo; desenharMeta(krAn); }
  if(ev.target.id==='orcPreenche'&&krAn){ $('orcItens').value=krAn.itens.slice(0,20).map(x=>x.descr.replace(/;/g,',')+'; '+fP(x.medio)).join('\n'); desenharMeta(krAn); }
});
const TIPOA={agir:['Agir','warn'],acompanhar:['Acompanhar',''],conferir:['Conferir o dado','']};
const SECN={precos:'quais preços subiram',kraljic:'quais itens pedem mais cuidado',fornecedores:'quanto você compra de cada fornecedor',consumo:'quanto a empresa usa de cada item',estoque:'estoque',abc:'itens que mais pesam'};
let lt=null;
function desenharLeitura(an,K){
  if(!an.linhas.length){ lt=null; $('resumoLeitura').textContent='Sem compras para analisar com os filtros atuais.'; $('achados').innerHTML=''; return; }
  lt=leitura(dados,an,K);
  $('resumoLeitura').textContent=lt.resumo;
  $('achados').innerHTML=lt.achados.map(x=>'<li class="achado"><span class="tag '+TIPOA[x.tipo][1]+'">'+TIPOA[x.tipo][0]+'</span><h3>'+esc(x.titulo)+'</h3>'+(x.valor>=1&&x.rotulo?'<div class="val"><strong>'+fR(x.valor)+'</strong> '+esc(x.rotulo)+'</div>':'')+'<p>'+esc(x.texto)+'</p><p><b>O que fazer:</b> '+esc(x.acao)+'</p><a href="#'+x.sec+'">Ver os números: '+SECN[x.sec]+'</a></li>').join('');
}
document.addEventListener('click',ev=>{const a=ev.target.closest('a[href^="#"]'),t=a&&$(a.getAttribute('href').slice(1)); if(t){ev.preventDefault();t.scrollIntoView({block:'start'});}});
$('btnLeitura').addEventListener('click',()=>{
  if(!lt) return; const b=$('btnLeitura');
  const txt=['Diagnóstico dos gastos e das compras'+(exemplo?' (exemplo fictício)':''),(dados.empresa||{}).nome||'',$('base').textContent,'',lt.resumo,''].concat(lt.achados.map((x,i)=>(i+1)+'. ['+TIPOA[x.tipo][0]+'] '+x.titulo+'\n'+x.texto+'\nO que fazer: '+x.acao+'\n'),['Fonte: SPED Fiscal da empresa (notas de entrada, cadastros e inventário). Conclusões por regras fixas, sem IA. '+(Object.keys(regimes).length&&!exemplo?'O regime tributário dos fornecedores foi consultado pelo CNPJ.':'O regime tributário dos fornecedores não foi conferido.'),'Os valores não se somam: o mesmo item pode aparecer em mais de um ponto. Simulação para apoiar compras, não é apuração fiscal. Confira os valores com um contador.']).join('\n');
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
  const item=b.dataset.item||krBuscaItem; // o preço-alvo nunca vai junto
  if(b.dataset.leva==='busca'&&item) levar(P+'buscador-de-fornecedores/','ob_jornada',{item});
  if(b.dataset.leva==='rfq'&&item) levar(P+'gerador-de-rfq/','ob_jornada',{item});
});
let krLarg=innerWidth<600; addEventListener('resize',()=>{const n=innerWidth<600; if(n!==krLarg){krLarg=n; if(krAn) desenharKraljic(krAn);}});

async function lerArquivo(f){
  const buf=await f.arrayBuffer();
  try{ return new TextDecoder('utf-8',{fatal:true}).decode(buf); }catch(e){ return new TextDecoder('windows-1252').decode(buf); }
}
function limparMeta(orc){ metaModo='total'; $('orc').value=orc; $('reduz').value='5'; $('divisao').value='peso'; $('orcItens').value=''; $('receita').value=''; }
function usarExemplo(){ exemplo=true; regimes={}; avisoBusca=''; limparMeta(ORC_EXEMPLO); krAjuste={}; krFiltro=''; krSel=''; $('erro').textContent=''; dados=juntar([parseSped(gerarExemplo())]); desenhar(); }

// A página de teste (testar/) tem o campo de arquivo; a página principal mostra só o exemplo.
if($('arquivos')){
$('arquivos').addEventListener('change',async ev=>{
  const fs=[...ev.target.files]; if(!fs.length) return;
  $('erro').textContent='';
  try{
    const partes=[]; for(const f of fs) partes.push(parseSped(await lerArquivo(f)));
    const j=juntar(partes);
    if(!j.empresa){ $('erro').textContent='Não reconheci estes arquivos como SPED. Eles precisam ser o .txt da EFD ICMS/IPI (o SPED Fiscal; EFD-Contribuições e ECD não servem), com linhas que começam por |0000|, |C100| e |C170|.'; return; }
    dados=j; exemplo=false; regimes={}; avisoBusca=''; limparMeta(''); document.dispatchEvent(new Event('sped-lido')); krAjuste={}; krFiltro=''; krSel=''; desenhar();
  }catch(e){ $('erro').textContent='Não consegui ler os arquivos: '+e.message; }
});
$('btnExemplo').addEventListener('click',usarExemplo);
$('crBusca').addEventListener('click',buscarRegimes);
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
