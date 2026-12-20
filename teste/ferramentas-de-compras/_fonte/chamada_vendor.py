"""Troca, na página do Vendor, a seção com as jornadas das ferramentas por uma chamada curta para a LP.
Uso: python3 chamada_vendor.py <página de origem> <página de destino> <endereço da LP> [teste]"""
import pathlib, sys
origem, destino, lp = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3]
s = origem.read_text(encoding='utf-8')
a = s.index('<section id="ferramentas-vendor"'); b = s.index('</section>', a) + len('</section>')
nomes = ['Raio-x do gasto', 'Busca de fornecedores', 'Pedido de cotação (RFQ)', 'Comparador de cotações', 'CBS e IBS do item',
         'ICMS com IBS e CBS', 'Fornecedores na Reforma', 'Custo das compras até 2033']
nova = '''<section id="ferramentas-vendor" data-screen-label="02b Ferramentas grátis" style="position:relative;color:#fff;background:linear-gradient(180deg,#02234a 0%,#03458a 100%);padding:clamp(34px,4vw,55px) 0">
  <style>
    .jn{scroll-margin-top:89px}
    .jc{max-width:1200px;margin:0 auto;padding:0 21px;display:flex;flex-wrap:wrap;gap:21px 55px;align-items:center;box-sizing:border-box}
    .jc-t{flex:618 1 420px;min-width:0}
    .jc-t small{display:block;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#7cc4ff;margin-bottom:13px}
    .jc-t h2{font-family:Lato,sans-serif;font-weight:900;font-size:clamp(26px,3.2vw,42px);line-height:1.15;color:#fff;margin:0 0 13px;text-wrap:balance}
    .jc-t p{margin:0;font-size:16px;line-height:1.55;color:#dbe6f3;text-wrap:pretty}
    .jc-l{list-style:none;display:flex;flex-wrap:wrap;gap:8px;margin:21px 0 0;padding:0}
    .jc-l li{font-size:14px;font-weight:500;color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:55px;padding:8px 13px}
    .jc-a{flex:382 1 280px;min-width:0;display:flex;flex-direction:column;gap:13px}
    .jc-b{display:flex;align-items:center;justify-content:center;min-height:55px;padding:0 34px;border-radius:4px;background:#0496FF;color:#02132D;font-size:16px;font-weight:700;text-decoration:none}
    .jc-b:hover,.jc-b:focus-visible{background:#fff;outline:none}
    .jc-a span{font-size:14px;line-height:1.5;color:#dbe6f3;text-align:center}
  </style>
  <div class="jn jc" id="teste-o-vendor"><span id="ferramentas" style="position:absolute"></span><span id="calculadora" style="position:absolute"></span>
    <div class="jc-t">
      <small>Deyel Vendor Management · 8 ferramentas para testar grátis</small>
      <h2>Teste uma parte do Vendor, com os seus dados</h2>
      <p>Da busca do fornecedor ao custo real da proposta, com a Reforma Tributária no cálculo. O acesso chega no seu e-mail corporativo e vale até 15/01.</p>
      <ul class="jc-l">''' + ''.join(f'<li>{n}</li>' for n in nomes) + f'''</ul>
    </div>
    <div class="jc-a">
      <a class="jc-b" href="{lp}">Testar as 8 ferramentas grátis</a>
      <span>Cadastro com e-mail corporativo. Leva menos de um minuto.</span>
    </div>
  </div>
</section>'''
s = s[:a] + nova + s[b:]
if len(sys.argv) > 4:
    i = s.index('<meta name="robots"'); j = s.index('>', i) + 1
    s = s[:i] + '<meta name="robots" content="noindex,nofollow">' + s[j:]
destino.parent.mkdir(parents=True, exist_ok=True)
destino.write_text(s, encoding='utf-8')
print('seção trocada:', b - a, '->', len(nova), 'caracteres')
