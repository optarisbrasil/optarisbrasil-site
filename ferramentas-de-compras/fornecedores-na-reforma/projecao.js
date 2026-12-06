/* Projeção do custo líquido das compras de 2026 a 2033 (Seus fornecedores na Reforma).
   Roda no navegador, sobre o resultado do motor da Receita: de cada item usa a alíquota efetiva de CBS e IBS
   devolvida pelo motor em 2027, que já traz as reduções do enquadramento, e aplica a transição ano a ano
   com as premissas da tabela. Funções puras: não leem a página nem guardam nada.

   Premissas do modelo (todas aparecem no resultado e podem ser alteradas):
   - O valor de cada linha é o que se paga hoje (regras de 2026), com os tributos dentro.
   - Fornecedor do regime regular mantém a receita líquida: repassa ao preço só a troca de tributos.
     ICMS e ISS por dentro; PIS/Cofins embutido conforme o regime dele (Lucro Real 9,25%, Presumido 3,65%).
     A partir de 2027 o PIS/Cofins acaba, a CBS e o IBS vêm por fora, sobre o preço sem ICMS e ISS.
   - Fornecedor do Simples Nacional ou MEI mantém o preço da nota.
   - Crédito de PIS/Cofins do comprador em 2026: 9,25% (não cumulativo), também nas compras do Simples.
   - ICMS e ISS caem para 90%, 80%, 70% e 60% de 2029 a 2032 e acabam em 2033; o IBS ocupa esse espaço.
   - Incentivo de ICMS de fornecedor de outro estado: a perda entra em 2033, quando o ICMS acaba e termina
     a compensação do fundo de benefícios fiscais (até 2032). */
