'use strict';
// ---- Núcleo: leitura do SPED e cálculos. Funções puras, sem acesso à página. ----
const UF={11:'RO',12:'AC',13:'AM',14:'RR',15:'PA',16:'AP',17:'TO',21:'MA',22:'PI',23:'CE',24:'RN',25:'PB',26:'PE',27:'AL',28:'SE',29:'BA',31:'MG',32:'ES',33:'RJ',35:'SP',41:'PR',42:'SC',43:'RS',50:'MS',51:'MT',52:'GO',53:'DF'};
const TIPO={'00':'Mercadoria para revenda','01':'Matéria-prima','02':'Embalagem','03':'Produto em processo','04':'Produto acabado','05':'Subproduto','06':'Produto intermediário','07':'Uso e consumo','08':'Ativo imobilizado','09':'Serviços','10':'Outros insumos','99':'Outras'};
const num=s=>s?(parseFloat(String(s).replace(/\./g,'').replace(',','.'))||0):0;
const mesDe=d=>d&&d.length===8?d.slice(4)+'-'+d.slice(2,4):'';
const unid=u=>String(u||'').trim().toUpperCase();
// CFOPs de entrada que representam compra: industrialização, comercialização, com ST, ativo, uso e consumo, combustíveis.
const ehCompra=c=>/^[123](1(0[1-9]|1[0-8]|2[0-8])|40[1367]|55[16]|65[123])$/.test(c);

// Estoque por data. A correção fica separada, porque chega num arquivo de mês posterior.
function somaEst(est,dt,item,q,cor){ const a=est[dt]||(est[dt]={q:{},cor:{}}), o=cor?a.cor:a.q; o[item]=(o[item]||0)+q; }

function parseSped(text){
  const d={empresa:null,parts:{},itens:{},linhas:[],notas:0,inv:[],dtInv:'',est:{}};
  let nota=null, item=null;
  for(const raw of text.split(/\r?\n/)){
    if(raw.charCodeAt(0)!==124) continue;
    const f=raw.split('|'), r=f[1];
    if(r==='0000'&&/^\d{8}$/.test(f[4])&&/^\d{8}$/.test(f[5])) d.empresa={nome:f[6],cnpj:f[7],dtIni:f[4],dtFin:f[5],uf:f[9]};
    else if(r==='0150') d.parts[f[2]]={nome:f[3],doc:f[5]||f[6]||'',uf:UF[(f[8]||'').slice(0,2)]||''};
    else if(r==='0200') item=d.itens[f[2]]={descr:f[3],un:f[6],tipo:f[7],ncm:f[8],conv:{}};
    // 0220: por quanto multiplicar a quantidade de outra unidade para chegar à unidade do estoque. Vale para o 0200 logo acima.
    else if(r==='0220'){ const k=num(f[3]); if(item&&unid(f[2])&&k>0) item.conv[unid(f[2])]=k; }
    else if(r==='C100'){
      const ok=f[2]==='0'&&(f[6]==='00'||f[6]==='01'||f[6]==='08');
      nota=ok?{part:f[4],id:f[4]+'/'+f[7]+'/'+f[8],mes:mesDe(f[11]||f[10])}:null;
      if(ok) d.notas++;
    }
    else if(r==='C170'){
      if(nota) d.linhas.push({part:nota.part,nota:nota.id,mes:nota.mes,item:f[3],qtd:num(f[5]),un:f[6],vl:num(f[7]),desc:num(f[8]),cfop:f[11],icms:num(f[15]),ipi:num(f[24]),pis:num(f[30]),cofins:num(f[36])});
    }
    else if(/^C[3-8]00$/.test(r)) nota=null;
    else if(r==='H005') d.dtInv=f[2];
    else if(r==='H010') d.inv.push({item:f[2],un:f[3],qtd:num(f[4]),vlUnit:num(f[5]),vl:num(f[6]),terceiro:f[7]==='2'});
    // K200: estoque no fim do período, já na unidade do 0200. K280: correção de um K200 anterior. O tipo 2 é estoque de outra empresa.
    else if(r==='K200'&&f[5]!=='2') somaEst(d.est,f[2],f[3],num(f[4]));
    else if(r==='K280'&&f[6]!=='2') somaEst(d.est,f[2],f[3],num(f[4])-num(f[5]),true);
  }
  return d;
}

