"""Página do Vendor, proposta de 20/12/2026 (teste): o que resolvemos e como resolvemos logo depois do topo,
e a animação do topo trocada por uma linha horizontal curta da compra. Uso: python3 jornada_vendor.py <origem> <destino> [teste]"""
import pathlib, re, sys
origem, destino = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
s = origem.read_text(encoding='utf-8')

# 1) ordem das seções
ORDEM = ['o-que-resolvemos', 'integracao-erp', 'visao-geral', 'como', 'homologacao', 'indicadores', 'prazos-sla', 'agentes-ia',
         'clientes-vendor', 'pedigree', 'videos', 'ferramentas-vendor', 'simulador', 'preco', 'manutencao', 'para-quem', 'perguntas', 'contato']
ini = s.index('<section class="pgd" id="pedigree"'); fim = s.index('</section>', s.index('<section id="contato"')) + len('</section>')
bloco = s[ini:fim]
marcas = [(m.start(), m.group(1)) for m in re.finditer(r'<section(?: class="pgd")? id="([a-z-]+)"', bloco)]
assert sorted(i for _, i in marcas) == sorted(ORDEM), [i for _, i in marcas]
partes, antes = {}, ''
for k, (p, i) in enumerate(marcas):
    trecho = bloco[p:(marcas[k + 1][0] if k + 1 < len(marcas) else len(bloco))]
    f = trecho.rindex('</section>') + len('</section>')
    assert trecho.count('<section') == trecho.count('</section>') == 1, i
    partes[i] = antes + trecho[:f]
    antes = trecho[f:].strip()  # âncoras soltas entre duas seções acompanham a seção seguinte
    assert len(antes) < 200, (i, antes[:80])
    antes = antes + '\n' if antes else ''
assert not antes
s = s[:ini] + '\n\n'.join(partes[i] for i in ORDEM) + s[fim:]

# 2) navegação interna na nova ordem
a = s.index('<div class="vcb-w">'); b = s.index('</div>', a)
links = dict((m.group(1), m.group(0)) for m in re.finditer(r'<a href="#([a-z-]+)"[^>]*>[^<]*</a>', s[a:b]))
nav = ['o-que-resolvemos', 'como', 'homologacao', 'indicadores', 'prazos-sla', 'agentes-ia', 'clientes-vendor', 'videos', 'teste-o-vendor', 'simulador', 'preco', 'manutencao', 'para-quem', 'perguntas']
assert sorted(nav) == sorted(links), sorted(links)
s = s[:a] + '<div class="vcb-w">' + ''.join(links[i] for i in nav) + s[b:]

# 3) topo: linha horizontal da compra no lugar da animação
a = s.index('<div class="vh-an"'); b = s.index('</div>', a) + len('</div>')
linha = '''<div class="vl" data-reveal="" style="transition-delay:.25s" role="img" aria-label="Linha da compra, da solicitação ao pagamento: cada etapa acende com quem a conduziu (pessoa, sistema ou agente de IA) e termina concluída no prazo">
      <p class="vl-k">Uma entrada única para a solicitação. Daí em diante, o Vendor orquestra pessoas, sistemas e agentes de IA até o pagamento.</p>
      <div class="vl-t"><span class="vl-l"></span></div>
      <div class="vl-c" aria-hidden="true"></div>
      <div class="vl-g"><span><i style="background:#eef3ff"></i>Pessoas</span><span><i style="background:#4db5ff"></i>Sistemas</span><span><i style="background:#f07fd0"></i>Agentes de IA</span><span class="vl-f">Concluído no prazo</span></div>
    </div>'''
s = s[:a] + linha + s[b:]
css = '''
    .vl{display:flex;flex-direction:column;gap:13px;max-width:1152px}
    .vl-k{margin:0;font-size:14px;line-height:1.5;color:#c7d3e3;max-width:720px}
    .vl-t{position:relative;display:flex;align-items:flex-start;padding-top:8px}
    .vl-t:before{content:"";position:absolute;left:6.25%;right:6.25%;top:17px;height:2px;background:rgba(255,255,255,.22)}
    .vl-l{position:absolute;left:6.25%;top:17px;height:2px;width:0;background:linear-gradient(90deg,#7cfcff,#0496ff,#6a45d0,#e04fb0);transition:width 1s linear}
    .vl-n{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:0 5px}
    .vl-n i{position:relative;z-index:1;width:20px;height:20px;border-radius:50%;box-sizing:border-box;background:#02234a;border:2px solid rgba(255,255,255,.45);transition:background .3s,border-color .3s,box-shadow .3s,transform .3s}
    .vl-n.on i{background:var(--c);border-color:var(--c)}
    .vl-n.at i{transform:scale(1.15);box-shadow:0 0 0 6px rgba(255,255,255,.16),0 0 21px var(--c)}
    .vl-n b{font-size:14px;line-height:1.3;font-weight:700;color:#fff;opacity:.4;transition:opacity .3s}
    .vl-n span{font-size:14px;line-height:1.3;color:#c7d3e3;opacity:.4;transition:opacity .3s}
    .vl-n.on b,.vl-n.on span{opacity:1}
    .vl-c{display:none;min-height:55px;align-items:center;gap:13px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:8px 13px;font-size:16px;line-height:1.3;color:#fff}
    .vl-c i{flex:0 0 auto;width:13px;height:13px;border-radius:50%;background:var(--c)}
    .vl-c small{display:block;font-size:14px;color:#c7d3e3}
    .vl-g{display:flex;flex-wrap:wrap;gap:8px 21px;font-size:14px;color:#c7d3e3;align-items:center}
    .vl-g span{display:inline-flex;align-items:center;gap:8px}
    .vl-g i{width:10px;height:10px;border-radius:50%}
    .vl-f{margin-left:auto;color:#3ddc97;font-weight:700;opacity:0;transition:opacity .4s}
    .vl-f:before{content:"";width:13px;height:7px;border-left:2px solid #3ddc97;border-bottom:2px solid #3ddc97;transform:rotate(-45deg) translateY(-3px)}
    .vl.fim .vl-f{opacity:1}
    @media(max-width:900px){.vl-n{padding:0}.vl-n b,.vl-n span{display:none}.vl-c{display:flex}}
    @media(prefers-reduced-motion:reduce){.vl-l,.vl-n i,.vl-n b,.vl-n span,.vl-f{transition:none}}
'''
a = s.index('.vh-cta{display:flex;flex-direction:column;gap:14px}')
s = s[:a] + css.strip('\n') + '\n    ' + s[a:]

