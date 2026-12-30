/* Trava "Só no Vendor" nos relatórios das 10 ferramentas (30/12/2026). Modelo aprovado em 29/12/2026.
   CHAVE ÚNICA: LIGA_EM. Vazia = desligada, e as ferramentas ficam como sempre foram.
   Com data e hora ("2027-01-15T00:00:00-03:00"), a trava entra sozinha nesse momento, em todas as ferramentas.
   A data é a mesma do fim da fase aberta: mudou uma, muda a outra.
   Quem fica fora da trava: quem a Diana devolve com completo = true em /acesso/validar (grupo selecionado).
   Prévia, só para quem abre o endereço: ?trava=ver (mostra a trava) · ?trava=tudo (mostra também as que
   esperam confirmação) · ?trava=nao (volta ao normal). A prévia vale para a aba e nunca libera nada. */
(function(){
'use strict';
var LIGA_EM = '';
// Travas que só entram depois de confirmar que o Vendor entrega. Confirmou, tira o nome da lista.
var A_CONFIRMAR = ['raiox_juntar', 'forn_desconto', 'custo_2033', 'sped_economia'];

// item: [o que ficou de fora, o que é, por que importa, como fica no Vendor]
var TEXTOS = {
  raiox_juntar: ['Com quais fornecedores juntar as compras de cada categoria',
    'A lista de quem vende o mesmo tipo de item para a sua empresa e qual deles tem condição de receber o volume dos outros.',
    'Quem compra o mesmo item de três fornecedores negocia três volumes pequenos. Com o volume junto, a sua empresa tem mais força para pedir desconto.',
    'A oportunidade vira um pedido de cotação no mesmo sistema, enviado aos fornecedores escolhidos.'],
  raiox_contrato: ['Quanto a sua empresa comprou fora de contrato',
    'As compras feitas sem usar um contrato que já existia, com preço combinado.',
    'O preço negociado só vale quando é usado. Cada compra fora do contrato pode sair mais cara do que o combinado.',
    'O painel mostra o valor comprado fora de contrato e a lista dos pedidos.'],
  busca_certidoes: ['Certidões, protestos, crédito e balanço do fornecedor',
    'A certidão negativa de débitos federais (CND), a trabalhista (CNDT) e a do FGTS, mais protestos, nota de crédito e a análise do balanço.',
    'Um fornecedor pode estar ativo na Receita e, mesmo assim, ter dívida trabalhista ou estar perto de quebrar. O problema aparece quando a entrega falha.',
    'O sistema reúne tudo num dossiê, avisa antes de cada documento vencer e pede o novo ao fornecedor. Protestos e birô de crédito são cobrados na conta da sua empresa.'],
  busca_credito: ['Quanto de CBS e IBS você recupera com cada fornecedor',
    'O imposto pago na compra que volta para a sua empresa como crédito. Ele depende do regime tributário do fornecedor.',
    'Dois fornecedores com o mesmo preço podem ter custos diferentes. O do Simples Nacional costuma gerar menos crédito.',
    'O cadastro guarda o regime de cada fornecedor e usa essa informação na comparação das propostas.'],
  rfq_pesos: ['Quanto vale cada critério na escolha',
    'O peso de preço, prazo e qualidade na nota final. Exemplo: preço vale 50%, prazo 30% e qualidade 20%.',
    'Sem peso, a escolha costuma cair no menor preço, e fica difícil explicar depois por que um fornecedor ganhou.',
    'A sua empresa define os pesos, e cada proposta recebe a nota sozinha.'],
  rfq_portal: ['O envio aos fornecedores e a volta das propostas',
    'O caminho do pedido depois de pronto: quem recebeu, quem respondeu e quem está atrasado.',
    'Por e-mail, cada proposta chega num formato, e alguém precisa digitar tudo numa planilha para comparar.',
    'O fornecedor responde num portal, e as propostas chegam lado a lado, já classificadas.'],
  comp_divisao: ['Existe uma combinação mais barata que a 1ª colocada',
    'A compra dividida: cada item vai para o fornecedor que tem o melhor custo naquele item.',
    'Quem ganha no total pode perder em alguns itens. Comprar tudo de um só pode deixar dinheiro na mesa.',
    'O mapa de cotações compara item a item, permite dividir o volume e fazer novas rodadas de preço.'],
  comp_prazo: ['Se o fornecedor entrega no prazo',
    'O histórico de cada fornecedor com a sua empresa: o que ele prometeu e quando entregou.',
    'A proposta mais barata pode parar a sua produção se a entrega atrasar.',
    'O mapa mostra preço, prazo e histórico de entrega juntos, com os pesos que a sua empresa escolheu.'],
  cbs_credito: ['Quanto desse imposto a sua empresa recupera',
    'O crédito: a parte de CBS e IBS paga na compra que a sua empresa desconta do imposto que ela deve.',
    'O imposto sozinho não diz quanto a compra custa. O que pesa no caixa é o preço menos o crédito, e o crédito muda conforme o fornecedor.',
    'O regime de cada fornecedor fica no cadastro, e o crédito entra na comparação de cada proposta.'],
  icms_custo: ['Quanto a compra custa depois dos créditos',
    'O preço da nota menos o ICMS, a CBS e o IBS que a sua empresa pode recuperar.',
    'O ICMS maior não quer dizer, sozinho, que a compra ficou mais cara: parte dele pode voltar como crédito. É o custo depois do crédito que decide a compra.',
    'A conta é feita em cada proposta recebida e mostra qual fornecedor sai mais barato.'],
  forn_credito: ['Quanto de crédito você perde com cada fornecedor',
    'A diferença entre o crédito que o fornecedor gera hoje e o que você teria pagando o mesmo valor a um fornecedor do regime regular.',
    'O total mostra o tamanho do problema. A lista por fornecedor mostra com quem conversar primeiro.',
    'O regime de cada fornecedor fica no cadastro, e o crédito entra na conta de toda cotação.'],
  forn_desconto: ['Que desconto pedir a cada fornecedor',
    'Quanto o preço precisa baixar para o custo ficar igual ao de um fornecedor que gera o crédito inteiro.',
    'Com esse número, o comprador chega à conversa sabendo o que pedir, e não com um pedido vago de desconto.',
    'As propostas são comparadas pelo custo depois do crédito, com novas rodadas de preço.'],
  custo_2033: ['Quanto vai custar cada fornecedor até 2033',
    'O custo de cada fornecedor, ano a ano, enquanto a CBS e o IBS substituem os impostos de hoje.',
    'O total sobe por causa de alguns fornecedores, e não de todos. Sabendo quais, dá para renegociar o contrato antes de a mudança pesar.',
    'O regime do fornecedor e o contrato ficam no mesmo sistema, com aviso antes da renovação.'],
  ppv_nota: ['Se a nota chegou com o preço combinado',
    'A conferência de cada nota fiscal com o pedido de compra e com o que foi recebido.',
    'O PPV mostra a diferença depois que o dinheiro saiu. Conferir a nota antes evita pagar um preço que ninguém aprovou.',
    'O sistema compara pedido, recebimento e nota, e só então libera o pagamento.'],
  sped_credito: ['Quanto de CBS e IBS você recupera em cada fornecedor',
    'O imposto pago na compra que volta para a sua empresa como crédito.',
    'Um fornecedor do Simples Nacional e um do regime regular geram créditos diferentes. O mais barato na nota pode não ser o mais barato no fim.',
    'O sistema guarda o regime de cada fornecedor e compara as propostas pelo custo depois do crédito.'],
  sped_economia: ['Quanto economizar em cada item e de quem comprar',
    'O fornecedor que cobrou menos por cada item e quanto a sua empresa pouparia comprando só dele.',
    'O total mostra que existe dinheiro para recuperar. A lista mostra por qual item começar e com quem falar.',
    'O item vai para cotação com os seus fornecedores, e o mapa compara preço, prazo e histórico de entrega.'],
  sped_orcamento: ['Se a compra cabe no orçamento, antes de aprovar',
    'A conferência do orçamento da área no momento em que alguém pede a compra.',
    'O SPED mostra o gasto depois que o mês fechou. Aí o dinheiro já saiu.',
    'O pedido que passa do orçamento segue para quem pode decidir, antes de virar compra.']
};

var T = window.Trava = {};
var previa = '';
try{
  var q = new URLSearchParams(location.search).get('trava');
  if(q === 'ver' || q === 'tudo') sessionStorage.setItem('ob_trava', q); else if(q) sessionStorage.removeItem('ob_trava');
  previa = sessionStorage.getItem('ob_trava') || '';
}catch(e){}

// Acesso guardado neste navegador. c: true = grupo selecionado; false = acesso comum; ausente = ainda não sabemos.
function isento(){
  try{ var v = JSON.parse(localStorage.getItem('ob_acesso') || 'null'); return !!(v && v.t && v.c !== false); }catch(e){ return false; }
}
T.ligada = function(){ return !!previa || (Date.now() >= Date.parse(LIGA_EM) && !isento()); };
T.ativa = function(item){ return T.ligada() && !!TEXTOS[item] && (previa === 'tudo' || A_CONFIRMAR.indexOf(item) < 0); };

T.TXT = 'Só no Vendor';
var CAD = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M5 8V6a5 5 0 0 1 10 0v2h1v10H4V8zm2 0h6V6a3 3 0 0 0-6 0z"/></svg>';
T.seloHTML = '<span class="tv-so">' + CAD + T.TXT + '</span>';
// Quadro com a explicação. Só devolve os itens que estão travados.
T.html = function(){
  return [].slice.call(arguments).filter(T.ativa).map(function(i){ var x = TEXTOS[i];
    return '<div class="tv-lock" data-item="' + i + '"><p class="tv-selo">' + CAD + T.TXT + '</p><h4>' + x[0] + '</h4><dl><div><dt>O que é</dt><dd>' + x[1] + '</dd></div><div><dt>Por que importa</dt><dd>' + x[2] + '</dd></div><div><dt>Como fica no Vendor</dt><dd>' + x[3] + '</dd></div></dl></div>'; }).join('');
};
T.selo = function(){ var s = document.createElement('span'); s.innerHTML = T.seloHTML; return s.firstChild; };
T.blocos = function(cont){ var h = T.html.apply(null, [].slice.call(arguments, 1)); if(h) cont.insertAdjacentHTML('beforeend', h); };

var css = document.createElement('style');
css.textContent = '.tv-so{display:inline-flex;align-items:center;gap:5px;font:600 13px/1.3 Roboto,sans-serif;color:#8f4a00;background:#fff3e3;border-radius:4px;padding:3px 8px;white-space:nowrap}' +
  '.box .tv-so{display:flex;width:max-content;margin-top:6px}' +
  '.tv-lock{background:#fff3e3;border-left:5px solid #e07a00;border-radius:6px;padding:18px 20px;margin-top:22px;color:#26384f;break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
  '.tv-lock .tv-selo{display:flex;align-items:center;gap:6px;color:#8f4a00;font-weight:700;font-size:14px;margin:0}' +
  '.tv-lock h4{font:700 18px/1.3 Lato,sans-serif;color:#02132d;margin:6px 0 12px}' +
  '.tv-lock dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:12px 24px;margin:0}' +
  '.tv-lock dt{font-weight:700;font-size:13.5px;color:#02132d;margin:0}.tv-lock dd{margin:3px 0 0;font-size:14.5px;line-height:1.5}';
document.head.appendChild(css);

// Textos fixos da página que prometem o que ficou travado: <p data-trava="item" data-trava-texto="texto novo">
document.addEventListener('DOMContentLoaded', function(){
  document.querySelectorAll('[data-trava]').forEach(function(e){ if(T.ativa(e.getAttribute('data-trava'))) e.textContent = e.getAttribute('data-trava-texto'); });
});
})();