function juntar(lista){
  const d={empresa:null,parts:{},itens:{},linhas:[],notas:0,inv:[],dtInv:'',est:{},arquivos:lista.length};
  let ini='',fin='';
  const ord=x=>x?x.slice(4)+x.slice(2,4)+x.slice(0,2):'';
  for(const p of lista){
    if(p.empresa){ if(!d.empresa) d.empresa={...p.empresa};
      if(!ini||ord(p.empresa.dtIni)<ord(ini)) ini=p.empresa.dtIni;
      if(!fin||ord(p.empresa.dtFin)>ord(fin)) fin=p.empresa.dtFin; }
    Object.assign(d.parts,p.parts);
    for(const c in p.itens){ const a=d.itens[c], b=p.itens[c]; d.itens[c]=a&&unid(a.un)===unid(b.un)?{...b,conv:{...a.conv,...b.conv}}:b; }
    for(const l of p.linhas) d.linhas.push(l);
    d.notas+=p.notas;
    for(const dt in p.est||{}){ const a=d.est[dt]||(d.est[dt]={q:{},cor:{}}); if(Object.keys(p.est[dt].q).length) a.q=p.est[dt].q; Object.assign(a.cor,p.est[dt].cor); }
    if(p.inv.length&&ord(p.dtInv)>=ord(d.dtInv)){ d.inv=p.inv; d.dtInv=p.dtInv; }
  }
  if(d.empresa){ d.empresa.dtIni=ini; d.empresa.dtFin=fin; }
  return d;
}

// Fator que leva uma unidade à do estoque: 1 se já é a mesma, null se o arquivo não traz a conversão.
function fatorUn(cad,un){
  const a=unid(un), b=unid(cad&&cad.un);
  return !a||!b||a===b?1:(cad.conv||{})[a]||null;
}

// Consumo de cada item, mês a mês: estoque no fim do mês anterior + o que entrou - estoque no fim do mês.
//   Só com o estoque do último dia de cada mês (Bloco K). Num mês sem Bloco K, vale o inventário (H010) dessa data.
//   Item que falta na lista de um mês tem estoque zero: é a regra do K200. Entram compras e transferências recebidas, sem filtro da tela.
//   O resultado é tudo o que saiu: produção, venda e perda. Mês com resultado negativo quer dizer dado incompleto, e o item fica sem consumo.
//   O ritmo usa os 3 últimos meses medidos. Com menos de 3 meses seguidos, não há consumo.
const MESES_RITMO=3;
const entraEstoque=c=>(ehCompra(c)&&!/^[123]12[45]$/.test(c))||/^[123](15[12]|40[89]|65[89])$/.test(c);
const diasMes=m=>new Date(+m.slice(0,4),+m.slice(5),0).getDate();
const mesAntes=m=>{ const a=+m.slice(0,4), n=+m.slice(5); return n===1?(a-1)+'-12':a+'-'+String(n-1).padStart(2,'0'); };
function consumo(d){
  const pos={}, noK=new Set(), itens={}, erro=[], igual=[];
  const fim=dt=>{ const m=mesDe(dt); return m&&+dt.slice(0,2)===diasMes(m)?m:''; };
  for(const dt in d.est||{}){
    const m=fim(dt), e=d.est[dt]; if(!m||!Object.keys(e.q).length) continue;
    const p=pos[m]={...e.q}; for(const c in e.cor) p[c]=(p[c]||0)+e.cor[c];
    for(const c in p) noK.add(c);
  }
  const mInv=fim(d.dtInv);
  if(noK.size&&mInv&&!pos[mInv]){ const p=pos[mInv]={};
    for(const e of d.inv){ const k=fatorUn(d.itens[e.item],e.un); if(!e.terceiro) p[e.item]=k==null?NaN:(p[e.item]||0)+e.qtd*k; } }
  // último trecho sem buraco: do mês mais recente para trás
  const ult=Object.keys(pos).sort().pop(), meses=[];
  for(let m=ult;m&&pos[m]&&pos[mesAntes(m)];m=mesAntes(m)) meses.unshift(m);
  const vazio={itens,meses:[],mes:'',erro,igual,temK:noK.size>0};
  if(meses.length<MESES_RITMO) return vazio;
  const ent={}, sem=new Set();
  for(const l of d.linhas){
    if(l.qtd<=0||!entraEstoque(l.cfop)) continue;
    const k=fatorUn(d.itens[l.item],l.un); if(k==null){ sem.add(l.item); continue; }
    const a=ent[l.item]||(ent[l.item]={}); a[l.mes]=(a[l.mes]||0)+l.qtd*k;
  }
  for(const c of noK){
    if(!ent[c]||sem.has(c)) continue; // só o que a empresa compra
    const serie=meses.map(m=>{ const i=pos[mesAntes(m)][c]||0, f=pos[m][c]||0, e=ent[c][m]||0; return {mes:m,ini:i,ent:e,fim:f,q:i+e-f}; });
    const maior=Math.max(...serie.map(s=>Math.max(s.ini+s.ent,s.fim)));
    if(serie.some(s=>!(s.q>=-.005*maior))){ erro.push(c); continue; }
    for(const s of serie) s.q=Math.max(0,s.q);
    if(serie[0].ini>0&&serie.every(s=>s.fim===serie[0].ini)) igual.push(c);
    const rec=serie.slice(-MESES_RITMO), ant=serie.slice(-2*MESES_RITMO,-MESES_RITMO), dia=a=>a.reduce((s,x)=>s+x.q,0)/a.reduce((s,x)=>s+diasMes(x.mes),0);
    const usou=serie.reduce((s,x)=>s+x.q,0), entrou=serie.reduce((s,x)=>s+x.ent,0), diario=dia(rec), estoque=serie[serie.length-1].fim;
    itens[c]={cod:c,serie,usou,entrou,diario,estoque,dias:diario>0?estoque/diario:null,varia:ant.length===MESES_RITMO&&dia(ant)>0?diario/dia(ant)-1:null};
  }
  return {itens,meses,mes:ult,erro,igual,temK:true};
}
// Data em que o estoque acaba: dias contados a partir do fim do mês do estoque.
function acabaEm(mes,dias){ return new Date(+mes.slice(0,4),+mes.slice(5)-1,diasMes(mes)+Math.round(dias)); }

