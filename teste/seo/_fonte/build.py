import sys,re;sys.path.insert(0,'/home/claude/gen')
from pages import *
B='/teste/seo/'
test='--prod' not in sys.argv
for p in P: print(page(p,test,B),'title',len(p['title']),'desc',len(p['desc']))
if test:
    # Vendor com o novo topo
    s=open(ROOT+'gestao-de-compras-e-fornecedores/index.html',encoding='utf8').read()
    s=s.replace(TRK_TOP,'') if TRK_TOP in s else re.sub(r'(?s)<!-- Google tag.*?(?=<meta charset)','',s,1)
    s=re.sub(r'(?s)<!-- Meta Pixel.*?</noscript>','',s); s=re.sub(r'(?s)<script[^>]*hs-scripts[^>]*></script>','',s); s=s.replace('<script src="/linkedin-insight.js"></script>','').replace('<script src="/whatsapp-ref.js" defer></script>','')
    s=re.sub(r'<meta name="robots"[^>]*>','<meta name="robots" content="noindex,nofollow,noarchive">',s,1); s=re.sub(r'<link rel="(canonical|alternate)"[^>]*>\n?','',s)
    a='text-wrap:balance;transition-delay:.1s">Orquestre da solicitação ao pagamento, num fluxo só</h1>'
    assert s.count(a)==1
    s=s.replace(a,'text-wrap:balance;transition-delay:.1s">Software de gestão de compras e fornecedores</h1>\n    <p data-reveal="" style="font-family:Lato,sans-serif;font-weight:700;font-size:clamp(20px,2.1vw,26px);line-height:1.3;max-width:940px;color:#fff;transition-delay:.15s">Orquestre da solicitação ao pagamento, num fluxo só.</p>')
    import os;d=ROOT+'teste/seo/gestao-de-compras-e-fornecedores';os.makedirs(d,exist_ok=True)
    s=s.replace('src="simulador-roi.js','src="/gestao-de-compras-e-fornecedores/simulador-roi.js')
    open(d+'/index.html','w',encoding='utf8').write(s)
    li=''.join(f'<li><a href="{B}{u}/">{n}</a><br>{t}</li>' for u,n,t in [('gestao-de-compras-e-fornecedores','Vendor: novo topo da página atual','Só o título principal muda; a frase atual vira subtítulo.')]+[(p['slug'],p['h1'],'Endereço final: optarisbrasil.com/'+p['slug']+'/') for p in P])
    open(ROOT+'teste/seo/index.html','w',encoding='utf8').write(f'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>Teste: páginas de busca</title><style>body{{font:18px/1.5 Roboto,Arial,sans-serif;color:#02132d;max-width:720px;margin:0 auto;padding:34px 21px}}li{{margin:0 0 21px}}a{{color:#0067b3;font-weight:700}}</style><h1>Páginas para aprovar</h1><ol>{li}</ol></html>')
