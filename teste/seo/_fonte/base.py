import re,json,html,os
ROOT='/home/claude/optarisbrasil-site/'
G=open(ROOT+'publicacoes/guia-homologacao-de-fornecedores/index.html',encoding='utf8').read()
FOOT=G[G.index('<footer>'):G.index('</footer>')+9]
def cut(a,b):
    i=G.index(a);return G[i:G.index(b,i)+len(b)]
TRK_TOP=G[G.index('<!-- Google tag'):G.index('<meta charset')]
TRK_BOT=G[G.index('<script type="text/javascript" id="hs-script-loader"'):G.index('</head>')]
WASVG=re.search(r'<a class="wa".*?(<svg.*?</svg>)',G,re.S).group(1)
CSS='''
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font:400 16px/1.6 Roboto,Helvetica,Arial,sans-serif;color:#02132d;background:#fff;-webkit-font-smoothing:antialiased;overflow-x:clip}
h1,h2,h3{font-family:Lato,Roboto,sans-serif;font-weight:900;margin:0;text-wrap:balance}p{margin:0}a{color:#0067b3}img{max-width:100%}
.w{max-width:1200px;margin:0 auto;padding:0 21px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;text-decoration:none;border-radius:4px;padding:13px 24px;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.04em}
.b1{background:#0077cc;color:#fff}.b1:hover{background:#005fa3}.b2{border:2px solid rgba(255,255,255,.75);color:#fff}.b2:hover{background:#fff;color:#02132d}
a:focus-visible,summary:focus-visible{outline:3px solid #ffb703;outline-offset:3px}
header.top{position:sticky;top:0;z-index:50;background:#02132d}
header.top .w{min-height:68px;display:flex;align-items:center;gap:21px}
.logo{display:flex;align-items:center;text-decoration:none;margin-right:auto}.logo img{height:28px;width:auto}.logo span{font-size:15.5px;color:#fff;margin-left:-6px;letter-spacing:.03em}
.nav{display:flex;gap:21px;align-items:center}.nav a:not(.btn){color:#fff;text-decoration:none;font-size:14px;font-weight:500}.nav a:not(.btn):hover{color:#7cc4ff}
.hero{background:radial-gradient(ellipse at 100% 0,rgba(161,35,143,.5),transparent 55%),radial-gradient(ellipse at 0 100%,rgba(4,150,255,.4),transparent 55%),#02132d;color:#fff;padding:34px 0 0}
.crumb{font-size:14px;color:#b4c3d6}.crumb a{color:#dbe6f3;text-decoration:none}
.prod{display:block;color:#7cc4ff;font-weight:700;font-size:16px;margin:34px 0 13px}
.hero h1{font-size:clamp(36px,5.2vw,68px);line-height:1.04;letter-spacing:-.015em;max-width:980px}
.hero .sub{font-size:clamp(18px,1.7vw,21px);line-height:1.55;color:#e8eef7;max-width:740px;margin-top:21px}
.cta{display:flex;flex-wrap:wrap;gap:13px;margin-top:34px}.hint{font-size:14px;color:#c7d3e3;margin-top:13px}
.stage{margin-top:55px;background:#eef3f9;color:#02132d;border-radius:13px 13px 0 0;padding:21px;box-shadow:0 -21px 55px -21px rgba(4,150,255,.5)}
.stage img{display:block;width:100%;height:auto;border-radius:8px}
.cap{font-size:13px;color:#4a5a70;margin-top:13px}
section{padding:clamp(55px,7vw,89px) 0}.alt{background:#f3f6fa}
h2{font-size:clamp(28px,3.4vw,42px);line-height:1.12;letter-spacing:-.01em;max-width:860px}
.in{font-size:18px;line-height:1.6;color:#33425a;max-width:760px;margin-top:21px}
.golden{display:grid;grid-template-columns:1.618fr 1fr;gap:55px;align-items:start}
.def p{font-size:19px;line-height:1.65;color:#1d2c44}.def p+p{margin-top:21px}
.facts{border-top:3px solid #0077cc}.facts div{padding:13px 0;border-bottom:1px solid #d9e1ea}.facts b{display:block;font:900 26px/1.2 Lato,sans-serif}.facts span{font-size:15px;color:#4a5a70}
.pts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:34px 55px;margin-top:34px}.pts h3{font-size:21px;line-height:1.25;margin-bottom:8px}.pts p{color:#3d4a60}
.flow{list-style:none;padding:0;margin:34px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:34px 21px;counter-reset:n}
.flow li{counter-increment:n;border-top:3px solid #02132d;padding-top:13px}.flow li:before{content:counter(n);font:900 26px/1 Lato,sans-serif;color:#0077cc}
.flow b{display:block;font:900 19px/1.3 Lato,sans-serif;margin:8px 0}.flow span{color:#3d4a60}
.tw{overflow-x:auto;margin-top:34px;border:1px solid #d9e1ea;border-radius:8px;background:#fff}table{border-collapse:collapse;width:100%;min-width:640px}
th,td{text-align:left;vertical-align:top;padding:13px 21px;border-bottom:1px solid #e3e8ef}thead th{background:#02132d;color:#fff;font-weight:700}tbody th{width:22%}tr:last-child>*{border-bottom:0}
.dark{background:#02132d;color:#fff}.dark .in{color:#c7d3e3}
.cs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:34px;margin-top:34px}.cs small{display:block;color:#9fc8ee;font-size:14px}.cs b{display:block;font:900 42px/1.1 Lato,sans-serif;margin:8px 0}.cs span{color:#dbe6f3}
.fine{font-size:13.5px;color:#5b6a80;margin-top:21px}.dark .fine{color:#9fb1c8}
details{border-bottom:1px solid #d3dce6}summary{cursor:pointer;font:900 19px/1.35 Lato,sans-serif;padding:21px 34px 21px 0;list-style:none;position:relative}summary::-webkit-details-marker{display:none}summary:after{content:"+";position:absolute;right:5px;top:17px;font-size:26px;color:#0077cc}details[open] summary:after{content:"–"}details p{padding:0 34px 21px 0;color:#33425a;max-width:760px}
.faq{margin-top:21px;border-top:1px solid #d3dce6}
.rel{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:21px;margin-top:34px}.rel a{display:block;border-top:3px solid #0077cc;padding:13px 0;text-decoration:none;color:#02132d}.rel b{display:block;font:900 19px/1.3 Lato,sans-serif}.rel span{color:#3d4a60;font-size:15px}.rel a:hover b{color:#0067b3}
.end{background:linear-gradient(115deg,#0369b5,#4b34a8 60%,#8d1f7e);color:#fff}.end .in{color:#eef3ff}
footer{background:#010a19;color:#9fb1c8;font-size:14px}footer .wrap{max-width:1200px;margin:0 auto;padding:34px 21px 89px;display:flex;flex-wrap:wrap;gap:16px 32px;justify-content:space-between}footer a{color:#c7d3e3;text-decoration:none}
.wa{position:fixed;right:21px;bottom:21px;z-index:60;width:58px;height:58px;border-radius:50%;background:#25d366;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 21px rgba(0,0,0,.3)}
/* desenhos */
.d{display:grid;gap:13px}.box{background:#fff;border:1px solid #d9e1ea;border-radius:8px;padding:13px 16px}.k{font-size:13px;font-weight:700;color:#0067b3}
.lane{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.st{background:#fff;border:1px solid #d9e1ea;border-top:4px solid #0077cc;border-radius:8px;padding:13px;font-size:14px;line-height:1.4}.st b{display:block;font-size:15px}.st.p{border-top-color:#02132d}.st.ia{border-top-color:#a1238f}.st.now{background:#fff7e6;border-color:#e9a100}
.st em{font-style:normal;display:block;margin-top:8px;font-weight:700;color:#0b7a4b}.st.now em{color:#8a5a00}
.two{display:grid;grid-template-columns:1fr 1.618fr;gap:13px}.say{background:#02132d;color:#fff;border-radius:8px;padding:21px;font-size:17px;line-height:1.55}.say .k{color:#7cc4ff;margin-bottom:8px;display:block}
.ff{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ff div{border:1px solid #cfd8e3;border-radius:4px;padding:8px 12px;font-size:14px}.ff small{display:block;color:#4a5a70;font-size:12.5px}
.mods{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.mods div{background:#fff;border:1px solid #d9e1ea;border-radius:8px;padding:13px}.mods b{display:block}.mods span{font-size:14px;color:#4a5a70}
@media(max-width:860px){.golden,.pts,.cs,.rel,.two{grid-template-columns:minmax(0,1fr)}.golden{gap:34px}.lane{grid-template-columns:1fr 1fr}.mods{grid-template-columns:1fr 1fr}.nav .m{display:none}.stage{padding:13px;margin-top:34px}.stage.img{overflow-x:auto}.stage.img img{min-width:680px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
'''
def esc(s):return html.escape(s,quote=True)
def strip(s):return re.sub(r'<[^>]+>','',s)
SITE='https://www.optarisbrasil.com/'
def page(p,test,base):
    slug=p['slug'];url=SITE+slug+'/'
    pre=base if test else '/'
    L=lambda s:re.sub(r'\[\[([a-z-]+)\]\]',lambda m:pre+m.group(1)+'/',s)
    vendor=p['prod']=='Deyel Vendor Management'
    parent=('/gestao-de-compras-e-fornecedores/','Gestão de Compras e Fornecedores') if vendor else ('/plataforma-deyel/','Plataforma de Automação Deyel')
    from urllib.parse import quote
    wa='https://wa.me/5511955700002?text='+quote('Olá! Vim pela página "%s" do site da Optaris e quero falar com um especialista.'%p['nome'])
    g=[{"@type":"Organization","@id":SITE+"#org","name":"Optaris do Brasil Serviços de Tecnologia S.A.","url":SITE},
     {"@type":"WebPage","@id":url+"#page","url":url,"name":p['title'],"description":p['desc'],"inLanguage":"pt-BR","publisher":{"@id":SITE+"#org"},"about":{"@id":url+"#produto"}},
     {"@type":"SoftwareApplication","@id":url+"#produto","name":p['prod'],"applicationCategory":"BusinessApplication","operatingSystem":"Web, Android, iOS","url":SITE.rstrip('/')+parent[0],"publisher":{"@id":SITE+"#org"}},
     {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Início","item":SITE},{"@type":"ListItem","position":2,"name":parent[1],"item":SITE.rstrip('/')+parent[0]},{"@type":"ListItem","position":3,"name":p['nome'],"item":url}]},
     {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":strip(a)}} for q,a in p['faq']]}]
    h=['<!doctype html>\n<html lang="pt-BR">\n<head>\n']
    if not test:h.append(TRK_TOP)
    h.append(f'''<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(p['title'])}</title>
<meta name="description" content="{esc(p['desc'])}">
<meta name="robots" content="{'noindex,nofollow,noarchive' if test else 'index,follow,max-image-preview:large,max-snippet:-1'}">
'''+('' if test else f'<link rel="canonical" href="{url}">\n')+f'''<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Optaris do Brasil">
<meta property="og:title" content="{esc(p['title'])}"><meta property="og:description" content="{esc(p['desc'])}"><meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}{'og-vendor-management-v1.jpg' if vendor else 'og-optarisbrasil-ia-v4.png'}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="https://www.optaris.com/wp-content/uploads/2025/07/favicon-25-25.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lato:wght@700;900&family=Roboto:wght@400;500;700&display=swap" rel="stylesheet">
<style>{CSS}</style>
<script type="application/ld+json">{json.dumps({"@context":"https://schema.org","@graph":g},ensure_ascii=False)}</script>
''')
    if not test:h.append(TRK_BOT)
    contato=parent[0]+'#contato'
    b=f'''</head>
<body>
<header class="top"><div class="w"><a class="logo" href="/" aria-label="Optaris do Brasil, página inicial"><img src="https://www.optaris.com/wp-content/uploads/2025/07/Logo-nuevo.png" alt="Optaris" width="140" height="28"><span>BRASIL</span></a>
<nav class="nav" aria-label="Navegação"><a class="m" href="/plataforma-deyel/">Plataforma de Automação</a><a class="m" href="/gestao-de-compras-e-fornecedores/">Gestão de Compras</a><a class="m" href="/precos/">Preços</a><a class="btn b1" href="{contato}">Contato</a></nav></div></header>
<main>
<div class="hero"><div class="w"><nav class="crumb" aria-label="Trilha"><a href="/">Início</a> › <a href="{parent[0]}">{parent[1]}</a> › {p['nome']}</nav>
<span class="prod">{p['prod']}</span><h1>{p['h1']}</h1><p class="sub">{p['sub']}</p>
<div class="cta"><a class="btn b1" href="{wa}" target="_blank" rel="noopener">{'Agendar uma demo' if vendor else 'Falar com um especialista'}</a><a class="btn b2" href="{p['cta2'][1]}"{' target="_blank" rel="noopener"' if p['cta2'][1].startswith('http') else ''}>{p['cta2'][0]}</a></div>
<p class="hint">{p['hint']}</p>
{p['stage']}</div></div>
<section><div class="w golden"><div class="def"><h2>{p['defh']}</h2><div style="height:21px"></div>{p['def']}</div><div class="facts">{''.join(f'<div><b>{a}</b><span>{c}</span></div>' for a,c in p['facts'])}</div></div></section>
<section class="alt"><div class="w"><h2>{p['ptsh']}</h2><p class="in">{p['ptsi']}</p><div class="pts">{''.join(f'<div><h3>{a}</h3><p>{c}</p></div>' for a,c in p['pts'])}</div></div></section>
<section><div class="w"><h2>{p['flowh']}</h2><p class="in">{p['flowi']}</p><ol class="flow">{''.join(f'<li><b>{a}</b><span>{c}</span></li>' for a,c in p['flow'])}</ol></div></section>
<section class="alt"><div class="w"><h2>{p['tabh']}</h2><p class="in">{p['tabi']}</p><div class="tw" tabindex="0" role="region" aria-label="{esc(p['tabh'])}"><table><thead><tr>{''.join(f'<th scope="col">{x}</th>' for x in p['tab'][0])}</tr></thead><tbody>{''.join('<tr><th scope="row">'+r[0]+'</th>'+''.join(f'<td>{x}</td>' for x in r[1:])+'</tr>' for r in p['tab'][1:])}</tbody></table></div>{'<p class="fine">'+p['tabn']+'</p>' if p.get('tabn') else ''}</div></section>
<section class="dark"><div class="w"><h2>Quem usa Deyel conta os resultados</h2><div class="cs">{''.join(f'<div><small>{a}</small><b>{c}</b><span>{d}</span></div>' for a,c,d in p['cases'])}</div><p class="fine">Resultados informados pelos próprios clientes.</p></div></section>
<section><div class="w"><h2>{p['preh']}</h2><p class="in">{p['pre']}</p></div></section>
<section class="alt" id="perguntas"><div class="w"><h2>Perguntas frequentes</h2><div class="faq">{''.join(f'<details{" open" if i==0 else ""}><summary>{q}</summary><p>{a}</p></details>' for i,(q,a) in enumerate(p['faq']))}</div></div></section>
<section><div class="w"><h2>Continue por aqui</h2><div class="rel">{''.join(f'<a href="{u}"><b>{a}</b><span>{c}</span></a>' for a,c,u in p['rel'])}</div></div></section>
<section class="end"><div class="w"><h2>{p['endh']}</h2><p class="in">{p['end']}</p><div class="cta"><a class="btn b2" href="{wa}" target="_blank" rel="noopener">Falar pelo WhatsApp</a><a class="btn b2" href="{contato}">Enviar pelo formulário</a></div><p class="hint" style="color:#eef3ff">Optaris do Brasil S.A. · 56 anos · 3 continentes · 10 países</p></div></section>
</main>
{FOOT}
<a class="wa" href="{wa}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">{WASVG}</a>
{'' if test else '<script src="/linkedin-insight.js"></script>'}
</body>
</html>
'''
    b=re.sub(r'(?s)<h([12])>(.*?)</h\1>',lambda m:'<h'+m[1]+'>'+re.sub(r'((?:low|no)-code)',r'<span style="white-space:nowrap">\1</span>',m[2],flags=re.I)+'</h'+m[1]+'>',b)
    out=L(''.join(h)+b)
    d=ROOT+(pre.strip('/')+'/' if pre!='/' else '')+slug;os.makedirs(d,exist_ok=True)
    open(d+'/index.html','w',encoding='utf8').write(out);return d