function analisar(d,op){
  const liq=!!op.liquido, so=!!op.soCompra;
  const L=[], convertidos=new Set(), semConv={};
  for(const l of d.linhas){
    if(l.qtd<=0||!l.mes) continue;
    if(so&&!ehCompra(l.cfop)) continue;
    const v=l.vl-l.desc-(liq?l.icms+l.pis+l.cofins:0);
    if(v<=0) continue;
    const cad=d.itens[l.item], k=fatorUn(cad,l.un);
    if(k==null) semConv[l.item]=1; else if(unid(l.un)&&unid(cad&&cad.un)&&unid(l.un)!==unid(cad.un)) convertidos.add(l.item);
    L.push({...l,v,qtd:l.qtd*(k||1)});
  }
  const meses=[...new Set(L.map(l=>l.mes))].sort();
  const total=L.reduce((s,l)=>s+l.v,0);
  // por item
  const it={};
  for(const l of L){
    const a=it[l.item]||(it[l.item]={cod:l.item,q:0,v:0,mes:{},forn:{}});
    a.q+=l.qtd; a.v+=l.v;
    const m=a.mes[l.mes]||(a.mes[l.mes]={q:0,v:0}); m.q+=l.qtd; m.v+=l.v;
    const s=a.forn[l.part]||(a.forn[l.part]={q:0,v:0}); s.q+=l.qtd; s.v+=l.v;
  }
  const itens=Object.values(it).map(a=>{
    const cad=d.itens[a.cod]||{};
    const ms=Object.keys(a.mes).sort();
    const serie=ms.map(m=>({mes:m,p:a.mes[m].v/a.mes[m].q}));
    const base=serie[0].p, ult=serie[serie.length-1].p;
    let ppv=0; for(let i=1;i<ms.length;i++) ppv+=a.mes[ms[i]].v-base*a.mes[ms[i]].q;
    const fs=Object.entries(a.forn).map(([k,s])=>({part:k,p:s.v/s.q,q:s.q,v:s.v}));
    const melhor=fs.reduce((b,s)=>s.p<b.p?s:b,fs[0]);
    const pot=fs.length>1?fs.reduce((s,x)=>s+(x.p-melhor.p)*x.q,0):0;
    return {cod:a.cod,descr:cad.descr||a.cod,un:cad.un||'',tipo:cad.tipo||'',ncm:cad.ncm||'',q:a.q,v:a.v,base,medio:a.v/a.q,ult,varp:base?ult/base-1:0,ppv,serie,nForn:fs.length,melhor:melhor.part,pMelhor:melhor.p,pot,maior:Math.max(...fs.map(x=>x.v))/a.v};
  }).sort((x,y)=>y.v-x.v);
  let ac=0;
  for(const x of itens){ ac+=x.v; x.acum=total?ac/total:0; x.classe=(ac-x.v)/total<0.8?'A':(ac-x.v)/total<0.95?'B':'C'; }
  // fornecedores
  const fo={};
  for(const l of L){
    const a=fo[l.part]||(fo[l.part]={cod:l.part,v:0,bruto:0,icms:0,ipi:0,pc:0,itens:new Set(),notas:new Set()});
    a.v+=l.v; a.bruto+=l.vl-l.desc; a.icms+=l.icms; a.ipi+=l.ipi; a.pc+=l.pis+l.cofins; a.itens.add(l.item); a.notas.add(l.nota);
  }
  const forn=Object.values(fo).map(a=>({cod:a.cod,nome:(d.parts[a.cod]||{}).nome||a.cod,uf:(d.parts[a.cod]||{}).uf||'',doc:(d.parts[a.cod]||{}).doc||'',v:a.v,bruto:a.bruto,icms:a.icms,ipi:a.ipi,pc:a.pc,imp:a.icms+a.ipi+a.pc,carga:a.bruto?(a.icms+a.ipi+a.pc)/a.bruto:0,itens:a.itens.size,notas:a.notas.size,part:total?a.v/total:0})).sort((x,y)=>y.v-x.v);
  // estoque
  const dias=Math.max(meses.length,1)*30;
  // Com consumo medido, os dias saem do consumo e do estoque do Bloco K. Sem ele, saem do ritmo das compras e do inventário.
  const uso=consumo(d), kNovo=uso.mes&&uso.mes>=(mesDe(d.dtInv)||''), naLista=new Set();
  const estoque=d.inv.map(e=>{
    const a=it[e.item], cad=d.itens[e.item]||{}, u=uso.itens[e.item];
    const diario=a?a.q/dias:0, k=fatorUn(cad,e.un), semUn=!!a&&(k==null||e.item in semConv);
    if(u&&kNovo&&k!=null&&naLista.has(e.item)) return null; // o Bloco K já soma as linhas repetidas do inventário
    naLista.add(e.item);
    if(u&&kNovo&&k!=null) return {cod:e.item,descr:cad.descr||e.item,un:cad.un||'',qtd:u.estoque,vl:e.qtd?e.vl/(e.qtd*k)*u.estoque:0,semUn:false,medido:true,cobertura:u.dias};
    const m=!!u&&!semUn&&u.diario>0;
    return {cod:e.item,descr:cad.descr||e.item,un:e.un||cad.un||'',qtd:e.qtd,vl:e.vl,semUn,medido:m,cobertura:m?e.qtd*k/u.diario:diario>0&&!semUn?e.qtd*k/diario:null};
  }).filter(Boolean);
  if(kNovo) for(const x of itens){ const u=uso.itens[x.cod]; if(u&&u.estoque>0&&!naLista.has(x.cod)) estoque.push({cod:x.cod,descr:x.descr,un:x.un,qtd:u.estoque,vl:u.estoque*x.ult,semUn:false,medido:true,cobertura:u.dias}); }
  estoque.sort((x,y)=>y.vl-x.vl);
  return {meses,total,linhas:L,itens,forn,estoque,uso,kNovo:!!kNovo,dtInv:d.dtInv,convertidos:[...convertidos],semConv:Object.keys(semConv),
    ppv:itens.reduce((s,x)=>s+x.ppv,0),pot:itens.reduce((s,x)=>s+x.pot,0),impostos:forn.reduce((s,x)=>s+x.imp,0),bruto:forn.reduce((s,x)=>s+x.bruto,0),
    notas:new Set(L.map(l=>l.nota)).size,vlEstoque:d.inv.reduce((s,e)=>s+e.vl,0)};
}

