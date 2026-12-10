/*
 * simulador-roi.js — Simulador de retorno em compras (página do Vendor, seção #simulador).
 * 10/12/2026. Monta o simulador dentro de <div id="roi-sim"> (a página é renderizada pelo runtime,
 * então o script espera o elemento aparecer). Todas as premissas são editáveis; os índices de mercado
 * vêm das pesquisas citadas na proposta comercial (Asana, Ardent Partners, The Hackett Group, KPMG, AFP).
 * É uma simulação: o texto copiado traz premissas, fontes e o aviso de que não é dado oficial.
 * Layout em proporção áurea: 38,2% premissas / 61,8% resultado; espaços 8/13/21/34/55; tipos 16/26/42/68.
 */
(function () {
  'use strict';
  var CHAVE = 'deyel_roi_v1';
  var WA = 'https://wa.me/5511955700002?text=';

  // [id, rótulo, valor padrão, unidade, fonte (null = dado da sua operação), passo]
  var GRUPOS = [
    ['Sua operação', [
      ['comp', 'Compradores no time', 5, 'pessoas', null, 1],
      ['custo', 'Custo anual por comprador, com encargos', 187500, 'R$', null, 500],
      ['ped', 'Pedidos de compra por mês', 300, 'pedidos', null, 10],
      ['ticket', 'Valor médio por pedido', 8000, 'R$', null, 100],
      ['nf', 'Notas fiscais recebidas por mês', 400, 'notas', null, 10]
    ]],
    ['Premissas de mercado', [
      ['coord', 'Tempo do comprador em coordenação, não em decisão', 58, '%', 'Asana, Anatomy of Work Index', 1],
      ['recup', 'Parte desse tempo economizada com a plataforma', 20, '%', 'Cenário: 10% conservador, 33% um terço', 1],
      ['fatHoje', 'Custo para processar uma nota hoje', 10.89, 'US$', 'Ardent Partners, 2025 (média do mercado)', 0.01],
      ['fatAuto', 'Custo por nota com o processo automatizado', 2.94, 'US$', 'Ardent Partners, 2025 (melhores práticas)', 0.01],
      ['cambio', 'Câmbio', 5.30, 'R$ por US$', 'Referência de modelagem; troque pela cotação do dia', 0.01],
      ['mav', 'Parte do gasto feita fora do processo de compras', 10, '%', 'Estimativa: ajuste ao seu caso', 1],
      ['sobre', 'Sobrepreço pago nas compras fora do processo', 5, '%', 'Estimativa: ajuste ao seu caso', 1],
      ['redMav', 'Redução das compras fora do processo', 69, '%', 'The Hackett Group, 2025', 1]
    ]],
    ['Investimento', [
      ['mens', 'Mensalidade do Vendor Management', 2880, 'R$/mês', 'Tier 1: até 5 compradores e 500 fornecedores', 10],
      ['setup', 'Setup de implantação, em 10x', 16000, 'R$', 'A partir de; definido após a análise de necessidades', 500],
      ['apis', 'Integrações por API (R$ 400/mês cada)', 1, 'APIs', 'Uma por sistema integrado, como o ERP', 1]
    ]]
  ];
  var CENARIOS = [[10, 'Conservador'], [20, 'Moderado'], [33, 'Um terço']];
  var API_MES = 400;

  var BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  var NUM = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  function reais(v) { return BRL.format(Math.round(v)); }
  function curto(v) {
    var a = Math.abs(v);
    if (a >= 1e6) return 'R$ ' + NUM.format(v / 1e6) + ' mi';
    if (a >= 1e4) return 'R$ ' + NUM.format(Math.round(v / 1e3)) + ' mil';
    return reais(v);
  }
  function vezes(v) { return isFinite(v) ? NUM.format(v) + 'x' : '—'; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var CSS = '' +
    '.roi{--n:#02132d;--a:#0496ff;--a2:#0068b4;--g:#5b6b80;--l:#e3e8ef;--s:#f4f8fd;font-family:Roboto,Helvetica,Arial,sans-serif;color:var(--n)}' +
    '.roi *{box-sizing:border-box;min-width:0}' +
    '.roi-g{display:grid;grid-template-columns:minmax(0,38.2fr) minmax(0,61.8fr);gap:34px;align-items:start}' +
    '.roi-in{display:flex;flex-direction:column;gap:21px}' +
    '.roi-gr{border:1px solid var(--l);border-radius:8px;background:#fff;padding:21px}' +
    '.roi-gr h3{font:900 16px/1.2 Lato,Helvetica,Arial,sans-serif;margin:0 0 13px;color:var(--n)}' +
    '.roi-f{display:grid;grid-template-columns:minmax(0,1fr) 128px;gap:8px 13px;align-items:center;padding:8px 0;border-top:1px solid var(--l)}' +
    '.roi-f:first-of-type{border-top:0}' +
    '.roi-f label{font-size:14px;line-height:1.35;color:#2d3b4f}' +
    '.roi-f small{display:block;font-size:12.5px;color:var(--g);margin-top:2px}' +
    '.roi-v{display:flex;align-items:center;border:1px solid #c9d3df;border-radius:6px;background:#fff;height:44px;padding:0 8px}' +
    '.roi-v:focus-within{border-color:var(--a);box-shadow:0 0 0 3px rgba(4,150,255,.18)}' +
    '.roi-v input{all:unset;width:100%;font-size:16px;text-align:right;font-variant-numeric:tabular-nums}' +
    '.roi-v span{flex:none;font-size:12px;color:var(--g);margin-left:6px;white-space:nowrap}' +
    '.roi-ch{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap}' +
    '.roi-ch button{all:unset;cursor:pointer;font-size:13px;padding:8px 10px;border-radius:999px;border:1px solid #c9d3df;color:#2d3b4f;min-height:28px}' +
    '.roi-ch button[aria-pressed=true]{background:#e6f3ff;border-color:#0496ff;color:#0068b4;font-weight:700}' +
    '.roi-ch button:focus-visible,.roi-bt:focus-visible{outline:2px solid var(--a);outline-offset:2px}' +
    '.roi-out{position:sticky;top:132px;display:flex;flex-direction:column;gap:21px;background:#fff;color:var(--n);border:1px solid #cfe3f8;border-radius:13px;padding:34px;overflow:hidden;box-shadow:0 21px 55px rgba(4,104,180,.16)}' +
    '.roi-hd{margin:-34px -34px 0;padding:34px;display:flex;flex-direction:column;gap:21px;color:#fff;background:linear-gradient(135deg,#0496ff 0%,#0068b4 100%)}' +
    '.roi-hd .roi-k{color:#dcefff}.roi-hd .roi-big{color:#fff}.roi-hd .roi-m div{border-top-color:rgba(255,255,255,.35)}.roi-hd .roi-m span{color:#dcefff}' +
    '.roi-k{font-size:16px;color:var(--g);margin:0}' +
    '.roi-big{font:900 clamp(42px,5.4vw,68px)/1 Lato,Helvetica,Arial,sans-serif;margin:0;white-space:nowrap;letter-spacing:-.01em;color:var(--a2)}' +
    '.roi-m{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}' +
    '.roi-m div{border-top:2px solid var(--l);padding-top:13px}' +
    '.roi-m b{display:block;font:900 26px/1.1 Lato,Helvetica,Arial,sans-serif;white-space:nowrap}' +
    '.roi-m span{font-size:13px;color:var(--g)}' +
    '.roi-b{display:flex;flex-direction:column;gap:13px}' +
    '.roi-r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 13px;font-size:14px}' +
    '.roi-r b{font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.roi-r small{grid-column:1/-1;color:var(--g);font-size:12.5px;line-height:1.4}' +
    '.roi-t{grid-column:1/-1;height:8px;border-radius:4px;background:#edf2f8;overflow:hidden}' +
    '.roi-t i{display:block;height:100%;border-radius:4px;background:var(--a);transition:width .3s ease}' +
    '.roi-r:nth-child(2) .roi-t i{background:#5fb4f5}.roi-r:nth-child(3) .roi-t i{background:#9c8cf0}' +
    '.roi-inv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;background:var(--s);border-radius:8px;padding:13px}' +
    '.roi-inv span{display:block;font-size:12.5px;color:var(--g)}.roi-inv b{font-size:16px;white-space:nowrap}' +
    '.roi-n{font-size:13px;line-height:1.5;color:#c8d5e6;margin:0}' +
    '.roi-a{display:flex;gap:13px;flex-wrap:wrap}' +
    '.roi-bt{all:unset;cursor:pointer;display:inline-flex;align-items:center;min-height:44px;padding:0 21px;border-radius:4px;font-size:14px;font-weight:500;text-transform:uppercase;letter-spacing:.04em}' +
    '.roi-bt.p{background:var(--a);color:#fff}.roi-bt.p:hover{background:#007bff}' +
    '.roi-bt.s{border:2px solid var(--n);color:var(--n);padding:0 19px}.roi-bt.s:hover{background:var(--n);color:#fff}' +
    '.roi-ok{font-size:13px;color:#1a7f4b;min-height:1em}' +
    '.roi-fx{margin-top:34px;padding:21px;border-radius:8px;background:var(--s);font-size:13px;line-height:1.6;color:#3d4a5c}' +
    '.roi-fx b{color:var(--n)}' +
    '@media(max-width:900px){.roi-g{grid-template-columns:minmax(0,1fr)}.roi-out{position:static;order:-1;padding:21px}.roi-hd{margin:-21px -21px 0;padding:21px}.roi-m b{font-size:21px}}' +
    '@media(max-width:420px){.roi-f{grid-template-columns:minmax(0,1fr)}.roi-m{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}' +
    '@media(prefers-reduced-motion:reduce){.roi-t i{transition:none}}' +
    '@media print{.roi-a,.roi-ch{display:none}.roi-out{position:static}}';

  function lerSalvo() { try { return JSON.parse(localStorage.getItem(CHAVE) || '{}') || {}; } catch (e) { return {}; } }
  function salvar(v) { try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch (e) {} }

  function campo(f, salvo) {
    var val = salvo[f[0]] != null ? salvo[f[0]] : f[2];
    var nota = f[4] ? '<small>' + esc(f[4]) + '</small>' : '';
    var chips = f[0] === 'recup' ? '<div class="roi-ch" role="group" aria-label="Cenário">' + CENARIOS.map(function (c) {
      return '<button type="button" data-c="' + c[0] + '" aria-pressed="false">' + c[1] + ' ' + c[0] + '%</button>';
    }).join('') + '</div>' : '';
    return '<div class="roi-f"><label for="roi-' + f[0] + '">' + esc(f[1]) + nota + '</label>' +
      '<div class="roi-v"><input id="roi-' + f[0] + '" type="number" inputmode="decimal" min="0" step="' + f[5] + '" value="' + val + '"><span>' + esc(f[3]) + '</span></div>' + chips + '</div>';
  }

  function montar(raiz) {
    var salvo = lerSalvo();
    raiz.innerHTML = '<style>' + CSS + '</style><div class="roi"><div class="roi-g">' +
      '<form class="roi-in" novalidate>' + GRUPOS.map(function (g) {
        return '<fieldset class="roi-gr" style="margin:0"><h3>' + g[0] + '</h3>' + g[1].map(function (f) { return campo(f, salvo); }).join('') + '</fieldset>';
      }).join('') + '<button type="button" class="roi-bt" data-reset style="color:#0068b4;padding:0;text-transform:none;letter-spacing:0">Voltar às premissas iniciais</button></form>' +
      '<div class="roi-out" aria-live="polite">' +
        '<div class="roi-hd"><div><p class="roi-k">Economia estimada por ano</p><p class="roi-big" data-o="total">—</p></div>' +
        '<div class="roi-m"><div><b data-o="m1">—</b><span>o investimento do 1º ano</span></div><div><b data-o="pay">—</b><span>para pagar o investimento</span></div><div><b data-o="m2">—</b><span>a partir do 2º ano</span></div></div></div>' +
        '<div class="roi-b">' +
          '<div class="roi-r"><span>Tempo economizado pelo time de compras</span><b data-o="cap">—</b><div class="roi-t"><i data-w="cap"></i></div><small>Capacidade para negociar e decidir, não redução de folha.</small></div>' +
          '<div class="roi-r"><span>Custo de processar notas fiscais</span><b data-o="fat">—</b><div class="roi-t"><i data-w="fat"></i></div><small data-o="dias">—</small></div>' +
          '<div class="roi-r"><span>Compras feitas fora do processo</span><b data-o="mav">—</b><div class="roi-t"><i data-w="mav"></i></div><small data-o="gasto">—</small></div>' +
        '</div>' +
        '<div class="roi-inv"><div><span>Investimento no 1º ano</span><b data-o="inv1">—</b></div><div><span>A partir do 2º ano</span><b data-o="inv2">—</b></div></div>' +
        
        '<div class="roi-a"><a class="roi-bt p" data-wa target="_blank" rel="noopener" href="' + WA + '">Ver o meu caso</a><button type="button" class="roi-bt s" data-copy>Copiar a simulação</button></div>' +
        '<div class="roi-ok" data-ok></div>' +
      '</div></div>' +
      '<div class="roi-fx"><p style="margin:0 0 8px">O que o número não mede: 73% das empresas tiveram ao menos uma interrupção relevante causada por fornecedor em 3 anos (KPMG, 2022) e 76% sofreram tentativa ou fraude de pagamento no último ano (AFP, 2026). Pagamento bloqueado sem certidão válida e trilha de quem aprovou o quê reduzem esse risco.</p><b>Mera simulação, não é dado oficial nem promessa de resultado.</b> Os valores dependem das premissas ao lado, que você pode trocar. Fontes dos índices: Asana, Anatomy of Work Index (tempo em coordenação); Ardent Partners, 2025 (custo e prazo por nota: US$ 10,89 e 17,4 dias na média, US$ 2,94 e 3,1 dias nas melhores práticas); The Hackett Group, 2025 (−69% de compras fora do processo); KPMG, 2022; AFP, Payments Fraud Survey 2026. Investimento com valores de referência para contrato de 24 meses, sem impostos, sujeitos a confirmação comercial; customizações e integrações além do incluído são orçadas à parte.</div></div>';

    var form = raiz.querySelector('.roi-in');
    function q(sel) { return raiz.querySelector(sel); }
    function v(id) { var x = parseFloat(String(q('#roi-' + id).value).replace(',', '.')); return isFinite(x) && x > 0 ? x : 0; }
    var ultimo = {};

    function calcula() {
      var d = {}; GRUPOS.forEach(function (g) { g[1].forEach(function (f) { d[f[0]] = v(f[0]); }); });
      var cap = d.comp * d.custo * d.coord / 100 * d.recup / 100;
      var fat = d.nf * 12 * Math.max(0, d.fatHoje - d.fatAuto) * d.cambio;
      var gasto = d.ped * 12 * d.ticket;
      var mav = gasto * d.mav / 100 * d.sobre / 100 * d.redMav / 100;
      var total = cap + fat + mav;
      var mesAno = 12 * (d.mens + d.apis * API_MES);
      var inv1 = d.setup + mesAno, inv2 = mesAno;
      var pay = total > 0 ? inv1 / (total / 12) : Infinity;
      ultimo = { d: d, cap: cap, fat: fat, mav: mav, gasto: gasto, total: total, inv1: inv1, inv2: inv2, pay: pay };
      function o(k, t) { var el = q('[data-o="' + k + '"]'); if (el) el.textContent = t; }
      o('total', curto(total));
      o('m1', vezes(total / inv1)); o('m2', vezes(total / inv2));
      o('pay', !isFinite(pay) ? '—' : pay < 1 ? 'menos de 1 mês' : Math.ceil(pay) + (Math.ceil(pay) === 1 ? ' mês' : ' meses'));
      o('cap', reais(cap)); o('fat', reais(fat)); o('mav', reais(mav));
      o('dias', NUM.format(d.nf * 12) + ' notas por ano. Prazo médio de processamento: 17,4 dias no mercado, 3,1 dias nas melhores práticas (Ardent Partners, 2025).');
      o('gasto', 'Sobre um gasto anual em compras de ' + curto(gasto) + '.');
      o('inv1', reais(inv1)); o('inv2', reais(inv2));
      var maior = Math.max(cap, fat, mav, 1);
      ['cap', 'fat', 'mav'].forEach(function (k) { var i = q('[data-w="' + k + '"]'); if (i) i.style.width = (ultimo[k] / maior * 100).toFixed(1) + '%'; });
      raiz.querySelectorAll('[data-c]').forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-c')) === d.recup)); });
      var wa = q('[data-wa]');
      if (wa) wa.href = WA + encodeURIComponent('Olá! Fiz a simulação de retorno no site (' + curto(total) + ' por ano, ' + d.comp + ' compradores) e quero ver o meu caso.');
      var s = {}; Object.keys(d).forEach(function (k) { s[k] = q('#roi-' + k).value; }); salvar(s);
    }

    function resumo() {
      var u = ultimo, d = u.d;
      var linhas = ['Simulação de retorno em compras (Deyel Vendor Management)', '',
        'Economia estimada por ano: ' + reais(u.total),
        '- Tempo economizado pelo time de compras: ' + reais(u.cap),
        '- Custo de processar notas fiscais: ' + reais(u.fat),
        '- Compras feitas fora do processo: ' + reais(u.mav),
        'Investimento no 1º ano: ' + reais(u.inv1) + ' (' + vezes(u.total / u.inv1) + ') · a partir do 2º ano: ' + reais(u.inv2) + ' (' + vezes(u.total / u.inv2) + ')', '',
        'Premissas usadas:'];
      GRUPOS.forEach(function (g) { g[1].forEach(function (f) { linhas.push('- ' + f[1] + ': ' + q('#roi-' + f[0]).value + ' ' + f[3] + (f[4] ? ' (' + f[4] + ')' : '')); }); });
      linhas.push('', 'Mera simulação, não é dado oficial nem promessa de resultado. Índices: Asana (Anatomy of Work Index), Ardent Partners 2025, The Hackett Group 2025, KPMG 2022, AFP 2026. Valores de referência para contrato de 24 meses, sem impostos, sujeitos a confirmação comercial.',
        'Optaris do Brasil S.A. · 56 anos · 3 continentes · 10 países · www.optarisbrasil.com');
      return linhas.join('\n');
    }

    form.addEventListener('input', calcula);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    raiz.addEventListener('click', function (e) {
      var c = e.target.closest('[data-c]');
      if (c) { q('#roi-recup').value = c.getAttribute('data-c'); calcula(); return; }
      if (e.target.closest('[data-reset]')) {
        GRUPOS.forEach(function (g) { g[1].forEach(function (f) { q('#roi-' + f[0]).value = f[2]; }); }); calcula(); return;
      }
      if (e.target.closest('[data-copy]')) {
        var ok = q('[data-ok]');
        try {
          navigator.clipboard.writeText(resumo()).then(function () { ok.textContent = 'Simulação copiada, com as premissas e as fontes.'; },
            function () { ok.textContent = 'Não foi possível copiar neste navegador.'; });
        } catch (er) { ok.textContent = 'Não foi possível copiar neste navegador.'; }
        try { if (window.gtag) gtag('event', 'simulador_copiar'); } catch (er) {}
      }
    });
    calcula();
    var mexeu = false;
    form.addEventListener('input', function () { if (mexeu) return; mexeu = true; try { if (window.gtag) gtag('event', 'simulador_uso'); } catch (er) {} });
  }

  // A página é desenhada pelo runtime: espera a <div id="roi-sim"> aparecer (e remonta se ela for recriada)
  function procura() {
    var r = document.getElementById('roi-sim');
    if (r && !r.querySelector('.roi')) montar(r);
  }
  new MutationObserver(procura).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState !== 'loading') procura(); else document.addEventListener('DOMContentLoaded', procura);
})();