# 4) scripts: sai a animação antiga e o posicionamento especial de #ferramentas; entra a linha
for ident in ('vh-an-js', 'ancora-ferramentas'):
    a = s.index(f'<script id="{ident}">'); b = s.index('</script>', a) + len('</script>')
    s = s[:a] + s[b:]
js = '''<script id="vl-js">
/* Topo do Vendor: linha horizontal da compra. A luz passa por 8 etapas, cada uma com quem a conduziu, e termina no prazo. */
(function(){
  var COR={s:'#4db5ff',p:'#eef3ff',a:'#f07fd0'};
  var ST=[{t:'p',who:'Manutenção',what:'Pedido pelo celular',h:'08:12'},{t:'p',who:'Gerente',what:'Aprovado na alçada',h:'09:05'},
          {t:'a',who:'Agente de IA',what:'5 fornecedores cotados',h:'10:40'},{t:'s',who:'ERP',what:'Pedido sem digitação',h:'11:20'},
          {t:'s',who:'Contratos',what:'Saldo validado',h:'11:21'},{t:'a',who:'Agente de IA',what:'Nota fiscal lida',h:'14:30'},
          {t:'s',who:'Financeiro',what:'Fatura conferida',h:'15:10'},{t:'s',who:'ERP',what:'Pagamento liberado',h:'15:52'}];
  var parado = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, vez = 0;
  function el(tag, txt){ var e=document.createElement(tag); if(txt!=null) e.textContent=txt; return e; }
  function montar(raiz){
    var trilho=raiz.querySelector('.vl-t');
    if(!trilho || trilho.querySelector('.vl-n')) return;
    ST.forEach(function(s){ var n=el('div'); n.className='vl-n'; n.style.setProperty('--c',COR[s.t]); n.appendChild(el('i')); n.appendChild(el('b',s.what)); n.appendChild(el('span',s.who)); trilho.appendChild(n); });
  }
  function mostrar(raiz, k){
    montar(raiz);
    var nos=raiz.querySelectorAll('.vl-n'), luz=raiz.querySelector('.vl-l'), cap=raiz.querySelector('.vl-c');
    for(var j=0;j<nos.length;j++){ nos[j].classList.toggle('on',j<=k); nos[j].classList.toggle('at',j===k); }
    if(luz) luz.style.width=(k<=0?0:Math.min(k,ST.length-1)/(ST.length-1)*87.5)+'%';
    raiz.classList.toggle('fim', k>=ST.length);
    if(cap){ var s=ST[Math.max(0,Math.min(k,ST.length-1))]; cap.textContent=''; cap.style.setProperty('--c',COR[s.t]);
      var d=el('div'); d.appendChild(el('b',s.what)); d.appendChild(el('small',s.who+' · '+s.h)); cap.appendChild(el('i')); cap.appendChild(d); }
  }
  function rodar(raiz){
    var meu=++vez, k=-1;
    if(parado){ mostrar(raiz, ST.length); return; }
    (function passo(){
      if(meu!==vez || !document.body.contains(raiz)) return;
      k++;
      if(k<ST.length){ mostrar(raiz,k); setTimeout(passo,1150); }
      else { mostrar(raiz,ST.length); setTimeout(function(){ if(meu!==vez) return; k=-1; mostrar(raiz,-1); setTimeout(passo,600); },2600); }
    })();
  }
  var atual=null;
  setInterval(function(){ var r=document.querySelector('.vl'); if(r && (r!==atual || !r.querySelector('.vl-n'))){ atual=r; rodar(r); } },400);
})();
</script>
'''
a = s.index('<script id="sla-an-js">')
s = s[:a] + js + s[a:]

if len(sys.argv) > 3:  # página de teste: fora do índice
    i = s.index('<meta name="robots"'); j = s.index('>', i) + 1
    s = s[:i] + '<meta name="robots" content="noindex,nofollow">' + s[j:]
destino.parent.mkdir(parents=True, exist_ok=True); destino.write_text(s, encoding='utf-8')
print('ok:', destino, len(s))