// Matriz de Kraljic. Impacto: classe A da curva ABC. Risco: 0 a 100 pontos, só com o que o SPED traz.
//   Concentração: 0 com o maior fornecedor em até 50% do gasto do item, 60 com fonte única.
//   Preço: 0 sem alta, 25 com alta de 20% ou mais no período.
//   Estoque: 15 com cobertura abaixo de 15 dias, 8 abaixo de 30.
// ajuste[cod]='alto'|'baixo' é a palavra do comprador e vale mais que os pontos.
const RISCO_CORTE=50;
function kraljic(an,ajuste){
  const cob={}; for(const e of an.estoque) cob[e.cod]=e.cobertura;
  return an.itens.map(x=>{
    const c=cob[x.cod]==null?null:cob[x.cod];
    const pConc=Math.max(0,(x.maior-.5)/.5)*60, pPreco=Math.min(1,Math.max(0,x.varp/.2))*25, pEst=c==null?0:c<15?15:c<30?8:0;
    const auto=pConc+pPreco+pEst, aj=(ajuste||{})[x.cod]||'';
    const alto=aj?aj==='alto':auto>=RISCO_CORTE, impacto=x.classe==='A';
    return {cod:x.cod,descr:x.descr,v:x.v,part:an.total?x.v/an.total:0,classe:x.classe,nForn:x.nForn,maior:x.maior,varp:x.varp,cobertura:c,pConc,pPreco,pEst,auto,aj,risco:aj?(alto?75:25):auto,alto,impacto,
      quad:impacto?(alto?'estrategico':'alavancagem'):(alto?'gargalo':'rotina')};
  });
}