(function(raiz){
'use strict';

var ANOS = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033];
var FRACAO_ICMS = { 2026: 100, 2027: 100, 2028: 100, 2029: 90, 2030: 80, 2031: 70, 2032: 60, 2033: 0 };

// Cenários para 2033 (CBS + IBS cheios). A CBS de 2027 e 2028 e o IBS de teste vêm das premissas de 2027.
var CENARIOS = {
  cgibs: { nome: 'Estimativa do Comitê Gestor do IBS (27,91%)', cbs: 9.21, ibs: 18.7,
           fonte: 'Estimativa de 27,91% para CBS + IBS publicada pelo Comitê Gestor do IBS em 2026 (CBS 9,21% e IBS 18,7%).' },
  teto:  { nome: 'Teto da LC 214/2025 (26,5%)', cbs: 8.74, ibs: 17.76,
           fonte: 'Teto de 26,5% para a soma das alíquotas de referência em 2033 (LC 214/2025), dividido na proporção da estimativa do Comitê Gestor.' },
  alta:  { nome: 'Carga acima da estimativa (29,5%)', cbs: 9.74, ibs: 19.76,
           fonte: 'Cenário de estresse: 1,6 ponto acima da estimativa do Comitê Gestor.' }
};

var NORTE_NE_CO_ES = ['AC','AP','AM','PA','RO','RR','TO','AL','BA','CE','MA','PB','PE','PI','RN','SE','DF','GO','MS','MT','ES'];
var SUL_SUDESTE = ['SP','RJ','MG','PR','SC','RS'];

function r2(x){ return Math.round((x + 1e-9) * 100) / 100; }

// Alíquota de ICMS da compra: interna no mesmo estado; interestadual de 7% do Sul e Sudeste (menos ES)
// para Norte, Nordeste, Centro-Oeste e ES; 12% nos demais casos. Importados (4%) não são tratados.
function aliqIcms(ufOrigem, ufDestino, interna){
  if(!ufOrigem || ufOrigem === ufDestino) return interna;
  if(SUL_SUDESTE.indexOf(ufOrigem) > -1 && NORTE_NE_CO_ES.indexOf(ufDestino) > -1) return 7;
  return 12;
}

// Tabela ano a ano de um cenário: fração do ICMS/ISS atual, CBS e IBS (%).
function anosDoCenario(chave, premissas2027){
  var c = CENARIOS[chave] || CENARIOS.cgibs;
  var cbs27 = premissas2027 && premissas2027.cbs != null ? premissas2027.cbs : 11.2;
  var ibs27 = premissas2027 && premissas2027.ibsUF != null ? (premissas2027.ibsUF + premissas2027.ibsMun) : 0.1;
  var cbsCheia = cbs27 + (ibs27 > 0 ? ibs27 : 0); // em 2027 e 2028 a CBS cede ao IBS de teste a mesma fatia
  return ANOS.map(function(a){
    var f = FRACAO_ICMS[a], cbs, ibs;
    if(a === 2026){ cbs = 0; ibs = 0; }
    else if(a <= 2028){ cbs = cbs27; ibs = ibs27; }
    else if(a < 2033){ cbs = cbsCheia + (c.cbs - cbsCheia) * (a - 2028) / 5; ibs = c.ibs * (100 - f) / 100; }
    else { cbs = c.cbs; ibs = c.ibs; }
    return { ano: a, fracao: f, cbs: Math.round(cbs * 100) / 100, ibs: Math.round(ibs * 100) / 100 };
  });
}

function pisDoFornecedor(textoRegime, padrao){
  var s = String(textoRegime || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  if(/presumido|cumulativ/.test(s)) return 3.65;
  if(/\breal\b/.test(s)) return 9.25;
  return padrao;
}

// itens: [{ linha, fornecedor, regime, regimeTexto, tipo, valor, ufFornecedor, aliquotaEfetiva, estado }]
// cfg: { ufDestino, tomaCredito, creditoIcms, creditoPisCofins, icmsInterno, iss, pisCofins,
//        beneficioIcms, simplesIcms, simplesIbs, simplesBens, simplesServicos, mei, nominal2027, anos }
function projetar(itens, cfg){
  var anos = cfg.anos;
  var nominal = cfg.nominal2027 > 0 ? cfg.nominal2027 : 11.3;
  var tot = anos.map(function(y){ return { ano: y.ano, pago: 0, credito: 0, difal: 0, liquido: 0, icms: 0, iss: 0, pisCofins: 0, cbsIbs: 0, incentivo: 0 }; });
  var forn = {}, porUF = {}, porGrupo = {};
  var usados = 0, ignorados = 0, valorUsado = 0;

  itens.forEach(function(it){
    if(it.estado !== 'ok' || !(it.valor > 0) || it.aliquotaEfetiva == null){ ignorados++; return; }
    usados++; valorUsado += it.valor;
    var V = it.valor, servico = it.tipo === 'nbs';
    var red = Math.max(0, it.aliquotaEfetiva / nominal);
    var ufO = it.ufFornecedor || cfg.ufDestino;
    var interestadual = !servico && ufO !== cfg.ufDestino;
    var simples = it.regime === 'simples' || it.regime === 'mei';
    var aInt = servico ? 0 : aliqIcms(ufO, cfg.ufDestino, cfg.icmsInterno);
    var a = aInt / 100, s = servico ? cfg.iss / 100 : 0;
    var p = pisDoFornecedor(it.regimeTexto, cfg.pisCofins) / 100;
    var indireto = servico ? s : a; // ICMS ou ISS por dentro
    var P = V * (1 - indireto) * (1 - p); // receita do fornecedor sem tributos, regras de 2026
    var grupo = simples ? 'simples' : (servico ? 'servicos' : (interestadual ? 'bensOutroEstado' : 'bensMesmoEstado'));
    var k = (it.fornecedor || '(sem nome)').toLowerCase();
    var fo = forn[k] || (forn[k] = { nome: it.fornecedor || '(sem nome)', regime: it.regime, uf: ufO, liquido: anos.map(function(){ return 0; }) });
    var u = porUF[ufO] || (porUF[ufO] = { uf: ufO, liquido: anos.map(function(){ return 0; }) });
    var g = porGrupo[grupo] || (porGrupo[grupo] = { grupo: grupo, liquido: anos.map(function(){ return 0; }) });

    anos.forEach(function(y, i){
      var f = y.fracao / 100, t = red * (y.cbs + y.ibs) / 100;
      var r = { pago: 0, credito: 0, difal: 0, icms: 0, iss: 0, pisCofins: 0, cbsIbs: 0, incentivo: 0 };
      if(simples){
        var credPis = y.ano === 2026 && cfg.creditoPisCofins ? 0.0925 * V : 0;
        var sCbs = (it.regime === 'mei' ? cfg.mei : (servico ? cfg.simplesServicos : cfg.simplesBens)) / 100;
        var sIbs = it.regime === 'mei' ? 0 : (cfg.simplesIbs / 100) * (1 - f);
        var credNovo = y.ano >= 2027 && cfg.tomaCredito ? V * (sCbs + sIbs) : 0;
        var credIcms = !servico && cfg.creditoIcms ? V * (cfg.simplesIcms / 100) * f : 0;
        r.pago = V; r.credito = credPis + credNovo + credIcms;
      } else {
        var pc = y.ano === 2026 ? p : 0;
        var incentivo = (y.ano === 2033 && interestadual && cfg.beneficioIcms > 0) ? (cfg.beneficioIcms / 100) * a * V : 0;
        var Py = P + incentivo;
        var B = Py / ((1 - indireto * f) * (1 - pc)); // preço com ICMS/ISS e PIS/Cofins por dentro
        var ind = indireto * f * B, pis = pc * (B - ind), novo = t * Py;
        r.pago = B + novo;
        r.icms = servico ? 0 : ind; r.iss = servico ? ind : 0; r.pisCofins = pis; r.cbsIbs = novo; r.incentivo = incentivo;
        var credNovoR = cfg.tomaCredito ? novo : 0;
        var credIcmsR = !servico && cfg.creditoIcms ? ind : 0;
        var credPisR = y.ano === 2026 && cfg.creditoPisCofins ? 0.0925 * (B - (servico ? 0 : ind)) : 0;
        r.credito = credNovoR + credIcmsR + credPisR;
        if(!servico && !cfg.creditoIcms && interestadual) r.difal = Math.max(0, (cfg.icmsInterno - aInt) / 100) * f * B;
      }
      var liquido = r.pago - r.credito + r.difal;
      var T = tot[i];
      T.pago += r.pago; T.credito += r.credito; T.difal += r.difal; T.liquido += liquido;
      T.icms += r.icms; T.iss += r.iss; T.pisCofins += r.pisCofins; T.cbsIbs += r.cbsIbs; T.incentivo += r.incentivo;
      fo.liquido[i] += liquido; u.liquido[i] += liquido; g.liquido[i] += liquido;
    });
  });

  function fechar(o){ o.liquido = o.liquido.map(r2); o.variacao = o.liquido[0] > 0 ? r2((o.liquido[o.liquido.length - 1] / o.liquido[0] - 1) * 100) : 0; o.delta = r2(o.liquido[o.liquido.length - 1] - o.liquido[0]); return o; }
  tot.forEach(function(T){ Object.keys(T).forEach(function(k){ if(k !== 'ano') T[k] = r2(T[k]); }); T.variacao = tot[0].liquido > 0 ? r2((T.liquido / tot[0].liquido - 1) * 100) : 0; });
  var fornecedores = Object.keys(forn).map(function(k){ return fechar(forn[k]); }).sort(function(x, y){ return Math.abs(y.delta) - Math.abs(x.delta); });
  var ufs = Object.keys(porUF).map(function(k){ return fechar(porUF[k]); }).sort(function(x, y){ return y.liquido[0] - x.liquido[0]; });
  var grupos = Object.keys(porGrupo).map(function(k){ return fechar(porGrupo[k]); });
  return { anos: tot, fornecedores: fornecedores, ufs: ufs, grupos: grupos, usados: usados, ignorados: ignorados, valorUsado: r2(valorUsado) };
}

var API = { ANOS: ANOS, FRACAO_ICMS: FRACAO_ICMS, CENARIOS: CENARIOS, aliqIcms: aliqIcms, anosDoCenario: anosDoCenario, pisDoFornecedor: pisDoFornecedor, projetar: projetar };
if(typeof module === 'object' && module.exports) module.exports = API; else raiz.Projecao = API;
})(this);
