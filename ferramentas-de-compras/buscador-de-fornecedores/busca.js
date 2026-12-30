/* Buscador de fornecedores: simulação do sourcing do Vendor.
   A lista vem da base aberta do CNPJ (Receita Federal). O quadro de homologação consulta bases públicas oficiais:
   sanções federais (Portal da Transparência) e lista suja do trabalho escravo (Ministério do Trabalho).
   O convite é simulado: nenhum e-mail a fornecedor. */
(function(){
'use strict';
var F = window.Ferramentas, $ = F.$, el = F.el;
var FERRAMENTA = 'Buscador de fornecedores', dados = null, sel = {}, convite = false, ultima = null, analisados = [];
var MAX_ESCOLHA = 5;
var PASSO = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 0 : 450;
var MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
function tag(t, cls){ return el('span', t, 'tag' + (cls ? ' ' + cls : '')); }
function rolar(e, onde){ e.scrollIntoView({behavior: PASSO ? 'smooth' : 'auto', block: onde || 'start'}); }
function referencia(r){ var m = /^(\d{4})-(\d{2})$/.exec(r || ''); return m ? MESES[Number(m[2]) - 1] + ' de ' + m[1] : ''; }
function custoOk(d){ return !!(d && d.custo && d.custo.estado === 'ok'); }
function custoDe(d, f){ return custoOk(d) ? d.custo.regimes[f.regime === 'Simples Nacional' ? 'simples' : 'regular'] : null; }
function regiao(d){ var r = d.regiao; return r.municipio ? ('em ' + r.municipio + ' (' + r.uf + ')' + (r.ampliada ? ' e no restante do estado' : '')) : 'no estado de ' + r.uf; }
function dataBR(s){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }

// ---- Homologação: sanções federais e lista suja. Sem o dado (versão antiga do serviço), vale "não consultado".
function homDe(f){
  var h = f.homologacao || {};
  return { sancoes: h.sancoes && h.sancoes.status ? h.sancoes : { status: 'nao_consultado', registros: [] }, listaSuja: h.listaSuja && h.listaSuja.status ? h.listaSuja : { status: 'nao_consultado' } };
}
function basesDe(d){ var b = d.bases || {}; return { receita: b.receita || d.referencia || '', sancoes: b.sancoes || '', listaSuja: b.listaSuja || '' }; }
function registro(r){ return [r.cadastro, r.categoria, r.orgao].filter(function(x){ return x; }).join(' · ') + (r.inicio ? ' · desde ' + dataBR(r.inicio) : ''); }
function contagem(d){
  var c = { nada: 0, consta: 0, nc: 0, ls: 0, lsnc: 0, n: d.fornecedores.length };
  d.fornecedores.forEach(function(f){ var h = homDe(f);
    if (h.sancoes.status === 'consta') c.consta++; else if (h.sancoes.status === 'nada_consta') c.nada++; else c.nc++;
    if (h.listaSuja.status === 'consta') c.ls++; else if (h.listaSuja.status !== 'nao_consta') c.lsnc++; });
  return c;
}
function resumoHom(d){
  var c = contagem(d);
  if (c.nc === c.n && c.lsnc === c.n) return 'Sanções e lista suja não consultadas nesta busca';
  var s = c.nc === c.n ? 'Sanções federais: não consultado' : (c.consta ? 'Sanções federais: consta em ' + c.consta + ' de ' + c.n : 'Sanções federais: nada consta em ' + c.nada + ' de ' + c.n);
  var l = c.lsnc === c.n ? 'lista suja: não consultada' : (c.ls ? 'lista suja: consta em ' + c.ls : 'lista suja: nada consta');
  return s + ' · ' + l + ', nas bases públicas oficiais';
}
var SVG = 'http://www.w3.org/2000/svg';
function desenho(d, cls){ var s = document.createElementNS(SVG, 'svg'); s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); if (cls) s.setAttribute('class', cls); d.forEach(function(x){ var p = document.createElementNS(SVG, x[0]); for (var k in x[1]) p.setAttribute(k, x[1][k]); s.appendChild(p); }); return s; }
var TRACO = { fill: 'none', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
function com(o, extra){ var r = {}, k; for (k in o) r[k] = o[k]; for (k in extra) r[k] = extra[k]; return r; }
function estado(tipo){
  var e = el('span', null, 'est est-' + tipo);
  e.appendChild(tipo === 'ok' ? desenho([['path', com(TRACO, { d: 'M3.5 8.5l3 3 6-7' })]])
    : tipo === 'al' ? desenho([['path', com(TRACO, { d: 'M8 3.5v5.5' })], ['circle', { cx: '8', cy: '12.5', r: '1.3', fill: 'currentColor' }]])
    : desenho([['path', com(TRACO, { d: 'M4 8h8' })]]));
  return e;
}
function cadeado(){ return desenho([['rect', { x: '3', y: '7', width: '10', height: '8', rx: '1.5', fill: 'currentColor' }], ['path', com(TRACO, { d: 'M5.5 7V5a2.5 2.5 0 0 1 5 0v2', 'stroke-width': '1.8' })]], 'cad'); }
var VENDOR = '/gestao-de-compras-e-fornecedores/?utm_source=ferramenta&utm_medium=buscador&utm_campaign=homologacao#homologacao';
var TRAVADOS = ['Emitir CND federal', 'Emitir CNDT trabalhista', 'Emitir CRF do FGTS', 'Protestos e processos', 'Crédito e score (birô)', 'Pedir balanço e analisar liquidez', 'Controlar a validade dos documentos', 'Dossiê de homologação em PDF'];

// ---- Verificação pelo site (18/12/2026): o CNAE é o que a empresa declarou; o site mostra o que ela vende de fato.
// A lista aparece na hora e os selos chegam depois, antes de o comprador escolher.
var SELOS = { confirmado: ['Confirmado no site', 'v-ok'], sem_confirmacao: ['Sem confirmação no site', 'v-nc'], outra_area: ['Site mostra outra área', 'v-al'], nao_verificado: ['Site não verificado', 'v-nc'] };
var verif = { estado: '', resumo: null };
function verDe(f){ return f.verificacao && SELOS[f.verificacao.selo] ? f.verificacao : null; }
function selo(v){ var s = SELOS[v.selo]; return el('span', s[0], 'vselo ' + s[1]); }
function linkSite(v){ var a = el('a', v.site.replace(/^https?:\/\//, '').replace(/\/$/, '')); a.href = v.site; a.target = '_blank'; a.rel = 'noopener nofollow'; a.addEventListener('click', function(e){ e.stopPropagation(); }); return a; }
function textoVerif(v){
  if (v.selo === 'confirmado' || v.selo === 'outra_area') return [v.atividade, v.evidencia].filter(function(x){ return x; }).join(' — ') || v.motivo || '';
  return v.motivo || '';
}
function linhaVerif(v, cls){
  var p = el('span', null, cls || 'vtxt');
  if (v.site) { p.appendChild(linkSite(v)); if (textoVerif(v)) p.appendChild(document.createTextNode(' · ' + textoVerif(v))); }
  else p.textContent = textoVerif(v);
  return p;
}
function resumoVerif(r){
  if (!r) return '';
  if (!r.feita) return 'A verificação pelo site não rodou nesta busca (' + r.motivo + '). Os nomes seguem pela atividade declarada à Receita.';
  var p = [r.confirmados + (r.confirmados === 1 ? ' confirmada' : ' confirmadas') + ' no site', r.semConfirmacao + ' sem confirmação'];
  if (r.outraArea) p.push(r.outraArea + (r.outraArea === 1 ? ' com site de outra área' : ' com site de outra área'));
  if (r.naoVerificados) p.push(r.naoVerificados + ' não ' + (r.naoVerificados === 1 ? 'verificada' : 'verificadas'));
  return 'Conferimos o site de cada empresa: ' + p.join(' · ') + '. Muita empresa pequena não tem site, então "sem confirmação" não quer dizer que ela não venda o item.';
}
function verificarSites(d){
  verif = { estado: 'rodando', resumo: null };
  F.post('/fornecedores/verificar', { produto: d.produto, cnpjs: d.fornecedores.map(function(f){ return f.cnpj; }) })
    .then(function(r){
      if (dados !== d) return;
      d.fornecedores.forEach(function(f){ var v = (r.porCnpj || {})[f.cnpj]; if (v) f.verificacao = v; });
      verif = { estado: 'ok', resumo: r.resumo };
      F.evento('ferramenta_sites_verificados', { ferramenta: FERRAMENTA, confirmados: (r.resumo || {}).confirmados || 0 });
    })
    .catch(function(){ if (dados === d) verif = { estado: 'falhou', resumo: null }; })
    .then(function(){ if (dados === d) { render(); if (analisados.length) renderAnalise(); } });
}

F.destino($('uf'), $('mun'));
// Quem vem do raio-x do gasto chega com o item preenchido.
if (F.jornada().item && !$('prod').value) $('prod').value = F.jornada().item;
// Dois exemplos: um produto e um serviço.
[['exemploProd','produtos','frascos e garrafas de plástico para envase'],['exemploServ','servicos','limpeza e conservação de prédios e fábricas']].forEach(function(x){
  $(x[0]).addEventListener('click', function(){
    $('prod').value = x[2];
    var u = $('uf'); if (!u.value) { u.value = 'SP'; u.dispatchEvent(new Event('change')); }
    F.evento('ferramenta_exemplo', {ferramenta: FERRAMENTA, tipo: x[1]});
  });
});

// ---- O que o agente faz, passo a passo
var TITULOS = ['Item identificado', 'Atividades de quem fornece', 'Empresas ativas na região', 'Nomes para você escolher'];
function iniciarPassos(){
  var box = $('passos'); box.hidden = false; box.textContent = '';
  box.appendChild(el('h2', 'O que o agente está fazendo'));
  var ol = el('ol', null, 'passos'), itens = [];
  TITULOS.forEach(function(t, i){ var li = el('li'), ic = el('span', '✓', 'ic'); ic.setAttribute('aria-hidden', 'true'); var w = el('div'), b = el('b', t), d = el('span', null, 'd'); d.hidden = true; w.appendChild(b); w.appendChild(d); li.appendChild(ic); li.appendChild(w); if (i === 0) li.className = 'run'; ol.appendChild(li); itens.push({li: li, b: b, d: d}); });
  box.appendChild(ol); rolar(box, 'nearest');
  return itens;
}
function concluirPassos(itens, d, fim){
  var n = d.fornecedores.length, ref = referencia(d.referencia);
  var det = [
    d.produto + (d.codigo ? ' (' + d.codigo + ')' : ''),
    d.atividades.map(function(a){ return 'CNAE ' + a.cnae + ', ' + a.descricao.toLowerCase(); }).join(' · '),
    d.total.toLocaleString('pt-BR') + (d.total === 1 ? ' empresa ' : ' empresas ') + regiao(d) + ', na base aberta do CNPJ',
    'Critérios: ' + d.criterios + (ref ? ' (base de ' + ref + ')' : '')
  ];
  itens[3].b.textContent = n === 1 ? '1 empresa para você avaliar' : n + ' empresas para você escolher';
  var i = 0;
  (function prox(){
    if (i > 0) { itens[i - 1].li.className = 'done'; itens[i - 1].d.textContent = det[i - 1]; itens[i - 1].d.hidden = false; }
    if (i >= itens.length) return fim();
    itens[i].li.className = 'run'; i++; setTimeout(prox, PASSO);
  })();
}

$('go').addEventListener('click', function(){
  var btn = this, res = $('res'), m = $('mun');
  $('analise').textContent = '';
  function erro(msg){ $('passos').hidden = true; res.hidden = false; res.textContent = ''; res.appendChild(el('h2', 'Busca de fornecedores')); res.appendChild(el('div', msg, 'info err')); rolar(res, 'nearest'); }
  var prod = $('prod').value.trim(), uf = $('uf').value;
  if (prod.length < 3) return erro('Diga o que você precisa comprar: uma descrição, o NCM ou o NBS.');
  if (!uf) return erro('Escolha o estado onde você precisa do fornecedor.');
  if (!$('t-fab').checked && !$('t-dis').checked) return erro('Marque fabricantes, distribuidores ou os dois.');
  btn.disabled = true; btn.textContent = 'Buscando fornecedores…'; res.hidden = true;
  var itens = iniciarPassos();
  ultima = { uf: uf, destino: m.value || (m.options[1] ? m.options[1].value : ''), valor: $('valor').value.trim() };
  F.post('/fornecedores', { versao: 3, premissas: premissas(), produto: prod, uf: uf, municipio: m.value ? m.options[m.selectedIndex].text : '', destino: ultima.destino, valor: ultima.valor, tipos: { fabricantes: $('t-fab').checked, distribuidores: $('t-dis').checked }, incluirMicro: $('t-mic').checked })
    .then(function(d){
      d.fornecedores = d.fornecedores.slice(0, 10); dados = d; convite = false; sel = {}; analisados = [];
      F.jornada({ item: d.produto, codigo: d.codigo || '', uf: uf, mun: m.value ? m.options[m.selectedIndex].text : '', fornecedores: [] });
      F.evento('ferramenta_analise', {ferramenta: FERRAMENTA}); try{ if (window.fbq) fbq('trackCustom', 'FerramentaAnalise', {ferramenta: FERRAMENTA}); }catch(e){}
      verificarSites(d);
      return new Promise(function(ok){ concluirPassos(itens, d, ok); }).then(function(){ render(); rolar($('res')); });
    })
    .catch(function(e){ erro(e.message || 'Não foi possível buscar os fornecedores agora.'); })
    .then(function(){ btn.disabled = false; btn.textContent = 'Buscar fornecedores'; });
});

// ---- Resultado
function box(rot, val, obs, cls){ var b = el('div', null, 'box' + (cls ? ' ' + cls : '')); b.appendChild(el('small', rot)); b.appendChild(el('strong', val)); if (obs) b.appendChild(el('em', obs)); return b; }
function dado(dl, rot, val){ var w = el('div'); w.appendChild(el('dt', rot)); w.appendChild(el('dd', val)); dl.appendChild(w); }
function escolhidos(){ return analisados; }
function marcados(){ return dados.fornecedores.filter(function(f){ return sel[f.cnpj]; }); }

function trava(i){ return !!(window.Trava && Trava.ativa(i)); } // trava "Só no Vendor": assets/trava.js

function cartao(f){
  var c = el('div', null, 'forn so');
  var m = el('div');
  m.appendChild(el('h3', f.razaoSocial || f.nomeFantasia || 'Empresa sem nome no cadastro'));
  m.appendChild(el('p', 'CNPJ ' + f.cnpj + ' · ' + f.municipio + ' (' + f.uf + ')' + (f.nomeFantasia && f.nomeFantasia !== f.razaoSocial ? ' · ' + f.nomeFantasia : '') + (f.matriz ? '' : ' · filial'), 'meta'));
  var tg = el('div', null, 'tags'); tg.appendChild(tag('Receita: cadastro ativo', 'r')); if (f.alerta) tg.appendChild(tag(f.alerta, 's')); if (f.papel) tg.appendChild(tag(f.papel)); tg.appendChild(tag(f.regime, f.regime === 'Simples Nacional' ? 's' : 'q')); m.appendChild(tg);
  var dl = el('dl');
  dado(dl, 'Abertura', f.abertura ? f.abertura.slice(0, 4) + (f.anos != null ? ' · ' + (f.anos === 0 ? 'menos de 1 ano' : f.anos === 1 ? '1 ano' : f.anos + ' anos') : '') : 'Não informada');
  dado(dl, 'Porte', f.porte); dado(dl, 'Capital social', f.capitalSocial != null ? F.brl0(f.capitalSocial) : 'Não informado'); dado(dl, 'CNAE principal', f.cnae);
  m.appendChild(dl);
  var vf = verDe(f);
  if (vf) { var pv = el('p', null, 'vsite'); pv.appendChild(selo(vf)); pv.appendChild(document.createTextNode(' ')); pv.appendChild(linhaVerif(vf, 'vtxt')); m.appendChild(pv); }
  if (f.alerta) m.appendChild(el('p', f.alerta + ', conforme o nome empresarial registrado na Receita. Avalie o risco de fornecimento antes de convidar.', 'obs'));
  var c0 = trava('busca_credito') ? null : custoDe(dados, f);
  if (trava('busca_credito')) { var ct = el('div', null, 'custo'); ct.appendChild(el('strong', 'Crédito de CBS e IBS com este fornecedor')); ct.appendChild(Trava.selo()); m.appendChild(ct); }
  if (c0) {
    var cu = el('div', null, 'custo' + (c0.creditoPerdido > 0 ? ' perde' : '')); cu.appendChild(el('strong', 'CBS e IBS em 2027, numa compra de ' + F.brl(dados.custo.valor)));
    function par(r, v){ var s = el('span'); s.appendChild(document.createTextNode(r + ': ')); s.appendChild(el('b', v)); cu.appendChild(s); }
    par('Crédito que você recupera', F.brl(c0.credito)); par('Custo líquido', F.brl(c0.custoLiquido));
    if (c0.creditoPerdido > 0) { par('Desconto para empatar com o regime regular', F.pct(c0.descontoEmpate)); cu.appendChild(el('small', 'Se esta empresa recolher CBS e IBS por fora do Simples, o crédito é cheio e o custo líquido cai para ' + F.brl(dados.custo.regimes.simples_por_fora.custoLiquido) + '. Vale perguntar na cotação.')); }
    m.appendChild(cu);
  }
  m.appendChild(quadro(f));
  c.appendChild(m); return c;
}

// Quadro de homologação do cartão: três linhas respondidas e, abaixo, o que só o Vendor faz.
function quadro(f){
  var h = homDe(f), b = basesDe(dados), s = h.sancoes, ls = h.listaSuja;
  var q = el('div', null, 'hom' + (s.status === 'consta' || ls.status === 'consta' ? ' tem' : ''));
  q.appendChild(el('strong', 'Homologação'));
  var ul = el('ul');
  function linha(tipo, rot, txt){ var li = el('li', null, 'h-' + tipo); li.appendChild(estado(tipo)); var w = el('div'); w.appendChild(el('b', rot + ': ')); w.appendChild(document.createTextNode(txt)); li.appendChild(w); ul.appendChild(li); return w; }
  var ref = referencia(b.receita);
  linha('ok', 'Receita Federal', (!f.situacao || f.situacao === 'Ativa' ? 'cadastro ativo' : 'situação ' + String(f.situacao).toLowerCase()) + (ref ? ' · base de ' + ref : ''));
  var rs = 'Sanções federais (CEIS, CNEP, CEPIM e leniência)';
  if (s.status === 'nada_consta') linha('ok', rs, 'nada consta');
  else if (s.status === 'consta') {
    var regs = s.registros || [];
    var w = linha('al', rs, regs.length === 1 ? 'consta: ' + registro(regs[0]) : 'consta');
    if (regs.length > 1) {
      var rl = el('ul', null, 'regs'); regs.slice(0, 3).forEach(function(r){ rl.appendChild(el('li', registro(r))); });
      if (regs.length > 3) rl.appendChild(el('li', 'e mais ' + (regs.length - 3) + (regs.length - 3 === 1 ? ' registro' : ' registros')));
      w.appendChild(rl);
    }
  } else linha('nc', rs, 'não consultado');
  var rl2 = 'Lista suja do trabalho escravo';
  if (ls.status === 'nao_consta') linha('ok', rl2, 'não consta');
  else if (ls.status === 'consta') linha('al', rl2, 'consta' + (ls.inclusao ? ' desde ' + dataBR(ls.inclusao) : ''));
  else linha('nc', rl2, 'não consultado');
  q.appendChild(ul);
  var fontes = [];
  if (b.sancoes && s.status !== 'nao_consultado') fontes.push('Sanções: base de ' + dataBR(b.sancoes));
  if (b.listaSuja && ls.status !== 'nao_consultado') fontes.push('Lista suja: atualizada em ' + dataBR(b.listaSuja));
  q.appendChild(el('p', s.status === 'nao_consultado' && ls.status === 'nao_consultado' ? 'Sanções e lista suja não consultadas nesta busca.' : 'Consultado nas fontes oficiais.' + (fontes.length ? ' ' + fontes.join(' · ') + '.' : ''), 'fonte'));
  var tv = el('div', null, 'travas');
  TRAVADOS.forEach(function(nome){
    var a = el('a', null, 'trava'); a.href = VENDOR; a.setAttribute('aria-label', nome + ': disponível no Vendor Management');
    a.appendChild(cadeado()); var t = el('span'); t.appendChild(el('b', nome)); t.appendChild(el('small', 'disponível no Vendor')); a.appendChild(t);
    a.addEventListener('click', function(){ F.evento('ferramenta_vendor_bloqueado', {item: nome}); });
    tv.appendChild(a);
  });
  q.appendChild(tv);
  return q;
}

// ---- Etapa 1: só os nomes e o CNPJ. Nada vem marcado; o comprador escolhe até 5.
function render(){
  var d = dados, n = d.fornecedores.length, res = $('res'); res.hidden = false; res.textContent = '';
  res.appendChild(el('h2', 'Selecione até ' + MAX_ESCOLHA + ' para eu analisar o CNPJ'));
  res.appendChild(el('p', (n === 1 ? '1 empresa' : n + ' empresas') + ' para ' + d.produto + (d.codigo ? ' (' + d.codigo + ')' : '') + ', ' + regiao(d) + ', entre ' + d.total.toLocaleString('pt-BR') + ' ativas. Esta demonstração mostra até 10.', 'sub'));
  if (d.regiao.ampliada) res.appendChild(el('div', 'Havia poucas empresas dessa atividade em ' + d.regiao.municipio + ': a lista foi completada com empresas de outros municípios do estado.', 'info'));
  if (verif.estado === 'rodando') res.appendChild(el('p', 'O agente está conferindo no site de cada empresa se ela vende o item. Os selos aparecem ao lado dos nomes em alguns segundos; você já pode marcar.', 'muted vstatus'));
  else if (verif.estado === 'ok') res.appendChild(el('p', resumoVerif(verif.resumo), 'muted vstatus'));
  var grade = el('div', null, 'nomes'), caixas = [], cont = el('span'), bt = el('button', 'Analisar os selecionados', 'btn'); bt.type = 'button';
  function conta(){
    var q = marcados().length;
    cont.textContent = q + ' de ' + MAX_ESCOLHA + ' selecionados';
    bt.disabled = q === 0;
    caixas.forEach(function(x){ x.cb.disabled = !x.cb.checked && q >= MAX_ESCOLHA; x.lab.classList.toggle('off', x.cb.disabled); x.lab.classList.toggle('sel', x.cb.checked); });
  }
  d.fornecedores.forEach(function(f){
    var lab = el('label', null, 'nome'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!sel[f.cnpj];
    cb.addEventListener('change', function(){ sel[f.cnpj] = cb.checked; conta(); });
    var t = el('span'); t.appendChild(el('b', f.razaoSocial || f.nomeFantasia || 'Empresa sem nome no cadastro')); t.appendChild(el('small', 'CNPJ ' + f.cnpj));
    var v = verDe(f);
    if (v) { t.appendChild(selo(v)); var lv = linhaVerif(v); if (lv.textContent) t.appendChild(lv); lab.classList.add(SELOS[v.selo][1]); }
    else if (verif.estado === 'rodando') t.appendChild(el('span', 'Conferindo o site…', 'vtxt vroda'));
    lab.appendChild(cb); lab.appendChild(t); grade.appendChild(lab); caixas.push({ cb: cb, lab: lab });
  });
  res.appendChild(grade);
  var bar = el('div', null, 'selbar'); bar.appendChild(cont); bar.appendChild(bt); res.appendChild(bar);
  bt.addEventListener('click', function(){ analisar(bt); });
  conta();
}

// ---- Etapa 2: cadastro da Receita e consultas gratuitas, só dos escolhidos.
function analisar(bt){
  var lista = marcados(), box = $('analise'); if (!lista.length) return;
  box.textContent = ''; bt.disabled = true; bt.textContent = 'Analisando…';
  var falta = lista.filter(function(f){ return !f.homologacao; });
  var pede = falta.length ? F.post('/fornecedores/analise', { cnpjs: falta.map(function(f){ return f.cnpj; }) }).then(function(r){
    falta.forEach(function(f){ var h = (r.porCnpj || {})[f.cnpj]; if (h) f.homologacao = h; });
    dados.bases = { receita: dados.referencia, sancoes: (r.bases || {}).sancoes, listaSuja: (r.bases || {}).listaSuja };
  }) : Promise.resolve();
  pede.then(function(){
    analisados = lista; convite = false;
    F.jornada({ item: dados.produto, codigo: dados.codigo || '', fornecedores: lista.map(function(f){ return { nome: f.razaoSocial || f.nomeFantasia, cnpj: f.cnpj, regime: f.regime === 'Simples Nacional' ? 'simples' : 'regular', municipio: f.municipio, uf: f.uf }; }) });
    F.evento('ferramenta_fornecedores_analisados', { ferramenta: FERRAMENTA, fornecedores: lista.length });
    renderAnalise(); rolar(box);
  }).catch(function(e){ box.textContent = ''; box.appendChild(el('div', e.message || 'Não foi possível analisar agora. Tente de novo.', 'info err')); })
    .then(function(){ bt.disabled = false; bt.textContent = 'Analisar os selecionados'; });
}

function renderAnalise(){
  var d = dados, lista = analisados, n = lista.length, res = $('analise'); res.textContent = '';
  res.appendChild(el('h2', n === 1 ? 'Análise do fornecedor escolhido' : 'Análise dos ' + n + ' fornecedores escolhidos'));
  res.appendChild(el('p', resumoHom({ fornecedores: lista }), 'sub'));
  efeito(res, d);
  lista.forEach(function(f){ res.appendChild(cartao(f)); });
  res.appendChild(el('p', 'Os itens em cinza ficam dentro do Vendor Management. Os que têm custo, como a CND pela API oficial, protestos, processos e birôs de crédito, são contratados pelo cliente e cobrados na conta de consumo dele.', 'custo'));
  if (window.Trava) Trava.blocos(res, 'busca_certidoes', 'busca_credito');
  var bar = el('div', null, 'selbar'); bar.appendChild(el('span', 'Próximo passo: Peça'));
  var pedir = el('a', n === 1 ? 'Montar o pedido de cotação com este fornecedor →' : 'Montar o pedido de cotação com estes ' + n + ' →', 'btn inline');
  pedir.href = '/ferramentas-de-compras/gerador-de-rfq/';
  pedir.addEventListener('click', function(){ F.evento('ferramenta_cta', { ferramenta: FERRAMENTA, destino: 'Gerador de RFQ' }); });
  bar.appendChild(pedir); res.appendChild(bar);
  F.captura(res, { ferramenta: FERRAMENTA, titulo: 'Baixe a lista em Excel', botao: 'Baixar em Excel', liberado: 'Lista liberada',
    texto: 'Os fornecedores analisados, com os dados do cadastro na Receita (CNPJ, município, atividade, data de abertura, porte, capital social e regime tributário) e o resultado das sanções federais e da lista suja.',
    resumo: function(){ return FERRAMENTA + ': ' + d.produto + ' ' + regiao(d) + ' — ' + d.total + ' empresas ativas, ' + n + ' analisadas'; },
    depois: baixar });
  F.cta(res, 'Do convite ao mapa de propostas, sem planilha', 'No Vendor Management, o fornecedor entra pelo portal, envia os documentos de homologação e a proposta, e as respostas chegam ranqueadas no mapa de propostas.', FERRAMENTA);
}

// ---- Premissas editáveis (05/12/2026)
function premissas(){ try{ return F.lerPremissas({cbs:'pcbs',ibsUF:'pibs',ibsMun:'pmun',simplesBens:'psb',simplesServicos:'pss',mei:'pmei'}); }catch(e){ return null; } } // inválidas: o servidor usa as padrão

// ---- Efeito de CBS e IBS no custo, por regime do fornecedor
function efeito(res, d){
  var c = d.custo || {}, b = el('div', null, 'efeito'), tv = trava('busca_credito');
  if (tv && c.estado !== 'sugestao') { // com a trava, resta só confirmar o código, que segue para a cotação
    if (d.ncmConfirmado) { b.id = 'efeito'; b.appendChild(el('div', 'Código ' + d.codigo + ' confirmado. Ele segue com o item para o Comparador de cotações.', 'info ok')); res.appendChild(b); }
    return;
  }
  if (c.estado === 'ok') {
    b.id = 'efeito';
    var reg = c.regimes.regular, sim = c.regimes.simples;
    b.appendChild(el('h3', 'O regime do fornecedor muda o seu custo'));
    b.appendChild(el('p', 'Em 2027, ' + (d.codigo || 'este item') + ' tem alíquota efetiva de CBS e IBS de ' + F.pct(c.aliquotaEfetiva) + '. Numa compra de ' + F.brl(c.valor) + ' com tributos, de um fornecedor do regime regular você recupera ' + F.brl(reg.credito) + ' e o custo líquido fica em ' + F.brl(reg.custoLiquido) + '. De um fornecedor do Simples Nacional, recupera ' + F.brl(sim.credito) + ' e o custo líquido fica em ' + F.brl(sim.custoLiquido) + ': para empatar, ele precisa cobrar ' + F.pct(sim.descontoEmpate) + ' a menos.'));
    if (d.ncmConfirmado) b.appendChild(el('p', 'O NCM foi sugerido pelo agente e confirmado por você. Confira o código na nota fiscal ou no cadastro do item antes de decidir.', 'muted'));
    if ((c.possivelReducao || []).length) b.appendChild(el('p', 'Atenção: este item pode ter alíquota reduzida, conforme a classificação tributária da operação (' + c.possivelReducao.map(function(x){ return x.descricao; }).join('; ') + '). O cálculo acima usa a tributação integral.'));
    var n = el('p'); n.appendChild(document.createTextNode('Cálculo pelo motor de código aberto da Receita Federal, com alíquotas de referência de 2027. Quando as propostas chegarem, compare pelo custo líquido no ')); var a = el('a', 'Comparador de cotações'); a.href = '/ferramentas-de-compras/comparador-de-cotacoes/'; n.appendChild(a); n.appendChild(document.createTextNode('.')); n.className = 'muted'; b.appendChild(n);
    F.blocoPremissas(b, F.linhasPremissas(c.premissas, [['Destino', (d.regiao && d.regiao.municipio) || ''], ['Valor da compra', F.brl(c.valor)], F.linhaMotor(c.motor)]));
  } else if (c.estado === 'sugestao') {
    b.id = 'efeito';
    b.appendChild(el('h3', c.sugestoes.length === 1 ? 'Este é o NCM do item?' : 'Qual é o NCM do item?'));
    b.appendChild(el('p', 'A partir da sua descrição, o agente sugere ' + (c.sugestoes.length === 1 ? 'o código abaixo' : 'os códigos abaixo') + '. Confirme o que corresponde ao item' + (tv ? '. O código segue para o Comparador de cotações.' : ' para ver o crédito de CBS e IBS e o custo líquido com cada fornecedor.')));
    var acts = el('div', null, 'acts'), aviso = el('div', null, 'info err'); aviso.hidden = true;
    c.sugestoes.forEach(function(sg){
      var bt = el('button', sg.rotulo + ' · ' + sg.descricao, 'btn sec inline ncm'); bt.type = 'button';
      bt.addEventListener('click', function(){
        if (bt.disabled) return; aviso.hidden = true;
        var todos = acts.querySelectorAll('button'); todos.forEach(function(x){ x.disabled = true; }); bt.textContent = 'Calculando…';
        F.post('/fornecedores/custo', { premissas: premissas(), codigo: sg.codigo, uf: ultima.uf, destino: ultima.destino, valor: ultima.valor })
          .then(function(r){ d.custo = r.custo; d.codigo = r.codigo; d.ncmConfirmado = true; F.evento('ferramenta_ncm_confirmado', {ferramenta: FERRAMENTA}); F.jornada({ codigo: d.codigo }); renderAnalise(); var e = $('efeito'); if (e) rolar(e, 'center'); })
          .catch(function(e){ todos.forEach(function(x){ x.disabled = false; }); bt.textContent = sg.rotulo + ' · ' + sg.descricao; aviso.textContent = e.message || 'Não foi possível calcular agora.'; aviso.hidden = false; });
      });
      acts.appendChild(bt);
    });
    b.appendChild(acts); b.appendChild(aviso);
    var q = el('p', null, 'muted'); q.appendChild(document.createTextNode('Nenhum destes? Consulte o código na ')); var lk = el('a', 'calculadora de CBS e IBS'); lk.href = '/calculadora-reforma-tributaria/'; q.appendChild(lk); q.appendChild(document.createTextNode(' e busque de novo com o NCM.')); b.appendChild(q);
  } else if (c.estado === 'sem_codigo') {
    b.appendChild(el('h3', 'Quer ver o efeito de CBS e IBS no custo?'));
    var p = el('p'); p.appendChild(document.createTextNode('Inclua o NCM (mercadoria) ou o NBS (serviço) do item na busca e mostramos o crédito e o custo líquido com cada fornecedor. Não sabe o código? Consulte na ')); var l = el('a', 'calculadora de CBS e IBS'); l.href = '/calculadora-reforma-tributaria/'; p.appendChild(l); p.appendChild(document.createTextNode('.')); b.appendChild(p);
  } else if (c.estado === 'nao_calculado') {
    b.appendChild(el('h3', 'Efeito de CBS e IBS não calculado'));
    var pn = el('p'); pn.appendChild(document.createTextNode(c.naoEncontrado ? 'O código ' + (c.codigo || 'informado') + ' não existe na tabela da Receita Federal para 2027: ele pode ter sido desdobrado em outros códigos. Confira o código vigente na ' : 'O motor de cálculo da Receita não calculou o código informado. Confira o NCM ou o NBS na ')); var ln = el('a', 'calculadora de CBS e IBS'); ln.href = '/calculadora-reforma-tributaria/'; pn.appendChild(ln); pn.appendChild(document.createTextNode(' e busque de novo.')); b.appendChild(pn);
  } else { return; }
  res.appendChild(b);
}

function baixar(){
  if (!dados) return;
  var ref = referencia(dados.referencia);
  var b = basesDe(dados);
  var ok = custoOk(dados), cab = ['Razão social', 'Nome fantasia', 'CNPJ', 'Município', 'UF', 'Atividade', 'CNAE principal', 'Abertura', 'Porte', 'Capital social (R$)', 'Regime tributário', 'Situação cadastral', 'Alerta', 'Base da Receita', 'Sanções federais', 'Lista suja', 'Sanções consultadas em', 'Lista suja atualizada em', 'Verificação no site', 'Site', 'O que o site mostra'];
  var tv = trava('busca_credito'); if (tv) cab = cab.concat(['Crédito de CBS e IBS']); else if (ok) cab = cab.concat(['Compra de referência (R$)', 'Crédito de CBS e IBS (R$)', 'Custo líquido (R$)', 'Desconto para empatar (%)']);
  F.baixarCSV('fornecedores-para-cotacao.csv', [cab].concat(analisados.map(function(f){
    var h = homDe(f), s = h.sancoes, ls = h.listaSuja;
    var sTxt = s.status === 'nada_consta' ? 'Nada consta' : s.status === 'consta' ? 'Consta: ' + (s.registros || []).map(registro).join('; ') : 'Não consultado';
    var lTxt = ls.status === 'nao_consta' ? 'Não consta' : ls.status === 'consta' ? 'Consta' + (ls.inclusao ? ' desde ' + dataBR(ls.inclusao) : '') : 'Não consultado';
    var l = [f.razaoSocial, f.nomeFantasia, f.cnpj, f.municipio, f.uf, f.papel, f.cnae, f.abertura, f.porte, f.capitalSocial, f.regime, f.situacao, f.alerta || '', ref,
      sTxt, lTxt, s.status !== 'nao_consultado' ? dataBR(b.sancoes) : '', ls.status !== 'nao_consultado' ? dataBR(b.listaSuja) : '',
      verDe(f) ? SELOS[verDe(f).selo][0] : 'Não verificado', verDe(f) ? verDe(f).site : '', verDe(f) ? textoVerif(verDe(f)) : ''], c = custoDe(dados, f);
    return tv ? l.concat([Trava.TXT]) : ok ? l.concat([dados.custo.valor, c.credito, c.custoLiquido, c.descontoEmpate]) : l; })));
}
})();