// Número digitado em português: 1.234,56, 48,20 ou 48.20. Um ponto seguido de três dígitos é milhar.
function numeroBR(s){
  s=String(s==null?'':s).replace(/[^\d.,]/g,'');
  if(s.includes(',')) s=s.replace(/\./g,'').replace(',','.');
  else if(/^\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,'');
  const n=parseFloat(s); return isFinite(n)?n:0;
}
const semAcento=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
// Lista colada, uma linha por item: código ou descrição, separador (tabulação ou ponto e vírgula) e preço orçado.
function lerPrecosOrcados(texto,itens){
  const porNome={}; for(const x of itens){ porNome[semAcento(x.descr)]=x.cod; porNome[semAcento(x.cod)]=x.cod; }
  const precos={}, fora=[];
  for(const l of String(texto||'').split(/\r?\n/)){
    if(!l.trim()) continue;
    const p=l.split(/\t|;/).map(c=>c.trim()).filter(Boolean), v=p.length>1?numeroBR(p[p.length-1]):0, cod=p.slice(0,-1).map(c=>porNome[semAcento(c)]).find(Boolean);
    if(cod&&v>0) precos[cod]=v; else fora.push(l.trim());
  }
  return {precos,fora};
}
// Meta de economia: quanto falta para as compras dos próximos 12 meses caberem no orçamento.
//   Gasto previsto: volume do período levado a 12 meses, ao último preço médio pago, com o reajuste r. É a mesma conta da projeção.
//   op.precos (por item): a meta de cada item leva o preço atual até o orçado. Item sem preço orçado fica fora.
//   op.orcamento (total): a diferença é dividida pelos itens. Por padrão, na proporção do gasto previsto de cada um, o que dá a
//   mesma redução percentual para todos. Com op.divisao='menor', na proporção da folga até o menor preço que a empresa já pagou
//   (menor mês ou menor média entre os fornecedores); o que passar da folga volta em semRef, sem inventar preço-alvo. Item com
//   preço mensal que varia mais de 3 vezes não tem menor preço confiável: pode ser unidade trocada.
//   op.reducao (0 a 1), para quem não tem orçamento: o orçamento vira o gasto do período, em 12 meses, menos essa parte.
function metaEconomia(an,op){
  const m=an.meses.length, f=m?12/m:0, r=op.r||0;
  const L=an.itens.map(x=>{
    const ps=x.serie.map(s=>s.p), mn=Math.min(...ps), q=x.q*f, preco=x.ult*(1+r);
    const ref=Math.max(...ps)/mn>3?preco:Math.min(preco,mn,x.pMelhor);
    return {cod:x.cod,descr:x.descr,un:x.un,q,preco,previsto:q*preco,ref,temRef:Math.max(...ps)/mn<=3,folga:q*(preco-ref),meta:0,alvo:preco};
  });
  const previsto=L.reduce((s,l)=>s+l.previsto,0);
  if(op.precos){
    const S=L.filter(l=>op.precos[l.cod]>0); let abaixo=0;
    for(const l of S){ const d=l.q*(l.preco-op.precos[l.cod]); l.orcado=op.precos[l.cod]; if(d>0){ l.meta=d; l.alvo=l.orcado; } else abaixo-=d; }
    const acima=S.reduce((s,l)=>s+l.meta,0);
    return {modo:'item',previsto,comPreco:S.length,meta:acima,abaixo,semRef:0,itens:S.filter(l=>l.meta>0).sort((a,b)=>b.meta-a.meta)};
  }
  const anual=an.total*f, orcamento=op.reducao!=null?anual*(1-op.reducao):op.orcamento||0, falta=previsto-orcamento;
  const menor=op.divisao==='menor', peso=l=>menor?l.folga:l.previsto, soma=L.reduce((s,l)=>s+peso(l),0);
  const usa=Math.min(Math.max(falta,0),soma), folga=L.reduce((s,l)=>s+l.folga,0);
  for(const l of L) if(soma>0&&l.q>0){ l.meta=usa*peso(l)/soma; l.alvo=l.preco-l.meta/l.q; }
  return {modo:'total',previsto,anual,orcamento,falta,meta:Math.max(falta,0),folga,semRef:Math.max(falta,0)-usa,itens:L.filter(l=>l.meta>=1).sort((a,b)=>b.meta-a.meta)};
}

function cubo(d,an,dim,limite){
  const chave={
    tipo:l=>TIPO[(d.itens[l.item]||{}).tipo]||'Sem tipo',
    forn:l=>(d.parts[l.part]||{}).nome||l.part,
    uf:l=>(d.parts[l.part]||{}).uf||'Sem UF',
    ncm:l=>{const n=(d.itens[l.item]||{}).ncm||'';return n?'NCM '+n.slice(0,2):'Sem NCM';},
    cfop:l=>l.cfop||'Sem CFOP',
    item:l=>(d.itens[l.item]||{}).descr||l.item
  }[dim];
  const m={};
  for(const l of an.linhas){ const k=chave(l); const r=m[k]||(m[k]={nome:k,tot:0,mes:{}}); r.tot+=l.v; r.mes[l.mes]=(r.mes[l.mes]||0)+l.v; }
  let rows=Object.values(m).sort((a,b)=>b.tot-a.tot);
  if(rows.length>limite){
    const o={nome:'Outros ('+(rows.length-limite)+')',tot:0,mes:{}};
    for(const r of rows.slice(limite)){ o.tot+=r.tot; for(const k in r.mes) o.mes[k]=(o.mes[k]||0)+r.mes[k]; }
    rows=rows.slice(0,limite).concat(o);
  }
  return rows;
}

// Gera um SPED fictício de uma indústria de alimentos, para demonstração e teste.
function gerarExemplo(){
  let s=20261228; const rnd=()=>(s=(s*1103515245+12345)%2147483648)/2147483648;
  const br=(n,c=2)=>n.toFixed(c).replace('.',',');
  const forn=[['F01','Moinho Campo Largo Ltda','4104204'],['F02','Trigo Sul Alimentos S.A.','4314902'],['F03','Usina Rio Pardo Açúcar Ltda','3543402'],['F04','Doce Cristal Comercial Ltda','3550308'],['F05','Oleaginosas Centro-Oeste S.A.','5103403'],['F06','Cacau Bahia Trading Ltda','2913606'],['F07','Laticínios Serra Verde Ltda','3170206'],['F08','Amidos do Paraná Ltda','4113700'],['F09','Embalagens Paulista Ltda','3518800'],['F10','Flexíveis Ipiranga S.A.','3550308'],['F11','Papelão Mantiqueira Ltda','3136702'],['F12','Insumos Industriais Tietê Ltda','3509502'],['F13','Lubrax Técnica Comercial Ltda','3304557'],['F14','Ingredientes Alto Tietê Ltda','3530607']];
  // cod, descr, un, tipo, ncm, preço base, kg/mês, tendência anual, [fornecedor, diferença de preço]...
  const itens=[
   ['MP001','Farinha de trigo tipo 1','KG','01','11010010',2.85,180000,.06,['F01',0],['F02',.05]],
   ['MP002','Açúcar cristal','KG','01','17019900',3.40,95000,-.05,['F03',0],['F04',.07]],
   ['MP003','Óleo de soja refinado','KG','01','15079011',6.90,42000,.12,['F05',0]],
   ['MP004','Gordura vegetal','KG','01','15162000',9.80,38000,.09,['F05',0],['F14',.06]],
   ['MP005','Cacau em pó alcalino','KG','01','18050000',38.00,9000,.35,['F06',0],['F14',.11]],
   ['MP006','Leite em pó integral','KG','01','04022110',27.50,12000,.04,['F07',0]],
   ['MP007','Amido de milho','KG','01','11081200',4.10,26000,.03,['F08',0],['F14',.08]],
   ['MP008','Sal refinado','KG','01','25010020',1.20,8000,.02,['F14',0]],
   ['MP009','Fermento químico','KG','01','21023000',11.40,3500,.05,['F14',0]],
   ['MP010','Aroma de baunilha','KG','01','33021000',96.00,400,.08,['F14',0]],
   ['MP011','Glucose de milho','KG','01','17023020',3.95,22000,.04,['F08',0]],
   ['EM001','Filme BOPP metalizado','KG','02','39202019',21.00,7000,.10,['F10',0],['F09',.09]],
   ['EM002','Caixa de papelão ondulado','UN','02','48191000',2.60,60000,.07,['F11',0],['F09',.04]],
   ['EM003','Etiqueta adesiva','MIL','02','48211000',38.00,90,.03,['F09',0]],
   ['EM004','Bandeja plástica PET','UN','02','39231090',0.34,220000,.05,['F09',0],['F10',.12]],
   ['EM005','Fita adesiva','UN','02','39191010',4.20,1500,.02,['F09',0]],
   ['UC001','Luva nitrílica','CX','07','40151900',31.00,180,.04,['F12',0]],
   ['UC002','Detergente industrial alcalino','L','07','34029039',8.90,1200,.03,['F12',0]],
   ['UC003','Lubrificante grau alimentício','L','07','27101932',64.00,90,.06,['F13',0],['F12',.15]],
   ['UC004','Rolamento de esferas','UN','07','84821010',118.00,25,.05,['F12',0]],
   ['UC005','Correia transportadora','M','07','40101200',240.00,18,.04,['F12',0]]];
  const out=[];
  out.push('|0000|019|0|01012026|31122026|ALIMENTOS SERRA AZUL LTDA (EXEMPLO FICTICIO)|00000000000191||SP|000000000000|3518800|||B|0|');
  out.push('|0001|0|');
  for(const f of forn) out.push('|0150|'+f[0]+'|'+f[1]+'|1058|000000000'+f[0].slice(1)+'000||ISENTO|'+f[2]+'||RUA EXEMPLO|100||CENTRO|');
  for(const i of itens) out.push('|0200|'+i[0]+'|'+i[1]+'||'+'|'+i[2]+'|'+i[3]+'|'+i[4]+'|||'+'|18,00||');
  out.push('|0990|'+(forn.length+itens.length+3)+'|','|C001|0|');
  const saz=[.92,.9,.98,1,1.02,1.05,1.04,1.03,1.06,1.1,1.14,1.08];
  let nNota=1000; const consumo={}, compras={};
  for(let m=0;m<12;m++){
    const mm=String(m+1).padStart(2,'0'); const porForn={};
    for(const i of itens){
      const [cod,,un,,,base,vol,tend,...fs]=i;
      const choque=(cod==='MP005'&&m>=7)?.08:(cod==='EM001'&&m>=4)?.05:0;
      const pMes=base*(1+tend*m/11+choque)*(1+(rnd()-.5)*.03);
      const qMes=vol*saz[m]*(.9+rnd()*.2);
      fs.forEach((f,k)=>{
        const fatia=fs.length===1?1:(k===0?.62:.38/(fs.length-1));
        const entregas=Math.max(1,Math.round(fatia*(vol>20000?3:1)));
        for(let e=0;e<entregas;e++){
          const q=Math.max(1,Math.round(qMes*fatia/entregas));
          const p=pMes*(1+f[1])*(1+(rnd()-.5)*.02);
          (porForn[f[0]]||(porForn[f[0]]=[])).push({cod,un,q,v:q*p,dia:1+Math.floor(rnd()*27)});
          consumo[cod]=(consumo[cod]||0)+q; const cm=compras[cod]||(compras[cod]={}); cm[m]=(cm[m]||0)+q;
        }
      });
    }
    for(const cf in porForn){
      const linhas=porForn[cf].sort((a,b)=>a.dia-b.dia);
      const mun=forn.find(f=>f[0]===cf)[2]; const interno=mun.slice(0,2)==='35';
      for(let k=0;k<linhas.length;k+=3){
        const grupo=linhas.slice(k,k+3); const dt=String(grupo[0].dia).padStart(2,'0')+mm+'2026';
        const vt=grupo.reduce((s,g)=>s+g.v,0); const al=interno?18:12;
        out.push('|C100|0|1|'+cf+'|55|00|1|'+(nNota++)+'||'+dt+'|'+dt+'|'+br(vt)+'|1|0,00|0,00|'+br(vt)+'|9|0,00|0,00|0,00|'+br(vt)+'|'+br(vt*al/100)+'|0,00|0,00|0,00|'+br(vt*.0165)+'|'+br(vt*.076)+'|0,00|0,00|');
        grupo.forEach((g,n)=>{
          const cad=itens.find(i=>i[0]===g.cod); const cfop=(interno?'1':'2')+(cad[3]==='07'?'556':'101');
          out.push('|C170|'+(n+1)+'|'+g.cod+'||'+br(g.q,3)+'|'+g.un+'|'+br(g.v)+'|0,00|0|000|'+cfop+'||'+br(g.v)+'|'+br(al)+'|'+br(g.v*al/100)+'|0,00|0,00|0,00|0|50||0,00|0,00|0,00|50|'+br(g.v)+'|1,6500|||'+br(g.v*.0165)+'|50|'+br(g.v)+'|7,6000|||'+br(g.v*.076)+'||0,00|');
        });
      }
    }
  }
  out.push('|C990|0|','|H001|0|');
  const cobertura={MP005:130,EM001:95,UC004:210,UC005:160,MP010:110};
  const inv=itens.map(i=>{const dias=cobertura[i[0]]||(12+rnd()*28); const q=consumo[i[0]]/360*dias; const p=i[5]*(1+i[7]); return {cod:i[0],un:i[2],q,p,v:q*p};});
  out.push('|H005|31122026|'+br(inv.reduce((s,x)=>s+x.v,0))+'|01|');
  for(const x of inv) out.push('|H010|'+x.cod+'|'+x.un+'|'+br(x.q,3)+'|'+br(x.p,6)+'|'+br(x.v)+'|0||||'+br(x.v)+'|');
  out.push('|H990|0|');
  // Bloco K: estoque no fim de cada mês. Sorteio próprio, para não mudar as notas. Uso e consumo (07) não entra no K200.
  let z=77; const rk=()=>(z=(z*1103515245+12345)%2147483648)/2147483648;
  const pos=itens.filter(i=>i[3]!=='07').map(i=>{
    const cod=i[0], q=[...Array(12).keys()].map(m=>(compras[cod]||{})[m]||0), fim=+inv.find(x=>x.cod===cod).q.toFixed(3), tot=q.reduce((a,b)=>a+b,0);
    const peso=saz.map((v,m)=>v*(.96+rk()*.08)*(cod==='EM004'?1+m*.025:1)), sp=peso.reduce((a,b)=>a+b,0);
    let ini=tot/360*(cobertura[cod]?22:26), e;
    for(;;){ let x=ini; e=q.map((c,m)=>x=x+c-(ini+tot-fim)*peso[m]/sp); if(Math.min(...e)>tot/360*3) break; ini+=tot/360*2; }
    e[11]=fim; return {cod,e};
  });
  out.push('|K001|0|');
  for(let m=0;m<12;m++){
    const mm=String(m+1).padStart(2,'0'), dt=diasMes('2026-'+mm)+mm+'2026';
    out.push('|K100|01'+mm+'2026|'+dt+'|'); for(const p of pos) out.push('|K200|'+dt+'|'+p.cod+'|'+br(p.e[m],3)+'|0||');
  }
  out.push('|K990|0|','|9999|'+(out.length+1)+'|');
  return out.join('\r\n');
}
